use axum::{
    Json, Router,
    routing::{post, get, delete}
};
use axum::extract::{Path, State};
use sea_orm::{ActiveModelBehavior, ActiveModelTrait, EntityTrait, ModelTrait, Set};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use crate::structs::{
    AppState, AuthenticatedCoordinator,
    error::AppError
};
use crate::util::get_coordinator_locations;
use crate::entities::location as Location;

pub fn locations_routes() -> Router<AppState> {
    Router::new()
        .route("/", get(get_locations))
        .route("/", post(new_location))
        .route("/{id}", delete(delete_location))
        .route("/count", get(get_locations_count))
}

#[derive(Deserialize)]
pub struct LocationRequest {
    name: String,
    capacity: i64,
    zip_code: String,
}

#[derive(Serialize)]
struct LocationResponse {
    id: i64,
    name: String,
    capacity: i64,
    zip_code: String,
}

pub async fn get_locations(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator
) -> Result<Json<Value>, AppError> {
    let avail_locations = get_coordinator_locations(&state, coordinator).await?;

    let locations_dto: Vec<LocationResponse> = avail_locations.into_iter().map(|location| LocationResponse {
        id: location.id,
        name: location.name,
        capacity: location.capacity,
        zip_code: location.zip_code
    }).collect();

    Ok(Json(json!({"locations": locations_dto})))
}

pub async fn new_location(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator,
    Json(payload): Json<LocationRequest>,
) -> Result<Json<Value>, AppError> {
    if !coordinator.all_locations {
        return Err(AppError::Forbidden);
    }

    let trimmed_name = payload.name.trim();
    if trimmed_name.is_empty() || payload.capacity < 1 {
        return Err(AppError::BadRequest);
    }

    let new_location = Location::ActiveModel {
        name: Set(payload.name.to_string()),
        capacity: Set(payload.capacity),
        zip_code: Set(payload.zip_code.to_string()),
        ..Default::default()
    }.insert(&state.db).await?;

    Ok(Json(json!({
        "id": new_location.id,
        "name": new_location.name,
        "capacity": new_location.capacity,
        "zip_code": new_location.zip_code
    })))
}

pub async fn get_locations_count(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator
) -> Result<Json<Value>, AppError> {
    let avail_locations = get_coordinator_locations(&state, coordinator).await?;

    Ok(Json(json!({"count": avail_locations.len()})))
}

pub async fn delete_location(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator,
    Path(id): Path<i32>
) -> Result<Json<Value>, AppError> {
    if !coordinator.all_locations {
        return Err(AppError::Forbidden);
    }

    let delete_response = Location::Entity::delete_by_id(id)
        .exec(&state.db).await?;

    Ok(Json(json!({
        "id": match delete_response.rows_affected {
            1 => id,
            _ => 0
        }
    })))
}
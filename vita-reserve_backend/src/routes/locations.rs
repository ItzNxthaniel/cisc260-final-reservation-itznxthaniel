use axum::{
    Json, Router,
    routing::get

};
use axum::extract::State;
use sea_orm::EntityTrait;
use serde::Serialize;
use serde_json::{json, Value};
use crate::structs::{
    AppState, AuthenticatedCoordinator,
    error::AppError
};
use crate::util::get_coordinator_locations;

pub fn locations_routes() -> Router<AppState> {
    Router::new()
        .route("/", get(get_locations))
        .route("/count", get(get_locations_count))
}

#[derive(Serialize)]
struct LocationDto {
    id: i64,
    name: String,
    capacity: i64,
}

pub async fn get_locations(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator
) -> Result<Json<Value>, AppError> {
    let avail_locations = get_coordinator_locations(&state, coordinator).await?;

    let locations_dto: Vec<LocationDto> = avail_locations.into_iter().map(|location| LocationDto {
        id: location.id,
        name: location.name,
        capacity: location.capacity,
    }).collect();

    Ok(Json(json!({"locations": locations_dto})))
}

pub async fn get_locations_count(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator
) -> Result<Json<Value>, AppError> {
    let avail_locations = get_coordinator_locations(&state, coordinator).await?;

    Ok(Json(json!({"count": avail_locations.len()})))
}

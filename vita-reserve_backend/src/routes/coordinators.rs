use axum::{
    Json, Router,
    routing::get

};
use axum::extract::State;
use sea_orm::{EntityTrait, PaginatorTrait};
use serde::Serialize;
use serde_json::{json, Value};
use crate::entities::site_coordinator as Coordinator;
use crate::routes::locations::{BulkLocationResponse};
use crate::structs::{
    AppState, AuthenticatedCoordinator,
    error::AppError
};
use crate::util::get_coordinator_locations;

pub fn coordinators_routes() -> Router<AppState> {
    Router::new()
        .route("/", get(get_coordinators))
        .route("/count", get(get_coordinators_count))
}


#[derive(Serialize)]
struct CoordinatorResponse {
    discord_id: String,
    all_locations: bool,
    name: String,
    locations: Vec<BulkLocationResponse>
}

pub async fn get_coordinators(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator
) -> Result<Json<Value>, AppError> {
    if !coordinator.all_locations {
        return Err(AppError::Forbidden);
    }

    let coordinator_models = Coordinator::Entity::find()
        .all(&state.db)
        .await?;

    let mut coordinators: Vec<CoordinatorResponse> = Vec::with_capacity(coordinator_models.len());

    for coordinator in coordinator_models {
        let avail_locations = get_coordinator_locations(&state, &coordinator).await?;

        let locations = avail_locations
            .into_iter()
            .map(|location| BulkLocationResponse {
                id: location.id,
                name: location.name,
                capacity: location.capacity,
                zip_code: location.zip_code
            }).collect();

        coordinators.push(CoordinatorResponse {
            discord_id: coordinator.discord_id,
            all_locations: coordinator.all_locations,
            name: coordinator.name,
            locations
        });
    }

    Ok(Json(json!({"coordinators": coordinators})))
}

pub async fn get_coordinators_count(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator
) -> Result<Json<Value>, AppError> {
    if !coordinator.all_locations {
        return Err(AppError::Unauthorized);
    }

    let count = Coordinator::Entity::find()
        .count(&state.db)
        .await?;
    
    Ok(Json(json!({ "count": count })))
}
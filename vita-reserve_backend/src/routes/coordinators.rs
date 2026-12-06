use axum::{
    Json, Router,
    routing::get

};
use axum::extract::State;
use sea_orm::{EntityTrait, PaginatorTrait};
use serde::Serialize;
use serde_json::{json, Value};
use crate::entities::site_coordinator as Coordinator;
use crate::structs::{
    AppState, AuthenticatedCoordinator,
    error::AppError
};

pub fn coordinators_routes() -> Router<AppState> {
    Router::new()
        .route("/", get(get_coordinators))
        .route("/count", get(get_coordinators_count))
}


#[derive(Serialize)]
struct CoordinatorResponse {
    discord_id: String,
    all_locations: bool,
    name: String
}

pub async fn get_coordinators(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator
) -> Result<Json<Value>, AppError> {
    if !coordinator.all_locations {
        return Err(AppError::Forbidden);
    }

    let coordinators: Vec<CoordinatorResponse> = Coordinator::Entity::find()
        .all(&state.db)
        .await?
        .into_iter().map(|coordinator| CoordinatorResponse {
            discord_id: coordinator.discord_id,
            all_locations: coordinator.all_locations,
            name: coordinator.name
        })
        .collect();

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
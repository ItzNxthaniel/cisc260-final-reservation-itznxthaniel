use axum::{
    Json, Router,
    routing::get

};
use axum::extract::State;
use sea_orm::{EntityTrait, PaginatorTrait};
use serde_json::{json, Value};
use crate::entities::site_coordinator as Coordinator;
use crate::structs::{
    AppState, AuthenticatedCoordinator,
    error::AppError
};

pub fn coordinators_routes() -> Router<AppState> {
    Router::new()
        .route("/count", get(get_coordinators_count))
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
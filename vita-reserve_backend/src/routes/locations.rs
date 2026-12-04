use axum::{
    Json, Router,
    routing::get

};
use axum::extract::State;
use sea_orm::EntityTrait;
use serde_json::{json, Value};
use crate::structs::{
    AppState, AuthenticatedCoordinator,
    error::AppError
};
use crate::util::get_coordinator_locations;

pub fn locations_routes() -> Router<AppState> {
    Router::new()
        .route("/count", get(get_locations_count))
}

pub async fn get_locations_count(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator
) -> Result<Json<Value>, AppError> {
    let avail_locations = get_coordinator_locations(&state, coordinator).await?;

    Ok(Json(json!({"count": avail_locations.len()})))
}
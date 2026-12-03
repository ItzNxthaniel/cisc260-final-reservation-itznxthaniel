use axum::Json;
use serde_json::{json, Value};
use crate::structs::{
    AuthenticatedCoordinator,
    error::AppError
};


pub async fn get_me(
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator,
) -> Result<Json<Value>, AppError> {
    Ok(Json(json!({
        "discord_id": coordinator.discord_id,
        "name": coordinator.name,
        "all_locations": coordinator.all_locations
    })))
}
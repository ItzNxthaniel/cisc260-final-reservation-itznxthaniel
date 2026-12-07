use axum::extract::State;
use axum::Json;
use serde_json::{json, Value};
use crate::routes::locations::{BulkLocationResponse};
use crate::structs::{error::AppError, AppState, AuthenticatedCoordinator};
use crate::util::get_coordinator_locations;

pub async fn get_me(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator,
) -> Result<Json<Value>, AppError> {
    let locations: Vec<BulkLocationResponse> = get_coordinator_locations(&state, &coordinator).await?
        .into_iter()
        .map(|location| BulkLocationResponse {
            id: location.id,
            name: location.name,
            capacity: location.capacity,
            zip_code: location.zip_code
        }).collect();

    Ok(Json(json!({
        "discord_id": coordinator.discord_id,
        "name": coordinator.name,
        "all_locations": coordinator.all_locations,
        "locations": locations
    })))
}
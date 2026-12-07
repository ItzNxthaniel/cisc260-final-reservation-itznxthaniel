use axum::{
    Json, Router,
    extract::State,
    routing::get
};
use sea_orm::{
    sea_query::prelude::chrono,
    ColumnTrait, EntityTrait, JoinType,
    PaginatorTrait, QueryFilter, QuerySelect,
    RelationTrait
};
use serde_json::{json, Value};
use crate::entities::{
    appointment as Appointment,
    time_block as TimeBlock
};
use crate::structs::{
    error::AppError,
    AppState, AuthenticatedCoordinator

};
use crate::util::get_coordinator_locations;

pub fn appointments_routes() -> Router<AppState>  {
    Router::new()
        .route("/count", get(get_appointment_count))
}

pub async fn get_appointment_count(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator,
) -> Result<Json<Value>, AppError> {
    let today = chrono::Local::now().date_naive();

    let mut query = Appointment::Entity::find()
        .filter(Appointment::Column::Date.gte(today));

    if !coordinator.all_locations {
        let allowed_location_id: Vec<i64> = get_coordinator_locations(&state, &coordinator).await?
            .iter().map(|location| location.id)
            .collect();

        if allowed_location_id.is_empty() {
            return Ok(Json(json!({ "count": 0 })));
        }

        query = query
            .join(JoinType::InnerJoin, Appointment::Relation::TimeBlock.def())
            .filter(TimeBlock::Column::LocationId.is_in(allowed_location_id))
    }
    let count = query
        .count(&state.db)
        .await?;

    Ok(Json(json!({
        "count": count,
    })))
}
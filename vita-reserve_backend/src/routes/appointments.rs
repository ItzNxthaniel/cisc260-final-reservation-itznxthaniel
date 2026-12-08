use axum::{
    Json, Router,
    extract::State,
    routing::{get, post}
};
use sea_orm::{sea_query::prelude::chrono, ColumnTrait, EntityTrait, JoinType, PaginatorTrait, QueryFilter, QuerySelect, RelationTrait, Set, ModelTrait, ActiveModelTrait, TransactionTrait};
use serde::Deserialize;
use serde_json::{json, Value};
use crate::entities::{
    appointment as Appointment,
    time_block as TimeBlock,
    client as Client,
    household as Household,
    location as Location,
    exception as Exception
};
use crate::routes::availability::{get_available_slots_calc, get_overlapping_exception, is_time_block_active_on_date};
use crate::structs::{
    error::AppError,
    AppState, AuthenticatedCoordinator
};
use crate::util::get_coordinator_locations;

pub fn appointments_routes() -> Router<AppState>  {
    Router::new()
        .route("/", post(create_appointment))
        .route("/count", get(get_appointment_count))
}

#[derive(Deserialize)]
pub struct AppointmentRequest {
    pub location_id: i64,
    pub time_block_id: i64,
    pub selected_date: String,
    pub first_name: String,
    pub last_name: String,
    pub phone_number: String,
    pub zip_code: String,
    pub tax_year: i64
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
            .filter(Appointment::Column::Status.eq(0))
    }
    let count = query
        .count(&state.db)
        .await?;

    Ok(Json(json!({
        "count": count,
    })))
}

pub async fn create_appointment(
    State(state): State<AppState>,
    Json(payload): Json<AppointmentRequest>
) -> Result<Json<Value>, AppError> {
    let first_name = payload.first_name.trim();
    let last_name = payload.last_name.trim();
    let phone_number = payload.phone_number.trim();
    let zip_code = payload.zip_code.trim();

    if first_name.is_empty() ||
        last_name.is_empty() ||
        phone_number.is_empty() ||
        zip_code.is_empty()
    {
        return Err(AppError::BadRequest);
    }

    let date = payload.selected_date.parse::<chrono::NaiveDate>()
        .map_err(|_| AppError::BadRequest)?;

    let transaction = state.db.begin().await?;

    let location = Location::Entity::find_by_id(payload.location_id)
        .one(&transaction).await?
        .ok_or(AppError::NotFound)?;

    let time_block = TimeBlock::Entity::find_by_id(payload.time_block_id)
        .one(&transaction).await?
        .ok_or(AppError::NotFound)?;

    if time_block.location_id != location.id {
        return Err(AppError::BadRequest);
    }

    let day_exceptions = Exception::Entity::find()
        .filter(Exception::Column::LocationId.eq(location.id))
        .filter(Exception::Column::Day.eq(date))
        .all(&transaction).await?;

    if !is_time_block_active_on_date(&time_block, date, day_exceptions.as_slice()) {
        return Err(AppError::BadRequest);
    }

    let overlapping_exception =
        get_overlapping_exception(&time_block, day_exceptions.as_slice()).await;

    let (_, _, remaining_capacity) =
        get_available_slots_calc(date,
                                 &location,
                                 &time_block,
                                 overlapping_exception.as_ref(),
                                 &transaction
        ).await?;

    if remaining_capacity <= 0 {
        return Err(AppError::Conflict(format!("No remaining slots for location: {}", location.name)));
    }

    let household = Household::Entity::find()
        .filter(Household::Column::LastName.eq(payload.last_name.trim()))
        .filter(Household::Column::PhoneNumber.eq(payload.phone_number.trim()))
        .filter(Household::Column::ZipCode.eq(payload.zip_code.trim()))
        .one(&transaction).await?;

    let household = match household {
        Some(household) => household,
        None => Household::ActiveModel {
            last_name: Set(payload.last_name.trim().to_string()),
            phone_number: Set(payload.phone_number.trim().to_string()),
            zip_code: Set(payload.zip_code.trim().to_string()),
            ..Default::default()
        }.insert(&transaction).await?
    };

    let client = household.find_related(Client::Entity)
        .filter(Client::Column::FirstName.eq(payload.first_name.trim()))
        .one(&transaction).await?;

    match client {
        Some(client) => client,
        None => Client::ActiveModel {
            first_name: Set(payload.first_name.trim().to_string()),
            household_id: Set(household.id),
            ..Default::default()
        }.insert(&transaction).await?
    };

    let appointment = household.find_related(Appointment::Entity)
        .filter(Appointment::Column::TaxYear.eq(payload.tax_year))
        .filter(Appointment::Column::Status.eq(0))
        .one(&transaction).await?;

    if appointment.is_some() {
        return Err(AppError::Conflict(format!("Household already has an appointment for tax year {}", payload.tax_year)));
    }

    let appointment = Appointment::ActiveModel {
        time_block_id: Set(time_block.id),
        household_id: Set(household.id),
        date: Set(date),
        tax_year: Set(payload.tax_year),
        status: Set(0),
        ..Default::default()
    }.insert(&transaction).await?;

    transaction.commit().await?;

    Ok(Json(json!({"id": appointment.id})))
}
use axum::{
    Json, Router,
    routing::{post, get, delete}
};
use axum::extract::{Path, State};
use sea_orm::{
    ActiveModelBehavior, ActiveModelTrait, EntityTrait, ModelTrait, Set, ColumnTrait, QueryFilter
};
use sea_orm::prelude::Date;
use sea_orm::sea_query::prelude::NaiveTime;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use crate::structs::{
    AppState, AuthenticatedCoordinator,
    error::AppError
};
use crate::util::{get_coordinator_locations, parse_time};
use crate::entities::location as Location;
use crate::entities::time_block as TimeBlock;
use crate::entities::exception as Exception;

pub fn locations_routes() -> Router<AppState> {
    Router::new()
        .route("/", get(get_locations))
        .route("/", post(new_location))
        .route("/{id}", get(get_location))
        .route("/{id}", delete(delete_location))
        .route("/count", get(get_locations_count))

        .route("/{id}/timeblocks", post(new_time_block))
        .route("/{id}/timeblocks/{id}", delete(delete_time_block))
        .route("/{id}/exceptions", post(new_exception))
        .route("/{id}/exceptions/{id}", delete(delete_exception))
}

#[derive(Deserialize)]
pub struct LocationRequest {
    name: String,
    capacity: i64,
    zip_code: String,
}

#[derive(Serialize)]
pub struct BulkLocationResponse {
    pub id: i64,
    pub name: String,
    pub capacity: i64,
    pub zip_code: String,
}

#[derive(Serialize)]
pub struct TimeBlockResponse {
    pub id: i64,
    pub start_time: NaiveTime,
    pub end_time: NaiveTime,
    pub day_of_week: i16,
    pub start_day: Option<Date>,
    pub end_day: Option<Date>,
    pub tax_year: Option<i64>,
}

#[derive(Serialize)]
pub struct ExceptionResponse {
    pub id: i64,
    pub day: Date,
    pub start_time: NaiveTime,
    pub end_time: NaiveTime,
    pub closed: bool,
    pub capacity: i64,
}

#[derive(Serialize)]
pub struct LocationResponse {
    pub id: i64,
    pub name: String,
    pub capacity: i64,
    pub zip_code: String,
    pub time_blocks: Vec<TimeBlockResponse>,
    pub exceptions: Vec<ExceptionResponse>,
}

#[derive(Deserialize)]
pub struct TimeBlockRequest {
    day_of_week: i16,
    start_time: String,
    end_time: String,
    start_day: Option<Date>,
    end_day: Option<Date>,
    tax_year: Option<i64>
}

#[derive(Deserialize)]
pub struct ExceptionRequest {
    day: Date,
    start_time: String,
    end_time: String,
    closed: bool,
    capacity: Option<i64>
}

pub async fn get_location(
    State(state): State<AppState>,
    Path(id): Path<i32>
) -> Result<Json<Value>, AppError> {
    let location = Location::Entity::find_by_id(id)
        .one(&state.db).await?
        .ok_or(AppError::NotFound)?;

    let time_blocks = location
        .find_related(TimeBlock::Entity)
        .all(&state.db)
        .await?;

    let exceptions = location
        .find_related(Exception::Entity)
        .all(&state.db)
        .await?;

    Ok(Json(json!(
        LocationResponse {
            id: location.id,
            name: location.name,
            capacity: location.capacity,
            zip_code: location.zip_code,
            time_blocks: time_blocks.into_iter().map(|time_block| TimeBlockResponse {
                id: time_block.id,
                start_time: time_block.start_time,
                end_time: time_block.end_time,
                day_of_week: time_block.day_of_week,
                start_day: time_block.start_day,
                end_day: time_block.end_day,
                tax_year: time_block.tax_year
            }).collect(),
            exceptions: exceptions.into_iter().map(|exception| ExceptionResponse {
                id: exception.id,
                day: exception.day,
                start_time: exception.start_time,
                end_time: exception.end_time,
                closed: exception.closed,
                capacity: exception.capacity
            }).collect()
        }
    )))
}

pub async fn get_locations(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator
) -> Result<Json<Value>, AppError> {
    let avail_locations = get_coordinator_locations(&state, &coordinator).await?;

    let locations_dto: Vec<BulkLocationResponse> = avail_locations.into_iter().map(|location| BulkLocationResponse {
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
    let avail_locations = get_coordinator_locations(&state, &coordinator).await?;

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

pub async fn new_time_block(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator,
    Path(id): Path<i32>,
    Json(payload): Json<TimeBlockRequest>,
) -> Result<Json<Value>, AppError> {
    let allowed_locations = get_coordinator_locations(&state, &coordinator).await?;
    let location = allowed_locations.into_iter()
        .find(|location| location.id == id as i64).ok_or(AppError::Forbidden)?;

    let start_time = parse_time(payload.start_time.as_str())?;
    let end_time = parse_time(payload.end_time.as_str())?;
    if end_time <= start_time {
        return Err(AppError::BadRequest);
    }

    let new_time_block = TimeBlock::ActiveModel {
        location_id: Set(location.id),
        day_of_week: Set(payload.day_of_week),
        start_time: Set(start_time),
        end_time: Set(end_time),
        start_day: Set(payload.start_day),
        end_day: Set(payload.end_day),
        tax_year: Set(payload.tax_year),
        ..Default::default()
    }.insert(&state.db).await?;

    Ok(Json(json!({
        "id": new_time_block.id,
        "start_time": new_time_block.start_time,
        "end_time": new_time_block.end_time,
        "day_of_week": new_time_block.day_of_week,
        "start_day": new_time_block.start_day,
        "end_day": new_time_block.end_day,
        "tax_year": new_time_block.tax_year
    })))
}

pub async fn delete_time_block(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator,
    Path((location_id, time_block_id)): Path<(i64, i64)>,
) -> Result<Json<Value>, AppError> {
    let allowed_locations = get_coordinator_locations(&state, &coordinator).await?;
    allowed_locations.into_iter()
        .find(|location| location.id == location_id)
        .ok_or(AppError::Forbidden)?;

    let delete_response = TimeBlock::Entity::delete_many()
        .filter(TimeBlock::Column::Id.eq(time_block_id))
        .filter(TimeBlock::Column::LocationId.eq(location_id))
        .exec(&state.db).await?;

    Ok(Json(json!({
        "id": match delete_response.rows_affected {
            1 => time_block_id,
            _ => 0
        }
    })))
}

pub async fn new_exception(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator,
    Path(id): Path<i32>,
    Json(payload): Json<ExceptionRequest>,
) -> Result<Json<Value>, AppError> {
    let allowed_locations = get_coordinator_locations(&state, &coordinator).await?;
    let location = allowed_locations.into_iter()
        .find(|location| location.id == id as i64).ok_or(AppError::Forbidden)?;

    let start_time = parse_time(payload.start_time.as_str())?;
    let end_time = parse_time(payload.end_time.as_str())?;
    if end_time <= start_time {
        return Err(AppError::BadRequest);
    }

    let new_exception = Exception::ActiveModel {
        location_id: Set(location.id),
        day: Set(payload.day),
        start_time: Set(start_time),
        end_time: Set(end_time),
        closed: Set(payload.closed),
        capacity: Set(payload.capacity.unwrap_or(location.capacity)),
        ..Default::default()
    }.insert(&state.db).await?;

    Ok(Json(json!({
        "id": new_exception.id,
        "location_id": new_exception.location_id,
        "day": new_exception.day,
        "start_time": new_exception.start_time,
        "end_time": new_exception.end_time,
        "closed": new_exception.closed,
        "capacity": new_exception.capacity
    })))
}

pub async fn delete_exception(
    State(state): State<AppState>,
    AuthenticatedCoordinator(coordinator): AuthenticatedCoordinator,
    Path((location_id, exception_id)): Path<(i64, i64)>,
) -> Result<Json<Value>, AppError> {
    let allowed_locations = get_coordinator_locations(&state, &coordinator).await?;
    allowed_locations.into_iter()
        .find(|location| location.id == location_id as i64)
        .ok_or(AppError::Forbidden)?;

    let delete_response = Exception::Entity::delete_many()
        .filter(Exception::Column::Id.eq(exception_id))
        .filter(Exception::Column::LocationId.eq(location_id))
        .exec(&state.db).await?;

    Ok(Json(json!({
        "id": match delete_response.rows_affected {
             1 => exception_id,
            _ => 0
        }
    })))
}
use std::collections::HashSet;
use axum::extract::{Query, State};
use axum::{Json, Router};
use axum::routing::get;
use serde::{Deserialize, Serialize};
use crate::structs::AppState;
use chrono::{Datelike, NaiveDate, NaiveTime};
use sea_orm::{EntityTrait, ColumnTrait, QueryFilter, ModelTrait, PaginatorTrait, TransactionTrait, ConnectionTrait};
use serde_json::{json, Value};
use crate::structs::error::AppError;
use crate::entities::{
    time_block as TimeBlock,
    exception as Exception,
    location as Location,
    appointment as Appointment
};
use crate::util::get_current_tax_year;

pub fn availability_routes() -> Router<AppState> {
    Router::new()
        .route("/", get(get_available_locations))
        .route("/slots", get(get_available_slots))
        .route("/peek", get(peek_by_month))
}

#[derive(Deserialize)]
pub struct DateQuery {
    date: String,
}

#[derive(Serialize)]
pub struct PeekResponse {
    pub available_dates: Vec<String>
}

#[derive(Serialize)]
pub struct AvailableLocationResponse {
    pub id: i64,
    pub name: String,
    pub zip_code: String
}

#[derive(Deserialize)]
pub struct SlotsQuery {
    pub location_id: i64,
    pub date: String
}

#[derive(Serialize)]
pub struct AvailableTimeBlockResponse {
    pub id: i64,
    pub start_time: NaiveTime,
    pub end_time: NaiveTime,
    pub max_capacity: i64,
    pub booked_count: u64,
    pub remaining_capacity: i64
}

fn days_in_month(year: i32, month: u32) -> Result<u32, AppError> {
    let (next_year, next_month) = if month == 12 {
        (year + 1, 1)
    } else {
        (year, month + 1)
    };

    let days = NaiveDate::from_ymd_opt(next_year, next_month, 1)
        .ok_or(AppError::BadRequest)?
        .pred_opt()
        .ok_or(AppError::BadRequest)?
        .day();

    Ok(days)
}

pub fn is_time_block_active_on_date(time_block: &TimeBlock::Model, date: NaiveDate, exceptions: &[Exception::Model]) -> bool {
    let weekday = date.weekday().num_days_from_sunday();
    if time_block.day_of_week != weekday as i16 {
        return false;
    }

    let in_date_range = if let Some(tax_year) = time_block.tax_year {
        if get_current_tax_year(date) as i64 != tax_year + 1 {
            return false;
        }

        let after_start = time_block.start_day
            .map_or(true, |start| date >= start);
        let before_end = time_block.end_day
            .map_or(true, |end| date <= end);
        after_start && before_end
    } else {
        match (time_block.start_day, time_block.end_day) {
            (None, None) => true,
            (Some(start), None) => date >= start.with_year(date.year()).unwrap_or(start),
            (None, Some(end)) => date <= end.with_year(date.year()).unwrap_or(end),
            (Some(start), Some(end)) => {
                let start = start.with_year(date.year()).unwrap_or(start);
                let end = end.with_year(date.year()).unwrap_or(end);
                if end < start {
                    date >= start || date <= end
                } else {
                    date >= start && date <= end
                }
            }
        }
    };

    if !in_date_range {
        return false;
    }

    let blocked_by_exception = exceptions
        .iter()
        .any(|exception| {
            if exception.location_id != time_block.location_id || exception.day != date {
                return false;
            }

            let overlaps_block =
                exception.start_time < time_block.end_time
                    && time_block.start_time < exception.end_time;

            overlaps_block && (exception.closed || exception.capacity == 0)
        });


    !blocked_by_exception
}

pub async fn peek_by_month(
    State(state): State<AppState>,
    Query(query): Query<DateQuery>
) -> Result<Json<PeekResponse>, AppError> {
    let first_date = NaiveDate::parse_from_str(&format!("{}-01", query.date), "%Y-%m-%d")
        .map_err(|_| AppError::BadRequest)?;

    let year = first_date.year();
    let month = first_date.month();
    let total_days = days_in_month(year, month)
        .map_err(|_| AppError::BadRequest)?;
    let last_date = NaiveDate::from_ymd_opt(year, month, total_days)
        .ok_or(AppError::BadRequest)?;

    let all_time_blocks = TimeBlock::Entity::find()
        .all(&state.db).await?;
    let month_exceptions = Exception::Entity::find()
        .filter(Exception::Column::Day.gte(first_date))
        .filter(Exception::Column::Day.lte(last_date))
        .all(&state.db).await?;

    let mut available_dates = Vec::new();
    for day in 1..=total_days {
        if let Some(date) = NaiveDate::from_ymd_opt(year, month, day) {
            if all_time_blocks
                .iter()
                .any(|time_block| is_time_block_active_on_date(time_block, date, month_exceptions.as_slice())) {
                    available_dates.push(date.format("%Y-%m-%d").to_string());
            }
        }
    }

    Ok(Json(PeekResponse { available_dates }))
}

pub async fn get_available_locations(
    State(state): State<AppState>,
    Query(query): Query<DateQuery>
) -> Result<Json<Value>, AppError> {
    let date = NaiveDate::parse_from_str(&query.date, "%Y-%m-%d")
        .map_err(|_| AppError::BadRequest)?;

    let all_time_blocks = TimeBlock::Entity::find()
        .all(&state.db).await?;
    let day_exceptions = Exception::Entity::find()
        .filter(Exception::Column::Day.eq(date))
        .all(&state.db).await?;

    let active_location_ids: HashSet<i64> = all_time_blocks.iter()
        .filter(|time_block| is_time_block_active_on_date(time_block, date, day_exceptions.as_slice()))
        .map(|time_block| time_block.location_id)
        .collect();

    if active_location_ids.is_empty() {
        return Ok(Json(json!({"locations": Vec::<AvailableLocationResponse>::new()})));
    }

    let locations = Location::Entity::find()
        .filter(Location::Column::Id.is_in(active_location_ids))
        .all(&state.db).await?;

    let response: Vec<AvailableLocationResponse> = locations
        .into_iter()
        .map(|location| AvailableLocationResponse {
            id: location.id,
            name: location.name,
            zip_code: location.zip_code,
        }).collect();

    Ok(Json(json!({
        "locations": response
    })))
}

pub async fn get_available_slots_calc<C: ConnectionTrait>(
    date: NaiveDate,
    location: &Location::Model,
    time_block: &TimeBlock::Model,
    overlapping_exception: Option<&Exception::Model>,
    db: &C,
) -> Result<(i64, u64, i64), AppError> {
    let max_capacity = overlapping_exception
        .map(|exception| exception.capacity)
        .unwrap_or(location.capacity);

    let booked_count = Appointment::Entity::find()
        .filter(Appointment::Column::TimeBlockId.eq(time_block.id))
        .filter(Appointment::Column::Date.eq(date))
        .filter(Appointment::Column::Status.eq(0))
        .count(db)
        .await?;

    let remaining_capacity = max_capacity - (booked_count as i64);

    Ok((max_capacity, booked_count, remaining_capacity))
}

pub async fn get_overlapping_exception(time_block: &TimeBlock::Model, day_exceptions: &[Exception::Model]) -> Option<Exception::Model> {
    day_exceptions.iter().find(|exception| {
        !exception.closed
            && exception.start_time < time_block.end_time
            && time_block.start_time < exception.end_time
    }).cloned()
}

pub async fn get_available_slots(
    State(state): State<AppState>,
    Query(query): Query<SlotsQuery>
) -> Result<Json<Value>, AppError> {
    let date = NaiveDate::parse_from_str(&query.date, "%Y-%m-%d")
        .map_err(|_| AppError::BadRequest)?;

    let location = Location::Entity::find_by_id(query.location_id)
        .one(&state.db).await?
        .ok_or(AppError::NotFound)?;

    let time_blocks = location
        .find_related(TimeBlock::Entity)
        .all(&state.db)
        .await?;

    let day_exceptions = Exception::Entity::find()
        .filter(Exception::Column::LocationId.eq(location.id))
        .filter(Exception::Column::Day.eq(date))
        .all(&state.db).await?;

    let mut available_slots: Vec<AvailableTimeBlockResponse> = Vec::new();

    for time_block in time_blocks {
        if !is_time_block_active_on_date(&time_block, date, day_exceptions.as_slice()) {
            continue;
        }

        let overlapping_exception =
            get_overlapping_exception(&time_block, day_exceptions.as_slice()).await;

        let (max_capacity, booked_count, remaining_capacity) =
            get_available_slots_calc(date, &location, &time_block, overlapping_exception.as_ref(), &state.db)
                .await?;

        if remaining_capacity > 0 {
            available_slots.push(AvailableTimeBlockResponse {
                id: time_block.id,
                start_time: time_block.start_time,
                end_time: time_block.end_time,
                max_capacity,
                booked_count,
                remaining_capacity
            });
        }
    }

    available_slots.sort_by_key(|slot| slot.start_time);

    Ok(Json(json!({"slots": available_slots})))
}
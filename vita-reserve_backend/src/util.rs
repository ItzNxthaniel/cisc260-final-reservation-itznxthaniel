use chrono::{Datelike, NaiveDate};
use migration::JoinType;
use sea_orm::{EntityTrait, QuerySelect, RelationTrait, QueryFilter, ColumnTrait};
use sea_orm::sea_query::prelude::NaiveTime;
use crate::entities::{
    location as Location,
    site_coordinator_location as SiteCoordinatorLocation,
    site_coordinator as Coordinator,
};
use crate::structs::{AppState, error::AppError };

pub async fn get_coordinator_locations(
    state: &AppState,
    coordinator: &Coordinator::Model
) -> Result<Vec<Location::Model>, AppError> {
    if coordinator.all_locations {
        return Ok(Location::Entity::find().all(&state.db).await?);
    }

    Ok(Location::Entity::find()
        .join(JoinType::InnerJoin, Location::Relation::SiteCoordinatorLocation.def())
        .filter(SiteCoordinatorLocation::Column::SiteCoordinatorDiscordId.eq(coordinator.discord_id.clone()))
        .all(&state.db)
        .await?
    )
}

pub fn parse_time(input: &str) -> Result<NaiveTime, AppError> {
    let trimmed = input.trim();
    
    NaiveTime::parse_from_str(trimmed, "%I:%M %p")
        .or_else(|_| NaiveTime::parse_from_str(trimmed, "%H:%M"))
        .map_err(|_| AppError::BadRequest)
}

pub fn get_current_tax_year(date: NaiveDate) -> i32 {
    if date.month() < 4 || (date.month() == 4 && date.day() <= 15) {
        return date.year() - 1;
    }

    date.year()
}
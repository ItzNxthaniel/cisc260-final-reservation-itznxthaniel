use migration::JoinType;
use sea_orm::{EntityTrait, QuerySelect, RelationTrait, QueryFilter, ColumnTrait};
use crate::entities::{
    location as Location,
    site_coordinator_location as SiteCoordinatorLocation,
    site_coordinator as Coordinator,
};
use crate::structs::{AppState, AuthenticatedCoordinator};
use crate::structs::error::AppError;
pub async fn get_coordinator_locations(
    state: &AppState,
    coordinator: Coordinator::Model
) -> Result<Vec<Location::Model>, AppError> {
    if coordinator.all_locations {
        return Ok(Location::Entity::find().all(&state.db).await?);
    }

    Ok(Location::Entity::find()
        .join(JoinType::InnerJoin, Location::Relation::SiteCoordinatorLocation.def())
        .filter(SiteCoordinatorLocation::Column::SiteCoordinatorDiscordId.eq(coordinator.discord_id))
        .all(&state.db)
        .await?
    )
}
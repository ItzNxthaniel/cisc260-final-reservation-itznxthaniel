use sea_orm_migration::{prelude::*, schema::*};

pub struct Migration;

impl MigrationName for Migration {
    fn name(&self) -> &str {
        "m20261202_142827_add_site_coordinators"
    }
}

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.create_table(
            Table::create()
                .table(SiteCoordinator::Table)
                .if_not_exists()
                .col(big_integer(SiteCoordinator::DiscordId).not_null().primary_key())
                .col(string(SiteCoordinator::Email).not_null())
                .col(boolean(SiteCoordinator::AllLocations).not_null().default(false))
                .to_owned()
        ).await?;

        manager.create_table(
            Table::create()
                .table(SiteCoordinatorLocation::Table)
                .if_not_exists()
                .col(big_integer(SiteCoordinatorLocation::SiteCoordinatorDiscordId).not_null())
                .col(big_integer(SiteCoordinatorLocation::LocationId).not_null())
                .primary_key(
                    Index::create()
                        .col(SiteCoordinatorLocation::SiteCoordinatorDiscordId)
                        .col(SiteCoordinatorLocation::LocationId)
                )
                .foreign_key(
                    ForeignKey::create()
                        .name("fk-coord_loc-coordinator_id")
                        .from(SiteCoordinatorLocation::Table, SiteCoordinatorLocation::SiteCoordinatorDiscordId)
                        .to(SiteCoordinator::Table, SiteCoordinator::DiscordId)
                        .on_delete(ForeignKeyAction::Cascade)
                        .on_update(ForeignKeyAction::Cascade)
                )
                .foreign_key(
                    ForeignKey::create()
                        .name("fk-coord_loc-location_id")
                        .from(SiteCoordinatorLocation::Table, SiteCoordinatorLocation::LocationId)
                        .to(Location::Table, Location::Id)
                        .on_delete(ForeignKeyAction::Cascade)
                        .on_update(ForeignKeyAction::Cascade)
                )
                .to_owned()
        ).await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(
            Table::drop()
                .table(SiteCoordinatorLocation::Table)
                .if_exists()
                .to_owned()
        ).await?;

        manager.drop_table(
            Table::drop()
                .table(SiteCoordinator::Table)
                .if_exists()
                .to_owned()
        ).await?;

        Ok(())
    }
}

#[derive(DeriveIden)]
enum SiteCoordinator {
    Table,
    DiscordId,
    Email,
    AllLocations
}

#[derive(DeriveIden)]
enum SiteCoordinatorLocation {
    Table,
    SiteCoordinatorDiscordId,
    LocationId,
}

#[derive(DeriveIden)]
enum Location {
    Table,
    Id
}
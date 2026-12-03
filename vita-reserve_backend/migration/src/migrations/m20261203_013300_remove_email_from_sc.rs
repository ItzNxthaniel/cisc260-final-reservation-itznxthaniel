use sea_orm_migration::{prelude::*, schema::*};

pub struct Migration;

impl MigrationName for Migration {
    fn name(&self) -> &str {
        "m20261203_013300_remove_email_from_sc"
    }
}

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        if manager.has_column("site_coordinator", "email").await? {
            manager.alter_table(
                Table::alter()
                    .table(SiteCoordinator::Table)
                    .drop_column(SiteCoordinator::Email)
                    .to_owned()
            ).await?;
        }

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        if !manager.has_column("site_coordinator", "email").await? {
            manager.alter_table(
                Table::alter()
                    .table(SiteCoordinator::Table)
                    .add_column(string(SiteCoordinator::Email).not_null().default(""))
                    .to_owned()
            ).await?;
        }

        Ok(())
    }
}

#[derive(DeriveIden)]
enum SiteCoordinator {
    Table,
    Email
}
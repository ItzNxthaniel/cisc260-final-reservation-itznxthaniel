use sea_orm_migration::{prelude::*, schema::*};

pub struct Migration;

impl MigrationName for Migration {
    fn name(&self) -> &str {
        "m20261204_165041_add_zip_to_location"
    }
}

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        if !manager.has_column("location", "zip_code").await? {
            manager.alter_table(
                Table::alter()
                    .table(Location::Table)
                    .add_column(string(Location::ZipCode).not_null())
                    .to_owned()
            ).await?;
        }
        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        if manager.has_column("location", "zip_code").await? {
            manager.alter_table(
                Table::alter()
                    .table(Location::Table)
                    .drop_column(Location::ZipCode)
                    .to_owned()
            ).await?;
        }

        Ok(())
    }
}

#[derive(DeriveIden)]
enum Location {
    Table,
    ZipCode
}
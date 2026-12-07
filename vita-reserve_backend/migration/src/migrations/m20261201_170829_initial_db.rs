use sea_orm_migration::{prelude::*, schema::*};

pub struct Migration;

impl MigrationName for Migration {
    fn name(&self) -> &str {
        "m20261201_170829_initial_db"
    }
}

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.create_table(
            Table::create()
                .table(Household::Table)
                .if_not_exists()
                .col(pk_auto(Household::Id))
                .col(string(Household::LastName).not_null())
                .col(string(Household::PhoneNumber).not_null())
                .col(string(Household::ZipCode).not_null())
                .to_owned()
        ).await?;

        manager.create_index(
            Index::create()
                .unique()
                .name("idx-household-identifier")
                .table(Household::Table)
                .col(Household::LastName)
                .col(Household::PhoneNumber)
                .col(Household::ZipCode)
                .to_owned()
        ).await?;

        manager.create_table(
            Table::create()
                .table(Location::Table)
                .if_not_exists()
                .col(pk_auto(Location::Id))
                .col(string(Location::Name).not_null())
                .col(integer(Location::Capacity).not_null())
                .to_owned()
        ).await?;

        manager.create_table(
            Table::create()
                .table(Client::Table)
                .if_not_exists()
                .col(pk_auto(Client::Id))
                .col(integer(Client::HouseholdId).not_null())
                .col(string(Client::FirstName).not_null())
                .foreign_key(
                    ForeignKey::create()
                        .name("fk-client-household_id")
                        .from(Client::Table, Client::HouseholdId)
                        .to(Household::Table, Household::Id)
                        .on_delete(ForeignKeyAction::Cascade)
                        .on_update(ForeignKeyAction::Cascade)
                ).to_owned()
        ).await?;

        manager.create_table(
            Table::create()
                .table(TimeBlock::Table)
                .if_not_exists()
                .col(pk_auto(TimeBlock::Id))
                .col(integer(TimeBlock::LocationId).not_null())
                .col(time(TimeBlock::StartTime).not_null())
                .col(time(TimeBlock::EndTime).not_null())
                .col(small_integer(TimeBlock::DayOfWeek).not_null())
                .col(date(TimeBlock::StartDay).null())
                .col(date(TimeBlock::EndDay).null())
                .col(integer(TimeBlock::TaxYear).null())
                .foreign_key(
                    ForeignKey::create()
                        .name("fk-time_block-location_id")
                        .from(TimeBlock::Table, TimeBlock::LocationId)
                        .to(Location::Table, Location::Id)
                        .on_delete(ForeignKeyAction::Cascade)
                        .on_update(ForeignKeyAction::Cascade)
                )
                .to_owned()
        ).await?;

        manager.create_index(
            Index::create()
                .unique()
                .name("idx-time_block-unique_slots")
                .table(TimeBlock::Table)
                .col(TimeBlock::LocationId)
                .col(TimeBlock::TaxYear)
                .col(TimeBlock::DayOfWeek)
                .col(TimeBlock::StartTime)
                .col(TimeBlock::EndTime)
                .to_owned()
        ).await?;

        manager.create_table(
            Table::create()
                .table(Exception::Table)
                .if_not_exists()
                .col(pk_auto(Exception::Id))
                .col(integer(Exception::LocationId).not_null())
                .col(date(Exception::Day).not_null())
                .col(time(Exception::StartTime).not_null())
                .col(time(Exception::EndTime).not_null())
                .col(boolean(Exception::Closed).not_null().default(false))
                .col(integer(Exception::Capacity))
                .foreign_key(
                    ForeignKey::create()
                        .name("fk-exception-location_id")
                        .from(Exception::Table, Exception::LocationId)
                        .to(Location::Table, Location::Id)
                        .on_delete(ForeignKeyAction::Cascade)
                        .on_update(ForeignKeyAction::Cascade)
                )
                .to_owned()
        ).await?;

        manager.create_index(
            Index::create()
                .unique()
                .name("idx-exception-location_day")
                .table(Exception::Table)
                .col(Exception::LocationId)
                .col(Exception::Day)
                .to_owned()
        ).await?;

        manager.create_table(
            Table::create()
                .table(Appointment::Table)
                .if_not_exists()
                .col(pk_auto(Appointment::Id))
                .col(integer(Appointment::TimeBlockId).not_null())
                .col(integer(Appointment::HouseholdId).not_null())
                .col(date(Appointment::Date).not_null())
                .col(integer(Appointment::TaxYear).not_null())
                .col(integer(Appointment::Status).not_null().default(0))
                .foreign_key(
                    ForeignKey::create()
                        .name("fk-appointment-timeblock")
                        .from(Appointment::Table, Appointment::TimeBlockId)
                        .to(TimeBlock::Table, TimeBlock::Id)
                        .on_delete(ForeignKeyAction::Cascade)
                        .on_update(ForeignKeyAction::Cascade)
                )
                .foreign_key(
                    ForeignKey::create()
                        .name("fk-appointment-household")
                        .from(Appointment::Table, Appointment::HouseholdId)
                        .to(Household::Table, Household::Id)
                        .on_delete(ForeignKeyAction::Cascade)
                        .on_update(ForeignKeyAction::Cascade)
                )
                .to_owned()
        ).await?;

        manager.create_index(
            Index::create()
                .name("idx-appointment-slot")
                .table(Appointment::Table)
                .col(Appointment::TimeBlockId)
                .col(Appointment::Date)
                .col(Appointment::Status)
                .to_owned()
        ).await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(
            Table::drop()
                .table(Appointment::Table)
                .if_exists()
                .to_owned()
        ).await?;

        manager.drop_table(
            Table::drop()
                .table(Exception::Table)
                .if_exists()
                .to_owned()
        ).await?;

        manager.drop_table(
            Table::drop()
                .table(TimeBlock::Table)
                .if_exists()
                .to_owned()
        ).await?;

        manager.drop_table(
            Table::drop()
                .table(Client::Table)
                .if_exists()
                .to_owned()
        ).await?;

        manager.drop_table(
            Table::drop()
                .table(Location::Table)
                .if_exists()
                .to_owned()
        ).await?;

        manager.drop_table(
            Table::drop()
                .table(Household::Table)
                .if_exists()
                .to_owned()
        ).await?;

        Ok(())
    }
}

#[derive(DeriveIden)]
enum Household {
    Table,
    Id,
    LastName,
    PhoneNumber,
    ZipCode
}

#[derive(DeriveIden)]
enum Location {
    Table,
    Id,
    Name,
    Capacity
}

#[derive(DeriveIden)]
enum Client {
    Table,
    Id,
    HouseholdId,
    FirstName
}

#[derive(DeriveIden)]
enum TimeBlock {
    Table,
    Id,
    LocationId,
    StartTime,
    EndTime,
    StartDay,
    EndDay,
    TaxYear,
    DayOfWeek
}

#[derive(DeriveIden)]
enum Exception {
    Table,
    Id,
    LocationId,
    Day,
    StartTime,
    EndTime,
    Closed,
    Capacity
}

#[derive(DeriveIden)]
enum Appointment {
    Table,
    Id,
    TimeBlockId,
    HouseholdId,
    Date,
    TaxYear,
    Status
}
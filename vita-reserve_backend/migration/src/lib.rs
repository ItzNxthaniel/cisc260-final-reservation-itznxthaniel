mod migrations;

use migrations::*;
pub use sea_orm_migration::prelude::*;

pub struct Migrator;

#[async_trait::async_trait]
impl MigratorTrait for Migrator {
    fn migrations() -> Vec<Box<dyn MigrationTrait>> {
        vec![
            Box::new(m20261201_170829_initial_db::Migration),
            Box::new(m20261202_142827_add_site_coordinators::Migration),
            Box::new(m20261203_003650_add_name_to_sc::Migration),
            Box::new(m20261203_013300_remove_email_from_sc::Migration),
            Box::new(m20261204_165041_add_zip_to_location::Migration),
        ]
    }
}

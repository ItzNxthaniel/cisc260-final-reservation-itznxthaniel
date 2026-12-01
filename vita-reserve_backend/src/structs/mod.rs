pub mod config;

use sea_orm::DatabaseConnection;
pub use config::Config;

#[derive(Clone)]
pub struct AppState {
    pub db: DatabaseConnection,
    pub config: Config
}
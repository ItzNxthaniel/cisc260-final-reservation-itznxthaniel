pub mod config;
pub mod error;
pub mod db;
pub mod authenticated_coordinator;

pub use config::Config;
pub use authenticated_coordinator::AuthenticatedCoordinator;
use sea_orm::DatabaseConnection;

#[derive(Clone)]
pub struct AppState {
    pub db: DatabaseConnection,
    pub config: Config
}
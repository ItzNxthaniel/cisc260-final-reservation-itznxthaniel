pub mod config;
pub mod error;

use sea_orm::DatabaseConnection;
pub use error::AppError;
pub use config::Config;

#[derive(Clone)]
pub struct AppState {
    pub db: DatabaseConnection,
    pub config: Config
}
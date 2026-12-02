mod routes;
mod structs;
mod database;
mod entities;

use axum::{
    Router,
    routing::{
        get
    }
};
use sea_orm::DatabaseConnection;
use structs::{Config, AppState};
use database::db;

#[tokio::main]
async fn main() {
    let config = Config::new();

    let db: DatabaseConnection = db::establish_connection(config.get_database_url().as_str())
        .await
        .expect("Could not connect to the database.");

    let state = AppState { db, config };

    let app = Router::new()
        .route("/", get(routes::ping))
        .route("/screen", get(routes::screen))
        .nest("/auth", routes::auth::create_router())
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:8080").await
        .expect("Failed to bind to port");

    axum::serve(listener, app).await
        .expect("Failed to serve API");
}

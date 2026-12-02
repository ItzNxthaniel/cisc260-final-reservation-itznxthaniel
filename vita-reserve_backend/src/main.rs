mod routes;
mod structs;
mod database;
mod entities;

use axum::{
    Router,
    http::Method,
    routing::{
        get,
        post
    }
};
use sea_orm::DatabaseConnection;
use tower_http::cors::CorsLayer;
use structs::{Config, AppState};
use database::db;

#[tokio::main]
async fn main() {
    let config = Config::new();

    let db: DatabaseConnection = db::establish_connection(config.get_database_url().as_str())
        .await
        .expect("Could not connect to the database.");

    let state = AppState { db, config };

    let cors = CorsLayer::new()
        .allow_origin("http://127.0.0.1:8081".parse::<axum::http::HeaderValue>().unwrap())
        .allow_credentials(true)
        .allow_methods([Method::GET, Method::POST, Method::PUT, Method::DELETE]);

    let app = Router::new()
        .route("/", get(|| async { "The API is alive and well." }))
        .route("/screen", post(routes::screen))
        .nest("/auth", routes::auth::create_router())
        .layer(cors)
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:8080").await
        .expect("Failed to bind to port");

    axum::serve(listener, app).await
        .expect("Failed to serve API");
}

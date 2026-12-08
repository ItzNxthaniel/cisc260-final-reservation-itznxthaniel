mod routes;
mod structs;
mod entities;
mod util;

use axum::{
    Router,
    http::Method,
    routing::{get, post},
};
use sea_orm::DatabaseConnection;
use tower_http::cors::CorsLayer;

use structs::{
    db, AppState, Config
};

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

    let api_url = state.config.get_url("api");

    let app = Router::new()
        // Public Routes
        .route("/", get(|| async { "The API is alive and well." }))
        .nest("/auth", routes::auth::auth_routes())
        .route("/screen", post(routes::screen))
        // Protected Routes
        .route("/@me", get(routes::get_me))
        .nest("/locations", routes::locations::locations_routes())
        .nest("/coordinators", routes::coordinators::coordinators_routes())
        .nest("/appointments", routes::appointments::appointments_routes())
        .nest("/availability", routes::availability::availability_routes())
        .layer(cors)
        .with_state(state);

    let listener = tokio::net::TcpListener::bind(&api_url.replace("http://", "")).await
        .expect("Failed to bind to port");

    println!("API is running on: {}", api_url);
    axum::serve(listener, app).await
        .expect("Failed to serve API");
}

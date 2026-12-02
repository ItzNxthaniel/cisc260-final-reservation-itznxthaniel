use axum::{
    routing::get,
    Json,
    Router
};
use serde_json::{Value, json};
use crate::structs::AppState;

pub fn create_router() -> Router<AppState> {
    Router::new()
        .route("/login", get(login))
        .route("/logout", get(logout))
        .route("/callback", get(callback))
}

pub async fn login() -> Json<Value> {
    Json(json!({}))
}

pub async fn logout() -> Json<Value> {
    Json(json!({}))
}

pub async fn callback() -> Json<Value> {
    Json(json!({}))
}
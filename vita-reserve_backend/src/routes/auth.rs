use axum::{
    routing::get,
    extract::{State, Query},
    response::Redirect,
    Json, Router
};
use axum_extra::extract::CookieJar;
use serde::Deserialize;
use serde_json::{Value, json};
use crate::structs::{AppError, AppState};

#[derive(Deserialize)]
pub struct AuthCallbackQuery {
    pub code: String
}

pub fn create_router() -> Router<AppState> {
    Router::new()
        .route("/login", get(login))
        .route("/logout", get(logout))
        .route("/callback", get(callback))
}

pub async fn login(
    State(state): State<AppState>,
) -> Redirect {
    let client_id = &state.config.discord.client_id;
    let redirect_uri = format!(
        "{}://{}:{}/auth/callback",
        state.config.listeners.protocol,
        state.config.listeners.ip,
        state.config.listeners.api_port
    );

    let auth_url = format!(
        "https://discord.com/api/oauth2/authorize?client_id={}&redirect_uri={}&response_type=code&scope={}",
        client_id,
        urlencoding::encode(redirect_uri.as_str())
        state.config.discord.scopes.join("%20")
    );

    Redirect::temporary(&auth_url)
}

pub async fn callback(
    State(state): State<AppState>,
    jar: CookieJar,
    Query(query): Query<AuthCallbackQuery>
) -> Result<(CookieJar, Redirect), AppError> {
    Json(json!({}))
}

pub async fn logout() -> Json<Value> {
    Json(json!({}))
}
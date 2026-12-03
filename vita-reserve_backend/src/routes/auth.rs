use axum::{
    response::{IntoResponse, Redirect},
    extract::{Query, State},
    routing::get,
    Router
};
use axum_extra::extract::cookie::{CookieJar, Cookie, SameSite};
use jsonwebtoken::{encode, EncodingKey, Header};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use reqwest::Client;
use sea_orm::EntityTrait;
use time::{Duration, OffsetDateTime};

use crate::{
    structs::{
        AppState,
        error::{AppError, IseEnum}
    },
    entities::site_coordinator,

};

#[derive(Deserialize)]
pub struct AuthCallbackQuery {
    pub code: String,
    pub state: String
}

#[derive(Deserialize)]
struct DiscordTokenResponse {
    access_token: String,
}

#[derive(Deserialize)]
struct DiscordUserResponse {
    id: String,
    email: String,
}

#[derive(Serialize, Deserialize)]
pub struct CoordinatorClaims {
    pub sub: String,
    pub exp: usize,
}

pub fn auth_routes() -> Router<AppState> {
    Router::new()
        .route("/login", get(login))
        .route("/logout", get(logout))
        .route("/callback", get(callback))
}

pub async fn login(
    State(state): State<AppState>,
    jar: CookieJar,
) -> impl IntoResponse {
    let client_id: &String = &state.config.discord.client_id;
    let redirect_uri: String = format!(
        "{}/auth/callback",
        state.config.get_url("api")
    );

    let oauth_state: String = Uuid::new_v4().to_string();
    let scopes = state.config.discord.scopes.join(" ");

    let auth_url: String = format!(
        "https://discord.com/api/oauth2/authorize?client_id={}&redirect_uri={}&response_type=code&scope={}&state={}",
        client_id,
        urlencoding::encode(&redirect_uri),
        urlencoding::encode(&scopes),
        oauth_state
    );

    let state_cookie = Cookie::build(("oauth_state", oauth_state))
        .path("/")
        .http_only(true)
        .same_site(SameSite::Lax)
        .max_age(Duration::minutes(5))
        .build();

    (jar.add(state_cookie), Redirect::temporary(&auth_url))
}

pub async fn callback(
    State(state): State<AppState>,
    jar: CookieJar,
    Query(query): Query<AuthCallbackQuery>
) -> Result<(CookieJar, Redirect), AppError> {
    let stored_state = jar
        .get("oauth_state")
        .map(|cookie| cookie.value().to_string())
        .ok_or(AppError::Unauthorized)?;

    if stored_state != query.state {
        return Err(AppError::Unauthorized);
    }

    let client: Client = Client::new();
    let config = &state.config.discord;

    let redirect_uri = format!("{}/auth/callback", state.config.get_url("api"));

    let token_params = [
        ("client_id", config.client_id.as_str()),
        ("client_secret", config.client_secret.as_str()),
        ("grant_type", "authorization_code"),
        ("code", query.code.as_str()),
        ("redirect_uri", redirect_uri.as_str()),
    ];

    let token_response = client.post("https://discord.com/api/oauth2/token")
        .form(&token_params).send().await
        .map_err(|_| AppError::InternalServerError(IseEnum::Unknown))?;

    let token_data: DiscordTokenResponse = token_response.json().await
        .map_err(|_| AppError::InternalServerError(IseEnum::Unknown))?;

    let user_response = client.get("https://discord.com/api/users/@me")
        .bearer_auth(&token_data.access_token).send().await
        .map_err(|_| AppError::InternalServerError(IseEnum::Unknown))?;

    let discord_user: DiscordUserResponse = user_response.json().await
        .map_err(|_| AppError::InternalServerError(IseEnum::Unknown))?;

    site_coordinator::Entity::find_by_id(discord_user.id.clone())
        .one(&state.db).await
        .map_err(|_| AppError::InternalServerError(IseEnum::Unknown))?
        .ok_or(AppError::Unauthorized)?;

    let expiration = (OffsetDateTime::now_utc() + Duration::hours(24)).unix_timestamp() as usize;
    let claims = CoordinatorClaims {
        sub: discord_user.id,
        exp: expiration
    };

    let token = encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(state.config.jwt_secret.as_bytes()).expect("Invalid key")
    ).map_err(|_| AppError::InternalServerError(IseEnum::Unknown))?;

    let mut remove_cookie = Cookie::from("oauth_state");
    remove_cookie.set_path("/");

    let session_cookie = Cookie::build(("session", token))
        .path("/")
        .http_only(true)
        .same_site(SameSite::Lax)
        .max_age(Duration::hours(24))
        .build();


    let update_jar = jar
        .remove(remove_cookie)
        .add(session_cookie);

    let coordinator_uri = format!("{}/coordinator", state.config.get_url("main"));

    Ok((update_jar, Redirect::to(&coordinator_uri)))
}

pub async fn logout(
    State(state): State<AppState>,
    jar: CookieJar,
) -> (CookieJar, Redirect) {
    let mut removal = Cookie::from("session");
    removal.set_path("/");

    let updated_jar = jar.remove(removal);

    (updated_jar, Redirect::to(&state.config.get_url("main")))
}
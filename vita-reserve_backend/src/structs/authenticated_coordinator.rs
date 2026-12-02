use axum::extract::{FromRef, FromRequestParts};
use axum::http::request::Parts;
use axum_extra::extract::CookieJar;
use jsonwebtoken::{decode, DecodingKey, Validation};
use sea_orm::EntityTrait;
use serde::{Deserialize, Serialize};
use crate::entities::site_coordinator;
use crate::structs::AppState;
use crate::structs::error::{AppError, IseEnum};

#[derive(Debug, Serialize, Deserialize)]
pub struct CoordinatorClaims {
    pub sub: String,
    pub exp: usize,
}

pub struct AuthenticatedCoordinator(pub site_coordinator::Model);

impl<S> FromRequestParts<S> for AuthenticatedCoordinator
where
    AppState: FromRef<S>,
    S: Send + Sync
{
    type Rejection = AppError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let app_state = AppState::from_ref(state);

        let jar = CookieJar::from_headers(&parts.headers);
        let token = jar.get("session")
            .map(|cookie| cookie.value())
            .ok_or(AppError::Unauthorized)?;

        let token_data = decode::<CoordinatorClaims>(
            token,
            &DecodingKey::from_secret(app_state.config.jwt_secret.as_bytes()).expect("Invalid key"),
            &Validation::default()
        ).map_err(|_| AppError::Unauthorized)?;

        let coordinator = site_coordinator::Entity::find_by_id(token_data.claims.sub)
            .one(&app_state.db).await
            .map_err(|_| AppError::InternalServerError(IseEnum::Unknown))?
            .ok_or(AppError::Unauthorized)?;
        
        Ok(AuthenticatedCoordinator(coordinator))
    }
}
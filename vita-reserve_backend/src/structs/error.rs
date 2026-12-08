use axum::{
    http::StatusCode,
    response::{IntoResponse, Response},
    Json
};
use serde_json::json;

#[derive(Debug)]
pub enum IseEnum {
    Database(sea_orm::DbErr),
    Unknown,
}

#[derive(Debug)]
pub enum AppError {
    // 400 Errors
    BadRequest, // 400
    Unauthorized, // 401
    Forbidden, // 403
    NotFound, // 404
    MethodNotAllowed, //405
    NotAcceptable, // 406
    RequestTimeout, // 408
    Conflict(String), //409
    TooManyRequests, // 429

    // 500 Errors
    InternalServerError(IseEnum), // 500
    NotImplemented, // 501
    BadGateway, // 502
}

impl From<sea_orm::DbErr> for AppError {
    fn from(err: sea_orm::DbErr) -> Self {
        Self::InternalServerError(IseEnum::Database(err))
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, error_message) = match self {
            // 400 Errors
            AppError::BadRequest => (StatusCode::BAD_REQUEST, "Bad Request".to_string()),
            AppError::Unauthorized => (StatusCode::UNAUTHORIZED, "Unauthorized".to_string()),
            AppError::Forbidden => (StatusCode::FORBIDDEN, "Forbidden".to_string()),
            AppError::NotFound => (StatusCode::NOT_FOUND, "Not Found".to_string()),
            AppError::MethodNotAllowed => (StatusCode::METHOD_NOT_ALLOWED, "Method Not Allowed".to_string()),
            AppError::NotAcceptable => (StatusCode::NOT_ACCEPTABLE, "Not Acceptable".to_string()),
            AppError::RequestTimeout => (StatusCode::REQUEST_TIMEOUT, "Request Timeout".to_string()),
            AppError::Conflict(msg) => (StatusCode::CONFLICT, format!("Conflict: {}", msg)),
            AppError::TooManyRequests => (StatusCode::TOO_MANY_REQUESTS, "Too Many Requests".to_string()),

            // 500 Errors
            AppError::InternalServerError(IseEnum::Database(err)) => {
                eprintln!("Database Error: {:?}", err);
                (StatusCode::INTERNAL_SERVER_ERROR, "A database error has occurred".to_string())
            },
            AppError::InternalServerError(IseEnum::Unknown) => (StatusCode::INTERNAL_SERVER_ERROR, "Internal Server Error".to_string()),
            AppError::NotImplemented => (StatusCode::NOT_IMPLEMENTED, "Not Implemented".to_string()),
            AppError::BadGateway => (StatusCode::BAD_GATEWAY, "Bad Gateway".to_string()),
        };

        (status, Json(json!({
            "error": error_message,
            "status": status.as_u16()
        }))).into_response()
    }
}
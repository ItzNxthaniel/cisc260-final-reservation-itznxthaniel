use axum::Json;
use serde_json::{Value, json};
use serde::Deserialize;

#[derive(Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct ScreenObject {
    over_income: bool,
    over_age: bool,
    english_speaking: bool,
    has_disability: bool,
    military_or_veteran: bool
}

pub async fn screen(Json(payload): Json<ScreenObject>) -> Json<Value> {
    let eligible: bool = match payload {
        _ if !payload.over_income => true,
        _ if payload.over_age => true,
        _ if !payload.english_speaking => true,
        _ if payload.has_disability => true,
        _ if payload.military_or_veteran => true,
        _ => false
    };

    Json(json!({
        "eligible": eligible,
    }))
}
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
    is_veteran: bool
}

pub async fn screen(Json(payload): Json<ScreenObject>) -> Json<Value> {
    let eligible: bool = !payload.over_income
        || payload.over_age
        || !payload.english_speaking
        || payload.has_disability
        || payload.is_veteran;

    Json(json!({
        "isEligible": eligible,
    }))
}
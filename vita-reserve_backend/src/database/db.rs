use sea_orm::{ConnectOptions, Database, DatabaseConnection, DbErr};

pub async fn establish_connection(database_url: &str) -> Result<DatabaseConnection, DbErr> {
    let mut opt = ConnectOptions::new(database_url);

    opt.sqlx_logging(true);

    let db = Database::connect(opt).await?;
    println!("Database connection established.");

    Ok(db)
}
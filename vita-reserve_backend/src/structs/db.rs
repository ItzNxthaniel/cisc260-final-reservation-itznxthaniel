use migration::{Migrator, MigratorTrait};
use sea_orm::{ConnectOptions, Database, DatabaseConnection, DbErr};

pub async fn establish_connection(database_url: &str) -> Result<DatabaseConnection, DbErr> {
    let mut opt = ConnectOptions::new(database_url);

    opt.sqlx_logging(true);

    println!("Connecting to database {}.", database_url);
    let db = Database::connect(opt).await?;
    println!("Database connection established.");

    println!("Beginning to migrate up.");
    Migrator::up(&db, None).await?;
    println!("Migration completed.");

    Ok(db)
}
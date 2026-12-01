use std::fmt::format;
use std::fs::File;
use std::io::Read;
use std::process::exit;
use serde::Deserialize;

const DEFAULT_CONFIG_FILE: &str = "env/config.toml";

#[derive(Deserialize, Clone)]
pub struct Database {
    pub db_name: String,
}

#[derive(Deserialize, Clone)]
pub struct Config {
    pub database: Database,
}

impl Config {
    pub fn new() -> Config {
        Config::from(DEFAULT_CONFIG_FILE)
    }

    pub fn from(file: &str) -> Config {
        let mut config_file = match File::open(file) {
            Ok(f) => f,
            Err(err) if err.kind() == std::io::ErrorKind::NotFound => {
                eprint!("Couldn't find {}", file);
                exit(1);
            }
            Err(err) => panic!("Couldn't open {}: {}", file, err),
        };

        let mut content = String::new();

        config_file.read_to_string(&mut content).expect("Couldn't read file");
        toml::from_str::<Config>(&content).expect("Couldn't parse config file")
    }

    pub fn get_database_url(&self) -> String {
        format!(
            "sqlite://data/{}.db?mode=rwc",
            self.database.db_name
        )
    }
}
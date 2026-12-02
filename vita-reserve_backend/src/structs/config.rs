use std::{
    fs::File,
    io::Read,
    process::exit,
};
use serde::Deserialize;

const DEFAULT_CONFIG_FILE: &str = "env/config.toml";

#[derive(Deserialize, Clone)]
pub struct Listeners {
    pub protocol: String,
    pub ip: String,
    pub api_port: String,
    pub main_port: String
}

#[derive(Deserialize, Clone)]
pub struct Database {
    pub db_name: String,
}

#[derive(Deserialize, Clone)]
pub struct Discord {
    pub client_id: String,
    pub client_secret: String,
    pub scopes: Vec<String>
}

#[derive(Deserialize, Clone)]
pub struct Config {
    pub jwt_secret: String,
    pub listeners: Listeners,
    pub database: Database,
    pub discord: Discord,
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

    pub fn get_url(&self, scope: &str) -> String {
        format!(
            "{}://{}:{}",
            self.listeners.protocol,
            self.listeners.ip,
            match scope {
                "main" => self.listeners.main_port.as_str(),
                "api" => self.listeners.api_port.as_str(),
                _ => panic!("Invalid scope")
            }
        )
    }
}
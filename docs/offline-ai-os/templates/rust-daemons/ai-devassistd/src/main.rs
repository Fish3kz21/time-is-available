use std::net::SocketAddr;

use anyhow::Context;
use axum::{routing::get, Json, Router};
use clap::Parser;
use elite_common::{init_tracing, shutdown_signal, BaseArgs, HealthResponse};

const SERVICE_NAME: &str = "ai-devassistd";
const SERVICE_VERSION: &str = env!("CARGO_PKG_VERSION");

#[derive(Parser, Debug, Clone)]
#[command(author, version, about = "ai-devassistd daemon")]
struct Args {
    #[command(flatten)]
    base: BaseArgs,

    #[arg(long, default_value_t = 7010)]
    port: u16,
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let args = Args::parse();
    init_tracing(&args.base.log_level);

    let socket: SocketAddr = format!("{}:{}", args.base.bind_host, args.port)
        .parse()
        .context("invalid bind host/port")?;

    let app = Router::new()
        .route("/healthz", get(health))
        .route("/readyz", get(ready));

    tracing::info!(service = SERVICE_NAME, %socket, config = %args.base.config, "starting daemon");

    let listener = tokio::net::TcpListener::bind(socket).await?;
    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal(SERVICE_NAME))
        .await?;

    Ok(())
}

async fn health() -> Json<HealthResponse> {
    Json(HealthResponse {
        service: SERVICE_NAME.to_string(),
        status: "ok".to_string(),
        version: SERVICE_VERSION.to_string(),
    })
}

async fn ready() -> Json<HealthResponse> {
    Json(HealthResponse {
        service: SERVICE_NAME.to_string(),
        status: "ready".to_string(),
        version: SERVICE_VERSION.to_string(),
    })
}

use crate::error::{AuraError, AuraResult};
use rosc::{encoder, OscMessage, OscPacket, OscType};
use serde::{Deserialize, Serialize};
use std::net::UdpSocket;

/// The only host an OSC packet may be addressed to.
///
/// Aura speaks to a Max for Live device (`Aura.amxd`) loaded on a track in
/// the local Ableton instance. There is no legitimate cross-host use case;
/// hard-coding `127.0.0.1` prevents a malicious tool call (or a compromised
/// LLM response) from turning `osc_send` into an arbitrary UDP relay.
const ALLOWED_HOSTS: &[&str] = &["127.0.0.1", "localhost"];

/// The only port `osc_send` is allowed to dial.
///
/// This matches the `udpreceive 8765` object inside `aura.amxd`. If we ever
/// make this user-configurable, gate the override behind a Tauri command
/// that writes to app state — never accept a port directly from a tool
/// call.
// TODO(future): expose port as configurable via app state instead of const.
const ALLOWED_PORT: u16 = 8765;

/// Every OSC address must live under the device's namespace. Anything else
/// is rejected — there is no scenario in which Aura legitimately addresses
/// a non-`/aura/` endpoint.
const ALLOWED_ADDRESS_PREFIX: &str = "/aura/";

#[derive(Debug, Deserialize)]
pub struct OscSendRequest {
    pub host: String,
    pub port: u16,
    pub address: String,
    pub args: Vec<OscArg>,
}

#[derive(Debug, Deserialize)]
#[serde(tag = "kind", content = "value")]
pub enum OscArg {
    Int(i32),
    Float(f32),
    Str(String),
    Bool(bool),
}

#[derive(Debug, Serialize)]
pub struct OscSendResponse {
    pub bytes_sent: usize,
}

fn validate(req: &OscSendRequest) -> AuraResult<()> {
    if !ALLOWED_HOSTS.contains(&req.host.as_str()) {
        return Err(AuraError::Config(format!(
            "OSC host must be one of {ALLOWED_HOSTS:?} (got {:?})",
            req.host
        )));
    }
    if req.port != ALLOWED_PORT {
        return Err(AuraError::Config(format!(
            "OSC port must be {ALLOWED_PORT} (got {})",
            req.port
        )));
    }
    if !req.address.starts_with(ALLOWED_ADDRESS_PREFIX) {
        return Err(AuraError::Config(
            "OSC address must start with /aura/".to_string(),
        ));
    }
    Ok(())
}

#[tauri::command]
pub async fn osc_send(req: OscSendRequest) -> AuraResult<OscSendResponse> {
    validate(&req)?;

    let osc_args: Vec<OscType> = req
        .args
        .into_iter()
        .map(|a| match a {
            OscArg::Int(v) => OscType::Int(v),
            OscArg::Float(v) => OscType::Float(v),
            OscArg::Str(v) => OscType::String(v),
            OscArg::Bool(v) => OscType::Bool(v),
        })
        .collect();

    let msg = OscMessage {
        addr: req.address,
        args: osc_args,
    };
    let buf = encoder::encode(&OscPacket::Message(msg))
        .map_err(|e| AuraError::Api(format!("encode: {e}")))?;

    let sock =
        UdpSocket::bind("127.0.0.1:0").map_err(|e| AuraError::Api(format!("bind: {e}")))?;
    let addr = format!("{}:{}", req.host, req.port);
    let sent = sock
        .send_to(&buf, addr)
        .map_err(|e| AuraError::Api(format!("send: {e}")))?;

    Ok(OscSendResponse { bytes_sent: sent })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn req(host: &str, port: u16, address: &str) -> OscSendRequest {
        OscSendRequest {
            host: host.into(),
            port,
            address: address.into(),
            args: vec![OscArg::Float(120.0)],
        }
    }

    #[test]
    fn accepts_localhost_aura_address_on_allowed_port() {
        assert!(validate(&req("127.0.0.1", 8765, "/aura/setTempo")).is_ok());
        assert!(validate(&req("localhost", 8765, "/aura/clip/play")).is_ok());
    }

    #[test]
    fn rejects_non_localhost_host() {
        let err = validate(&req("8.8.8.8", 8765, "/aura/setTempo")).unwrap_err();
        assert!(matches!(err, AuraError::Config(_)));
    }

    #[test]
    fn rejects_non_aura_address_prefix() {
        let err = validate(&req("127.0.0.1", 8765, "/live/setTempo")).unwrap_err();
        match err {
            AuraError::Config(msg) => assert!(msg.contains("/aura/")),
            other => panic!("expected Config, got {other:?}"),
        }
    }

    #[test]
    fn rejects_wrong_port() {
        let err = validate(&req("127.0.0.1", 53, "/aura/setTempo")).unwrap_err();
        assert!(matches!(err, AuraError::Config(_)));
    }

    #[test]
    fn rejects_empty_address() {
        assert!(validate(&req("127.0.0.1", 8765, "")).is_err());
    }

    #[tokio::test]
    async fn osc_send_rejects_arbitrary_host_at_runtime() {
        let r = osc_send(req("8.8.8.8", 8765, "/aura/setTempo")).await;
        assert!(r.is_err());
    }

    #[tokio::test]
    async fn osc_send_accepts_valid_local_aura_call() {
        let r = osc_send(OscSendRequest {
            host: "127.0.0.1".into(),
            port: 8765,
            address: "/aura/test".into(),
            args: vec![OscArg::Int(42)],
        })
        .await;
        assert!(r.is_ok());
        assert!(r.unwrap().bytes_sent > 0);
    }
}

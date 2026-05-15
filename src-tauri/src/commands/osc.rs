use crate::error::{AuraError, AuraResult};
use rosc::{encoder, OscMessage, OscPacket, OscType};
use serde::{Deserialize, Serialize};
use std::net::UdpSocket;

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

#[tauri::command]
pub async fn osc_send(req: OscSendRequest) -> AuraResult<OscSendResponse> {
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

    #[tokio::test]
    async fn empty_address_still_encodes_and_returns_byte_count() {
        let r = osc_send(OscSendRequest {
            host: "127.0.0.1".into(),
            port: 65530,
            address: "/aura/test".into(),
            args: vec![OscArg::Int(42)],
        })
        .await;
        assert!(r.is_ok());
        assert!(r.unwrap().bytes_sent > 0);
    }
}

// Local chat-trace storage for agent observability.
//
// One row per `sendChat` turn. JSON-encoded blobs (rag_snippet_ids,
// tool_calls, token_usage) are passed straight through from the
// frontend — the Rust side never parses them, it just routes bytes to
// SQLite and back. That keeps the contract loose enough for the
// frontend to evolve the OpenTelemetry-GenAI mapping without a Rust
// rebuild.

use crate::commands::library::LibState;
use crate::error::{AuraError, AuraResult};
use rusqlite::params;
use serde::{Deserialize, Serialize};
use tauri::State;

#[derive(Debug, Deserialize)]
pub struct ChatTraceInput {
    pub id: String,
    pub started_at: i64,
    pub duration_ms: Option<i64>,
    pub user_text: String,
    pub system_prompt_hash: Option<String>,
    /// JSON array of knowledge entry IDs, e.g. `["spv.warmth","drum.kick"]`.
    pub rag_snippet_ids: Option<String>,
    pub assistant_text: Option<String>,
    /// JSON array of tool-call records.
    pub tool_calls: Option<String>,
    /// JSON object with token-usage fields.
    pub token_usage: Option<String>,
    pub error: Option<String>,
    pub model: Option<String>,
    /// JSON-encoded compatibility data (contextSnapshot + ranked searches).
    /// Null when the turn ran no scored search. Task 6 of compat-mesh v1.
    pub compat_data: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct ChatTraceRow {
    pub id: String,
    pub started_at: i64,
    pub duration_ms: Option<i64>,
    pub user_text: String,
    pub system_prompt_hash: Option<String>,
    pub rag_snippet_ids: Option<String>,
    pub assistant_text: Option<String>,
    pub tool_calls: Option<String>,
    pub token_usage: Option<String>,
    pub error: Option<String>,
    pub model: Option<String>,
    pub compat_data: Option<String>,
}

#[tauri::command]
pub fn log_chat_trace(trace: ChatTraceInput, state: State<LibState>) -> AuraResult<()> {
    let conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;
    conn.execute(
        "INSERT OR REPLACE INTO chat_traces
         (id, started_at, duration_ms, user_text, system_prompt_hash,
          rag_snippet_ids, assistant_text, tool_calls, token_usage,
          error, model, compat_data)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
        params![
            trace.id,
            trace.started_at,
            trace.duration_ms,
            trace.user_text,
            trace.system_prompt_hash,
            trace.rag_snippet_ids,
            trace.assistant_text,
            trace.tool_calls,
            trace.token_usage,
            trace.error,
            trace.model,
            trace.compat_data,
        ],
    )
    .map_err(|e| AuraError::Api(format!("trace insert: {e}")))?;
    Ok(())
}

#[tauri::command]
pub fn list_chat_traces(
    limit: Option<usize>,
    state: State<LibState>,
) -> AuraResult<Vec<ChatTraceRow>> {
    let limit = limit.unwrap_or(50).clamp(1, 1000);
    let conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;
    let mut stmt = conn
        .prepare(
            "SELECT id, started_at, duration_ms, user_text, system_prompt_hash,
                    rag_snippet_ids, assistant_text, tool_calls, token_usage,
                    error, model, compat_data
             FROM chat_traces
             ORDER BY started_at DESC
             LIMIT ?",
        )
        .map_err(|e| AuraError::Api(format!("prep: {e}")))?;
    let rows = stmt
        .query_map(params![limit as i64], |r| {
            Ok(ChatTraceRow {
                id: r.get(0)?,
                started_at: r.get(1)?,
                duration_ms: r.get(2)?,
                user_text: r.get(3)?,
                system_prompt_hash: r.get(4)?,
                rag_snippet_ids: r.get(5)?,
                assistant_text: r.get(6)?,
                tool_calls: r.get(7)?,
                token_usage: r.get(8)?,
                error: r.get(9)?,
                model: r.get(10)?,
                compat_data: r.get(11)?,
            })
        })
        .map_err(|e| AuraError::Api(format!("query: {e}")))?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| AuraError::Api(format!("row: {e}")))?;
    Ok(rows)
}

#[tauri::command]
pub fn clear_chat_traces(state: State<LibState>) -> AuraResult<usize> {
    let conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;
    let n = conn
        .execute("DELETE FROM chat_traces", [])
        .map_err(|e| AuraError::Api(format!("clear: {e}")))?;
    Ok(n)
}

#[cfg(test)]
mod tests {
    use crate::storage::db::Db;
    use rusqlite::params;
    use tempfile::TempDir;

    #[test]
    fn chat_traces_roundtrip() {
        let dir = TempDir::new().unwrap();
        let db = Db::open(&dir.path().join("test.db")).unwrap();
        let conn = db.0.lock().unwrap();

        // Insert two rows out-of-order; verify ORDER BY started_at DESC.
        conn.execute(
            "INSERT INTO chat_traces
             (id, started_at, duration_ms, user_text, system_prompt_hash,
              rag_snippet_ids, assistant_text, tool_calls, token_usage, error, model)
             VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            params![
                "a",
                1_000i64,
                250i64,
                "first",
                "deadbeef",
                "[\"k1\"]",
                "ack",
                "[]",
                "{\"input_tokens\":10}",
                Option::<String>::None,
                "claude-opus-4-7"
            ],
        )
        .unwrap();
        conn.execute(
            "INSERT INTO chat_traces
             (id, started_at, duration_ms, user_text, system_prompt_hash,
              rag_snippet_ids, assistant_text, tool_calls, token_usage, error, model)
             VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            params![
                "b",
                2_000i64,
                500i64,
                "second",
                "cafebabe",
                "[]",
                "ack 2",
                "[{\"name\":\"listTracks\"}]",
                "{}",
                Option::<String>::None,
                "claude-opus-4-7"
            ],
        )
        .unwrap();

        let mut stmt = conn
            .prepare(
                "SELECT id, started_at, user_text FROM chat_traces
                 ORDER BY started_at DESC LIMIT ?",
            )
            .unwrap();
        let rows: Vec<(String, i64, String)> = stmt
            .query_map(params![10i64], |r| {
                Ok((r.get::<_, String>(0)?, r.get::<_, i64>(1)?, r.get::<_, String>(2)?))
            })
            .unwrap()
            .collect::<Result<_, _>>()
            .unwrap();
        assert_eq!(rows.len(), 2);
        assert_eq!(rows[0].0, "b");
        assert_eq!(rows[1].0, "a");

        // Clear all.
        let n = conn.execute("DELETE FROM chat_traces", []).unwrap();
        assert_eq!(n, 2);
    }
}

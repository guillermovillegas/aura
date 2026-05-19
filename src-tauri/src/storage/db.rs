use crate::error::{AuraError, AuraResult};
use rusqlite::{ffi::sqlite3_auto_extension, params, Connection, OptionalExtension};
use std::path::Path;
use std::sync::Mutex;
use std::sync::Once;

static INIT: Once = Once::new();

fn register_sqlite_vec() {
    INIT.call_once(|| {
        // SAFETY: registers the vec0 module as a sqlite auto-extension.
        unsafe {
            sqlite3_auto_extension(Some(std::mem::transmute(
                sqlite_vec::sqlite3_vec_init as *const (),
            )));
        }
    });
}

pub struct Db(pub Mutex<Connection>);

impl Db {
    pub fn open(path: &Path) -> AuraResult<Self> {
        register_sqlite_vec();
        let conn = Connection::open(path).map_err(|e| AuraError::Api(format!("db open: {e}")))?;
        conn.execute_batch(
            r#"
            CREATE TABLE IF NOT EXISTS samples (
                id TEXT PRIMARY KEY,
                path TEXT UNIQUE NOT NULL,
                filename TEXT NOT NULL,
                duration REAL,
                sample_rate INTEGER,
                bpm REAL,
                key_root TEXT,
                key_mode TEXT,
                kind TEXT,
                tags TEXT,
                hash TEXT,
                indexed_at INTEGER
            );
            CREATE VIRTUAL TABLE IF NOT EXISTS sample_vec USING vec0(
                id TEXT PRIMARY KEY,
                embedding float[512]
            );

            -- Knowledge corpus: human-written markdown files under
            -- the knowledge/ tree, queried via FTS5 for hybrid auto-RAG.
            -- knowledge_fts is the search index; knowledge_meta keeps
            -- the structured fields a snippet needs to render.
            CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_fts USING fts5(
                id UNINDEXED,
                title,
                synonyms,
                body,
                tags,
                tokenize = 'porter unicode61'
            );
            CREATE TABLE IF NOT EXISTS knowledge_meta (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                tags TEXT,
                synonyms TEXT,
                intent TEXT,
                related TEXT,
                spv TEXT,
                body TEXT NOT NULL,
                file_path TEXT NOT NULL,
                mtime INTEGER NOT NULL
            );

            -- Local agent observability. Each row captures one chat turn
            -- (user message + assistant response + tool calls + token
            -- usage). Schema mirrors the OpenTelemetry GenAI semantic
            -- conventions so a future exporter (Langfuse, Helicone, ...)
            -- can map fields 1:1 without a migration. JSON-encoded blobs
            -- (rag_snippet_ids, tool_calls, token_usage) stay flexible
            -- without ballooning the column count.
            CREATE TABLE IF NOT EXISTS chat_traces (
                id TEXT PRIMARY KEY,
                started_at INTEGER NOT NULL,
                duration_ms INTEGER,
                user_text TEXT NOT NULL,
                system_prompt_hash TEXT,
                rag_snippet_ids TEXT,
                assistant_text TEXT,
                tool_calls TEXT,
                token_usage TEXT,
                error TEXT,
                model TEXT
            );
            CREATE INDEX IF NOT EXISTS idx_traces_started_at ON chat_traces(started_at DESC);

            -- Ableton Live factory presets (.adg / .adv / .alc) indexed
            -- from the user's stock + User Library trees. Filename + parent
            -- dir is enough for v1; we don't try to parse the gzipped XML.
            CREATE TABLE IF NOT EXISTS live_presets (
                path TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                file_type TEXT NOT NULL,
                category TEXT,
                source TEXT NOT NULL,
                indexed_at INTEGER NOT NULL
            );
            CREATE VIRTUAL TABLE IF NOT EXISTS live_preset_fts USING fts5(
                path UNINDEXED,
                name,
                category,
                tokenize = 'porter unicode61'
            );

            -- Per-project session references (Task 5 of compatibility
            -- mesh v1). References are pinned by Live project path so each
            -- project keeps its own aesthetic slate. Embedding is 512 × f32
            -- little-endian = 2048 bytes. LRU eviction enforced at the
            -- command layer (cap = 5).
            CREATE TABLE IF NOT EXISTS session_references (
                id TEXT PRIMARY KEY,
                project_path TEXT NOT NULL,
                source TEXT NOT NULL,
                label TEXT NOT NULL,
                embedding BLOB NOT NULL,
                added_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS session_references_proj
                ON session_references(project_path);
            CREATE INDEX IF NOT EXISTS session_references_added
                ON session_references(project_path, added_at);
            "#,
        )
        .map_err(|e| AuraError::Api(format!("schema: {e}")))?;

        // Idempotent migration (Task 6 of compatibility-mesh v1):
        // add chat_traces.compat_data TEXT for JSON-encoded compatibility
        // score data. Existing rows survive — NULL means the turn had no
        // scored search.
        let has_compat: bool = conn
            .query_row(
                "SELECT 1 FROM pragma_table_info('chat_traces') WHERE name = 'compat_data'",
                [],
                |_| Ok(true),
            )
            .optional()
            .map_err(|e| AuraError::Api(format!("pragma chat_traces: {e}")))?
            .unwrap_or(false);
        if !has_compat {
            conn.execute("ALTER TABLE chat_traces ADD COLUMN compat_data TEXT", [])
                .map_err(|e| AuraError::Api(format!("alter chat_traces: {e}")))?;
        }

        Ok(Db(Mutex::new(conn)))
    }

    pub fn insert_sample(&self, s: &SampleRow) -> AuraResult<()> {
        let c = self.0.lock().map_err(|_| AuraError::Api("lock".into()))?;
        c.execute(
            "INSERT OR REPLACE INTO samples (id, path, filename, duration, sample_rate, bpm, key_root, key_mode, kind, tags, hash, indexed_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
            params![s.id, s.path, s.filename, s.duration, s.sample_rate, s.bpm, s.key_root, s.key_mode, s.kind, s.tags, s.hash, s.indexed_at],
        ).map_err(|e| AuraError::Api(format!("insert: {e}")))?;
        Ok(())
    }

    pub fn insert_embedding(&self, id: &str, emb: &[f32]) -> AuraResult<()> {
        let c = self.0.lock().map_err(|_| AuraError::Api("lock".into()))?;
        let blob: Vec<u8> = emb.iter().flat_map(|f| f.to_le_bytes()).collect();
        c.execute(
            "INSERT OR REPLACE INTO sample_vec (id, embedding) VALUES (?, ?)",
            params![id, blob],
        )
        .map_err(|e| AuraError::Api(format!("insert emb: {e}")))?;
        Ok(())
    }

    pub fn get_embedding_by_path(&self, path: &str) -> AuraResult<Option<Vec<f32>>> {
        let c = self.0.lock().map_err(|_| AuraError::Api("lock".into()))?;
        let blob: Option<Vec<u8>> = c
            .query_row(
                "SELECT v.embedding FROM sample_vec v JOIN samples s ON s.id = v.id WHERE s.path = ?",
                params![path],
                |row| row.get::<_, Vec<u8>>(0),
            )
            .optional()
            .map_err(|e| AuraError::Api(format!("get_embedding: {e}")))?;
        Ok(blob.map(|b| {
            b.chunks_exact(4)
                .map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]]))
                .collect()
        }))
    }

    pub fn knn(&self, query_emb: &[f32], k: usize) -> AuraResult<Vec<SampleRow>> {
        let c = self.0.lock().map_err(|_| AuraError::Api("lock".into()))?;
        let blob: Vec<u8> = query_emb.iter().flat_map(|f| f.to_le_bytes()).collect();
        let mut stmt = c
            .prepare(
                "SELECT s.id, s.path, s.filename, s.duration, s.sample_rate, s.bpm, s.key_root, s.key_mode, s.kind, s.tags, s.hash, s.indexed_at
                 FROM sample_vec v JOIN samples s ON s.id = v.id
                 WHERE v.embedding MATCH ? AND k = ?",
            )
            .map_err(|e| AuraError::Api(format!("prep: {e}")))?;
        let rows = stmt
            .query_map(params![blob, k as i64], |row| {
                Ok(SampleRow {
                    id: row.get(0)?,
                    path: row.get(1)?,
                    filename: row.get(2)?,
                    duration: row.get(3)?,
                    sample_rate: row.get(4)?,
                    bpm: row.get(5)?,
                    key_root: row.get(6)?,
                    key_mode: row.get(7)?,
                    kind: row.get(8)?,
                    tags: row.get(9)?,
                    hash: row.get(10)?,
                    indexed_at: row.get(11)?,
                })
            })
            .map_err(|e| AuraError::Api(format!("query: {e}")))?;
        rows.collect::<Result<Vec<_>, _>>()
            .map_err(|e| AuraError::Api(e.to_string()))
    }
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct SampleRow {
    pub id: String,
    pub path: String,
    pub filename: String,
    pub duration: f64,
    pub sample_rate: i64,
    pub bpm: Option<f64>,
    pub key_root: Option<String>,
    pub key_mode: Option<String>,
    pub kind: Option<String>,
    pub tags: Option<String>,
    pub hash: Option<String>,
    pub indexed_at: i64,
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn schema_creates_and_inserts() {
        let dir = TempDir::new().unwrap();
        let db = Db::open(&dir.path().join("test.db")).unwrap();
        let row = SampleRow {
            id: "abc".into(),
            path: "/foo/bar.wav".into(),
            filename: "bar.wav".into(),
            duration: 1.5,
            sample_rate: 44100,
            bpm: Some(120.0),
            key_root: Some("C".into()),
            key_mode: Some("major".into()),
            kind: None,
            tags: None,
            hash: None,
            indexed_at: 0,
        };
        db.insert_sample(&row).unwrap();
        let emb: Vec<f32> = vec![0.0; 512];
        db.insert_embedding("abc", &emb).unwrap();
    }
}

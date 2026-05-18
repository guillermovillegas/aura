// Knowledge corpus indexer + searcher.
//
// Walks a directory tree of markdown files (knowledge/**/*.md), parses
// the YAML frontmatter, and upserts each entry into knowledge_fts +
// knowledge_meta. Search runs an FTS5 MATCH and returns ranked snippets.
//
// FTS5 over hand-written markdown is good enough for ~hundreds of docs.
// When the corpus grows past ~500 entries or we need cross-language
// synonym matching, swap in sqlite-vec text embeddings — the
// knowledge_meta table stays the same.

use crate::commands::library::LibState;
use crate::error::{AuraError, AuraResult};
use rusqlite::params;
use serde::{Deserialize, Serialize};
use std::path::Path;
use std::time::UNIX_EPOCH;
use tauri::State;
use walkdir::WalkDir;

#[derive(Debug, Deserialize)]
struct Frontmatter {
    id: String,
    title: String,
    #[serde(default)]
    tags: Vec<String>,
    #[serde(default)]
    synonyms: Vec<String>,
    #[serde(default)]
    intent: String,
    #[serde(default)]
    related: Vec<String>,
    #[serde(default)]
    spv: Vec<String>,
}

#[derive(Debug, Serialize, Clone)]
pub struct KnowledgeRow {
    pub id: String,
    pub title: String,
    pub tags: Vec<String>,
    pub synonyms: Vec<String>,
    pub intent: String,
    pub related: Vec<String>,
    pub spv: Vec<String>,
    pub snippet: String,
    pub body: String,
}

/// Parse a markdown file with YAML frontmatter delimited by `---` lines.
fn parse_md_with_frontmatter(text: &str) -> Result<(Frontmatter, String), String> {
    let trimmed = text.trim_start();
    if !trimmed.starts_with("---") {
        return Err("missing frontmatter".into());
    }
    // Find the second --- delimiter.
    let after_first = &trimmed[3..];
    let end = after_first
        .find("\n---")
        .ok_or_else(|| "unterminated frontmatter".to_string())?;
    let yaml = &after_first[..end];
    let body = after_first[end + 4..].trim_start_matches('\n').to_string();
    let fm: Frontmatter =
        serde_yaml::from_str(yaml).map_err(|e| format!("yaml parse: {e}"))?;
    Ok((fm, body))
}

fn upsert_entry(
    conn: &rusqlite::Connection,
    fm: &Frontmatter,
    body: &str,
    file_path: &str,
    mtime: i64,
) -> rusqlite::Result<()> {
    let tags = fm.tags.join(", ");
    let synonyms = fm.synonyms.join(", ");
    let related = fm.related.join(", ");
    let spv = fm.spv.join(", ");

    // FTS5 doesn't support upsert directly — delete then insert.
    conn.execute("DELETE FROM knowledge_fts WHERE id = ?", params![fm.id])?;
    conn.execute(
        "INSERT INTO knowledge_fts (id, title, synonyms, body, tags) VALUES (?,?,?,?,?)",
        params![fm.id, fm.title, synonyms, body, tags],
    )?;
    conn.execute(
        "INSERT OR REPLACE INTO knowledge_meta
         (id, title, tags, synonyms, intent, related, spv, body, file_path, mtime)
         VALUES (?,?,?,?,?,?,?,?,?,?)",
        params![
            fm.id, fm.title, tags, synonyms, fm.intent, related, spv, body, file_path, mtime
        ],
    )?;
    Ok(())
}

#[tauri::command]
pub fn index_knowledge(folder: String, state: State<LibState>) -> AuraResult<usize> {
    let root = Path::new(&folder);
    if !root.exists() {
        return Err(AuraError::Api(format!(
            "knowledge folder not found: {folder}"
        )));
    }

    let conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;

    let mut indexed: usize = 0;
    let mut errors: Vec<String> = Vec::new();

    for entry in WalkDir::new(root)
        .into_iter()
        .filter_map(Result::ok)
        .filter(|e| {
            e.file_type().is_file()
                && e.path()
                    .extension()
                    .map(|ext| ext == "md")
                    .unwrap_or(false)
                && e.file_name() != "README.md"
        })
    {
        let path = entry.path();
        let text = match std::fs::read_to_string(path) {
            Ok(t) => t,
            Err(e) => {
                errors.push(format!("read {}: {e}", path.display()));
                continue;
            }
        };
        let (fm, body) = match parse_md_with_frontmatter(&text) {
            Ok(v) => v,
            Err(e) => {
                errors.push(format!("parse {}: {e}", path.display()));
                continue;
            }
        };
        let mtime = entry
            .metadata()
            .ok()
            .and_then(|m| m.modified().ok())
            .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_secs() as i64)
            .unwrap_or(0);

        if let Err(e) = upsert_entry(&conn, &fm, &body, &path.to_string_lossy(), mtime) {
            errors.push(format!("insert {}: {e}", path.display()));
            continue;
        }
        indexed += 1;
    }

    if !errors.is_empty() {
        eprintln!("[knowledge] {} errors during index:", errors.len());
        for e in &errors {
            eprintln!("  {e}");
        }
    }
    Ok(indexed)
}

/// Compact row used by the in-app browser. Excludes the full body to keep
/// the payload small — call search_knowledge to read individual entries.
#[derive(Debug, Serialize)]
pub struct KnowledgeBrowseRow {
    pub id: String,
    pub title: String,
    pub category: String,
    pub tags: Vec<String>,
    pub synonyms: Vec<String>,
    pub intent: String,
    pub spv: Vec<String>,
}

#[tauri::command]
pub fn list_knowledge(state: State<LibState>) -> AuraResult<Vec<KnowledgeBrowseRow>> {
    let conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;
    let mut stmt = conn
        .prepare(
            "SELECT id, title, tags, synonyms, intent, spv, file_path
             FROM knowledge_meta
             ORDER BY file_path",
        )
        .map_err(|e| AuraError::Api(format!("prepare: {e}")))?;

    let rows = stmt
        .query_map([], |r| {
            let split = |s: String| -> Vec<String> {
                s.split(',')
                    .map(|t| t.trim().to_string())
                    .filter(|t| !t.is_empty())
                    .collect()
            };
            let file_path: String = r.get(6)?;
            // file_path looks like .../knowledge/<category>/<id>.md — pull
            // the second-to-last segment as the category. Falls back to
            // "uncategorized" if the path doesn't fit that shape.
            let category = std::path::Path::new(&file_path)
                .parent()
                .and_then(|p| p.file_name())
                .and_then(|os| os.to_str())
                .unwrap_or("uncategorized")
                .to_string();
            Ok(KnowledgeBrowseRow {
                id: r.get(0)?,
                title: r.get(1)?,
                category,
                tags: split(r.get::<_, String>(2)?),
                synonyms: split(r.get::<_, String>(3)?),
                intent: r.get(4)?,
                spv: split(r.get::<_, String>(5)?),
            })
        })
        .map_err(|e| AuraError::Api(format!("query: {e}")))?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| AuraError::Api(format!("row: {e}")))?;
    Ok(rows)
}

#[tauri::command]
pub fn search_knowledge(
    query: String,
    k: Option<usize>,
    state: State<LibState>,
) -> AuraResult<Vec<KnowledgeRow>> {
    let k = k.unwrap_or(4).clamp(1, 20);
    let conn = state
        .db
        .0
        .lock()
        .map_err(|_| AuraError::Api("db lock".into()))?;

    // Sanitize for FTS5 — bare words are safest; FTS operator chars in
    // the user's question would otherwise cause syntax errors.
    let sanitized = sanitize_fts(&query);
    if sanitized.is_empty() {
        return Ok(Vec::new());
    }

    let mut stmt = conn
        .prepare(
            "SELECT m.id, m.title, m.tags, m.synonyms, m.intent, m.related, m.spv, m.body,
                    snippet(knowledge_fts, 3, '[[', ']]', '…', 24) AS snip
             FROM knowledge_fts f
             JOIN knowledge_meta m ON m.id = f.id
             WHERE knowledge_fts MATCH ?
             ORDER BY rank
             LIMIT ?",
        )
        .map_err(|e| AuraError::Api(format!("prepare: {e}")))?;

    let rows = stmt
        .query_map(params![sanitized, k as i64], |r| {
            let split = |s: String| -> Vec<String> {
                s.split(',')
                    .map(|t| t.trim().to_string())
                    .filter(|t| !t.is_empty())
                    .collect()
            };
            Ok(KnowledgeRow {
                id: r.get(0)?,
                title: r.get(1)?,
                tags: split(r.get::<_, String>(2)?),
                synonyms: split(r.get::<_, String>(3)?),
                intent: r.get(4)?,
                related: split(r.get::<_, String>(5)?),
                spv: split(r.get::<_, String>(6)?),
                body: r.get(7)?,
                snippet: r.get(8)?,
            })
        })
        .map_err(|e| AuraError::Api(format!("query: {e}")))?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| AuraError::Api(format!("row: {e}")))?;

    Ok(rows)
}

/// Strip FTS5 operators and quote-friendly the query so a user phrase
/// like "make it less muddy!" doesn't trigger a syntax error.
fn sanitize_fts(s: &str) -> String {
    let cleaned: String = s
        .chars()
        .map(|c| if c.is_alphanumeric() { c } else { ' ' })
        .collect();
    let tokens: Vec<&str> = cleaned.split_whitespace().collect();
    if tokens.is_empty() {
        return String::new();
    }
    // OR-join tokens so partial matches still rank.
    tokens
        .iter()
        .map(|t| format!("\"{t}\""))
        .collect::<Vec<_>>()
        .join(" OR ")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_frontmatter_and_body() {
        let md = "---\nid: x\ntitle: Hello\ntags: [a, b]\nsynonyms: [foo, bar]\nintent: shape-character\nrelated: []\nspv: []\n---\nBody starts here.\n";
        let (fm, body) = parse_md_with_frontmatter(md).expect("parse");
        assert_eq!(fm.id, "x");
        assert_eq!(fm.title, "Hello");
        assert_eq!(fm.tags, vec!["a", "b"]);
        assert_eq!(fm.synonyms, vec!["foo", "bar"]);
        assert!(body.starts_with("Body starts here"));
    }

    #[test]
    fn sanitize_strips_operators() {
        assert_eq!(sanitize_fts("make it less muddy!"), "\"make\" OR \"it\" OR \"less\" OR \"muddy\"");
        assert_eq!(sanitize_fts("warm AND fat"), "\"warm\" OR \"AND\" OR \"fat\"");
        assert_eq!(sanitize_fts("   "), "");
    }
}

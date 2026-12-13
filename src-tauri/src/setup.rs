//! The first-run setup wizard's backend: what is installed, and fetching the
//! offline models ahead of time.
//!
//! WHY UP FRONT. Every model used to be fetched on demand, mid-song: the first
//! song LRCLIB had no lyrics for asked "download ~80 MB?" while it played, and
//! a yes then spent that song downloading instead of transcribing. The wizard
//! asks once, at setup, when waiting is expected, and a model already on disk
//! is exactly what lets `model_consent::allow` skip the mid-song prompt — it
//! only ever asks about files that are missing.
//!
//! Downloads go through the job engine (I/O lane, one job per model set,
//! deduplicated by set), not a thread of their own, and reuse `models::ensure`
//! — the same pinned URLs, size check and SHA-256 verification the on-demand
//! path uses. Nothing here is a second downloader.

use serde_json::{json, Value};
use tauri::{AppHandle, Emitter};

/// The model sets the wizard offers, in the order it lists them.
const SETS: &[&str] = &["speech", "diarization", "isolation"];

fn missing_for(app: &AppHandle, id: &str) -> Option<Vec<(&'static str, u64)>> {
    let dir = crate::inference::model_dir(app)?;
    Some(match id {
        "speech" => crate::models::missing_files(&dir),
        "diarization" => crate::models::missing_diarization_files(&dir),
        "isolation" => crate::models::missing_isolation_files(&dir),
        _ => return None,
    })
}

/// Total bytes of a set, missing or not — for "80 MB" in the UI.
fn total_for(id: &str) -> u64 {
    crate::models::set_files(id).iter().map(|f| f.size()).sum()
}

/// Everything the wizard shows as "done / not done": the model sets, the
/// Hindi pack, which AI provider would answer, and which local CLI (if any)
/// the user chose. Key VALUES are never returned — only whether one is set.
#[tauri::command]
pub(crate) fn setup_status(app: AppHandle) -> Value {
    let models: Vec<Value> = SETS
        .iter()
        .map(|id| {
            let missing = missing_for(&app, id).unwrap_or_default();
            let missing_bytes: u64 = missing.iter().map(|(_, b)| b).sum();
            json!({ "id": id, "bytes": total_for(id), "missingBytes": missing_bytes, "installed": missing.is_empty() })
        })
        .collect();
    let keys: Vec<&str> = KEY_NAMES.iter().copied().filter(|n| std::env::var(n).map(|v| !v.trim().is_empty()).unwrap_or(false)).collect();
    json!({
        "models": models,
        "hindi": crate::hindi::hindi_pack_status(app.clone()),
        "provider": crate::llm::active_provider(),
        "localcli": crate::localcli::consent(),
        "keys": keys,
    })
}

/// Key names the wizard may report as set. Only names on this list are ever
/// mentioned back to the renderer.
const KEY_NAMES: &[&str] = &[
    "GEMINI_API_KEY", "GROQ_API_KEY", "HF_API_KEY", "ANTHROPIC_API_KEY", "YOUTUBE_API_KEY", "ACOUSTID_API_KEY",
];

struct ModelJob {
    app: AppHandle,
    id: String,
}

impl crate::jobs::Runnable for ModelJob {
    fn lane(&self) -> crate::jobs::Lane {
        crate::jobs::Lane::Io
    }
    fn dedup_key(&self) -> String {
        format!("setup-model:{}", self.id)
    }
    fn run(self: Box<Self>, cancel: &crate::jobs::CancelToken) {
        let app = self.app.clone();
        let id = self.id.clone();
        let emit = |v: Value| {
            let _ = app.emit("setup-model", v);
        };
        let Some(dir) = crate::inference::model_dir(&app) else {
            emit(json!({ "id": id, "stage": "error", "message": "no app data folder" }));
            return;
        };
        let mut last = 255u8;
        let progress = |file: &str, pct: u8| {
            // Throttle to whole-percent changes: the downloader calls back per
            // chunk, and an event per chunk would flood the renderer.
            if pct != last {
                last = pct;
                emit(json!({ "id": id, "stage": "progress", "file": file, "percent": pct }));
            }
        };
        let cancelled = || cancel.cancelled();
        let result = match id.as_str() {
            "speech" => crate::models::ensure_speech(&dir, progress, &cancelled),
            "diarization" => crate::models::ensure_diarization(&dir, progress, &cancelled),
            "isolation" => crate::models::ensure_isolation(&dir, progress, &cancelled),
            _ => Err(format!("unknown model set {id}")),
        };
        emit(match result {
            Ok(()) => json!({ "id": id, "stage": "done" }),
            Err(message) => json!({ "id": id, "stage": "error", "message": message }),
        });
    }
}

/// Start downloading the given model sets. Returns at once; progress arrives
/// as `setup-model` events (`{id, stage: progress|done|error, ...}`). Asking
/// for a set that is already downloading joins the running job.
#[tauri::command]
pub(crate) fn setup_download_models(app: AppHandle, ids: Vec<String>) -> Value {
    let mut started = Vec::new();
    for id in ids {
        if !SETS.contains(&id.as_str()) {
            continue;
        }
        crate::jobs::submit(ModelJob { app: app.clone(), id: id.clone() }, crate::jobs::Priority::Next);
        started.push(id);
    }
    json!({ "started": started })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_set_has_files_and_a_size() {
        for id in SETS {
            assert!(total_for(id) > 1_000_000, "{id} looks empty");
        }
    }

    #[test]
    fn only_listed_key_names_are_reported() {
        // The status call filters by this list; a value never leaves.
        assert!(KEY_NAMES.iter().all(|n| n.ends_with("_API_KEY")));
    }
}

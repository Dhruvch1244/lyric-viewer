//! English translation of non-English lyric lines (meaning, not script).
//!
//! A Rust port of `translate.js`. Batches the lines through `llm::convert`,
//! preserving timing, and returns the dominant source language plus the
//! translated cues. Shown as a secondary line under the running lyric.

use serde_json::{json, Value};

use crate::llm;
use crate::lyrics::Cue;

const BATCH_SIZE: usize = 50;

const SYSTEM_PROMPT: &str = "You translate song lyrics into natural, fluent English.\n\n\
Rules:\n\
- Translate meaning, not word-for-word. Prefer how a native English speaker would say it.\n\
- Input lines may be Hindi, Punjabi, or other languages, written in either their\n\
  native script (Devanagari, Gurmukhi) or romanized in the Latin alphabet.\n\
- Keep slang and tone; render it as idiomatic English slang where appropriate.\n\
- Lines that are already English: return them unchanged, as their own output\n\
  line. Never omit them, merge them, or comment on them.\n\
- Leave purely instrumental markers or empty lines unchanged.\n\
- Return exactly as many output lines as input lines, in the same order.\n\
- Also report the dominant source language of the lyrics as a lowercase English\n\
  word (e.g. \"hindi\", \"punjabi\", \"english\").";

fn schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "language": { "type": "string", "description": "Dominant source language, lowercase." },
            "lines": {
                "type": "array",
                "items": { "type": "string" },
                "description": "English translations, same count and order as input.",
            },
        },
        "required": ["language", "lines"],
        "additionalProperties": false,
    })
}

/// Translate a full cue list to English, preserving timing. Returns
/// (language, translated cues, failed batch count), or `Err` when no
/// provider is configured or *every* batch failed. The reason travels with
/// the `Err` rather than collapsing into an `Option`, so the status line can
/// say why.
///
/// Failure is contained per batch, matching `correct.rs`: a batch the model
/// mangles (wrong line count, commentary instead of a passthrough — seen for
/// real on an all-English chorus inside an otherwise Hindi song) falls back
/// to its own original lines instead of throwing away every batch that
/// already translated. Before this, one bad batch failed the whole song.
/// The caller should only cache a result with zero failed batches, so a
/// transient failure is retried next time instead of being kept forever.
pub fn to_english(cues: &[Cue]) -> Result<(String, Vec<Cue>, usize), String> {
    if !llm::is_available() {
        return Err("no LLM provider configured".into());
    }
    let (language, translated, failed) = translate_batches(cues, |batch| {
        let user = format!(
            "Translate these lyric lines to English. Return one output line per input line.\n\n{}",
            serde_json::to_string_pretty(&json!({ "lines": batch })).unwrap_or_default()
        );
        let parsed = llm::convert(SYSTEM_PROMPT, &user, &schema())?;
        let lines = parsed
            .get("lines")
            .and_then(|v| v.as_array())
            .ok_or("malformed response: no \"lines\" array")?;
        let language = parsed.get("language").and_then(|v| v.as_str()).unwrap_or("").to_lowercase();
        Ok((language, lines.iter().map(|l| l.as_str().unwrap_or("").to_string()).collect()))
    })?;

    let out = cues
        .iter()
        .zip(translated)
        .map(|(c, text)| Cue {
            time_ms: c.time_ms,
            text,
            end_ms: None,
            // A translation's word count/order doesn't match the original's
            // measured timing, so there's nothing honest to carry forward.
            words: None,
        })
        .collect();
    Ok((language, out, failed))
}

/// The batching and per-batch containment, split from the network call so it
/// is testable. `call` returns (language, lines) for one batch. A batch whose
/// call errors, or whose line count doesn't match what was sent (rejected
/// rather than misaligned), keeps its original text. Language comes from the
/// first batch that succeeded. `Err` only when no batch succeeded at all —
/// a "translation" identical to the original is not a result.
fn translate_batches(
    cues: &[Cue],
    mut call: impl FnMut(&[String]) -> Result<(String, Vec<String>), String>,
) -> Result<(String, Vec<String>, usize), String> {
    if cues.is_empty() {
        return Err("no lyrics to translate".into());
    }
    let texts: Vec<String> = cues.iter().map(|c| c.text.clone()).collect();
    let mut translated: Vec<String> = Vec::with_capacity(texts.len());
    let mut language: Option<String> = None;
    let mut failed = 0;
    let mut last_err = String::new();

    for batch in texts.chunks(BATCH_SIZE) {
        match call(batch) {
            Ok((lang, lines)) if lines.len() == batch.len() => {
                if language.is_none() && !lang.is_empty() {
                    language = Some(lang);
                }
                translated.extend(lines);
            }
            Ok((_, lines)) => {
                last_err = format!("line count mismatch: sent {}, received {}", batch.len(), lines.len());
                log::warn!("translate: batch kept untranslated ({last_err})");
                failed += 1;
                translated.extend_from_slice(batch);
            }
            Err(e) => {
                log::warn!("translate: batch kept untranslated ({e})");
                last_err = e;
                failed += 1;
                translated.extend_from_slice(batch);
            }
        }
    }
    if failed == texts.len().div_ceil(BATCH_SIZE) {
        return Err(last_err);
    }
    Ok((language.unwrap_or_else(|| "unknown".into()), translated, failed))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn cues(n: usize) -> Vec<Cue> {
        (0..n).map(|i| Cue { time_ms: i as i64 * 1000, text: format!("line {i}"), end_ms: None, words: None }).collect()
    }

    #[test]
    fn one_bad_batch_keeps_its_originals_and_the_rest_translate() {
        let c = cues(BATCH_SIZE * 2 + 5);
        let mut n = 0;
        let (lang, out, failed) = translate_batches(&c, |b| {
            n += 1;
            if n == 2 {
                return Ok(("hindi".into(), vec!["only one".into()]));
            }
            Ok(("hindi".into(), b.iter().map(|t| format!("EN {t}")).collect()))
        })
        .unwrap();
        assert_eq!(lang, "hindi");
        assert_eq!(failed, 1);
        assert_eq!(out.len(), c.len());
        assert_eq!(out[0], "EN line 0");
        assert_eq!(out[BATCH_SIZE], format!("line {BATCH_SIZE}"));
        assert_eq!(out[BATCH_SIZE * 2], format!("EN line {}", BATCH_SIZE * 2));
    }

    #[test]
    fn language_comes_from_the_first_batch_that_succeeded() {
        let c = cues(BATCH_SIZE + 1);
        let mut n = 0;
        let (lang, _, failed) = translate_batches(&c, |b| {
            n += 1;
            if n == 1 {
                return Err("timeout".into());
            }
            Ok(("punjabi".into(), b.to_vec()))
        })
        .unwrap();
        assert_eq!((lang.as_str(), failed), ("punjabi", 1));
    }

    #[test]
    fn every_batch_failing_is_an_error_not_an_untranslated_copy() {
        let c = cues(BATCH_SIZE + 1);
        let err = translate_batches(&c, |_| Err("no provider answered".into())).unwrap_err();
        assert_eq!(err, "no provider answered");
    }
}

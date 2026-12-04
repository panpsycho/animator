//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

import gleam/dynamic/decode
import gleam/json
import gleam/result

const drawings_key = "animator.saved-drawings"

const draft_key = "animator.current-code"

const selection_key = "animator.current-drawing"

pub fn load_selection() -> String {
  storage_get(selection_key) |> result.unwrap("")
}

pub fn save_selection(id: String) -> Nil {
  storage_set(selection_key, id)
}

pub fn load_drawing_draft(id: String) -> Result(String, Nil) {
  storage_get("animator.drawing-draft:" <> id)
}

pub fn save_drawing_draft(id: String, source: String) -> Nil {
  storage_set("animator.drawing-draft:" <> id, source)
}

pub fn load_draft() -> Result(String, Nil) {
  storage_get(draft_key)
}

pub fn save_draft(source: String) -> Nil {
  save_drawing_draft(load_selection(), source)
  storage_set(draft_key, source)
}

pub fn load_drawings() -> List(#(String, String)) {
  let drawing = {
    use name <- decode.field("name", decode.string)
    use source <- decode.field("source", decode.string)
    decode.success(#(name, source))
  }
  case storage_get(drawings_key) {
    Ok(value) -> json.parse(value, decode.list(drawing)) |> result.unwrap([])
    Error(_) -> []
  }
}

pub fn save_drawings(drawings: List(#(String, String))) -> Nil {
  let encoded =
    json.array(drawings, fn(drawing) {
      let #(name, source) = drawing
      json.object([
        #("name", json.string(name)),
        #("source", json.string(source)),
      ])
    })
  storage_set(drawings_key, json.to_string(encoded))
}

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

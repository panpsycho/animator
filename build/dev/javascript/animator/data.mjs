//# sourceMappingURL=data.mjs.map
import * as $json from "../gleam_json/gleam/json.mjs";
import * as $decode from "../gleam_stdlib/gleam/dynamic/decode.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import { Ok, toList, List$Empty$const as $List$Empty$const } from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

const selection_key = "animator.current-drawing";

const draft_key = "animator.current-code";

const drawings_key = "animator.saved-drawings";

export function load_selection() {
  let _pipe = storage_get(selection_key);
  return $result.unwrap(_pipe, "");
}

export function save_selection(id) {
  return storage_set(selection_key, id);
}

export function load_drawing_draft(id) {
  return storage_get("animator.drawing-draft:" + id);
}

export function save_drawing_draft(id, source) {
  return storage_set("animator.drawing-draft:" + id, source);
}

export function load_draft() {
  return storage_get(draft_key);
}

export function save_draft(source) {
  save_drawing_draft(load_selection(), source);
  return storage_set(draft_key, source);
}

export function load_drawings() {
  let drawing = $decode.field(
    "name",
    $decode.string,
    (name) => {
      return $decode.field(
        "source",
        $decode.string,
        (source) => { return $decode.success([name, source]); },
      );
    },
  );
  let $ = storage_get(drawings_key);
  if ($ instanceof Ok) {
    let value = $[0];
    let _pipe = $json.parse(value, $decode.list(drawing));
    return $result.unwrap(_pipe, $List$Empty$const);
  } else {
    return $List$Empty$const;
  }
}

export function save_drawings(drawings) {
  let encoded = $json.array(
    drawings,
    (drawing) => {
      let name = drawing[0];
      let source = drawing[1];
      return $json.object(
        toList([["name", $json.string(name)], ["source", $json.string(source)]]),
      );
    },
  );
  return storage_set(drawings_key, $json.to_string(encoded));
}

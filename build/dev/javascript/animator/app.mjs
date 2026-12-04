//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $option from "../gleam_stdlib/gleam/option.mjs";
import { Some, Option$None$const } from "../gleam_stdlib/gleam/option.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Error,
  toList,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
  isEqual,
} from "./gleam.mjs";
import * as $mutable_dict from "./mutable_dict.mjs";
import * as $parser from "./parser.mjs";
import * as $physics from "./physics.mjs";
import * as $physics_program from "./physics_program.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src\\app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, output, code_error, shape_slider, speed, saved_drawings, selected_drawing, physics_scene, physics_run, colored_paths) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.output = output;
    this.code_error = code_error;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.saved_drawings = saved_drawings;
    this.selected_drawing = selected_drawing;
    this.physics_scene = physics_scene;
    this.physics_run = physics_run;
    this.colored_paths = colored_paths;
  }
}
export const Model$Model = (source, code_open, output, code_error, shape_slider, speed, saved_drawings, selected_drawing, physics_scene, physics_run, colored_paths) =>
  new Model(source,
  code_open,
  output,
  code_error,
  shape_slider,
  speed,
  saved_drawings,
  selected_drawing,
  physics_scene,
  physics_run,
  colored_paths);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$output = (value) => value.output;
export const Model$Model$2 = (value) => value.output;
export const Model$Model$code_error = (value) => value.code_error;
export const Model$Model$3 = (value) => value.code_error;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$4 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$5 = (value) => value.speed;
export const Model$Model$saved_drawings = (value) => value.saved_drawings;
export const Model$Model$6 = (value) => value.saved_drawings;
export const Model$Model$selected_drawing = (value) => value.selected_drawing;
export const Model$Model$7 = (value) => value.selected_drawing;
export const Model$Model$physics_scene = (value) => value.physics_scene;
export const Model$Model$8 = (value) => value.physics_scene;
export const Model$Model$physics_run = (value) => value.physics_run;
export const Model$Model$9 = (value) => value.physics_run;
export const Model$Model$colored_paths = (value) => value.colored_paths;
export const Model$Model$10 = (value) => value.colored_paths;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SelectExample extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectExample = ($0) => new SelectExample($0);
export const Msg$isSelectExample = (value) => value instanceof SelectExample;
export const Msg$SelectExample$0 = (value) => value[0];

export class SaveDrawing extends $CustomType {}
export const Msg$SaveDrawing$const = new SaveDrawing();
export const Msg$SaveDrawing = () => Msg$SaveDrawing$const;
export const Msg$isSaveDrawing = (value) => value instanceof SaveDrawing;

export class SaveNamedDrawing extends $CustomType {
  constructor($0, $1) {
    super();
    this[0] = $0;
    this[1] = $1;
  }
}
export const Msg$SaveNamedDrawing = ($0, $1) => new SaveNamedDrawing($0, $1);
export const Msg$isSaveNamedDrawing = (value) =>
  value instanceof SaveNamedDrawing;
export const Msg$SaveNamedDrawing$0 = (value) => value[0];
export const Msg$SaveNamedDrawing$1 = (value) => value[1];

export class SetShape extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShape = ($0) => new SetShape($0);
export const Msg$isSetShape = (value) => value instanceof SetShape;
export const Msg$SetShape$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class PhysicsFrame extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$PhysicsFrame = ($0) => new PhysicsFrame($0);
export const Msg$isPhysicsFrame = (value) => value instanceof PhysicsFrame;
export const Msg$PhysicsFrame$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let selected_drawing = $data.load_selection();
  let _block;
  let _pipe = $data.load_draft();
  let _pipe$1 = $result.lazy_or(
    _pipe,
    () => { return $data.load_drawing_draft(selected_drawing); },
  );
  _block = $result.unwrap(_pipe$1, default_code);
  let source = _block;
  return [
    new Model(
      source,
      true,
      "",
      false,
      10,
      1.0,
      $data.load_drawings(),
      selected_drawing,
      Option$None$const,
      0,
      $List$Empty$const,
    ),
    $effect.batch(
      toList([
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        $effect.from((dispatch) => { return dispatch(new SetCode(source)); }),
      ]),
    ),
  ];
}

function run_source(shape_slider, source) {
  let _block;
  let _pipe = $builtins.global_frame();
  _block = $physics_program.bind(_pipe);
  let globals = _block;
  return $result.try$(
    $parser.parse_program(source, globals),
    (program) => {
      return $result.try$(
        $physics_program.configure(program, shape_slider),
        (physics) => {
          let _block$1;
          let $ = $mutable_dict.get(program, "draw");
          if ($ instanceof Error && physics instanceof Some) {
            _block$1 = new Ok($List$Empty$const);
          } else {
            let _pipe$1 = $drawing.try_draw(shape_slider, program);
            _block$1 = $result.map_error(_pipe$1, $errors.error_message);
          }
          let paths = _block$1;
          return $result.map(paths, (paths) => { return [paths, physics]; });
        },
      );
    },
  );
}

function code_failed(model, message) {
  return [
    new Model(
      model.source,
      model.code_open,
      message,
      true,
      model.shape_slider,
      model.speed,
      model.saved_drawings,
      model.selected_drawing,
      model.physics_scene,
      model.physics_run + 1,
      model.colored_paths,
    ),
    $effect.none(),
  ];
}

function next_physics_frame(run) {
  return $effect.after_paint(
    (dispatch, _) => { return dispatch(new PhysicsFrame(run)); },
  );
}

function physics_effect(scene, run) {
  let $ = $physics.ended(scene);
  if ($) {
    return $effect.none();
  } else {
    return next_physics_frame(run);
  }
}

function redraw(model) {
  let $ = run_source(model.shape_slider, model.source);
  if ($ instanceof Ok) {
    let paths = $[0][0];
    let program = $[0][1];
    let _block;
    let $1 = isEqual(
      $list.map(model.colored_paths, (path) => { return path[0]; }),
      paths
    );
    if ($1) {
      _block = model.colored_paths;
    } else {
      _block = $list.map(
        paths,
        (path) => { return [path, $render.random_color()]; },
      );
    }
    let colored_paths = _block;
    let _block$1;
    if (program instanceof Some) {
      let program$1 = program[0];
      let _pipe = $physics.new$(program$1, colored_paths);
      _block$1 = $result.map(_pipe, (var0) => { return new Some(var0); });
    } else {
      _block$1 = new Ok(Option$None$const);
    }
    let scene = _block$1;
    if (scene instanceof Ok) {
      let scene$1 = scene[0];
      let run = model.physics_run + 1;
      let render_effect = $effect.from(
        (_) => {
          let _pipe = colored_paths;
          let _pipe$1 = $list.map(
            _pipe,
            (path) => { return $render.render_path(path[0], path[1]); },
          );
          return $render.set_drawing(_pipe$1);
        },
      );
      let _block$2;
      if (scene$1 instanceof Some) {
        let scene$2 = scene$1[0];
        _block$2 = physics_effect(scene$2, run);
      } else {
        _block$2 = $effect.none();
      }
      let animation = _block$2;
      return [
        new Model(
          model.source,
          model.code_open,
          $string.inspect(paths),
          false,
          model.shape_slider,
          model.speed,
          model.saved_drawings,
          model.selected_drawing,
          scene$1,
          run,
          colored_paths,
        ),
        $effect.batch(toList([render_effect, animation])),
      ];
    } else {
      let message = scene[0];
      return code_failed(model, message);
    }
  } else {
    let message = $[0];
    return code_failed(model, message);
  }
}

function drawings(model) {
  let examples = $list.map(
    $examples.all,
    (drawing) => {
      let name = drawing[0];
      let source = drawing[1];
      return ["example:" + name, name, source];
    },
  );
  let saved = $list.map(
    model.saved_drawings,
    (drawing) => {
      let name = drawing[0];
      let source = drawing[1];
      return ["saved:" + name, name, source];
    },
  );
  return listPrepend(
    ["", "Untitled drawing", default_code],
    $list.append(examples, saved),
  );
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    return redraw(
      new Model(
        text,
        model.code_open,
        model.output,
        model.code_error,
        model.shape_slider,
        model.speed,
        model.saved_drawings,
        model.selected_drawing,
        model.physics_scene,
        model.physics_run,
        model.colored_paths,
      ),
    );
  } else if (msg instanceof SelectExample) {
    let name = msg[0];
    let $ = $list.find(
      drawings(model),
      (drawing) => { return drawing[0] === name; },
    );
    if ($ instanceof Ok) {
      let id = $[0][0];
      let original = $[0][2];
      let _block;
      let _pipe = $data.load_drawing_draft(id);
      _block = $result.unwrap(_pipe, original);
      let source = _block;
      let previous_id = model.selected_drawing;
      let previous_source = model.source;
      let $1 = redraw(
        new Model(
          source,
          model.code_open,
          model.output,
          model.code_error,
          model.shape_slider,
          model.speed,
          model.saved_drawings,
          id,
          model.physics_scene,
          model.physics_run,
          model.colored_paths,
        ),
      );
      let model$1 = $1[0];
      let draw_effect = $1[1];
      return [
        model$1,
        $effect.batch(
          toList([
            $editor.mount(source, (var0) => { return new SetCode(var0); }),
            draw_effect,
            $effect.from(
              (_) => {
                let $2 = $data.load_drawing_draft(previous_id);
                if ($2 instanceof Ok) {
                  undefined;
                } else {
                  $data.save_drawing_draft(previous_id, previous_source);
                }
                $data.save_selection(id);
                $data.save_draft(source);
                return $render.reset_clock();
              },
            ),
          ]),
        ),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SaveDrawing) {
    return [
      model,
      $effect.from(
        (dispatch) => {
          let _block;
          let _pipe = $data.prompt_drawing_name();
          _block = $string.trim(_pipe);
          let name = _block;
          if (name === "") {
            return undefined;
          } else {
            return dispatch(new SaveNamedDrawing(name, model.source));
          }
        },
      ),
    ];
  } else if (msg instanceof SaveNamedDrawing) {
    let name = msg[0];
    let source = msg[1];
    let saved_drawings = $list.key_set(model.saved_drawings, name, source);
    return [
      new Model(
        model.source,
        model.code_open,
        model.output,
        model.code_error,
        model.shape_slider,
        model.speed,
        saved_drawings,
        model.selected_drawing,
        model.physics_scene,
        model.physics_run,
        model.colored_paths,
      ),
      $effect.from(
        (_) => {
          $data.save_drawings(saved_drawings);
          return $data.save_drawing_draft("saved:" + name, source);
        },
      ),
    ];
  } else if (msg instanceof SetShape) {
    let value = msg[0];
    let $ = $int.parse(value);
    if ($ instanceof Ok) {
      let shape_slider = $[0];
      return redraw(
        new Model(
          model.source,
          model.code_open,
          model.output,
          model.code_error,
          shape_slider,
          model.speed,
          model.saved_drawings,
          model.selected_drawing,
          model.physics_scene,
          model.physics_run,
          model.colored_paths,
        ),
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetSpeed) {
    let value = msg[0];
    let $ = $result.lazy_or(
      $float.parse(value),
      () => {
        let _pipe = $int.parse(value);
        return $result.map(_pipe, $int.to_float);
      },
    );
    if ($ instanceof Ok) {
      let speed = $[0];
      return [
        new Model(
          model.source,
          model.code_open,
          model.output,
          model.code_error,
          model.shape_slider,
          speed,
          model.saved_drawings,
          model.selected_drawing,
          model.physics_scene,
          model.physics_run,
          model.colored_paths,
        ),
        $effect.from((_) => { return $render.set_speed(speed); }),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof PhysicsFrame) {
    let run = msg[0];
    let $ = model.physics_scene;
    if ($ instanceof Some && run === model.physics_run) {
      let scene = $[0];
      let $1 = $physics.advance(scene);
      if ($1 instanceof Ok) {
        let scene$1 = $1[0];
        return [
          new Model(
            model.source,
            model.code_open,
            model.output,
            model.code_error,
            model.shape_slider,
            model.speed,
            model.saved_drawings,
            model.selected_drawing,
            new Some(scene$1),
            model.physics_run,
            model.colored_paths,
          ),
          physics_effect(scene$1, run),
        ];
      } else {
        let message = $1[0];
        return code_failed(model, message);
      }
    } else {
      return [model, $effect.none()];
    }
  } else {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.output,
        model.code_error,
        model.shape_slider,
        model.speed,
        model.saved_drawings,
        model.selected_drawing,
        model.physics_scene,
        model.physics_run,
        model.colored_paths,
      ),
      $effect.none(),
    ];
  }
}

function view_shape_slider(value) {
  return $html.label(
    $List$Empty$const,
    toList([
      $html.text("Shape"),
      $html.input(
        toList([
          $attr.type_("range"),
          $attr.min("0"),
          $attr.max("100"),
          $attr.value($int.to_string(value)),
          $attr.attribute("data-test-id", "shape-slider"),
          $event.on_input((var0) => { return new SetShape(var0); }),
        ]),
      ),
    ]),
  );
}

function view_drawing_controls(model) {
  return $html.div(
    toList([$attr.class$("canvas-control-group")]),
    toList([
      view_shape_slider(model.shape_slider),
      $html.label(
        $List$Empty$const,
        toList([
          $html.text("Speed"),
          $html.input(
            toList([
              $attr.type_("range"),
              $attr.min("-2"),
              $attr.max("2"),
              $attr.step("0.1"),
              $attr.value($float.to_string(model.speed)),
              $attr.attribute("data-test-id", "speed-slider"),
              $event.on_input((var0) => { return new SetSpeed(var0); }),
            ]),
          ),
          $html.text($float.to_string(model.speed) + "×"),
        ]),
      ),
    ]),
  );
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      toList([
        $attr.class$("icon-btn reveal-code"),
        $attr.attribute("title", "Show code"),
        $event.on_click(Msg$ToggleCode$const),
      ]),
      toList([$html.text("⟩")]),
    );
  }
}

function view_anim(model) {
  let physics_open = $option.is_some(model.physics_scene);
  return $html.div(
    toList([$attr.class$("canvas-area")]),
    toList([
      view_reveal_code(model),
      (() => {
        let $ = physics_open && !model.code_error;
        if ($) {
          return $element.none();
        } else {
          return $html.pre(
            toList([$attr.class$("output")]),
            toList([$html.text(model.output)]),
          );
        }
      })(),
      $html.div(
        toList([$attr.class$("canvas-stage")]),
        toList([
          $html.canvas(
            toList([
              $attr.class$("canvas"),
              $attr.id("animation-canvas"),
              $attr.hidden(physics_open),
            ]),
          ),
          (() => {
            let $ = model.physics_scene;
            if ($ instanceof Some) {
              let scene = $[0];
              return $physics.view(scene);
            } else {
              return $element.none();
            }
          })(),
        ]),
      ),
      $html.div(
        toList([$attr.class$("canvas-controls")]),
        toList([
          (() => {
            let $ = model.physics_scene;
            if ($ instanceof Some) {
              return view_shape_slider(model.shape_slider);
            } else {
              return view_drawing_controls(model);
            }
          })(),
        ]),
      ),
    ]),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    toList([$attr.class$(app_class)]),
    toList([
      $html.div(
        toList([$attr.class$("code-col")]),
        toList([
          $editor.view_panel_with_examples(
            Msg$ToggleCode$const,
            (var0) => { return new SelectExample(var0); },
            Msg$SaveDrawing$const,
            model.selected_drawing,
            $list.map(
              drawings(model),
              (drawing) => { return [drawing[0], drawing[1]]; },
            ),
          ),
        ]),
      ),
      view_anim(model),
    ]),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      404,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 12750,
        end: 12799,
        pattern_start: 12761,
        pattern_end: 12766
      }
    )
  }
  return undefined;
}

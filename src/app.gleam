//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import examples
import gleam/float
import gleam/int
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/result
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import mutable_dict
import parser
import physics
import physics_program
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// ""https://your-username.github.io/animator/"."
pub const public_url = "https://panpsycho.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = "https://drive.google.com/file/d/1hqnthGNU62OC28_2zi5JZzJ0F14i7jlk/view?usp=sharing"

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    output: String,
    code_error: Bool,
    shape_slider: Int,
    speed: Float,
    saved_drawings: List(#(String, String)),
    selected_drawing: String,
    physics_scene: Option(physics.Scene),
    physics_run: Int,
    colored_paths: List(#(Path, String)),
  )
}

pub type Msg {
  SetCode(String)
  SelectExample(String)
  SaveDrawing
  SaveNamedDrawing(String, String)
  SetShape(String)
  SetSpeed(String)
  PhysicsFrame(Int)

  // Layout controls
  ToggleCode
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let selected_drawing = data.load_selection()
  let source =
    data.load_draft()
    |> result.lazy_or(fn() { data.load_drawing_draft(selected_drawing) })
    |> result.unwrap(default_code)
  #(
    Model(
      source: source,
      code_open: True,
      output: "",
      code_error: False,
      shape_slider: 10,
      speed: 1.0,
      saved_drawings: data.load_drawings(),
      selected_drawing: selected_drawing,
      physics_scene: None,
      physics_run: 0,
      colored_paths: [],
    ),
    // Effects that happen automatically at the start go here.
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(source)) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(
  shape_slider: Int,
  source: String,
) -> Result(#(List(Path), Option(physics_program.Program)), String) {
  let globals = builtins.global_frame() |> physics_program.bind
  use program <- result.try(parser.parse_program(source, globals))
  use physics <- result.try(physics_program.configure(program, shape_slider))
  let paths = case mutable_dict.get(program, "draw"), physics {
    Error(_), Some(_) -> Ok([])
    _, _ ->
      drawing.try_draw(shape_slider, program)
      |> result.map_error(errors.error_message)
  }
  use paths <- result.map(paths)
  #(paths, physics)
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())
    PhysicsFrame(run) ->
      case model.physics_scene {
        Some(scene) if run == model.physics_run ->
          case physics.advance(scene) {
            Ok(scene) -> #(
              Model(..model, physics_scene: Some(scene)),
              physics_effect(scene, run),
            )
            Error(message) -> code_failed(model, message)
          }
        _ -> #(model, effect.none())
      }

    // After each keystroke in the editor, evaluate user code and report errors.
    SetCode(text) -> redraw(Model(..model, source: text))
    SaveDrawing -> #(
      model,
      effect.from(fn(dispatch) {
        let name = data.prompt_drawing_name() |> string.trim
        case name {
          "" -> Nil
          _ -> dispatch(SaveNamedDrawing(name, model.source))
        }
      }),
    )
    SaveNamedDrawing(name, source) -> {
      let saved_drawings = list.key_set(model.saved_drawings, name, source)
      #(
        Model(..model, saved_drawings: saved_drawings),
        effect.from(fn(_) {
          data.save_drawings(saved_drawings)
          data.save_drawing_draft("saved:" <> name, source)
        }),
      )
    }
    SelectExample(name) ->
      case list.find(drawings(model), fn(drawing) { drawing.0 == name }) {
        Ok(#(id, _, original)) -> {
          let source = data.load_drawing_draft(id) |> result.unwrap(original)
          let previous_id = model.selected_drawing
          let previous_source = model.source
          let #(model, draw_effect) =
            redraw(Model(..model, source: source, selected_drawing: id))
          #(
            model,
            effect.batch([
              editor.mount(source, SetCode),
              draw_effect,
              effect.from(fn(_) {
                case data.load_drawing_draft(previous_id) {
                  Ok(_) -> Nil
                  Error(_) ->
                    data.save_drawing_draft(previous_id, previous_source)
                }
                data.save_selection(id)
                data.save_draft(source)
                render.reset_clock()
              }),
            ]),
          )
        }
        Error(_) -> #(model, effect.none())
      }
    SetShape(value) ->
      case int.parse(value) {
        Ok(shape_slider) -> redraw(Model(..model, shape_slider: shape_slider))
        Error(_) -> #(model, effect.none())
      }
    SetSpeed(value) ->
      case
        result.lazy_or(float.parse(value), fn() {
          int.parse(value) |> result.map(int.to_float)
        })
      {
        Ok(speed) -> #(
          Model(..model, speed: speed),
          effect.from(fn(_) { render.set_speed(speed) }),
        )
        Error(_) -> #(model, effect.none())
      }
  }
}

fn next_physics_frame(run: Int) -> Effect(Msg) {
  effect.after_paint(fn(dispatch, _) { dispatch(PhysicsFrame(run)) })
}

fn drawings(model: Model) -> List(#(String, String, String)) {
  let examples =
    list.map(examples.all, fn(drawing) {
      let #(name, source) = drawing
      #("example:" <> name, name, source)
    })
  let saved =
    list.map(model.saved_drawings, fn(drawing) {
      let #(name, source) = drawing
      #("saved:" <> name, name, source)
    })
  [#("", "Untitled drawing", default_code), ..list.append(examples, saved)]
}

fn physics_effect(scene: physics.Scene, run: Int) -> Effect(Msg) {
  case physics.ended(scene) {
    True -> effect.none()
    False -> next_physics_frame(run)
  }
}

fn code_failed(model: Model, message: String) -> #(Model, Effect(Msg)) {
  #(
    Model(
      ..model,
      output: message,
      code_error: True,
      physics_run: model.physics_run + 1,
    ),
    effect.none(),
  )
}

fn redraw(model: Model) -> #(Model, Effect(Msg)) {
  case run_source(model.shape_slider, model.source) {
    Ok(#(paths, program)) -> {
      let colored_paths = case
        list.map(model.colored_paths, fn(path) { path.0 }) == paths
      {
        True -> model.colored_paths
        False -> list.map(paths, fn(path) { #(path, render.random_color()) })
      }
      let scene = case program {
        Some(program) -> physics.new(program, colored_paths) |> result.map(Some)
        None -> Ok(None)
      }
      case scene {
        Error(message) -> code_failed(model, message)
        Ok(scene) -> {
          let run = model.physics_run + 1
          let render_effect =
            effect.from(fn(_) {
              colored_paths
              |> list.map(fn(path) { render.render_path(path.0, path.1) })
              |> render.set_drawing
            })
          let animation = case scene {
            Some(scene) -> physics_effect(scene, run)
            None -> effect.none()
          }
          #(
            Model(
              ..model,
              output: string.inspect(paths),
              code_error: False,
              colored_paths: colored_paths,
              physics_scene: scene,
              physics_run: run,
            ),
            effect.batch([render_effect, animation]),
          )
        }
      }
    }
    Error(message) -> code_failed(model, message)
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel_with_examples(
        ToggleCode,
        SelectExample,
        SaveDrawing,
        model.selected_drawing,
        list.map(drawings(model), fn(drawing) { #(drawing.0, drawing.1) }),
      ),
    ]),
    view_anim(model),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  let physics_open = option.is_some(model.physics_scene)
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    case physics_open && !model.code_error {
      True -> element.none()
      False -> html.pre([attr.class("output")], [html.text(model.output)])
    },
    html.div([attr.class("canvas-stage")], [
      html.canvas([
        attr.class("canvas"),
        attr.id("animation-canvas"),
        attr.hidden(physics_open),
      ]),
      case model.physics_scene {
        Some(scene) -> physics.view(scene)
        None -> element.none()
      },
    ]),
    html.div([attr.class("canvas-controls")], [
      case model.physics_scene {
        Some(_) -> view_shape_slider(model.shape_slider)
        None -> view_drawing_controls(model)
      },
    ]),
  ])
}

fn view_drawing_controls(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-control-group")], [
    view_shape_slider(model.shape_slider),
    html.label([], [
      html.text("Speed"),
      html.input([
        attr.type_("range"),
        attr.min("-2"),
        attr.max("2"),
        attr.step("0.1"),
        attr.value(float.to_string(model.speed)),
        attr.attribute("data-test-id", "speed-slider"),
        event.on_input(SetSpeed),
      ]),
      html.text(float.to_string(model.speed) <> "×"),
    ]),
  ])
}

fn view_shape_slider(value: Int) -> Element(Msg) {
  html.label([], [
    html.text("Shape"),
    html.input([
      attr.type_("range"),
      attr.min("0"),
      attr.max("100"),
      attr.value(int.to_string(value)),
      attr.attribute("data-test-id", "shape-slider"),
      event.on_input(SetShape),
    ]),
  ])
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}

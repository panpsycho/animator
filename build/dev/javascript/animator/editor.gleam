//// The draw-function code pane: the CodeMirror FFI glue and the side-by-side
//// panel view. app wires the editor's messages through the generic msg-typed
//// helpers here, so this module never depends back on app.

import data
import gleam/list
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event

// ── CodeMirror FFI ──────────────────────────────────────────────────────────

@external(javascript, "./editor_ffi.mjs", "mountEditor")
fn do_mount(text: String, on_change: fn(String) -> Nil) -> Nil

/// Mount a CodeMirror editor, saving each edit before routing it to on_change.
/// Mounting tears down any previous editor itself, so re-mounting just calls this
/// again — there is no separate unmount.
/// Mounting an editor doesn't change the animation. To animate the text in a
/// new editor, the caller has to update the animation too.
pub fn mount(text: String, on_change: fn(String) -> msg) -> Effect(msg) {
  effect.from(fn(dispatch) {
    do_mount(text, fn(source) {
      data.save_draft(source)
      dispatch(on_change(source))
    })
  })
}

// ── View ──────────────────────────────────────────────────────────────────────

/// The code panel that sits beside the drawing: the live editor and a reference
/// of the built-in inputs and functions. The latest code that runs is rendered
/// continuously, so there is no explicit apply step.
pub fn view_panel(on_collapse: msg) -> Element(msg) {
  view_panel_with_controls(on_collapse, element.none())
}

pub fn view_panel_with_examples(
  on_collapse: msg,
  on_example: fn(String) -> msg,
  on_save: msg,
  selected_drawing: String,
  drawings: List(#(String, String)),
) -> Element(msg) {
  let options =
    list.map(drawings, fn(drawing) {
      let #(id, name) = drawing
      html.option([attr.value(id), attr.selected(id == selected_drawing)], name)
    })
  let picker =
    html.div([attr.class("drawing-picker")], [
      html.label([attr.for("drawing-select")], [html.text("Examples")]),
      html.select(
        [
          attr.id("drawing-select"),
          attr.attribute("data-test-id", "drawing-select"),
          event.on_change(on_example),
        ],
        options,
      ),
      html.button(
        [attr.type_("button"), attr.class("icon-btn"), event.on_click(on_save)],
        [html.text("Save")],
      ),
    ])
  view_panel_with_controls(on_collapse, picker)
}

fn view_panel_with_controls(
  on_collapse: msg,
  controls: Element(msg),
) -> Element(msg) {
  html.div([attr.class("code-panel")], [
    html.div([attr.class("code-header")], [
      html.span([attr.class("code-title")], [html.text("draw code")]),
      html.button(
        [
          attr.class("icon-btn"),
          attr.attribute("title", "Hide code"),
          event.on_click(on_collapse),
        ],
        [html.text("⟨")],
      ),
    ]),
    // The editor fills this wrapper.
    html.div([attr.class("code-editor-wrap")], [
      // CodeMirror mounts into this node (see mount). It is rendered as
      // unsafe_raw_html with constant empty content so Lustre never
      // re-patches it and the editor DOM survives re-renders.
      element.unsafe_raw_html(
        "",
        "div",
        [attr.id("code-editor"), attr.class("code-editor")],
        "",
      ),
    ]),
    controls,
    view_reference_panel(),
  ])
}

// ── Built-in reference ──────────────────────────────────────────────────────

// One entry in the reference panel: a signature (monospace) and a plain-English
// description.
type RefEntry {
  RefEntry(signature: String, description: String)
}

fn inputs() -> List(RefEntry) {
  [
    RefEntry("shape_slider: Int", "the shape slider value, in [0, 100]"),
  ]
}

fn functions() -> List(RefEntry) {
  [
    RefEntry("random(min: Int, max: Int) -> Int", "a random int in [min, max)"),
    RefEntry("abs(n: Int) -> Int", "the absolute value of `n`"),
    RefEntry(
      "Point(x: Int, y: Int)",
      "a point on the canvas: (0, 0) is the center, x and y run from -500 to 500, and y grows downward",
    ),
    RefEntry("Line(start: Point, end: Point)", "a straight-line shape"),
    RefEntry(
      "Path(shape, start: Int, end: Int, thickness: Int)",
      "draws a shape between times `start` and `end`, in 1/10 s (end <= start draws it instantly)",
    ),
  ]
}

// The gleam/list functions the language supports, under their real names. A
// fn(...) below is any function: a fn(x) { ... } written on the spot, a
// helper's name, or a capture like add(1, _).
fn list_functions() -> List(RefEntry) {
  [
    RefEntry(
      "list.map(list, fn(a) -> b) -> List(b)",
      "each element through `fn`",
    ),
    RefEntry(
      "list.filter(list, fn(a) -> Bool) -> List(a)",
      "only the elements `fn` says True to",
    ),
    RefEntry("list.append(list, list) -> List(a)", "one list after the other"),
    RefEntry("list.length(list) -> Int", "the number of elements"),
    RefEntry(
      "list.flatten(List(List(a))) -> List(a)",
      "the inner lists, end to end",
    ),
  ]
}

// A collapsible panel of the inputs and built-ins available to draw, with
// their types/signatures. Uses native <details>/<summary> so it needs no model
// state, and starts collapsed to leave more room for the editor.
fn view_reference_panel() -> Element(msg) {
  html.details([attr.class("reference")], [
    html.summary([attr.class("reference-summary")], [
      html.text("Built-ins"),
    ]),
    html.div([attr.class("reference-body")], [
      ref_group("Inputs", inputs()),
      ref_group("Functions", functions()),
      ref_group("Lists", list_functions()),
      ref_group("Physics mode", physics_functions()),
    ]),
  ])
}

fn physics_functions() -> List(RefEntry) {
  [
    RefEntry(
      "fn physics(shape_slider: Int) -> List(PhysicsRule)",
      "Runs the scene automatically. Return settings, starting shapes, and timed actions. Paths from draw are solid.",
    ),
    RefEntry(
      "world(half_size, bounce_percent, max_speed, steps_per_frame, replace_rings)",
      "Sets arena size, restitution, speed cap, and time steps. Use 1 to replace escaped rings or 0 to leave them gone.",
    ),
    RefEntry(
      "gravity(x, y)",
      "Acceleration in world units per second squared. Positive y points down.",
    ),
    RefEntry(
      "ball(x, y, vx, vy, radius)",
      "Adds a ball with its starting position, velocity, and radius.",
    ),
    RefEntry(
      "racer(x, y, vx, vy, radius, hue)",
      "Adds a colored ball. Hue is 0 to 359, with 0 red, 120 green, and 240 blue.",
    ),
    RefEntry(
      "wall(x, y, width, height, travel_x, travel_y, grow_width, grow_height, period_ms)",
      "Adds a bouncing wall. Travel and growth are signed amplitudes around its center and base size. Both repeat over the given period in milliseconds.",
    ),
    RefEntry(
      "danger(x, y, width, height, travel_x, travel_y, grow_width, grow_height, period_ms)",
      "Moves and grows like wall. Touching it eliminates a ball.",
    ),
    RefEntry(
      "finish_line(x, y, width, height)",
      "The first ball to touch this rectangle wins. Use clear_finish() to remove it.",
    ),
    RefEntry(
      "fn race_event(ms, eliminated, won, winner_hue, shape_slider)",
      "Optional. Return actions when a racer is eliminated or wins. For example, return [chime()] when won is True.",
    ),
    RefEntry(
      "remove_wall(index), clear_walls()",
      "Remove a wall or danger by its zero-based index, or remove all of them.",
    ),
    RefEntry(
      "ring(radius, gap, angle, spin, inward_speed, width)",
      "Adds a centered ring. Gap width and starting angle are in degrees, spin is in degrees per second, and inward speed is in world units per second. Use a zero gap for a closed ring.",
    ),
    RefEntry(
      "polygon(sides, x, y, vx, vy, radius, angle, spin)",
      "Adds a regular polygon with 3 to 12 sides. Radius runs from center to vertex. Angles and spin use degrees and degrees per second.",
    ),
    RefEntry(
      "at(milliseconds, action)",
      "Runs an action once at a simulated time. For example, at(1200, ball(0, -40, 200, 0, 12)) spawns a ball after 1.2 seconds.",
    ),
    RefEntry(
      "fn physics_tick(ms, escapes, escaped, crushed, ball_count, shape_slider, positions, radii)",
      "Optional. Return actions each frame, or []. Escaped and crushed are booleans. Positions are Points in body order, and radii are integers in ring order from inner to outer.",
    ),
    RefEntry(
      "chime(), stop(), continue_scene()",
      "Play a chime, freeze the scene, or let it continue after a crush.",
    ),
    RefEntry(
      "kick(index, vx, vy), remove_body(index), remove_ring(index)",
      "Change a body's velocity or remove a body or ring by its zero-based index.",
    ),
    RefEntry(
      "ring_motion(index, gap, spin, inward_speed), clear_bodies(), clear_rings()",
      "Change how a ring moves or remove every body or ring.",
    ),
  ]
}

fn ref_group(title: String, entries: List(RefEntry)) -> Element(msg) {
  html.div([attr.class("reference-group")], [
    html.div([attr.class("reference-group-title")], [html.text(title)]),
    html.div(
      [attr.class("reference-rows")],
      list.map(entries, fn(e) {
        html.div([attr.class("reference-row")], [
          html.code([attr.class("reference-sig")], [
            html.text(e.signature),
          ]),
          html.span([attr.class("reference-desc")], [
            html.text(e.description),
          ]),
        ])
      }),
    ),
  ])
}

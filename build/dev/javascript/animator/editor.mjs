//# sourceMappingURL=editor.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $data from "./data.mjs";
import { mountEditor as do_mount } from "./editor_ffi.mjs";
import { toList, CustomType as $CustomType } from "./gleam.mjs";

class RefEntry extends $CustomType {
  constructor(signature, description) {
    super();
    this.signature = signature;
    this.description = description;
  }
}

/**
 * Mount a CodeMirror editor, saving each edit before routing it to on_change.
 * Mounting tears down any previous editor itself, so re-mounting just calls this
 * again — there is no separate unmount.
 * Mounting an editor doesn't change the animation. To animate the text in a
 * new editor, the caller has to update the animation too.
 */
export function mount(text, on_change) {
  return $effect.from(
    (dispatch) => {
      return do_mount(
        text,
        (source) => {
          $data.save_draft(source);
          return dispatch(on_change(source));
        },
      );
    },
  );
}

function physics_functions() {
  return toList([
    new RefEntry(
      "fn physics(shape_slider: Int) -> List(PhysicsRule)",
      "Runs the scene automatically. Return settings, starting shapes, and timed actions. Paths from draw are solid.",
    ),
    new RefEntry(
      "world(half_size, bounce_percent, max_speed, steps_per_frame, replace_rings)",
      "Sets arena size, restitution, speed cap, and time steps. Use 1 to replace escaped rings or 0 to leave them gone.",
    ),
    new RefEntry(
      "gravity(x, y)",
      "Acceleration in world units per second squared. Positive y points down.",
    ),
    new RefEntry(
      "ball(x, y, vx, vy, radius)",
      "Adds a ball with its starting position, velocity, and radius.",
    ),
    new RefEntry(
      "racer(x, y, vx, vy, radius, hue)",
      "Adds a colored ball. Hue is 0 to 359, with 0 red, 120 green, and 240 blue.",
    ),
    new RefEntry(
      "wall(x, y, width, height, travel_x, travel_y, grow_width, grow_height, period_ms)",
      "Adds a bouncing wall. Travel and growth are signed amplitudes around its center and base size. Both repeat over the given period in milliseconds.",
    ),
    new RefEntry(
      "danger(x, y, width, height, travel_x, travel_y, grow_width, grow_height, period_ms)",
      "Moves and grows like wall. Touching it eliminates a ball.",
    ),
    new RefEntry(
      "finish_line(x, y, width, height)",
      "The first ball to touch this rectangle wins. Use clear_finish() to remove it.",
    ),
    new RefEntry(
      "fn race_event(ms, eliminated, won, winner_hue, shape_slider)",
      "Optional. Return actions when a racer is eliminated or wins. For example, return [chime()] when won is True.",
    ),
    new RefEntry(
      "remove_wall(index), clear_walls()",
      "Remove a wall or danger by its zero-based index, or remove all of them.",
    ),
    new RefEntry(
      "ring(radius, gap, angle, spin, inward_speed, width)",
      "Adds a centered ring. Gap width and starting angle are in degrees, spin is in degrees per second, and inward speed is in world units per second. Use a zero gap for a closed ring.",
    ),
    new RefEntry(
      "polygon(sides, x, y, vx, vy, radius, angle, spin)",
      "Adds a regular polygon with 3 to 12 sides. Radius runs from center to vertex. Angles and spin use degrees and degrees per second.",
    ),
    new RefEntry(
      "at(milliseconds, action)",
      "Runs an action once at a simulated time. For example, at(1200, ball(0, -40, 200, 0, 12)) spawns a ball after 1.2 seconds.",
    ),
    new RefEntry(
      "fn physics_tick(ms, escapes, escaped, crushed, ball_count, shape_slider, positions, radii)",
      "Optional. Return actions each frame, or []. Escaped and crushed are booleans. Positions are Points in body order, and radii are integers in ring order from inner to outer.",
    ),
    new RefEntry(
      "chime(), stop(), continue_scene()",
      "Play a chime, freeze the scene, or let it continue after a crush.",
    ),
    new RefEntry(
      "kick(index, vx, vy), remove_body(index), remove_ring(index)",
      "Change a body's velocity or remove a body or ring by its zero-based index.",
    ),
    new RefEntry(
      "ring_motion(index, gap, spin, inward_speed), clear_bodies(), clear_rings()",
      "Change how a ring moves or remove every body or ring.",
    ),
  ]);
}

function ref_group(title, entries) {
  return $html.div(
    toList([$attr.class$("reference-group")]),
    toList([
      $html.div(
        toList([$attr.class$("reference-group-title")]),
        toList([$html.text(title)]),
      ),
      $html.div(
        toList([$attr.class$("reference-rows")]),
        $list.map(
          entries,
          (e) => {
            return $html.div(
              toList([$attr.class$("reference-row")]),
              toList([
                $html.code(
                  toList([$attr.class$("reference-sig")]),
                  toList([$html.text(e.signature)]),
                ),
                $html.span(
                  toList([$attr.class$("reference-desc")]),
                  toList([$html.text(e.description)]),
                ),
              ]),
            );
          },
        ),
      ),
    ]),
  );
}

function list_functions() {
  return toList([
    new RefEntry(
      "list.map(list, fn(a) -> b) -> List(b)",
      "each element through `fn`",
    ),
    new RefEntry(
      "list.filter(list, fn(a) -> Bool) -> List(a)",
      "only the elements `fn` says True to",
    ),
    new RefEntry(
      "list.append(list, list) -> List(a)",
      "one list after the other",
    ),
    new RefEntry("list.length(list) -> Int", "the number of elements"),
    new RefEntry(
      "list.flatten(List(List(a))) -> List(a)",
      "the inner lists, end to end",
    ),
  ]);
}

function functions() {
  return toList([
    new RefEntry(
      "random(min: Int, max: Int) -> Int",
      "a random int in [min, max)",
    ),
    new RefEntry("abs(n: Int) -> Int", "the absolute value of `n`"),
    new RefEntry(
      "Point(x: Int, y: Int)",
      "a point on the canvas: (0, 0) is the center, x and y run from -500 to 500, and y grows downward",
    ),
    new RefEntry("Line(start: Point, end: Point)", "a straight-line shape"),
    new RefEntry(
      "Path(shape, start: Int, end: Int, thickness: Int)",
      "draws a shape between times `start` and `end`, in 1/10 s (end <= start draws it instantly)",
    ),
  ]);
}

function inputs() {
  return toList([
    new RefEntry("shape_slider: Int", "the shape slider value, in [0, 100]"),
  ]);
}

function view_reference_panel() {
  return $html.details(
    toList([$attr.class$("reference")]),
    toList([
      $html.summary(
        toList([$attr.class$("reference-summary")]),
        toList([$html.text("Built-ins")]),
      ),
      $html.div(
        toList([$attr.class$("reference-body")]),
        toList([
          ref_group("Inputs", inputs()),
          ref_group("Functions", functions()),
          ref_group("Lists", list_functions()),
          ref_group("Physics mode", physics_functions()),
        ]),
      ),
    ]),
  );
}

function view_panel_with_controls(on_collapse, controls) {
  return $html.div(
    toList([$attr.class$("code-panel")]),
    toList([
      $html.div(
        toList([$attr.class$("code-header")]),
        toList([
          $html.span(
            toList([$attr.class$("code-title")]),
            toList([$html.text("draw code")]),
          ),
          $html.button(
            toList([
              $attr.class$("icon-btn"),
              $attr.attribute("title", "Hide code"),
              $event.on_click(on_collapse),
            ]),
            toList([$html.text("⟨")]),
          ),
        ]),
      ),
      $html.div(
        toList([$attr.class$("code-editor-wrap")]),
        toList([
          $element.unsafe_raw_html(
            "",
            "div",
            toList([$attr.id("code-editor"), $attr.class$("code-editor")]),
            "",
          ),
        ]),
      ),
      controls,
      view_reference_panel(),
    ]),
  );
}

/**
 * The code panel that sits beside the drawing: the live editor and a reference
 * of the built-in inputs and functions. The latest code that runs is rendered
 * continuously, so there is no explicit apply step.
 */
export function view_panel(on_collapse) {
  return view_panel_with_controls(on_collapse, $element.none());
}

export function view_panel_with_examples(
  on_collapse,
  on_example,
  on_save,
  selected_drawing,
  drawings
) {
  let options = $list.map(
    drawings,
    (drawing) => {
      let id = drawing[0];
      let name = drawing[1];
      return $html.option(
        toList([$attr.value(id), $attr.selected(id === selected_drawing)]),
        name,
      );
    },
  );
  let picker = $html.div(
    toList([$attr.class$("drawing-picker")]),
    toList([
      $html.label(
        toList([$attr.for$("drawing-select")]),
        toList([$html.text("Examples")]),
      ),
      $html.select(
        toList([
          $attr.id("drawing-select"),
          $attr.attribute("data-test-id", "drawing-select"),
          $event.on_change(on_example),
        ]),
        options,
      ),
      $html.button(
        toList([
          $attr.type_("button"),
          $attr.class$("icon-btn"),
          $event.on_click(on_save),
        ]),
        toList([$html.text("Save")]),
      ),
    ]),
  );
  return view_panel_with_controls(on_collapse, picker);
}

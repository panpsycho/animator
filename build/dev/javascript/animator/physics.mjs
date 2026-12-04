//# sourceMappingURL=physics.mjs.map
import * as $bit_array from "../gleam_stdlib/gleam/bit_array.mjs";
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $option from "../gleam_stdlib/gleam/option.mjs";
import { None, Some } from "../gleam_stdlib/gleam/option.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $svg from "../lustre/lustre/element/svg.mjs";
import * as $evaluator from "./evaluator.mjs";
import {
  Ok,
  toList,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  toBitArray,
  sizedInt,
  stringBits,
} from "./gleam.mjs";
import * as $physics_program from "./physics_program.mjs";
import { Playback } from "./physics_program.mjs";
import * as $physics_world from "./physics_world.mjs";
import * as $shape from "./shape.mjs";
import { Line } from "./shape.mjs";

class Scene extends $CustomType {
  constructor(world, paths, program, timeline, ticks, playback, sound) {
    super();
    this.world = world;
    this.paths = paths;
    this.program = program;
    this.timeline = timeline;
    this.ticks = ticks;
    this.playback = playback;
    this.sound = sound;
  }
}

function apply_commands(scene, commands) {
  return $result.map(
    $physics_program.apply_actions(scene.world, scene.playback, commands),
    (state) => {
      let world = state[0];
      let playback = state[1];
      return new Scene(
        world,
        scene.paths,
        scene.program,
        scene.timeline,
        scene.ticks,
        playback,
        scene.sound,
      );
    },
  );
}

function milliseconds(scene) {
  return globalThis.Math.trunc((scene.ticks * 1000) / 240);
}

function run_due(scene) {
  let time = milliseconds(scene);
  let $ = $list.split_while(
    scene.timeline,
    (event) => { return event.milliseconds <= time; },
  );
  let due = $[0];
  let future = $[1];
  let commands = $list.map(due, (event) => { return event.action; });
  return apply_commands(
    new Scene(
      scene.world,
      scene.paths,
      scene.program,
      future,
      scene.ticks,
      scene.playback,
      scene.sound,
    ),
    commands,
  );
}

export function chime() {
  let samples = 1440;
  let _block;
  let _pipe = $int.range(
    0,
    samples,
    $List$Empty$const,
    (out, index) => {
      let time = $int.to_float(index) / 8000.0;
      let envelope = $float.min(1.0, time / 0.015) * (1.0 - (time / 0.18));
      let wave = $physics_world.sine(
        $physics_world.turn * ((480.0 * time) + ((1400.0 * time) * time)),
      );
      let sample = $float.round((10000.0 * envelope) * wave);
      return listPrepend(toBitArray([sizedInt(sample, 16, false)]), out);
    },
  );
  let _pipe$1 = $list.reverse(_pipe);
  _block = $bit_array.concat(_pipe$1);
  let pcm = _block;
  let bytes = samples * 2;
  let chunk_size = 36 + bytes;
  let wave = toBitArray([
    stringBits("RIFF"),
    sizedInt(chunk_size, 32, false),
    stringBits("WAVEfmt "),
    16, 0, 0, 0,
    1, 0,
    1, 0,
    64, 31, 0, 0,
    128, 62, 0, 0,
    2, 0,
    16, 0,
    stringBits("data"),
    sizedInt(bytes, 32, false),
    pcm,
  ]);
  return "data:audio/wav;base64," + $bit_array.base64_encode(wave, true);
}

export function new$(program, paths) {
  let world = $physics_world.new$(
    program.config,
    $list.map(paths, (path) => { return path[0]; }),
  );
  let _pipe = new Scene(
    world,
    paths,
    program,
    program.timeline,
    0,
    new Playback(false, 0, false),
    chime(),
  );
  return run_due(_pipe);
}

export function ended(scene) {
  return (scene.world.crushed || scene.playback.stopped) || $physics_world.race_ended(
    scene.world,
  );
}

export function advance(scene) {
  let before = scene.world;
  return $result.try$(
    $list.try_fold(
      $list.repeat(undefined, scene.world.config.substeps),
      scene,
      (scene, _) => {
        let $ = ended(scene);
        if ($) {
          return new Ok(scene);
        } else {
          let world = $physics_world.advance_once(scene.world);
          let _pipe = new Scene(
            world,
            scene.paths,
            scene.program,
            scene.timeline,
            scene.ticks + 1,
            (() => {
              let _record = scene.playback;
              return new Playback(
                _record.stopped,
                _record.sounds,
                world.crushed,
              );
            })(),
            scene.sound,
          );
          return run_due(_pipe);
        }
      },
    ),
    (scene) => {
      return $result.try$(
        $physics_program.tick(
          scene.program,
          scene.world,
          milliseconds(scene),
          scene.world.escapes > before.escapes,
        ),
        (commands) => {
          return $result.try$(
            $physics_program.race_actions(
              scene.program,
              before,
              scene.world,
              milliseconds(scene),
            ),
            (race_commands) => {
              return apply_commands(
                scene,
                $list.append(commands, race_commands),
              );
            },
          );
        },
      );
    },
  );
}

function chime_audio(scene) {
  let count = scene.playback.sounds;
  return $html.audio(
    toList([
      $attr.id("physics-chime"),
      $attr.src((scene.sound + "#chime-") + $int.to_string(count)),
      $attr.hidden(true),
      $attr.autoplay(count > 0),
      $attr.preload("auto"),
    ]),
    $List$Empty$const,
  );
}

function ball_color(hue) {
  let $ = hue < 0;
  if ($) {
    return "#fff0af";
  } else {
    return ("hsl(" + $int.to_string(hue)) + " 90% 68%)";
  }
}

function hue_name(hue) {
  let h = hue;
  if ((h < 15) || (h >= 345)) {
    return "Red";
  } else {
    let h = hue;
    if (h < 45) {
      return "Orange";
    } else {
      let h = hue;
      if (h < 70) {
        return "Yellow";
      } else {
        let h = hue;
        if (h < 165) {
          return "Green";
        } else {
          let h = hue;
          if (h < 200) {
            return "Cyan";
          } else {
            let h = hue;
            if (h < 265) {
              return "Blue";
            } else {
              let h = hue;
              if (h < 300) {
                return "Purple";
              } else {
                return "Pink";
              }
            }
          }
        }
      }
    }
  }
}

function status_text(scene) {
  let world = scene.world;
  let $ = world.winner;
  let $1 = world.config.finish;
  if ($ instanceof Some) {
    let hue = $[0];
    if (hue === -1) {
      return "Gold wins";
    } else {
      return hue_name(hue) + " wins";
    }
  } else if ($1 instanceof Some && world.eliminated > 0) {
    let $2 = $physics_world.race_ended(world);
    if ($2) {
      return "All racers eliminated";
    } else {
      return $int.to_string(world.eliminated) + " eliminated";
    }
  } else {
    let $2 = world.crushed;
    let $3 = scene.playback.stopped;
    if ($2) {
      return "Ball crushed";
    } else if ($3) {
      return "Scene ended";
    } else {
      return "";
    }
  }
}

function view_box(box, fill, stroke, dash) {
  return $svg.rect(
    toList([
      $attr.attribute("x", $float.to_string(box.center.x - (box.width / 2.0))),
      $attr.attribute("y", $float.to_string(box.center.y - (box.height / 2.0))),
      $attr.attribute("width", $float.to_string(box.width)),
      $attr.attribute("height", $float.to_string(box.height)),
      $attr.attribute("fill", fill),
      $attr.attribute("stroke", stroke),
      $attr.attribute("stroke-width", "2"),
      $attr.attribute("stroke-dasharray", dash),
    ]),
  );
}

function coordinates(point) {
  return ($float.to_string(point.x) + ",") + $float.to_string(point.y);
}

function view_body(body) {
  let $ = body.sides;
  if ($ === 0) {
    return $svg.circle(
      toList([
        $attr.attribute("cx", $float.to_string(body.position.x)),
        $attr.attribute("cy", $float.to_string(body.position.y)),
        $attr.attribute("r", $float.to_string(body.radius)),
        $attr.attribute("fill", ball_color(body.hue)),
      ]),
    );
  } else {
    return $svg.polygon(
      toList([
        $attr.attribute(
          "points",
          (() => {
            let _pipe = $physics_world.vertices(body);
            let _pipe$1 = $list.map(_pipe, coordinates);
            return $string.join(_pipe$1, " ");
          })(),
        ),
        $attr.attribute("fill", "#94522b"),
        $attr.attribute("stroke", "#ffae73"),
        $attr.attribute("stroke-width", "2"),
        $attr.attribute("stroke-linejoin", "round"),
      ]),
    );
  }
}

function view_path(styled_path) {
  let path = styled_path[0];
  let color = styled_path[1];
  let $ = path.shape;
  let start = $.start;
  let end = $.end;
  return $svg.line(
    toList([
      $attr.attribute("x1", $float.to_string(start.x)),
      $attr.attribute("y1", $float.to_string(start.y)),
      $attr.attribute("x2", $float.to_string(end.x)),
      $attr.attribute("y2", $float.to_string(end.y)),
      $attr.attribute("stroke", color),
      $attr.attribute(
        "stroke-width",
        $float.to_string($float.max(1.0, path.thickness)),
      ),
      $attr.attribute("stroke-linecap", "round"),
    ]),
  );
}

function view_ring(ring, index) {
  let color = ("hsl(" + $int.to_string(170 + ((index * 37) % 145))) + " 85% 66%)";
  let style = toList([
    $attr.attribute("fill", "none"),
    $attr.attribute("stroke", color),
    $attr.attribute("stroke-width", $float.to_string(ring.width)),
    $attr.attribute("stroke-linecap", "round"),
  ]);
  let radius = $float.to_string(ring.radius);
  let $ = ring.gap === 0.0;
  if ($) {
    return $svg.circle(listPrepend($attr.attribute("r", radius), style));
  } else {
    let _block;
    let _pipe = $physics_world.unit(ring.angle + (ring.gap / 2.0));
    _block = $physics_world.scale(_pipe, ring.radius);
    let start = _block;
    let _block$1;
    let _pipe$1 = $physics_world.unit(ring.angle - (ring.gap / 2.0));
    _block$1 = $physics_world.scale(_pipe$1, ring.radius);
    let end = _block$1;
    let _block$2;
    let $1 = ring.gap < ($physics_world.turn / 2.0);
    if ($1) {
      _block$2 = "1";
    } else {
      _block$2 = "0";
    }
    let large = _block$2;
    let path = (((((((("M " + coordinates(start)) + " A ") + radius) + " ") + radius) + " 0 ") + large) + " 1 ") + coordinates(
      end,
    );
    return $svg.path(listPrepend($attr.attribute("d", path), style));
  }
}

export function view(scene) {
  let world = scene.world;
  let extent = $float.to_string(world.config.extent + 20.0);
  let span = $float.to_string((world.config.extent + 20.0) * 2.0);
  let bounds = (((((("-" + extent) + " -") + extent) + " ") + span) + " ") + span;
  let rings = $list.index_map(world.rings, view_ring);
  let paths = $element.memo(
    toList([$element.ref(scene.paths)]),
    () => {
      return $svg.g($List$Empty$const, $list.map(scene.paths, view_path));
    },
  );
  let bodies = $list.map(world.bodies, view_body);
  let barriers = $list.map(
    world.config.barriers,
    (barrier) => {
      let $ = $physics_world.barrier_pose(barrier, world.time);
      let box = $[0];
      let $1 = barrier.dangerous;
      if ($1) {
        return view_box(box, "#9b2343", "#ff819d", "6 5");
      } else {
        return view_box(box, "#335b87", "#8fd6ff", "");
      }
    },
  );
  let _block;
  let $ = world.config.finish;
  if ($ instanceof Some) {
    let box = $[0];
    _block = toList([
      view_box(box, "#256750", "#bdffdc", "10 8"),
      $svg.text(
        toList([
          $attr.attribute("x", $float.to_string(box.center.x)),
          $attr.attribute("y", $float.to_string(box.center.y)),
          $attr.attribute("dominant-baseline", "middle"),
          $attr.attribute("text-anchor", "middle"),
          $attr.attribute(
            "font-size",
            $float.to_string($float.min(26.0, box.height)),
          ),
          $attr.attribute("fill", "#deffec"),
        ]),
        "FINISH",
      ),
    ]);
  } else {
    _block = $List$Empty$const;
  }
  let finish = _block;
  let _block$1;
  let $1 = status_text(scene);
  if ($1 === "") {
    _block$1 = $List$Empty$const;
  } else {
    let message = $1;
    _block$1 = toList([
      $svg.text(
        toList([
          $attr.attribute("y", $float.to_string(world.config.extent * -0.8)),
          $attr.attribute("text-anchor", "middle"),
          $attr.attribute(
            "fill",
            (() => {
              let $2 = world.winner;
              if ($2 instanceof Some) {
                let hue = $2[0];
                return ball_color(hue);
              } else {
                return "#fff0af";
              }
            })(),
          ),
          $attr.attribute(
            "font-size",
            $float.to_string(world.config.extent / 12.0),
          ),
          $attr.attribute("role", "status"),
        ]),
        message,
      ),
    ]);
  }
  let status = _block$1;
  return $html.div(
    toList([$attr.class$("canvas physics-scene")]),
    toList([
      $svg.svg(
        toList([
          $attr.attribute("viewBox", bounds),
          $attr.attribute("width", "100%"),
          $attr.attribute("height", "100%"),
          $attr.attribute("role", "img"),
          $attr.attribute("aria-label", "Physics scene"),
        ]),
        $list.flatten(
          toList([toList([paths]), finish, rings, barriers, bodies, status]),
        ),
      ),
      chime_audio(scene),
    ]),
  );
}

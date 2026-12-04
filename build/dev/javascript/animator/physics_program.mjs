//# sourceMappingURL=physics_program.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $option from "../gleam_stdlib/gleam/option.mjs";
import { Some, Option$None$const } from "../gleam_stdlib/gleam/option.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $errors from "./errors.mjs";
import * as $evaluator from "./evaluator.mjs";
import { Builtin, VBool, VData, VFunc, VInt, VList } from "./evaluator.mjs";
import {
  Ok,
  Error,
  toList,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  isEqual,
} from "./gleam.mjs";
import * as $mutable_dict from "./mutable_dict.mjs";
import * as $physics_world from "./physics_world.mjs";
import { Barrier, Body, Box, Config, Ring, Scene, Vector } from "./physics_world.mjs";

export class Timed extends $CustomType {
  constructor(milliseconds, action) {
    super();
    this.milliseconds = milliseconds;
    this.action = action;
  }
}
export const Timed$Timed = (milliseconds, action) =>
  new Timed(milliseconds, action);
export const Timed$isTimed = (value) => value instanceof Timed;
export const Timed$Timed$milliseconds = (value) => value.milliseconds;
export const Timed$Timed$0 = (value) => value.milliseconds;
export const Timed$Timed$action = (value) => value.action;
export const Timed$Timed$1 = (value) => value.action;

export class Program extends $CustomType {
  constructor(config, timeline, tick, race_event, slider) {
    super();
    this.config = config;
    this.timeline = timeline;
    this.tick = tick;
    this.race_event = race_event;
    this.slider = slider;
  }
}
export const Program$Program = (config, timeline, tick, race_event, slider) =>
  new Program(config, timeline, tick, race_event, slider);
export const Program$isProgram = (value) => value instanceof Program;
export const Program$Program$config = (value) => value.config;
export const Program$Program$0 = (value) => value.config;
export const Program$Program$timeline = (value) => value.timeline;
export const Program$Program$1 = (value) => value.timeline;
export const Program$Program$tick = (value) => value.tick;
export const Program$Program$2 = (value) => value.tick;
export const Program$Program$race_event = (value) => value.race_event;
export const Program$Program$3 = (value) => value.race_event;
export const Program$Program$slider = (value) => value.slider;
export const Program$Program$4 = (value) => value.slider;

export class Playback extends $CustomType {
  constructor(stopped, sounds, crushed) {
    super();
    this.stopped = stopped;
    this.sounds = sounds;
    this.crushed = crushed;
  }
}
export const Playback$Playback = (stopped, sounds, crushed) =>
  new Playback(stopped, sounds, crushed);
export const Playback$isPlayback = (value) => value instanceof Playback;
export const Playback$Playback$stopped = (value) => value.stopped;
export const Playback$Playback$0 = (value) => value.stopped;
export const Playback$Playback$sounds = (value) => value.sounds;
export const Playback$Playback$1 = (value) => value.sounds;
export const Playback$Playback$crushed = (value) => value.crushed;
export const Playback$Playback$2 = (value) => value.crushed;

export function bind(global) {
  $list.each(
    toList([
      ["gravity", 2],
      ["world", 5],
      ["ball", 5],
      ["racer", 6],
      ["wall", 9],
      ["danger", 9],
      ["finish_line", 4],
      ["ring", 6],
      ["polygon", 8],
      ["at", 2],
      ["chime", 0],
      ["stop", 0],
      ["continue_scene", 0],
      ["clear_bodies", 0],
      ["clear_rings", 0],
      ["clear_walls", 0],
      ["clear_finish", 0],
      ["remove_wall", 1],
      ["kick", 3],
      ["remove_body", 1],
      ["remove_ring", 1],
      ["ring_motion", 4],
    ]),
    (entry) => {
      let name = entry[0];
      let arity = entry[1];
      return $mutable_dict.insert(
        global,
        name,
        new VFunc(
          new Builtin(
            name,
            arity,
            (args) => { return new Ok(new VData(name, args)); },
          ),
        ),
      );
    },
  );
  return global;
}

function rings_fit(rings, inside, extent) {
  if (rings instanceof $Empty) {
    return true;
  } else {
    let ring = rings.head;
    let rest = rings.tail;
    return (((ring.radius - (ring.width / 2.0)) >= inside) && ((ring.radius + (ring.width / 2.0)) <= extent)) && rings_fit(
      rest,
      ring.radius + (ring.width / 2.0),
      extent,
    );
  }
}

function box_fits(box, extent) {
  return (($float.absolute_value(box.center.x) + (box.width / 2.0)) <= (extent + 0.01)) && (($float.absolute_value(
    box.center.y,
  ) + (box.height / 2.0)) <= (extent + 0.01));
}

function barrier_fits(wall, extent) {
  let $ = $physics_world.barrier_pose(wall, wall.period / 4.0);
  let start = $[0];
  let $1 = $physics_world.barrier_pose(wall, wall.period * 0.75);
  let end = $1[0];
  return box_fits(start, extent) && box_fits(end, extent);
}

function order_rings(rings) {
  return $list.sort(
    rings,
    (a, b) => { return $float.compare(a.radius, b.radius); },
  );
}

function validate(config) {
  let rings = order_rings(config.rings);
  let bodies = $list.reverse(config.bodies);
  let barriers = $list.reverse(config.barriers);
  let $ = (($list.length(bodies) > 24) || ($list.length(rings) > 8)) || ($list.length(
    barriers,
  ) > 32);
  if ($) {
    return new Error(
      "Physics supports up to 24 moving bodies, eight rings, and 32 walls.",
    );
  } else {
    let outside = $list.any(
      bodies,
      (body) => {
        return (((body.position.x < ((0.0 - config.extent) + body.radius)) || (body.position.x > (config.extent - body.radius))) || (body.position.y < ((0.0 - config.extent) + body.radius))) || (body.position.y > (config.extent - body.radius));
      },
    );
    let wall_outside = $list.any(
      barriers,
      (wall) => { return !barrier_fits(wall, config.extent); },
    );
    let _block;
    let $1 = config.finish;
    if ($1 instanceof Some) {
      let box = $1[0];
      _block = !box_fits(box, config.extent);
    } else {
      _block = false;
    }
    let finish_outside = _block;
    let $2 = ((outside || wall_outside) || finish_outside) || !rings_fit(
      rings,
      0.0,
      config.extent,
    );
    if ($2) {
      return new Error(
        "Physics shapes, moving walls, and the finish line must fit in the world. Rings also need space between them.",
      );
    } else {
      return new Ok(
        new Config(
          config.gravity,
          config.restitution,
          config.speed_limit,
          config.extent,
          config.substeps,
          config.replace_rings,
          bodies,
          rings,
          barriers,
          config.finish,
        ),
      );
    }
  }
}

function radians(degrees) {
  return (($int.to_float(degrees) * $physics_world.turn)) / 360.0;
}

function point(x, y) {
  return new Vector($int.to_float(x), $int.to_float(y));
}

function rectangle(x, y, width, height) {
  return new Box(point(x, y), $int.to_float(width), $int.to_float(height));
}

function apply_rule(config, rule) {
  if (rule instanceof VData) {
    let $ = rule.fields;
    if ($ instanceof $Empty) {
      let name = rule.tag;
      return new Error(
        ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
      );
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        let name = rule.tag;
        return new Error(
          ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
        );
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          let $3 = $.head;
          if ($3 instanceof VInt) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let $5 = rule.tag;
              if ($5 === "gravity") {
                let x = $3[0];
                let y = $4[0];
                if (
                  (((x >= -3000) && (x <= 3000)) && (y >= -3000)) && (y <= 3000)
                ) {
                  return new Ok(
                    new Config(
                      point(x, y),
                      config.restitution,
                      config.speed_limit,
                      config.extent,
                      config.substeps,
                      config.replace_rings,
                      config.bodies,
                      config.rings,
                      config.barriers,
                      config.finish,
                    ),
                  );
                } else {
                  let name = $5;
                  return new Error(
                    ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                  );
                }
              } else {
                let name = $5;
                return new Error(
                  ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                );
              }
            } else {
              let name = rule.tag;
              return new Error(
                ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
              );
            }
          } else {
            let name = rule.tag;
            return new Error(
              ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
            );
          }
        } else {
          let $3 = $2.tail;
          if ($3 instanceof $Empty) {
            let name = rule.tag;
            return new Error(
              ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
            );
          } else {
            let $4 = $3.tail;
            if ($4 instanceof $Empty) {
              let $5 = $.head;
              if ($5 instanceof VInt) {
                let $6 = $1.head;
                if ($6 instanceof VInt) {
                  let $7 = $2.head;
                  if ($7 instanceof VInt) {
                    let $8 = $3.head;
                    if ($8 instanceof VInt) {
                      let $9 = rule.tag;
                      if ($9 === "finish_line") {
                        let width = $7[0];
                        let height = $8[0];
                        if ((width >= 4) && (height >= 4)) {
                          let x = $5[0];
                          let y = $6[0];
                          return new Ok(
                            new Config(
                              config.gravity,
                              config.restitution,
                              config.speed_limit,
                              config.extent,
                              config.substeps,
                              config.replace_rings,
                              config.bodies,
                              config.rings,
                              config.barriers,
                              new Some(rectangle(x, y, width, height)),
                            ),
                          );
                        } else {
                          let name = $9;
                          return new Error(
                            ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                          );
                        }
                      } else {
                        let name = $9;
                        return new Error(
                          ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                        );
                      }
                    } else {
                      let name = rule.tag;
                      return new Error(
                        ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                      );
                    }
                  } else {
                    let name = rule.tag;
                    return new Error(
                      ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                    );
                  }
                } else {
                  let name = rule.tag;
                  return new Error(
                    ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                  );
                }
              } else {
                let name = rule.tag;
                return new Error(
                  ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                );
              }
            } else {
              let $5 = $4.tail;
              if ($5 instanceof $Empty) {
                let $6 = $.head;
                if ($6 instanceof VInt) {
                  let $7 = $1.head;
                  if ($7 instanceof VInt) {
                    let $8 = $2.head;
                    if ($8 instanceof VInt) {
                      let $9 = $3.head;
                      if ($9 instanceof VInt) {
                        let $10 = $4.head;
                        if ($10 instanceof VInt) {
                          let $11 = rule.tag;
                          if ($11 === "world") {
                            let extent = $6[0];
                            let bounce = $7[0];
                            let speed = $8[0];
                            let steps = $9[0];
                            let replace = $10[0];
                            if (
                              (((((((((extent >= 100) && (extent <= 2000)) && (bounce >= 0)) && (bounce <= 100)) && (speed >= 50)) && (speed <= 1500)) && (steps >= 1)) && (steps <= 8)) && (replace >= 0)) && (replace <= 1)
                            ) {
                              return new Ok(
                                new Config(
                                  config.gravity,
                                  $int.to_float(bounce) / 100.0,
                                  $int.to_float(speed),
                                  $int.to_float(extent),
                                  steps,
                                  replace === 1,
                                  config.bodies,
                                  config.rings,
                                  config.barriers,
                                  config.finish,
                                ),
                              );
                            } else {
                              let name = $11;
                              return new Error(
                                ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                              );
                            }
                          } else if ($11 === "ball") {
                            let radius = $10[0];
                            if ((radius >= 3) && (radius <= 100)) {
                              let x = $6[0];
                              let y = $7[0];
                              let vx = $8[0];
                              let vy = $9[0];
                              return new Ok(
                                new Config(
                                  config.gravity,
                                  config.restitution,
                                  config.speed_limit,
                                  config.extent,
                                  config.substeps,
                                  config.replace_rings,
                                  listPrepend(
                                    new Body(
                                      point(x, y),
                                      point(vx, vy),
                                      $int.to_float(radius),
                                      0,
                                      0.0,
                                      0.0,
                                      -1,
                                    ),
                                    config.bodies,
                                  ),
                                  config.rings,
                                  config.barriers,
                                  config.finish,
                                ),
                              );
                            } else {
                              let name = $11;
                              return new Error(
                                ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                              );
                            }
                          } else {
                            let name = $11;
                            return new Error(
                              ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                            );
                          }
                        } else {
                          let name = rule.tag;
                          return new Error(
                            ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                          );
                        }
                      } else {
                        let name = rule.tag;
                        return new Error(
                          ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                        );
                      }
                    } else {
                      let name = rule.tag;
                      return new Error(
                        ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                      );
                    }
                  } else {
                    let name = rule.tag;
                    return new Error(
                      ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                    );
                  }
                } else {
                  let name = rule.tag;
                  return new Error(
                    ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                  );
                }
              } else {
                let $6 = $5.tail;
                if ($6 instanceof $Empty) {
                  let $7 = $.head;
                  if ($7 instanceof VInt) {
                    let $8 = $1.head;
                    if ($8 instanceof VInt) {
                      let $9 = $2.head;
                      if ($9 instanceof VInt) {
                        let $10 = $3.head;
                        if ($10 instanceof VInt) {
                          let $11 = $4.head;
                          if ($11 instanceof VInt) {
                            let $12 = $5.head;
                            if ($12 instanceof VInt) {
                              let $13 = rule.tag;
                              if ($13 === "racer") {
                                let radius = $11[0];
                                let hue = $12[0];
                                if (
                                  (((radius >= 3) && (radius <= 100)) && (hue >= 0)) && (hue < 360)
                                ) {
                                  let x = $7[0];
                                  let y = $8[0];
                                  let vx = $9[0];
                                  let vy = $10[0];
                                  return new Ok(
                                    new Config(
                                      config.gravity,
                                      config.restitution,
                                      config.speed_limit,
                                      config.extent,
                                      config.substeps,
                                      config.replace_rings,
                                      listPrepend(
                                        new Body(
                                          point(x, y),
                                          point(vx, vy),
                                          $int.to_float(radius),
                                          0,
                                          0.0,
                                          0.0,
                                          hue,
                                        ),
                                        config.bodies,
                                      ),
                                      config.rings,
                                      config.barriers,
                                      config.finish,
                                    ),
                                  );
                                } else {
                                  let name = $13;
                                  return new Error(
                                    ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                  );
                                }
                              } else if ($13 === "ring") {
                                let radius = $7[0];
                                let gap = $8[0];
                                let spin = $10[0];
                                let inward = $11[0];
                                let width = $12[0];
                                if (
                                  (((((((((radius >= 5) && (radius <= 2000)) && (gap >= 0)) && (gap <= 300)) && (spin >= -720)) && (spin <= 720)) && (inward >= 0)) && (inward <= 300)) && (width >= 1)) && (width <= 28)
                                ) {
                                  let angle = $9[0];
                                  return new Ok(
                                    new Config(
                                      config.gravity,
                                      config.restitution,
                                      config.speed_limit,
                                      config.extent,
                                      config.substeps,
                                      config.replace_rings,
                                      config.bodies,
                                      listPrepend(
                                        new Ring(
                                          $int.to_float(radius),
                                          radians(gap),
                                          radians(angle),
                                          radians(spin),
                                          $int.to_float(inward),
                                          $int.to_float(width),
                                        ),
                                        config.rings,
                                      ),
                                      config.barriers,
                                      config.finish,
                                    ),
                                  );
                                } else {
                                  let name = $13;
                                  return new Error(
                                    ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                  );
                                }
                              } else {
                                let name = $13;
                                return new Error(
                                  ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                );
                              }
                            } else {
                              let name = rule.tag;
                              return new Error(
                                ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                              );
                            }
                          } else {
                            let name = rule.tag;
                            return new Error(
                              ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                            );
                          }
                        } else {
                          let name = rule.tag;
                          return new Error(
                            ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                          );
                        }
                      } else {
                        let name = rule.tag;
                        return new Error(
                          ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                        );
                      }
                    } else {
                      let name = rule.tag;
                      return new Error(
                        ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                      );
                    }
                  } else {
                    let name = rule.tag;
                    return new Error(
                      ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                    );
                  }
                } else {
                  let $7 = $6.tail;
                  if ($7 instanceof $Empty) {
                    let name = rule.tag;
                    return new Error(
                      ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                    );
                  } else {
                    let $8 = $7.tail;
                    if ($8 instanceof $Empty) {
                      let $9 = $.head;
                      if ($9 instanceof VInt) {
                        let $10 = $1.head;
                        if ($10 instanceof VInt) {
                          let $11 = $2.head;
                          if ($11 instanceof VInt) {
                            let $12 = $3.head;
                            if ($12 instanceof VInt) {
                              let $13 = $4.head;
                              if ($13 instanceof VInt) {
                                let $14 = $5.head;
                                if ($14 instanceof VInt) {
                                  let $15 = $6.head;
                                  if ($15 instanceof VInt) {
                                    let $16 = $7.head;
                                    if ($16 instanceof VInt) {
                                      let $17 = rule.tag;
                                      if ($17 === "polygon") {
                                        let sides = $9[0];
                                        let radius = $14[0];
                                        let spin = $16[0];
                                        if (
                                          (((((sides >= 3) && (sides <= 12)) && (radius >= 5)) && (radius <= 100)) && (spin >= -720)) && (spin <= 720)
                                        ) {
                                          let x = $10[0];
                                          let y = $11[0];
                                          let vx = $12[0];
                                          let vy = $13[0];
                                          let angle = $15[0];
                                          return new Ok(
                                            new Config(
                                              config.gravity,
                                              config.restitution,
                                              config.speed_limit,
                                              config.extent,
                                              config.substeps,
                                              config.replace_rings,
                                              listPrepend(
                                                new Body(
                                                  point(x, y),
                                                  point(vx, vy),
                                                  $int.to_float(radius),
                                                  sides,
                                                  radians(angle),
                                                  radians(spin),
                                                  -1,
                                                ),
                                                config.bodies,
                                              ),
                                              config.rings,
                                              config.barriers,
                                              config.finish,
                                            ),
                                          );
                                        } else {
                                          let name = $17;
                                          return new Error(
                                            ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                          );
                                        }
                                      } else {
                                        let name = $17;
                                        return new Error(
                                          ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                        );
                                      }
                                    } else {
                                      let name = rule.tag;
                                      return new Error(
                                        ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                      );
                                    }
                                  } else {
                                    let name = rule.tag;
                                    return new Error(
                                      ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                    );
                                  }
                                } else {
                                  let name = rule.tag;
                                  return new Error(
                                    ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                  );
                                }
                              } else {
                                let name = rule.tag;
                                return new Error(
                                  ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                );
                              }
                            } else {
                              let name = rule.tag;
                              return new Error(
                                ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                              );
                            }
                          } else {
                            let name = rule.tag;
                            return new Error(
                              ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                            );
                          }
                        } else {
                          let name = rule.tag;
                          return new Error(
                            ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                          );
                        }
                      } else {
                        let name = rule.tag;
                        return new Error(
                          ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                        );
                      }
                    } else {
                      let $9 = $8.tail;
                      if ($9 instanceof $Empty) {
                        let $10 = $.head;
                        if ($10 instanceof VInt) {
                          let $11 = $1.head;
                          if ($11 instanceof VInt) {
                            let $12 = $2.head;
                            if ($12 instanceof VInt) {
                              let $13 = $3.head;
                              if ($13 instanceof VInt) {
                                let $14 = $4.head;
                                if ($14 instanceof VInt) {
                                  let $15 = $5.head;
                                  if ($15 instanceof VInt) {
                                    let $16 = $6.head;
                                    if ($16 instanceof VInt) {
                                      let $17 = $7.head;
                                      if ($17 instanceof VInt) {
                                        let $18 = $8.head;
                                        if ($18 instanceof VInt) {
                                          let kind = rule.tag;
                                          if (
                                            (kind === "wall") || (kind === "danger")
                                          ) {
                                            let x = $10[0];
                                            let y = $11[0];
                                            let width = $12[0];
                                            let height = $13[0];
                                            let dx = $14[0];
                                            let dy = $15[0];
                                            let grow_width = $16[0];
                                            let grow_height = $17[0];
                                            let period = $18[0];
                                            let wall = new Barrier(
                                              rectangle(x, y, width, height),
                                              point(dx, dy),
                                              point(grow_width, grow_height),
                                              $int.to_float(period) / 1000.0,
                                              kind === "danger",
                                            );
                                            let $19 = ((((width - $int.absolute_value(
                                              grow_width,
                                            )) >= 4) && ((height - $int.absolute_value(
                                              grow_height,
                                            )) >= 4)) && (period >= 250)) && (period <= 120_000);
                                            if ($19) {
                                              return new Ok(
                                                new Config(
                                                  config.gravity,
                                                  config.restitution,
                                                  config.speed_limit,
                                                  config.extent,
                                                  config.substeps,
                                                  config.replace_rings,
                                                  config.bodies,
                                                  config.rings,
                                                  listPrepend(
                                                    wall,
                                                    config.barriers,
                                                  ),
                                                  config.finish,
                                                ),
                                              );
                                            } else {
                                              return new Error(
                                                "A wall must stay at least 4 units wide and tall throughout its cycle, with a period from 250 to 120000 ms.",
                                              );
                                            }
                                          } else {
                                            let name = rule.tag;
                                            return new Error(
                                              ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                            );
                                          }
                                        } else {
                                          let name = rule.tag;
                                          return new Error(
                                            ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                          );
                                        }
                                      } else {
                                        let name = rule.tag;
                                        return new Error(
                                          ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                        );
                                      }
                                    } else {
                                      let name = rule.tag;
                                      return new Error(
                                        ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                      );
                                    }
                                  } else {
                                    let name = rule.tag;
                                    return new Error(
                                      ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                    );
                                  }
                                } else {
                                  let name = rule.tag;
                                  return new Error(
                                    ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                  );
                                }
                              } else {
                                let name = rule.tag;
                                return new Error(
                                  ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                                );
                              }
                            } else {
                              let name = rule.tag;
                              return new Error(
                                ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                              );
                            }
                          } else {
                            let name = rule.tag;
                            return new Error(
                              ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                            );
                          }
                        } else {
                          let name = rule.tag;
                          return new Error(
                            ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                          );
                        }
                      } else {
                        let name = rule.tag;
                        return new Error(
                          ("Invalid " + name) + " in physics. See Built-ins for its arguments.",
                        );
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  } else {
    return new Error(
      "Use a scene setting or shape from Built-ins in the physics list.",
    );
  }
}

function remove_at(items, index) {
  let $ = index >= 0;
  if ($) {
    return $list.append($list.take(items, index), $list.drop(items, index + 1));
  } else {
    return items;
  }
}

function apply_action(state, action) {
  let config = state[0];
  let playback = state[1];
  if (action instanceof VData) {
    let $ = action.fields;
    if ($ instanceof $Empty) {
      let $1 = action.tag;
      if ($1 === "chime") {
        return new Ok(
          [
            config,
            new Playback(
              playback.stopped,
              playback.sounds + 1,
              playback.crushed,
            ),
          ],
        );
      } else if ($1 === "stop") {
        return new Ok(
          [config, new Playback(true, playback.sounds, playback.crushed)],
        );
      } else if ($1 === "continue_scene") {
        return new Ok([config, new Playback(false, playback.sounds, false)]);
      } else if ($1 === "clear_bodies") {
        return new Ok(
          [
            new Config(
              config.gravity,
              config.restitution,
              config.speed_limit,
              config.extent,
              config.substeps,
              config.replace_rings,
              $List$Empty$const,
              config.rings,
              config.barriers,
              config.finish,
            ),
            playback,
          ],
        );
      } else if ($1 === "clear_rings") {
        return new Ok(
          [
            new Config(
              config.gravity,
              config.restitution,
              config.speed_limit,
              config.extent,
              config.substeps,
              config.replace_rings,
              config.bodies,
              $List$Empty$const,
              config.barriers,
              config.finish,
            ),
            new Playback(playback.stopped, playback.sounds, false),
          ],
        );
      } else if ($1 === "clear_walls") {
        return new Ok(
          [
            new Config(
              config.gravity,
              config.restitution,
              config.speed_limit,
              config.extent,
              config.substeps,
              config.replace_rings,
              config.bodies,
              config.rings,
              $List$Empty$const,
              config.finish,
            ),
            playback,
          ],
        );
      } else if ($1 === "clear_finish") {
        return new Ok(
          [
            new Config(
              config.gravity,
              config.restitution,
              config.speed_limit,
              config.extent,
              config.substeps,
              config.replace_rings,
              config.bodies,
              config.rings,
              config.barriers,
              Option$None$const,
            ),
            playback,
          ],
        );
      } else {
        return $result.map(
          apply_rule(config, action),
          (config) => { return [config, playback]; },
        );
      }
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        let $2 = $.head;
        if ($2 instanceof VInt) {
          let $3 = action.tag;
          if ($3 === "remove_wall") {
            let index = $2[0];
            if (index >= 0) {
              return new Ok(
                [
                  new Config(
                    config.gravity,
                    config.restitution,
                    config.speed_limit,
                    config.extent,
                    config.substeps,
                    config.replace_rings,
                    config.bodies,
                    config.rings,
                    remove_at(
                      config.barriers,
                      ($list.length(config.barriers) - 1) - index,
                    ),
                    config.finish,
                  ),
                  playback,
                ],
              );
            } else {
              return $result.map(
                apply_rule(config, action),
                (config) => { return [config, playback]; },
              );
            }
          } else if ($3 === "remove_body") {
            let index = $2[0];
            if (index >= 0) {
              return new Ok(
                [
                  new Config(
                    config.gravity,
                    config.restitution,
                    config.speed_limit,
                    config.extent,
                    config.substeps,
                    config.replace_rings,
                    remove_at(
                      config.bodies,
                      ($list.length(config.bodies) - 1) - index,
                    ),
                    config.rings,
                    config.barriers,
                    config.finish,
                  ),
                  playback,
                ],
              );
            } else {
              return $result.map(
                apply_rule(config, action),
                (config) => { return [config, playback]; },
              );
            }
          } else if ($3 === "remove_ring") {
            let index = $2[0];
            if (index >= 0) {
              let _block;
              let _pipe = order_rings(config.rings);
              _block = remove_at(_pipe, index);
              let rings = _block;
              return new Ok(
                [
                  new Config(
                    config.gravity,
                    config.restitution,
                    config.speed_limit,
                    config.extent,
                    config.substeps,
                    config.replace_rings,
                    config.bodies,
                    rings,
                    config.barriers,
                    config.finish,
                  ),
                  playback,
                ],
              );
            } else {
              return $result.map(
                apply_rule(config, action),
                (config) => { return [config, playback]; },
              );
            }
          } else {
            return $result.map(
              apply_rule(config, action),
              (config) => { return [config, playback]; },
            );
          }
        } else {
          return $result.map(
            apply_rule(config, action),
            (config) => { return [config, playback]; },
          );
        }
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          return $result.map(
            apply_rule(config, action),
            (config) => { return [config, playback]; },
          );
        } else {
          let $3 = $2.tail;
          if ($3 instanceof $Empty) {
            let $4 = $.head;
            if ($4 instanceof VInt) {
              let $5 = $1.head;
              if ($5 instanceof VInt) {
                let $6 = $2.head;
                if ($6 instanceof VInt) {
                  let $7 = action.tag;
                  if ($7 === "kick") {
                    let index = $4[0];
                    if (index >= 0) {
                      let vx = $5[0];
                      let vy = $6[0];
                      let _block;
                      let _pipe = $list.reverse(config.bodies);
                      let _pipe$1 = $list.index_map(
                        _pipe,
                        (body, i) => {
                          let $8 = i === index;
                          if ($8) {
                            return new Body(
                              body.position,
                              point(vx, vy),
                              body.radius,
                              body.sides,
                              body.angle,
                              body.spin,
                              body.hue,
                            );
                          } else {
                            return body;
                          }
                        },
                      );
                      _block = $list.reverse(_pipe$1);
                      let bodies = _block;
                      return new Ok(
                        [
                          new Config(
                            config.gravity,
                            config.restitution,
                            config.speed_limit,
                            config.extent,
                            config.substeps,
                            config.replace_rings,
                            bodies,
                            config.rings,
                            config.barriers,
                            config.finish,
                          ),
                          playback,
                        ],
                      );
                    } else {
                      return $result.map(
                        apply_rule(config, action),
                        (config) => { return [config, playback]; },
                      );
                    }
                  } else {
                    return $result.map(
                      apply_rule(config, action),
                      (config) => { return [config, playback]; },
                    );
                  }
                } else {
                  return $result.map(
                    apply_rule(config, action),
                    (config) => { return [config, playback]; },
                  );
                }
              } else {
                return $result.map(
                  apply_rule(config, action),
                  (config) => { return [config, playback]; },
                );
              }
            } else {
              return $result.map(
                apply_rule(config, action),
                (config) => { return [config, playback]; },
              );
            }
          } else {
            let $4 = $3.tail;
            if ($4 instanceof $Empty) {
              let $5 = $.head;
              if ($5 instanceof VInt) {
                let $6 = $1.head;
                if ($6 instanceof VInt) {
                  let $7 = $2.head;
                  if ($7 instanceof VInt) {
                    let $8 = $3.head;
                    if ($8 instanceof VInt) {
                      let $9 = action.tag;
                      if ($9 === "ring_motion") {
                        let index = $5[0];
                        let gap = $6[0];
                        let spin = $7[0];
                        let inward = $8[0];
                        if (
                          ((((((index >= 0) && (gap >= 0)) && (gap <= 300)) && (spin >= -720)) && (spin <= 720)) && (inward >= 0)) && (inward <= 300)
                        ) {
                          let _block;
                          let _pipe = order_rings(config.rings);
                          _block = $list.index_map(
                            _pipe,
                            (ring, i) => {
                              let $10 = index === i;
                              if ($10) {
                                return new Ring(
                                  ring.radius,
                                  radians(gap),
                                  ring.angle,
                                  radians(spin),
                                  $int.to_float(inward),
                                  ring.width,
                                );
                              } else {
                                return ring;
                              }
                            },
                          );
                          let rings = _block;
                          return new Ok(
                            [
                              new Config(
                                config.gravity,
                                config.restitution,
                                config.speed_limit,
                                config.extent,
                                config.substeps,
                                config.replace_rings,
                                config.bodies,
                                rings,
                                config.barriers,
                                config.finish,
                              ),
                              playback,
                            ],
                          );
                        } else {
                          return $result.map(
                            apply_rule(config, action),
                            (config) => { return [config, playback]; },
                          );
                        }
                      } else {
                        return $result.map(
                          apply_rule(config, action),
                          (config) => { return [config, playback]; },
                        );
                      }
                    } else {
                      return $result.map(
                        apply_rule(config, action),
                        (config) => { return [config, playback]; },
                      );
                    }
                  } else {
                    return $result.map(
                      apply_rule(config, action),
                      (config) => { return [config, playback]; },
                    );
                  }
                } else {
                  return $result.map(
                    apply_rule(config, action),
                    (config) => { return [config, playback]; },
                  );
                }
              } else {
                return $result.map(
                  apply_rule(config, action),
                  (config) => { return [config, playback]; },
                );
              }
            } else {
              return $result.map(
                apply_rule(config, action),
                (config) => { return [config, playback]; },
              );
            }
          }
        }
      }
    }
  } else {
    return $result.map(
      apply_rule(config, action),
      (config) => { return [config, playback]; },
    );
  }
}

function add_rule(state, rule) {
  let config = state[0];
  let timeline = state[1];
  if (rule instanceof VData) {
    let $ = rule.fields;
    if ($ instanceof $Empty) {
      let $1 = rule.tag;
      if ($1 === "at") {
        return new Error(
          "at expects a timestamp from 0 to 86400000 milliseconds and one action.",
        );
      } else {
        return $result.map(
          apply_rule(config, rule),
          (config) => { return [config, timeline]; },
        );
      }
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        let $2 = rule.tag;
        if ($2 === "at") {
          return new Error(
            "at expects a timestamp from 0 to 86400000 milliseconds and one action.",
          );
        } else {
          return $result.map(
            apply_rule(config, rule),
            (config) => { return [config, timeline]; },
          );
        }
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          let $3 = $.head;
          if ($3 instanceof VInt) {
            let $4 = rule.tag;
            if ($4 === "at") {
              let time = $3[0];
              if ((time >= 0) && (time <= 86_400_000)) {
                let action = $1.head;
                return $result.map(
                  apply_action([config, new Playback(false, 0, false)], action),
                  (_) => {
                    return [
                      config,
                      listPrepend(new Timed(time, action), timeline),
                    ];
                  },
                );
              } else {
                return new Error(
                  "at expects a timestamp from 0 to 86400000 milliseconds and one action.",
                );
              }
            } else {
              return $result.map(
                apply_rule(config, rule),
                (config) => { return [config, timeline]; },
              );
            }
          } else {
            let $4 = rule.tag;
            if ($4 === "at") {
              return new Error(
                "at expects a timestamp from 0 to 86400000 milliseconds and one action.",
              );
            } else {
              return $result.map(
                apply_rule(config, rule),
                (config) => { return [config, timeline]; },
              );
            }
          }
        } else {
          let $3 = rule.tag;
          if ($3 === "at") {
            return new Error(
              "at expects a timestamp from 0 to 86400000 milliseconds and one action.",
            );
          } else {
            return $result.map(
              apply_rule(config, rule),
              (config) => { return [config, timeline]; },
            );
          }
        }
      }
    }
  } else {
    return $result.map(
      apply_rule(config, rule),
      (config) => { return [config, timeline]; },
    );
  }
}

export function configure(global, shape_slider) {
  let $ = $mutable_dict.get(global, "physics");
  if ($ instanceof Ok) {
    return $result.try$(
      (() => {
        let _pipe = $evaluator.run(
          "physics",
          toList([new VInt(shape_slider)]),
          global,
        );
        return $result.map_error(_pipe, $errors.error_message);
      })(),
      (value) => {
        if (value instanceof VList) {
          let rules = value[0];
          let initial = $physics_world.defaults();
          return $result.try$(
            $list.try_fold(rules, [initial, $List$Empty$const], add_rule),
            (state) => {
              let config = state[0];
              let timeline = state[1];
              return $result.map(
                validate(config),
                (config) => {
                  let _block;
                  let $1 = $mutable_dict.get(global, "physics_tick");
                  if ($1 instanceof Ok) {
                    _block = new Some(global);
                  } else {
                    _block = Option$None$const;
                  }
                  let tick$1 = _block;
                  let _block$1;
                  let $2 = $mutable_dict.get(global, "race_event");
                  if ($2 instanceof Ok) {
                    _block$1 = new Some(global);
                  } else {
                    _block$1 = Option$None$const;
                  }
                  let race_event = _block$1;
                  let _block$2;
                  let _pipe = $list.reverse(timeline);
                  _block$2 = $list.sort(
                    _pipe,
                    (a, b) => {
                      return $int.compare(a.milliseconds, b.milliseconds);
                    },
                  );
                  let timeline$1 = _block$2;
                  return new Some(
                    new Program(
                      config,
                      timeline$1,
                      tick$1,
                      race_event,
                      shape_slider,
                    ),
                  );
                },
              );
            },
          );
        } else {
          return new Error(
            "physics must return a list of scene settings and shapes.",
          );
        }
      },
    );
  } else {
    return new Ok(Option$None$const);
  }
}

export function tick(program, world, time, escaped) {
  let $ = program.tick;
  if ($ instanceof Some) {
    let global = $[0];
    let count = $list.count(
      world.bodies,
      (body) => { return body.sides === 0; },
    );
    let args = toList([
      new VInt(time),
      new VInt(world.escapes),
      new VBool(escaped),
      new VBool(world.crushed),
      new VInt(count),
      new VInt(program.slider),
      new VList(
        $list.map(
          world.bodies,
          (body) => {
            return new VData(
              "Point",
              toList([
                new VInt($float.round(body.position.x)),
                new VInt($float.round(body.position.y)),
              ]),
            );
          },
        ),
      ),
      new VList(
        $list.map(
          world.rings,
          (ring) => { return new VInt($float.round(ring.radius)); },
        ),
      ),
    ]);
    return $result.try$(
      (() => {
        let _pipe = $evaluator.run("physics_tick", args, global);
        return $result.map_error(_pipe, $errors.error_message);
      })(),
      (value) => {
        if (value instanceof VList) {
          let actions = value[0];
          return new Ok(actions);
        } else {
          return new Error("physics_tick must return a list of actions.");
        }
      },
    );
  } else {
    return new Ok($List$Empty$const);
  }
}

export function race_actions(program, before, after, time) {
  let $ = program.race_event;
  if (
    $ instanceof Some &&
    (before.eliminated !== after.eliminated) || (!isEqual(
      before.winner,
      after.winner
    ))
  ) {
    let global = $[0];
    let hue = $option.unwrap(after.winner, -1);
    let args = toList([
      new VInt(time),
      new VInt(after.eliminated),
      new VBool($option.is_some(after.winner)),
      new VInt(hue),
      new VInt(program.slider),
    ]);
    return $result.try$(
      (() => {
        let _pipe = $evaluator.run("race_event", args, global);
        return $result.map_error(_pipe, $errors.error_message);
      })(),
      (value) => {
        if (value instanceof VList) {
          let actions = value[0];
          return new Ok(actions);
        } else {
          return new Error("race_event must return a list of actions.");
        }
      },
    );
  } else {
    return new Ok($List$Empty$const);
  }
}

export function apply_actions(world, playback, actions) {
  if (actions instanceof $Empty) {
    return new Ok([world, playback]);
  } else {
    let _block;
    let _record = world.config;
    _block = new Config(
      _record.gravity,
      _record.restitution,
      _record.speed_limit,
      _record.extent,
      _record.substeps,
      _record.replace_rings,
      $list.reverse(world.bodies),
      $list.reverse(world.rings),
      $list.reverse(world.config.barriers),
      _record.finish,
    );
    let config = _block;
    return $result.try$(
      $list.try_fold(actions, [config, playback], apply_action),
      (next) => {
        let changed = next[0];
        let playback$1 = next[1];
        let cleared = $list.any(
          actions,
          (action) => {
            if (action instanceof VData) {
              let $ = action.fields;
              if ($ instanceof $Empty) {
                let $1 = action.tag;
                if ($1 === "clear_rings") {
                  return true;
                } else {
                  return false;
                }
              } else {
                return false;
              }
            } else {
              return false;
            }
          },
        );
        let _block$1;
        let $ = changed.replace_rings && !cleared;
        if ($) {
          _block$1 = world.replacements;
        } else {
          _block$1 = $List$Empty$const;
        }
        let replacements = _block$1;
        let $1 = isEqual(changed, config);
        if ($1) {
          return new Ok(
            [
              new Scene(
                world.config,
                world.bodies,
                world.rings,
                world.geometry,
                replacements,
                world.escapes,
                playback$1.crushed,
                world.time,
                (() => {
                  let $2 = config.finish;
                  if ($2 instanceof Some) {
                    return world.winner;
                  } else {
                    return $2;
                  }
                })(),
                world.eliminated,
              ),
              playback$1,
            ],
          );
        } else {
          return $result.map(
            validate(changed),
            (config) => {
              return [
                new Scene(
                  new Config(
                    config.gravity,
                    config.restitution,
                    config.speed_limit,
                    config.extent,
                    config.substeps,
                    config.replace_rings,
                    world.config.bodies,
                    world.config.rings,
                    config.barriers,
                    config.finish,
                  ),
                  config.bodies,
                  config.rings,
                  world.geometry,
                  replacements,
                  world.escapes,
                  playback$1.crushed,
                  world.time,
                  world.winner,
                  world.eliminated,
                ),
                playback$1,
              ];
            },
          );
        }
      },
    );
  }
}

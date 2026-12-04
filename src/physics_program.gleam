//// Connect the editor's optional physics function to the Gleam simulation.

import errors
import evaluator.{
  type GlobalFrame, type Value, Builtin, VBool, VData, VFunc, VInt, VList,
}
import gleam/float
import gleam/int
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/result
import mutable_dict
import physics_world.{
  type Barrier, type Box, type Config, type Ring, type Scene, type Vector,
  Barrier, Body, Box, Config, Ring, Scene, Vector,
}

pub type Timed {
  Timed(milliseconds: Int, action: Value)
}

pub type Program {
  Program(
    config: Config,
    timeline: List(Timed),
    tick: Option(GlobalFrame),
    race_event: Option(GlobalFrame),
    slider: Int,
  )
}

pub type Playback {
  Playback(stopped: Bool, sounds: Int, crushed: Bool)
}

pub fn bind(global: GlobalFrame) -> GlobalFrame {
  list.each(
    [
      #("gravity", 2),
      #("world", 5),
      #("ball", 5),
      #("racer", 6),
      #("wall", 9),
      #("danger", 9),
      #("finish_line", 4),
      #("ring", 6),
      #("polygon", 8),
      #("at", 2),
      #("chime", 0),
      #("stop", 0),
      #("continue_scene", 0),
      #("clear_bodies", 0),
      #("clear_rings", 0),
      #("clear_walls", 0),
      #("clear_finish", 0),
      #("remove_wall", 1),
      #("kick", 3),
      #("remove_body", 1),
      #("remove_ring", 1),
      #("ring_motion", 4),
    ],
    fn(entry) {
      let #(name, arity) = entry
      mutable_dict.insert(
        global,
        name,
        VFunc(Builtin(name, arity, fn(args) { Ok(VData(name, args)) })),
      )
    },
  )
  global
}

pub fn configure(
  global: GlobalFrame,
  shape_slider: Int,
) -> Result(Option(Program), String) {
  case mutable_dict.get(global, "physics") {
    Error(_) -> Ok(None)
    Ok(_) -> {
      use value <- result.try(
        evaluator.run("physics", [VInt(shape_slider)], global)
        |> result.map_error(errors.error_message),
      )
      case value {
        VList(rules) -> {
          let initial = physics_world.defaults()
          use state <- result.try(list.try_fold(rules, #(initial, []), add_rule))
          let #(config, timeline) = state
          use config <- result.map(validate(config))
          let tick = case mutable_dict.get(global, "physics_tick") {
            Ok(_) -> Some(global)
            Error(_) -> None
          }
          let race_event = case mutable_dict.get(global, "race_event") {
            Ok(_) -> Some(global)
            Error(_) -> None
          }
          let timeline =
            list.reverse(timeline)
            |> list.sort(fn(a, b) {
              int.compare(a.milliseconds, b.milliseconds)
            })
          Some(Program(config, timeline, tick, race_event, shape_slider))
        }
        _ -> Error("physics must return a list of scene settings and shapes.")
      }
    }
  }
}

fn add_rule(
  state: #(Config, List(Timed)),
  rule: Value,
) -> Result(#(Config, List(Timed)), String) {
  let #(config, timeline) = state
  case rule {
    VData("at", [VInt(time), action]) if time >= 0 && time <= 86_400_000 -> {
      use _ <- result.map(apply_action(
        #(config, Playback(False, 0, False)),
        action,
      ))
      #(config, [Timed(time, action), ..timeline])
    }
    VData("at", _) ->
      Error(
        "at expects a timestamp from 0 to 86400000 milliseconds and one action.",
      )
    _ -> {
      use config <- result.map(apply_rule(config, rule))
      #(config, timeline)
    }
  }
}

pub fn tick(
  program: Program,
  world: Scene,
  time: Int,
  escaped: Bool,
) -> Result(List(Value), String) {
  case program.tick {
    None -> Ok([])
    Some(global) -> {
      let count = list.count(world.bodies, fn(body) { body.sides == 0 })
      let args = [
        VInt(time),
        VInt(world.escapes),
        VBool(escaped),
        VBool(world.crushed),
        VInt(count),
        VInt(program.slider),
        VList(
          list.map(world.bodies, fn(body) {
            VData("Point", [
              VInt(float.round(body.position.x)),
              VInt(float.round(body.position.y)),
            ])
          }),
        ),
        VList(
          list.map(world.rings, fn(ring) { VInt(float.round(ring.radius)) }),
        ),
      ]
      use value <- result.try(
        evaluator.run("physics_tick", args, global)
        |> result.map_error(errors.error_message),
      )
      case value {
        VList(actions) -> Ok(actions)
        _ -> Error("physics_tick must return a list of actions.")
      }
    }
  }
}

pub fn race_actions(
  program: Program,
  before: Scene,
  after: Scene,
  time: Int,
) -> Result(List(Value), String) {
  case program.race_event {
    Some(global)
      if before.eliminated != after.eliminated || before.winner != after.winner
    -> {
      let hue = option.unwrap(after.winner, -1)
      let args = [
        VInt(time),
        VInt(after.eliminated),
        VBool(option.is_some(after.winner)),
        VInt(hue),
        VInt(program.slider),
      ]
      use value <- result.try(
        evaluator.run("race_event", args, global)
        |> result.map_error(errors.error_message),
      )
      case value {
        VList(actions) -> Ok(actions)
        _ -> Error("race_event must return a list of actions.")
      }
    }
    _ -> Ok([])
  }
}

pub fn apply_actions(
  world: Scene,
  playback: Playback,
  actions: List(Value),
) -> Result(#(Scene, Playback), String) {
  case actions {
    [] -> Ok(#(world, playback))
    [_, ..] -> {
      let config =
        Config(
          ..world.config,
          bodies: list.reverse(world.bodies),
          rings: list.reverse(world.rings),
          barriers: list.reverse(world.config.barriers),
        )
      use next <- result.try(list.try_fold(
        actions,
        #(config, playback),
        apply_action,
      ))
      let #(changed, playback) = next
      let cleared =
        list.any(actions, fn(action) {
          case action {
            VData("clear_rings", []) -> True
            _ -> False
          }
        })
      let replacements = case changed.replace_rings && !cleared {
        True -> world.replacements
        False -> []
      }
      case changed == config {
        True ->
          Ok(#(
            Scene(
              ..world,
              crushed: playback.crushed,
              replacements: replacements,
              winner: case config.finish {
                None -> None
                Some(_) -> world.winner
              },
            ),
            playback,
          ))
        False -> {
          use config <- result.map(validate(changed))
          #(
            Scene(
              ..world,
              config: Config(
                ..config,
                bodies: world.config.bodies,
                rings: world.config.rings,
              ),
              bodies: config.bodies,
              rings: config.rings,
              crushed: playback.crushed,
              replacements: replacements,
            ),
            playback,
          )
        }
      }
    }
  }
}

fn apply_action(
  state: #(Config, Playback),
  action: Value,
) -> Result(#(Config, Playback), String) {
  let #(config, playback) = state
  case action {
    VData("chime", []) ->
      Ok(#(config, Playback(..playback, sounds: playback.sounds + 1)))
    VData("stop", []) -> Ok(#(config, Playback(..playback, stopped: True)))
    VData("continue_scene", []) ->
      Ok(#(config, Playback(..playback, stopped: False, crushed: False)))
    VData("clear_bodies", []) -> Ok(#(Config(..config, bodies: []), playback))
    VData("clear_rings", []) ->
      Ok(#(Config(..config, rings: []), Playback(..playback, crushed: False)))
    VData("clear_walls", []) -> Ok(#(Config(..config, barriers: []), playback))
    VData("clear_finish", []) -> Ok(#(Config(..config, finish: None), playback))
    VData("remove_wall", [VInt(index)]) if index >= 0 ->
      Ok(#(
        Config(
          ..config,
          barriers: remove_at(
            config.barriers,
            list.length(config.barriers) - 1 - index,
          ),
        ),
        playback,
      ))
    VData("kick", [VInt(index), VInt(vx), VInt(vy)]) if index >= 0 -> {
      let bodies =
        list.reverse(config.bodies)
        |> list.index_map(fn(body, i) {
          case i == index {
            True -> Body(..body, velocity: point(vx, vy))
            False -> body
          }
        })
        |> list.reverse
      Ok(#(Config(..config, bodies: bodies), playback))
    }
    VData("remove_body", [VInt(index)]) if index >= 0 ->
      Ok(#(
        Config(
          ..config,
          bodies: remove_at(
            config.bodies,
            list.length(config.bodies) - 1 - index,
          ),
        ),
        playback,
      ))
    VData("remove_ring", [VInt(index)]) if index >= 0 -> {
      let rings = order_rings(config.rings) |> remove_at(index)
      Ok(#(Config(..config, rings: rings), playback))
    }
    VData("ring_motion", [VInt(index), VInt(gap), VInt(spin), VInt(inward)])
      if index >= 0
      && gap >= 0
      && gap <= 300
      && spin >= -720
      && spin <= 720
      && inward >= 0
      && inward <= 300
    -> {
      let rings =
        order_rings(config.rings)
        |> list.index_map(fn(ring, i) {
          case index == i {
            True ->
              Ring(
                ..ring,
                gap: radians(gap),
                spin: radians(spin),
                inward: int.to_float(inward),
              )
            False -> ring
          }
        })
      Ok(#(Config(..config, rings: rings), playback))
    }
    _ -> {
      use config <- result.map(apply_rule(config, action))
      #(config, playback)
    }
  }
}

fn remove_at(items: List(a), index: Int) -> List(a) {
  case index >= 0 {
    True -> list.append(list.take(items, index), list.drop(items, index + 1))
    False -> items
  }
}

fn order_rings(rings: List(Ring)) -> List(Ring) {
  list.sort(rings, fn(a, b) { float.compare(a.radius, b.radius) })
}

fn apply_rule(config: Config, rule: Value) -> Result(Config, String) {
  case rule {
    VData("gravity", [VInt(x), VInt(y)])
      if x >= -3000 && x <= 3000 && y >= -3000 && y <= 3000
    -> Ok(Config(..config, gravity: point(x, y)))
    VData(
      "world",
      [VInt(extent), VInt(bounce), VInt(speed), VInt(steps), VInt(replace)],
    )
      if extent >= 100
      && extent <= 2000
      && bounce >= 0
      && bounce <= 100
      && speed >= 50
      && speed <= 1500
      && steps >= 1
      && steps <= 8
      && replace >= 0
      && replace <= 1
    ->
      Ok(
        Config(
          ..config,
          extent: int.to_float(extent),
          restitution: int.to_float(bounce) /. 100.0,
          speed_limit: int.to_float(speed),
          substeps: steps,
          replace_rings: replace == 1,
        ),
      )
    VData("ball", [VInt(x), VInt(y), VInt(vx), VInt(vy), VInt(radius)])
      if radius >= 3 && radius <= 100
    ->
      Ok(
        Config(..config, bodies: [
          Body(
            point(x, y),
            point(vx, vy),
            int.to_float(radius),
            0,
            0.0,
            0.0,
            -1,
          ),
          ..config.bodies
        ]),
      )
    VData(
      "racer",
      [VInt(x), VInt(y), VInt(vx), VInt(vy), VInt(radius), VInt(hue)],
    )
      if radius >= 3 && radius <= 100 && hue >= 0 && hue < 360
    ->
      Ok(
        Config(..config, bodies: [
          Body(
            point(x, y),
            point(vx, vy),
            int.to_float(radius),
            0,
            0.0,
            0.0,
            hue,
          ),
          ..config.bodies
        ]),
      )
    VData(
      kind,
      [
        VInt(x),
        VInt(y),
        VInt(width),
        VInt(height),
        VInt(dx),
        VInt(dy),
        VInt(grow_width),
        VInt(grow_height),
        VInt(period),
      ],
    )
      if kind == "wall" || kind == "danger"
    -> {
      let wall =
        Barrier(
          rectangle(x, y, width, height),
          point(dx, dy),
          point(grow_width, grow_height),
          int.to_float(period) /. 1000.0,
          kind == "danger",
        )
      case
        width - int.absolute_value(grow_width) >= 4
        && height - int.absolute_value(grow_height) >= 4
        && period >= 250
        && period <= 120_000
      {
        True -> Ok(Config(..config, barriers: [wall, ..config.barriers]))
        False ->
          Error(
            "A wall must stay at least 4 units wide and tall throughout its cycle, with a period from 250 to 120000 ms.",
          )
      }
    }
    VData("finish_line", [VInt(x), VInt(y), VInt(width), VInt(height)])
      if width >= 4 && height >= 4
    -> Ok(Config(..config, finish: Some(rectangle(x, y, width, height))))
    VData(
      "ring",
      [
        VInt(radius),
        VInt(gap),
        VInt(angle),
        VInt(spin),
        VInt(inward),
        VInt(width),
      ],
    )
      if radius >= 5
      && radius <= 2000
      && gap >= 0
      && gap <= 300
      && spin >= -720
      && spin <= 720
      && inward >= 0
      && inward <= 300
      && width >= 1
      && width <= 28
    ->
      Ok(
        Config(..config, rings: [
          Ring(
            int.to_float(radius),
            radians(gap),
            radians(angle),
            radians(spin),
            int.to_float(inward),
            int.to_float(width),
          ),
          ..config.rings
        ]),
      )
    VData(
      "polygon",
      [
        VInt(sides),
        VInt(x),
        VInt(y),
        VInt(vx),
        VInt(vy),
        VInt(radius),
        VInt(angle),
        VInt(spin),
      ],
    )
      if sides >= 3
      && sides <= 12
      && radius >= 5
      && radius <= 100
      && spin >= -720
      && spin <= 720
    ->
      Ok(
        Config(..config, bodies: [
          Body(
            point(x, y),
            point(vx, vy),
            int.to_float(radius),
            sides,
            radians(angle),
            radians(spin),
            -1,
          ),
          ..config.bodies
        ]),
      )
    VData(name, _) ->
      Error(
        "Invalid " <> name <> " in physics. See Built-ins for its arguments.",
      )
    _ ->
      Error("Use a scene setting or shape from Built-ins in the physics list.")
  }
}

fn validate(config: Config) -> Result(Config, String) {
  let rings = order_rings(config.rings)
  let bodies = list.reverse(config.bodies)
  let barriers = list.reverse(config.barriers)
  case
    list.length(bodies) > 24
    || list.length(rings) > 8
    || list.length(barriers) > 32
  {
    True ->
      Error(
        "Physics supports up to 24 moving bodies, eight rings, and 32 walls.",
      )
    False -> {
      let outside =
        list.any(bodies, fn(body) {
          body.position.x <. 0.0 -. config.extent +. body.radius
          || body.position.x >. config.extent -. body.radius
          || body.position.y <. 0.0 -. config.extent +. body.radius
          || body.position.y >. config.extent -. body.radius
        })
      let wall_outside =
        list.any(barriers, fn(wall) { !barrier_fits(wall, config.extent) })
      let finish_outside = case config.finish {
        Some(box) -> !box_fits(box, config.extent)
        None -> False
      }
      case
        outside
        || wall_outside
        || finish_outside
        || !rings_fit(rings, 0.0, config.extent)
      {
        True ->
          Error(
            "Physics shapes, moving walls, and the finish line must fit in the world. Rings also need space between them.",
          )
        False ->
          Ok(Config(..config, bodies: bodies, rings: rings, barriers: barriers))
      }
    }
  }
}

fn rectangle(x: Int, y: Int, width: Int, height: Int) -> Box {
  Box(point(x, y), int.to_float(width), int.to_float(height))
}

fn barrier_fits(wall: Barrier, extent: Float) -> Bool {
  let #(start, _, _) = physics_world.barrier_pose(wall, wall.period /. 4.0)
  let #(end, _, _) = physics_world.barrier_pose(wall, wall.period *. 0.75)
  box_fits(start, extent) && box_fits(end, extent)
}

fn box_fits(box: Box, extent: Float) -> Bool {
  float.absolute_value(box.center.x) +. box.width /. 2.0 <=. extent +. 0.01
  && float.absolute_value(box.center.y) +. box.height /. 2.0 <=. extent +. 0.01
}

fn rings_fit(rings: List(Ring), inside: Float, extent: Float) -> Bool {
  case rings {
    [] -> True
    [ring, ..rest] ->
      ring.radius -. ring.width /. 2.0 >=. inside
      && ring.radius +. ring.width /. 2.0 <=. extent
      && rings_fit(rest, ring.radius +. ring.width /. 2.0, extent)
  }
}

fn point(x: Int, y: Int) -> Vector {
  Vector(int.to_float(x), int.to_float(y))
}

fn radians(degrees: Int) -> Float {
  int.to_float(degrees) *. physics_world.turn /. 360.0
}

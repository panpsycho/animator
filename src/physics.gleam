import evaluator.{type Value}
import gleam/bit_array
import gleam/float
import gleam/int
import gleam/list
import gleam/option.{None, Some}
import gleam/result
import gleam/string
import lustre/attribute as attr
import lustre/element.{type Element}
import lustre/element/html
import lustre/element/svg
import physics_program.{type Playback, type Program, type Timed, Playback}
import physics_world.{type Body, type Box, type Ring, type Vector}
import shape.{type Path, Line}

pub opaque type Scene {
  Scene(
    world: physics_world.Scene,
    paths: List(#(Path, String)),
    program: Program,
    timeline: List(Timed),
    ticks: Int,
    playback: Playback,
    sound: String,
  )
}

pub fn new(
  program: Program,
  paths: List(#(Path, String)),
) -> Result(Scene, String) {
  let world =
    physics_world.new(program.config, list.map(paths, fn(path) { path.0 }))
  Scene(
    world,
    paths,
    program,
    program.timeline,
    0,
    Playback(False, 0, False),
    chime(),
  )
  |> run_due
}

pub fn ended(scene: Scene) -> Bool {
  scene.world.crushed
  || scene.playback.stopped
  || physics_world.race_ended(scene.world)
}

pub fn advance(scene: Scene) -> Result(Scene, String) {
  let before = scene.world
  use scene <- result.try(
    list.try_fold(
      list.repeat(Nil, scene.world.config.substeps),
      scene,
      fn(scene, _) {
        case ended(scene) {
          True -> Ok(scene)
          False -> {
            let world = physics_world.advance_once(scene.world)
            Scene(
              ..scene,
              world: world,
              ticks: scene.ticks + 1,
              playback: Playback(..scene.playback, crushed: world.crushed),
            )
            |> run_due
          }
        }
      },
    ),
  )
  use commands <- result.try(physics_program.tick(
    scene.program,
    scene.world,
    milliseconds(scene),
    scene.world.escapes > before.escapes,
  ))
  use race_commands <- result.try(physics_program.race_actions(
    scene.program,
    before,
    scene.world,
    milliseconds(scene),
  ))
  apply_commands(scene, list.append(commands, race_commands))
}

fn milliseconds(scene: Scene) -> Int {
  scene.ticks * 1000 / 240
}

fn run_due(scene: Scene) -> Result(Scene, String) {
  let time = milliseconds(scene)
  let #(due, future) =
    list.split_while(scene.timeline, fn(event) { event.milliseconds <= time })
  let commands = list.map(due, fn(event) { event.action })
  apply_commands(Scene(..scene, timeline: future), commands)
}

fn apply_commands(
  scene: Scene,
  commands: List(Value),
) -> Result(Scene, String) {
  use state <- result.map(physics_program.apply_actions(
    scene.world,
    scene.playback,
    commands,
  ))
  let #(world, playback) = state
  Scene(..scene, world: world, playback: playback)
}

pub fn view(scene: Scene) -> Element(message) {
  let world = scene.world
  let extent = float.to_string(world.config.extent +. 20.0)
  let span = float.to_string({ world.config.extent +. 20.0 } *. 2.0)
  let bounds = "-" <> extent <> " -" <> extent <> " " <> span <> " " <> span
  let rings = list.index_map(world.rings, view_ring)
  let paths =
    element.memo([element.ref(scene.paths)], fn() {
      svg.g([], list.map(scene.paths, view_path))
    })
  let bodies = list.map(world.bodies, view_body)
  let barriers =
    list.map(world.config.barriers, fn(barrier) {
      let #(box, _, _) = physics_world.barrier_pose(barrier, world.time)
      case barrier.dangerous {
        True -> view_box(box, "#9b2343", "#ff819d", "6 5")
        False -> view_box(box, "#335b87", "#8fd6ff", "")
      }
    })
  let finish = case world.config.finish {
    None -> []
    Some(box) -> [
      view_box(box, "#256750", "#bdffdc", "10 8"),
      svg.text(
        [
          attr.attribute("x", float.to_string(box.center.x)),
          attr.attribute("y", float.to_string(box.center.y)),
          attr.attribute("dominant-baseline", "middle"),
          attr.attribute("text-anchor", "middle"),
          attr.attribute(
            "font-size",
            float.to_string(float.min(26.0, box.height)),
          ),
          attr.attribute("fill", "#deffec"),
        ],
        "FINISH",
      ),
    ]
  }
  let status = case status_text(scene) {
    "" -> []
    message -> [
      svg.text(
        [
          attr.attribute("y", float.to_string(world.config.extent *. -0.8)),
          attr.attribute("text-anchor", "middle"),
          attr.attribute("fill", case world.winner {
            Some(hue) -> ball_color(hue)
            None -> "#fff0af"
          }),
          attr.attribute(
            "font-size",
            float.to_string(world.config.extent /. 12.0),
          ),
          attr.attribute("role", "status"),
        ],
        message,
      ),
    ]
  }
  html.div([attr.class("canvas physics-scene")], [
    svg.svg(
      [
        attr.attribute("viewBox", bounds),
        attr.attribute("width", "100%"),
        attr.attribute("height", "100%"),
        attr.attribute("role", "img"),
        attr.attribute("aria-label", "Physics scene"),
      ],
      list.flatten([[paths], finish, rings, barriers, bodies, status]),
    ),
    chime_audio(scene),
  ])
}

fn chime_audio(scene: Scene) -> Element(message) {
  let count = scene.playback.sounds
  html.audio(
    [
      attr.id("physics-chime"),
      attr.src(scene.sound <> "#chime-" <> int.to_string(count)),
      attr.hidden(True),
      attr.autoplay(count > 0),
      attr.preload("auto"),
    ],
    [],
  )
}

fn status_text(scene: Scene) -> String {
  let world = scene.world
  case world.winner, world.config.finish {
    Some(hue), _ ->
      case hue {
        -1 -> "Gold wins"
        _ -> hue_name(hue) <> " wins"
      }
    None, Some(_) if world.eliminated > 0 ->
      case physics_world.race_ended(world) {
        True -> "All racers eliminated"
        False -> int.to_string(world.eliminated) <> " eliminated"
      }
    _, _ ->
      case world.crushed, scene.playback.stopped {
        True, _ -> "Ball crushed"
        _, True -> "Scene ended"
        _, _ -> ""
      }
  }
}

fn hue_name(hue: Int) -> String {
  case hue {
    h if h < 15 || h >= 345 -> "Red"
    h if h < 45 -> "Orange"
    h if h < 70 -> "Yellow"
    h if h < 165 -> "Green"
    h if h < 200 -> "Cyan"
    h if h < 265 -> "Blue"
    h if h < 300 -> "Purple"
    _ -> "Pink"
  }
}

fn view_box(
  box: Box,
  fill: String,
  stroke: String,
  dash: String,
) -> Element(message) {
  svg.rect([
    attr.attribute("x", float.to_string(box.center.x -. box.width /. 2.0)),
    attr.attribute("y", float.to_string(box.center.y -. box.height /. 2.0)),
    attr.attribute("width", float.to_string(box.width)),
    attr.attribute("height", float.to_string(box.height)),
    attr.attribute("fill", fill),
    attr.attribute("stroke", stroke),
    attr.attribute("stroke-width", "2"),
    attr.attribute("stroke-dasharray", dash),
  ])
}

fn ball_color(hue: Int) -> String {
  case hue < 0 {
    True -> "#fff0af"
    False -> "hsl(" <> int.to_string(hue) <> " 90% 68%)"
  }
}

fn view_path(styled_path: #(Path, String)) -> Element(message) {
  let #(path, color) = styled_path
  let Line(start, end) = path.shape
  svg.line([
    attr.attribute("x1", float.to_string(start.x)),
    attr.attribute("y1", float.to_string(start.y)),
    attr.attribute("x2", float.to_string(end.x)),
    attr.attribute("y2", float.to_string(end.y)),
    attr.attribute("stroke", color),
    attr.attribute(
      "stroke-width",
      float.to_string(float.max(1.0, path.thickness)),
    ),
    attr.attribute("stroke-linecap", "round"),
  ])
}

fn view_body(body: Body) -> Element(message) {
  case body.sides {
    0 ->
      svg.circle([
        attr.attribute("cx", float.to_string(body.position.x)),
        attr.attribute("cy", float.to_string(body.position.y)),
        attr.attribute("r", float.to_string(body.radius)),
        attr.attribute("fill", ball_color(body.hue)),
      ])
    _ ->
      svg.polygon([
        attr.attribute(
          "points",
          physics_world.vertices(body)
            |> list.map(coordinates)
            |> string.join(" "),
        ),
        attr.attribute("fill", "#94522b"),
        attr.attribute("stroke", "#ffae73"),
        attr.attribute("stroke-width", "2"),
        attr.attribute("stroke-linejoin", "round"),
      ])
  }
}

fn view_ring(ring: Ring, index: Int) -> Element(message) {
  let color = "hsl(" <> int.to_string(170 + index * 37 % 145) <> " 85% 66%)"
  let style = [
    attr.attribute("fill", "none"),
    attr.attribute("stroke", color),
    attr.attribute("stroke-width", float.to_string(ring.width)),
    attr.attribute("stroke-linecap", "round"),
  ]
  let radius = float.to_string(ring.radius)
  case ring.gap == 0.0 {
    True -> svg.circle([attr.attribute("r", radius), ..style])
    False -> {
      let start =
        physics_world.unit(ring.angle +. ring.gap /. 2.0)
        |> physics_world.scale(ring.radius)
      let end =
        physics_world.unit(ring.angle -. ring.gap /. 2.0)
        |> physics_world.scale(ring.radius)
      let large = case ring.gap <. physics_world.turn /. 2.0 {
        True -> "1"
        False -> "0"
      }
      let path =
        "M "
        <> coordinates(start)
        <> " A "
        <> radius
        <> " "
        <> radius
        <> " 0 "
        <> large
        <> " 1 "
        <> coordinates(end)
      svg.path([attr.attribute("d", path), ..style])
    }
  }
}

fn coordinates(point: Vector) -> String {
  float.to_string(point.x) <> "," <> float.to_string(point.y)
}

pub fn chime() -> String {
  let samples = 1440
  let pcm =
    int.range(0, samples, [], fn(out, index) {
      let time = int.to_float(index) /. 8000.0
      let envelope = float.min(1.0, time /. 0.015) *. { 1.0 -. time /. 0.18 }
      let wave =
        physics_world.sine(
          physics_world.turn *. { 480.0 *. time +. 1400.0 *. time *. time },
        )
      let sample = float.round(10_000.0 *. envelope *. wave)
      [<<sample:16-little>>, ..out]
    })
    |> list.reverse
    |> bit_array.concat
  let bytes = samples * 2
  let chunk_size = 36 + bytes
  let wave = <<
    "RIFF",
    chunk_size:32-little,
    "WAVEfmt ",
    16:32-little,
    1:16-little,
    1:16-little,
    8000:32-little,
    16_000:32-little,
    2:16-little,
    16:16-little,
    "data",
    bytes:32-little,
    pcm:bits,
  >>
  "data:audio/wav;base64," <> bit_array.base64_encode(wave, True)
}

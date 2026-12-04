import gleam/float
import gleam/int
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/result
import shape.{type Path, Line}

pub const turn = 6.283185307179586

const dt = 0.004166666666666667

const spacing = 76.0

const ring_clearance_margin = 4.0

const max_rings = 8

pub type Vector {
  Vector(x: Float, y: Float)
}

/// A zero side count denotes a ball. Other bodies are regular polygons.
pub type Body {
  Body(
    position: Vector,
    velocity: Vector,
    radius: Float,
    sides: Int,
    angle: Float,
    spin: Float,
    hue: Int,
  )
}

pub type Box {
  Box(center: Vector, width: Float, height: Float)
}

pub type Barrier {
  Barrier(
    box: Box,
    travel: Vector,
    growth: Vector,
    period: Float,
    dangerous: Bool,
  )
}

pub type Ring {
  Ring(
    radius: Float,
    gap: Float,
    angle: Float,
    spin: Float,
    inward: Float,
    width: Float,
  )
}

pub type Config {
  Config(
    gravity: Vector,
    restitution: Float,
    speed_limit: Float,
    extent: Float,
    substeps: Int,
    replace_rings: Bool,
    bodies: List(Body),
    rings: List(Ring),
    barriers: List(Barrier),
    finish: Option(Box),
  )
}

pub type Scene {
  Scene(
    config: Config,
    bodies: List(Body),
    rings: List(Ring),
    geometry: Geometry,
    replacements: List(Ring),
    escapes: Int,
    crushed: Bool,
    time: Float,
    winner: Option(Int),
    eliminated: Int,
  )
}

type Bounds {
  Bounds(left: Float, right: Float, top: Float, bottom: Float)
}

pub opaque type Geometry {
  Empty
  Segment(bounds: Bounds, path: Path)
  Branch(bounds: Bounds, left: Geometry, right: Geometry)
}

pub fn defaults() -> Config {
  Config(
    gravity: Vector(0.0, 570.0),
    restitution: 0.97,
    speed_limit: 1050.0,
    extent: 480.0,
    substeps: 4,
    replace_rings: False,
    bodies: [],
    rings: [],
    barriers: [],
    finish: None,
  )
}

pub fn new(config: Config, paths: List(Path)) -> Scene {
  let rings =
    list.sort(config.rings, fn(a, b) { float.compare(a.radius, b.radius) })
  Scene(
    config,
    config.bodies,
    rings,
    geometry(paths),
    [],
    0,
    False,
    0.0,
    None,
    0,
  )
}

fn append_ring(scene: Scene, template: Ring) -> Scene {
  let max_radius = scene.config.extent -. template.width /. 2.0
  case list.length(scene.rings), list.last(scene.rings) {
    count, _ if count >= max_rings -> scene
    _, Ok(outer) -> {
      let largest_ball =
        list.fold(scene.bodies, 0.0, fn(radius, body) {
          case body.sides == 0 {
            True -> float.max(radius, body.radius)
            False -> radius
          }
        })
      let half_widths = { outer.width +. template.width } /. 2.0
      let minimum_spacing =
        largest_ball *. 2.0 +. half_widths +. ring_clearance_margin
      let radius =
        float.min(
          max_radius,
          outer.radius +. float.max(spacing, minimum_spacing),
        )
      case radius >=. outer.radius +. minimum_spacing {
        True -> {
          let ring = Ring(..template, radius: radius, angle: outer.angle +. 1.8)
          Scene(..scene, rings: list.append(scene.rings, [ring]))
        }
        False -> scene
      }
    }
    _, Error(_) -> {
      let initial_radius = case list.last(scene.config.rings) {
        Ok(initial) -> initial.radius
        Error(_) -> float.max(130.0, template.radius)
      }
      let ring = Ring(..template, radius: float.min(max_radius, initial_radius))
      Scene(..scene, rings: [ring])
    }
  }
}

pub fn advance_once(scene: Scene) -> Scene {
  case scene.crushed || race_ended(scene) {
    True -> scene
    False -> step(scene)
  }
}

fn step(scene: Scene) -> Scene {
  let config = scene.config
  let time = scene.time +. dt
  let walls =
    list.map(config.barriers, fn(wall) {
      let #(box, velocity, growth) = barrier_pose(wall, time)
      #(box, velocity, growth, wall.dangerous)
    })
  let moving_rings = move_rings(scene.rings, 0.0)
  let rings = list.map(moving_rings, fn(entry) { entry.0 })
  let advanced = list.map(scene.bodies, integrate(_, config))
  // Resolve mutual contacts before world contacts so a ball pushed by another
  // body still respects the walls, shrinking rings, and the drawing.
  let bodies = resolve_pairs(advanced, config.restitution)
  let bodies =
    list.map(bodies, fn(body) {
      let body =
        list.fold(moving_rings, body, fn(body, entry) {
          let #(ring, speed) = entry
          ring_contact(body, ring, speed, config.restitution)
        })
      let body = collide_geometry(scene.geometry, body, config.restitution)
      let body =
        list.fold(walls, body, fn(body, entry) {
          let #(box, velocity, growth, dangerous) = entry
          case dangerous && body.sides == 0 {
            True -> body
            False ->
              wall_contact(body, box, velocity, growth, config.restitution)
          }
        })
      contain(body, config)
    })
  let paired = list.zip(scene.bodies, bodies)
  let updated = Scene(..scene, bodies: bodies, rings: rings, time: time)
  let updated = case scene.rings, rings {
    [previous, ..], [inner, ..outer] ->
      case
        list.any(paired, fn(pair) { crushed(pair.0, pair.1, previous, inner) })
      {
        True -> Scene(..updated, crushed: True)
        False -> {
          let escaped =
            list.any(paired, fn(pair) {
              escaped(pair.0, pair.1, previous, inner)
            })
          case escaped {
            True -> {
              let replacements = case config.replace_rings {
                True -> list.append(scene.replacements, [previous])
                False -> []
              }
              Scene(
                ..updated,
                rings: outer,
                escapes: scene.escapes + 1,
                replacements: replacements,
              )
            }
            False -> updated
          }
        }
      }
    _, _ -> updated
  }
  updated |> replace_ring |> score_race(walls)
}

pub fn race_ended(scene: Scene) -> Bool {
  option.is_some(scene.winner)
  || {
    option.is_some(scene.config.finish)
    && scene.eliminated > 0
    && !list.any(scene.bodies, fn(body) { body.sides == 0 })
  }
}

fn score_race(
  scene: Scene,
  walls: List(#(Box, Vector, Vector, Bool)),
) -> Scene {
  let #(eliminated, bodies) =
    list.partition(scene.bodies, fn(body) {
      body.sides == 0
      && list.any(walls, fn(entry) {
        let #(box, _, _, hazardous) = entry
        hazardous && touches_box(body, box)
      })
    })
  let winner = case scene.winner, scene.config.finish {
    None, Some(finish) ->
      list.find(bodies, fn(body) {
        body.sides == 0 && touches_box(body, finish)
      })
      |> result.map(fn(body) { body.hue })
      |> option.from_result
    existing, _ -> existing
  }
  Scene(
    ..scene,
    bodies: bodies,
    eliminated: scene.eliminated + list.length(eliminated),
    winner: winner,
  )
}

pub fn barrier_pose(barrier: Barrier, time: Float) -> #(Box, Vector, Vector) {
  let phase = time *. turn /. barrier.period
  let wave = sine(phase)
  let derivative = sine(phase +. turn /. 4.0) *. turn /. barrier.period
  #(
    Box(
      add(barrier.box.center, scale(barrier.travel, wave)),
      barrier.box.width +. barrier.growth.x *. wave,
      barrier.box.height +. barrier.growth.y *. wave,
    ),
    scale(barrier.travel, derivative),
    scale(barrier.growth, derivative /. 2.0),
  )
}

fn touches_box(body: Body, box: Box) -> Bool {
  let offset = subtract(body.position, box.center)
  let dx = float.max(0.0, float.absolute_value(offset.x) -. box.width /. 2.0)
  let dy = float.max(0.0, float.absolute_value(offset.y) -. box.height /. 2.0)
  dx *. dx +. dy *. dy <=. body.radius *. body.radius
}

fn wall_contact(
  body: Body,
  box: Box,
  velocity: Vector,
  growth: Vector,
  restitution: Float,
) -> Body {
  case touches_box(body, box) {
    False -> body
    True -> {
      let offset = subtract(body.position, box.center)
      let half_x = box.width /. 2.0
      let half_y = box.height /. 2.0
      let x = float.clamp(offset.x, 0.0 -. half_x, half_x)
      let y = float.clamp(offset.y, 0.0 -. half_y, half_y)
      let #(contact, normal) = case x == offset.x && y == offset.y {
        True -> {
          let side_x = direction_sign(x)
          let side_y = direction_sign(y)
          case
            half_x -. float.absolute_value(x)
            <. half_y -. float.absolute_value(y)
          {
            True -> #(Vector(side_x *. half_x, y), Vector(side_x, 0.0))
            False -> #(Vector(x, side_y *. half_y), Vector(0.0, side_y))
          }
        }
        False -> {
          let point = Vector(x, y)
          let difference = subtract(offset, point)
          #(point, normalized(difference, magnitude(difference)))
        }
      }
      let surface =
        add(
          velocity,
          Vector(
            growth.x *. contact.x /. half_x,
            growth.y *. contact.y /. half_y,
          ),
        )
      let approach = dot(subtract(body.velocity, surface), normal)
      let impulse = float.max(0.0, approach *. { 0.0 -. 1.0 -. restitution })
      Body(
        ..body,
        position: add(add(box.center, contact), scale(normal, body.radius)),
        velocity: add(body.velocity, scale(normal, impulse)),
      )
    }
  }
}

fn direction_sign(value: Float) -> Float {
  case value <. 0.0 {
    True -> -1.0
    False -> 1.0
  }
}

fn replace_ring(scene: Scene) -> Scene {
  case scene.replacements {
    [template, ..rest] if !scene.crushed -> {
      let replaced = append_ring(scene, template)
      case replaced.rings == scene.rings {
        True -> scene
        False -> Scene(..replaced, replacements: rest)
      }
    }
    _ -> scene
  }
}

fn move_rings(rings: List(Ring), inside: Float) -> List(#(Ring, Float)) {
  case rings {
    [] -> []
    [ring, ..rest] -> {
      let radius =
        float.max(inside +. ring.width /. 2.0, ring.radius -. ring.inward *. dt)
      let speed = { radius -. ring.radius } /. dt
      let angle = ring.angle +. ring.spin *. dt
      [
        #(Ring(..ring, radius: radius, angle: angle), speed),
        ..move_rings(rest, radius +. ring.width /. 2.0)
      ]
    }
  }
}

fn crushed(before: Body, after: Body, previous: Ring, ring: Ring) -> Bool {
  before.sides == 0
  && ring.radius <. previous.radius
  && ring.radius -. ring.width /. 2.0 <=. after.radius
  && magnitude(before.position) <=. previous.radius +. before.radius
  && magnitude(after.position) <=. ring.radius +. after.radius
}

fn escaped(before: Body, after: Body, previous: Ring, ring: Ring) -> Bool {
  let clearance = after.radius +. ring.width /. 2.0
  let distance = magnitude(after.position)
  before.sides == 0
  && magnitude(before.position) <=. previous.radius +. clearance
  && distance >. ring.radius +. clearance
  && in_gap(scale(after.position, 1.0 /. distance), ring)
}

fn integrate(body: Body, config: Config) -> Body {
  let velocity = add(body.velocity, scale(config.gravity, dt))
  let velocity =
    scale(velocity, float.min(1.0, config.speed_limit /. magnitude(velocity)))
  Body(
    ..body,
    position: add(body.position, scale(velocity, dt)),
    velocity: velocity,
    angle: body.angle +. body.spin *. dt,
  )
}

fn resolve_pairs(bodies: List(Body), restitution: Float) -> List(Body) {
  case bodies {
    [] -> []
    [first, ..rest] -> {
      let #(first, rest) =
        list.map_fold(rest, first, fn(a, b) {
          let #(a, b) = pair_contact(a, b, restitution)
          #(a, b)
        })
      [first, ..resolve_pairs(rest, restitution)]
    }
  }
}

fn pair_contact(a: Body, b: Body, restitution: Float) -> #(Body, Body) {
  let offset = subtract(a.position, b.position)
  case magnitude(offset) >=. a.radius +. b.radius {
    True -> #(a, b)
    False ->
      case a.sides, b.sides {
        0, sides if sides > 0 -> circle_polygon(a, b, restitution)
        sides, 0 if sides > 0 -> {
          let #(ball, polygon) = circle_polygon(b, a, restitution)
          #(polygon, ball)
        }
        0, 0 -> {
          let distance = magnitude(offset)
          separate_pair(
            a,
            b,
            normalized(offset, distance),
            a.radius +. b.radius -. distance,
            Vector(0.0, 0.0),
            restitution,
          )
        }
        _, _ -> polygon_pair(a, b, restitution)
      }
  }
}

fn polygon_pair(a: Body, b: Body, restitution: Float) -> #(Body, Body) {
  let a_points = vertices(a)
  let b_points = vertices(b)
  let axes = list.append(edges(a_points), edges(b_points))
  let contact =
    list.try_fold(
      axes,
      #(Vector(0.0, -1.0), 4.0 *. { a.radius +. b.radius }),
      fn(best, edge) {
        let #(start, end) = edge
        let axis = perpendicular(subtract(end, start))
        let axis = normalized(axis, magnitude(axis))
        let #(a_min, a_max) = projection(a_points, axis)
        let #(b_min, b_max) = projection(b_points, axis)
        let negative = a_max -. b_min
        let positive = b_max -. a_min
        let overlap = float.min(negative, positive)
        case overlap <=. 0.0 {
          True -> Error(Nil)
          False if overlap <. best.1 ->
            case negative <. positive {
              True -> Ok(#(scale(axis, -1.0), overlap))
              False -> Ok(#(axis, overlap))
            }
          False -> Ok(best)
        }
      },
    )
  case contact {
    Ok(#(normal, depth)) ->
      separate_pair(a, b, normal, depth, Vector(0.0, 0.0), restitution)
    Error(_) -> #(a, b)
  }
}

fn projection(points: List(Vector), axis: Vector) -> #(Float, Float) {
  let assert [first, ..rest] = points
  let initial = dot(first, axis)
  list.fold(rest, #(initial, initial), fn(range, point) {
    let value = dot(point, axis)
    #(float.min(range.0, value), float.max(range.1, value))
  })
}

fn circle_polygon(
  ball: Body,
  polygon: Body,
  restitution: Float,
) -> #(Body, Body) {
  let edges = polygon_edges(polygon)
  case edges {
    [] -> #(ball, polygon)
    [first, ..rest] -> {
      let nearest =
        list.fold(rest, nearest_point(ball.position, first), fn(nearest, edge) {
          let point = nearest_point(ball.position, edge)
          case
            magnitude(subtract(ball.position, point))
            <. magnitude(subtract(ball.position, nearest))
          {
            True -> point
            False -> nearest
          }
        })
      let inside =
        list.all(edges, fn(edge) {
          let #(a, b) = edge
          dot(subtract(ball.position, a), perpendicular(subtract(b, a))) >=. 0.0
        })
      let delta = subtract(ball.position, nearest)
      let distance = magnitude(delta)
      case inside || distance <. ball.radius {
        False -> #(ball, polygon)
        True -> {
          let normal = normalized(delta, distance)
          let #(normal, overlap) = case inside {
            True -> #(scale(normal, -1.0), ball.radius +. distance)
            False -> #(normal, ball.radius -. distance)
          }
          let spin =
            scale(
              perpendicular(subtract(nearest, polygon.position)),
              polygon.spin,
            )
          separate_pair(ball, polygon, normal, overlap, spin, restitution)
        }
      }
    }
  }
}

fn separate_pair(
  a: Body,
  b: Body,
  normal: Vector,
  overlap: Float,
  spin: Vector,
  restitution: Float,
) -> #(Body, Body) {
  let inverse_a = 1.0 /. { a.radius *. a.radius }
  let inverse_b = 1.0 /. { b.radius *. b.radius }
  let total = inverse_a +. inverse_b
  let approach = dot(subtract(a.velocity, add(b.velocity, spin)), normal)
  let impulse =
    float.max(0.0, approach *. { 0.0 -. 1.0 -. restitution }) /. total
  #(
    Body(
      ..a,
      position: add(a.position, scale(normal, overlap *. inverse_a /. total)),
      velocity: add(a.velocity, scale(normal, impulse *. inverse_a)),
    ),
    Body(
      ..b,
      position: subtract(
        b.position,
        scale(normal, overlap *. inverse_b /. total),
      ),
      velocity: subtract(b.velocity, scale(normal, impulse *. inverse_b)),
    ),
  )
}

fn ring_contact(
  body: Body,
  ring: Ring,
  radial_speed: Float,
  restitution: Float,
) -> Body {
  let distance = magnitude(body.position)
  let reach = body.radius +. ring.width /. 2.0
  case float.absolute_value(distance -. ring.radius) >=. reach {
    True -> body
    False -> {
      let direction = normalized(body.position, distance)
      let gap = unit(ring.angle)
      let contact = case in_gap(direction, ring) {
        False -> direction
        True -> {
          let half = ring.gap /. 2.0
          let side = case dot(direction, perpendicular(gap)) <. 0.0 {
            True -> 0.0 -. half
            False -> half
          }
          unit(ring.angle +. side)
        }
      }
      let surface =
        add(
          scale(contact, radial_speed),
          scale(perpendicular(contact), ring.spin *. ring.radius),
        )
      bounce(body, scale(contact, ring.radius), surface, reach, restitution)
    }
  }
}

fn in_gap(direction: Vector, ring: Ring) -> Bool {
  ring.gap >. 0.0
  && dot(direction, unit(ring.angle)) >. sine(turn /. 4.0 -. ring.gap /. 2.0)
}

fn drawing_contact(body: Body, path: Path, restitution: Float) -> Body {
  let Line(start, end) = path.shape
  let position =
    nearest_point(body.position, #(
      Vector(start.x, start.y),
      Vector(end.x, end.y),
    ))
  bounce(
    body,
    position,
    Vector(0.0, 0.0),
    body.radius +. float.max(0.5, path.thickness /. 2.0),
    restitution,
  )
}

fn geometry(paths: List(Path)) -> Geometry {
  list.map(paths, fn(path) {
    let Line(a, b) = path.shape
    let pad = float.max(0.5, path.thickness /. 2.0)
    #(
      Bounds(
        float.min(a.x, b.x) -. pad,
        float.max(a.x, b.x) +. pad,
        float.min(a.y, b.y) -. pad,
        float.max(a.y, b.y) +. pad,
      ),
      path,
    )
  })
  |> build_geometry
}

fn build_geometry(segments: List(#(Bounds, Path))) -> Geometry {
  case segments {
    [] -> Empty
    [#(bounds, path)] -> Segment(bounds, path)
    [first, ..rest] -> {
      let bounds =
        list.fold(rest, first.0, fn(box, segment) {
          let next = segment.0
          Bounds(
            float.min(box.left, next.left),
            float.max(box.right, next.right),
            float.min(box.top, next.top),
            float.max(box.bottom, next.bottom),
          )
        })
      let horizontal =
        bounds.right -. bounds.left >=. bounds.bottom -. bounds.top
      let sorted =
        list.sort(segments, fn(a, b) {
          case horizontal {
            True -> float.compare(a.0.left +. a.0.right, b.0.left +. b.0.right)
            False -> float.compare(a.0.top +. a.0.bottom, b.0.top +. b.0.bottom)
          }
        })
      let #(left, right) = list.split(sorted, list.length(sorted) / 2)
      Branch(bounds, build_geometry(left), build_geometry(right))
    }
  }
}

fn collide_geometry(
  geometry: Geometry,
  body: Body,
  restitution: Float,
) -> Body {
  case geometry {
    Empty -> body
    Segment(bounds, path) ->
      case touches_bounds(body, bounds) {
        True -> drawing_contact(body, path, restitution)
        False -> body
      }
    Branch(bounds, left, right) ->
      case touches_bounds(body, bounds) {
        True ->
          collide_geometry(
            right,
            collide_geometry(left, body, restitution),
            restitution,
          )
        False -> body
      }
  }
}

fn touches_bounds(body: Body, bounds: Bounds) -> Bool {
  body.position.x +. body.radius >=. bounds.left
  && body.position.x -. body.radius <=. bounds.right
  && body.position.y +. body.radius >=. bounds.top
  && body.position.y -. body.radius <=. bounds.bottom
}

fn nearest_point(point: Vector, edge: #(Vector, Vector)) -> Vector {
  let #(start, end) = edge
  let axis = subtract(end, start)
  let amount =
    float.clamp(dot(subtract(point, start), axis) /. dot(axis, axis), 0.0, 1.0)
  add(start, scale(axis, amount))
}

fn bounce(
  body: Body,
  point: Vector,
  surface: Vector,
  reach: Float,
  restitution: Float,
) -> Body {
  let offset = subtract(body.position, point)
  let distance = magnitude(offset)
  case distance >=. reach {
    True -> body
    False -> {
      let normal = normalized(offset, distance)
      let approach = dot(subtract(body.velocity, surface), normal)
      let impulse = float.max(0.0, approach *. { 0.0 -. 1.0 -. restitution })
      Body(
        ..body,
        position: add(point, scale(normal, reach)),
        velocity: add(body.velocity, scale(normal, impulse)),
      )
    }
  }
}

fn contain(body: Body, config: Config) -> Body {
  let edge = float.max(1.0, config.extent -. body.radius)
  let #(x, vx) =
    contain_axis(body.position.x, body.velocity.x, edge, config.restitution)
  let #(y, vy) =
    contain_axis(body.position.y, body.velocity.y, edge, config.restitution)
  Body(..body, position: Vector(x, y), velocity: Vector(vx, vy))
}

fn contain_axis(
  position: Float,
  velocity: Float,
  edge: Float,
  restitution: Float,
) -> #(Float, Float) {
  let clamped = float.clamp(position, 0.0 -. edge, edge)
  case clamped != position && position *. velocity >. 0.0 {
    True -> #(clamped, velocity *. { 0.0 -. restitution })
    False -> #(clamped, velocity)
  }
}

pub fn vertices(body: Body) -> List(Vector) {
  int.range(0, body.sides, [], fn(vertices, index) {
    let angle =
      body.angle +. turn *. int.to_float(index) /. int.to_float(body.sides)
    [add(body.position, scale(unit(angle), body.radius)), ..vertices]
  })
  |> list.reverse
}

fn polygon_edges(body: Body) -> List(#(Vector, Vector)) {
  edges(vertices(body))
}

fn edges(points: List(Vector)) -> List(#(Vector, Vector)) {
  case points {
    [] -> []
    [first, ..rest] as points -> list.zip(points, list.append(rest, [first]))
  }
}

pub fn scale(vector: Vector, by: Float) -> Vector {
  Vector(vector.x *. by, vector.y *. by)
}

fn add(a: Vector, b: Vector) -> Vector {
  Vector(a.x +. b.x, a.y +. b.y)
}

fn subtract(a: Vector, b: Vector) -> Vector {
  Vector(a.x -. b.x, a.y -. b.y)
}

fn dot(a: Vector, b: Vector) -> Float {
  a.x *. b.x +. a.y *. b.y
}

fn magnitude(vector: Vector) -> Float {
  float.square_root(dot(vector, vector)) |> result.unwrap(0.0)
}

fn normalized(vector: Vector, length: Float) -> Vector {
  case length >. 0.0 {
    True -> scale(vector, 1.0 /. length)
    False -> Vector(0.0, -1.0)
  }
}

fn perpendicular(vector: Vector) -> Vector {
  Vector(0.0 -. vector.y, vector.x)
}

pub fn unit(angle: Float) -> Vector {
  Vector(sine(angle +. turn /. 4.0), sine(angle))
}

pub fn sine(angle: Float) -> Float {
  let pi = turn /. 2.0
  let angle = float.modulo(angle +. pi, turn) |> result.unwrap(0.0)
  let angle = angle -. pi
  let angle = case angle {
    x if x >. pi /. 2.0 -> pi -. x
    x if x <. 0.0 -. pi /. 2.0 -> 0.0 -. pi -. x
    x -> x
  }
  let x2 = angle *. angle
  let tail = 1.0 /. 5040.0 -. x2 /. 362_880.0
  let tail = 1.0 /. 120.0 -. x2 *. tail
  let tail = 1.0 /. 6.0 -. x2 *. tail
  angle *. { 1.0 -. x2 *. tail }
}

//# sourceMappingURL=physics_world.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $option from "../gleam_stdlib/gleam/option.mjs";
import { None, Some, Option$None$const } from "../gleam_stdlib/gleam/option.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import {
  Ok,
  Error,
  toList,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
  divideFloat,
  isEqual,
} from "./gleam.mjs";
import * as $shape from "./shape.mjs";
import { Line } from "./shape.mjs";

const FILEPATH = "src\\physics_world.gleam";

export class Vector extends $CustomType {
  constructor(x, y) {
    super();
    this.x = x;
    this.y = y;
  }
}
export const Vector$Vector = (x, y) => new Vector(x, y);
export const Vector$isVector = (value) => value instanceof Vector;
export const Vector$Vector$x = (value) => value.x;
export const Vector$Vector$0 = (value) => value.x;
export const Vector$Vector$y = (value) => value.y;
export const Vector$Vector$1 = (value) => value.y;

export class Body extends $CustomType {
  constructor(position, velocity, radius, sides, angle, spin, hue) {
    super();
    this.position = position;
    this.velocity = velocity;
    this.radius = radius;
    this.sides = sides;
    this.angle = angle;
    this.spin = spin;
    this.hue = hue;
  }
}
export const Body$Body = (position, velocity, radius, sides, angle, spin, hue) =>
  new Body(position, velocity, radius, sides, angle, spin, hue);
export const Body$isBody = (value) => value instanceof Body;
export const Body$Body$position = (value) => value.position;
export const Body$Body$0 = (value) => value.position;
export const Body$Body$velocity = (value) => value.velocity;
export const Body$Body$1 = (value) => value.velocity;
export const Body$Body$radius = (value) => value.radius;
export const Body$Body$2 = (value) => value.radius;
export const Body$Body$sides = (value) => value.sides;
export const Body$Body$3 = (value) => value.sides;
export const Body$Body$angle = (value) => value.angle;
export const Body$Body$4 = (value) => value.angle;
export const Body$Body$spin = (value) => value.spin;
export const Body$Body$5 = (value) => value.spin;
export const Body$Body$hue = (value) => value.hue;
export const Body$Body$6 = (value) => value.hue;

export class Box extends $CustomType {
  constructor(center, width, height) {
    super();
    this.center = center;
    this.width = width;
    this.height = height;
  }
}
export const Box$Box = (center, width, height) =>
  new Box(center, width, height);
export const Box$isBox = (value) => value instanceof Box;
export const Box$Box$center = (value) => value.center;
export const Box$Box$0 = (value) => value.center;
export const Box$Box$width = (value) => value.width;
export const Box$Box$1 = (value) => value.width;
export const Box$Box$height = (value) => value.height;
export const Box$Box$2 = (value) => value.height;

export class Barrier extends $CustomType {
  constructor(box, travel, growth, period, dangerous) {
    super();
    this.box = box;
    this.travel = travel;
    this.growth = growth;
    this.period = period;
    this.dangerous = dangerous;
  }
}
export const Barrier$Barrier = (box, travel, growth, period, dangerous) =>
  new Barrier(box, travel, growth, period, dangerous);
export const Barrier$isBarrier = (value) => value instanceof Barrier;
export const Barrier$Barrier$box = (value) => value.box;
export const Barrier$Barrier$0 = (value) => value.box;
export const Barrier$Barrier$travel = (value) => value.travel;
export const Barrier$Barrier$1 = (value) => value.travel;
export const Barrier$Barrier$growth = (value) => value.growth;
export const Barrier$Barrier$2 = (value) => value.growth;
export const Barrier$Barrier$period = (value) => value.period;
export const Barrier$Barrier$3 = (value) => value.period;
export const Barrier$Barrier$dangerous = (value) => value.dangerous;
export const Barrier$Barrier$4 = (value) => value.dangerous;

export class Ring extends $CustomType {
  constructor(radius, gap, angle, spin, inward, width) {
    super();
    this.radius = radius;
    this.gap = gap;
    this.angle = angle;
    this.spin = spin;
    this.inward = inward;
    this.width = width;
  }
}
export const Ring$Ring = (radius, gap, angle, spin, inward, width) =>
  new Ring(radius, gap, angle, spin, inward, width);
export const Ring$isRing = (value) => value instanceof Ring;
export const Ring$Ring$radius = (value) => value.radius;
export const Ring$Ring$0 = (value) => value.radius;
export const Ring$Ring$gap = (value) => value.gap;
export const Ring$Ring$1 = (value) => value.gap;
export const Ring$Ring$angle = (value) => value.angle;
export const Ring$Ring$2 = (value) => value.angle;
export const Ring$Ring$spin = (value) => value.spin;
export const Ring$Ring$3 = (value) => value.spin;
export const Ring$Ring$inward = (value) => value.inward;
export const Ring$Ring$4 = (value) => value.inward;
export const Ring$Ring$width = (value) => value.width;
export const Ring$Ring$5 = (value) => value.width;

export class Config extends $CustomType {
  constructor(gravity, restitution, speed_limit, extent, substeps, replace_rings, bodies, rings, barriers, finish) {
    super();
    this.gravity = gravity;
    this.restitution = restitution;
    this.speed_limit = speed_limit;
    this.extent = extent;
    this.substeps = substeps;
    this.replace_rings = replace_rings;
    this.bodies = bodies;
    this.rings = rings;
    this.barriers = barriers;
    this.finish = finish;
  }
}
export const Config$Config = (gravity, restitution, speed_limit, extent, substeps, replace_rings, bodies, rings, barriers, finish) =>
  new Config(gravity,
  restitution,
  speed_limit,
  extent,
  substeps,
  replace_rings,
  bodies,
  rings,
  barriers,
  finish);
export const Config$isConfig = (value) => value instanceof Config;
export const Config$Config$gravity = (value) => value.gravity;
export const Config$Config$0 = (value) => value.gravity;
export const Config$Config$restitution = (value) => value.restitution;
export const Config$Config$1 = (value) => value.restitution;
export const Config$Config$speed_limit = (value) => value.speed_limit;
export const Config$Config$2 = (value) => value.speed_limit;
export const Config$Config$extent = (value) => value.extent;
export const Config$Config$3 = (value) => value.extent;
export const Config$Config$substeps = (value) => value.substeps;
export const Config$Config$4 = (value) => value.substeps;
export const Config$Config$replace_rings = (value) => value.replace_rings;
export const Config$Config$5 = (value) => value.replace_rings;
export const Config$Config$bodies = (value) => value.bodies;
export const Config$Config$6 = (value) => value.bodies;
export const Config$Config$rings = (value) => value.rings;
export const Config$Config$7 = (value) => value.rings;
export const Config$Config$barriers = (value) => value.barriers;
export const Config$Config$8 = (value) => value.barriers;
export const Config$Config$finish = (value) => value.finish;
export const Config$Config$9 = (value) => value.finish;

export class Scene extends $CustomType {
  constructor(config, bodies, rings, geometry, replacements, escapes, crushed, time, winner, eliminated) {
    super();
    this.config = config;
    this.bodies = bodies;
    this.rings = rings;
    this.geometry = geometry;
    this.replacements = replacements;
    this.escapes = escapes;
    this.crushed = crushed;
    this.time = time;
    this.winner = winner;
    this.eliminated = eliminated;
  }
}
export const Scene$Scene = (config, bodies, rings, geometry, replacements, escapes, crushed, time, winner, eliminated) =>
  new Scene(config,
  bodies,
  rings,
  geometry,
  replacements,
  escapes,
  crushed,
  time,
  winner,
  eliminated);
export const Scene$isScene = (value) => value instanceof Scene;
export const Scene$Scene$config = (value) => value.config;
export const Scene$Scene$0 = (value) => value.config;
export const Scene$Scene$bodies = (value) => value.bodies;
export const Scene$Scene$1 = (value) => value.bodies;
export const Scene$Scene$rings = (value) => value.rings;
export const Scene$Scene$2 = (value) => value.rings;
export const Scene$Scene$geometry = (value) => value.geometry;
export const Scene$Scene$3 = (value) => value.geometry;
export const Scene$Scene$replacements = (value) => value.replacements;
export const Scene$Scene$4 = (value) => value.replacements;
export const Scene$Scene$escapes = (value) => value.escapes;
export const Scene$Scene$5 = (value) => value.escapes;
export const Scene$Scene$crushed = (value) => value.crushed;
export const Scene$Scene$6 = (value) => value.crushed;
export const Scene$Scene$time = (value) => value.time;
export const Scene$Scene$7 = (value) => value.time;
export const Scene$Scene$winner = (value) => value.winner;
export const Scene$Scene$8 = (value) => value.winner;
export const Scene$Scene$eliminated = (value) => value.eliminated;
export const Scene$Scene$9 = (value) => value.eliminated;

class Bounds extends $CustomType {
  constructor(left, right, top, bottom) {
    super();
    this.left = left;
    this.right = right;
    this.top = top;
    this.bottom = bottom;
  }
}

class Empty extends $CustomType {}
const Geometry$Empty$const = new Empty();

class Segment extends $CustomType {
  constructor(bounds, path) {
    super();
    this.bounds = bounds;
    this.path = path;
  }
}

class Branch extends $CustomType {
  constructor(bounds, left, right) {
    super();
    this.bounds = bounds;
    this.left = left;
    this.right = right;
  }
}

const spacing = 76.0;

const ring_clearance_margin = 4.0;

const max_rings = 8;

export const turn = 6.283185307179586;

const dt = 0.004166666666666667;

export function defaults() {
  return new Config(
    new Vector(0.0, 570.0),
    0.97,
    1050.0,
    480.0,
    4,
    false,
    $List$Empty$const,
    $List$Empty$const,
    $List$Empty$const,
    Option$None$const,
  );
}

function build_geometry(segments) {
  if (segments instanceof $Empty) {
    return Geometry$Empty$const;
  } else {
    let $ = segments.tail;
    if ($ instanceof $Empty) {
      let bounds = segments.head[0];
      let path = segments.head[1];
      return new Segment(bounds, path);
    } else {
      let first = segments.head;
      let rest = $;
      let bounds = $list.fold(
        rest,
        first[0],
        (box, segment) => {
          let next = segment[0];
          return new Bounds(
            $float.min(box.left, next.left),
            $float.max(box.right, next.right),
            $float.min(box.top, next.top),
            $float.max(box.bottom, next.bottom),
          );
        },
      );
      let horizontal = (bounds.right - bounds.left) >= (bounds.bottom - bounds.top);
      let sorted = $list.sort(
        segments,
        (a, b) => {
          if (horizontal) {
            return $float.compare(
              a[0].left + a[0].right,
              b[0].left + b[0].right,
            );
          } else {
            return $float.compare(
              a[0].top + a[0].bottom,
              b[0].top + b[0].bottom,
            );
          }
        },
      );
      let $1 = $list.split(
        sorted,
        globalThis.Math.trunc($list.length(sorted) / 2),
      );
      let left = $1[0];
      let right = $1[1];
      return new Branch(bounds, build_geometry(left), build_geometry(right));
    }
  }
}

function geometry(paths) {
  let _pipe = $list.map(
    paths,
    (path) => {
      let $ = path.shape;
      let a = $.start;
      let b = $.end;
      let pad = $float.max(0.5, path.thickness / 2.0);
      return [
        new Bounds(
          $float.min(a.x, b.x) - pad,
          $float.max(a.x, b.x) + pad,
          $float.min(a.y, b.y) - pad,
          $float.max(a.y, b.y) + pad,
        ),
        path,
      ];
    },
  );
  return build_geometry(_pipe);
}

export function new$(config, paths) {
  let rings = $list.sort(
    config.rings,
    (a, b) => { return $float.compare(a.radius, b.radius); },
  );
  return new Scene(
    config,
    config.bodies,
    rings,
    geometry(paths),
    $List$Empty$const,
    0,
    false,
    0.0,
    Option$None$const,
    0,
  );
}

function append_ring(scene, template) {
  let max_radius = scene.config.extent - (template.width / 2.0);
  let $ = $list.length(scene.rings);
  let $1 = $list.last(scene.rings);
  let count = $;
  if (count >= 8) {
    return scene;
  } else if ($1 instanceof Ok) {
    let outer = $1[0];
    let largest_ball = $list.fold(
      scene.bodies,
      0.0,
      (radius, body) => {
        let $2 = body.sides === 0;
        if ($2) {
          return $float.max(radius, body.radius);
        } else {
          return radius;
        }
      },
    );
    let half_widths = (outer.width + template.width) / 2.0;
    let minimum_spacing = ((largest_ball * 2.0) + half_widths) + ring_clearance_margin;
    let radius = $float.min(
      max_radius,
      outer.radius + $float.max(spacing, minimum_spacing),
    );
    let $2 = radius >= (outer.radius + minimum_spacing);
    if ($2) {
      let ring = new Ring(
        radius,
        template.gap,
        outer.angle + 1.8,
        template.spin,
        template.inward,
        template.width,
      );
      return new Scene(
        scene.config,
        scene.bodies,
        $list.append(scene.rings, toList([ring])),
        scene.geometry,
        scene.replacements,
        scene.escapes,
        scene.crushed,
        scene.time,
        scene.winner,
        scene.eliminated,
      );
    } else {
      return scene;
    }
  } else {
    let _block;
    let $2 = $list.last(scene.config.rings);
    if ($2 instanceof Ok) {
      let initial = $2[0];
      _block = initial.radius;
    } else {
      _block = $float.max(130.0, template.radius);
    }
    let initial_radius = _block;
    let ring = new Ring(
      $float.min(max_radius, initial_radius),
      template.gap,
      template.angle,
      template.spin,
      template.inward,
      template.width,
    );
    return new Scene(
      scene.config,
      scene.bodies,
      toList([ring]),
      scene.geometry,
      scene.replacements,
      scene.escapes,
      scene.crushed,
      scene.time,
      scene.winner,
      scene.eliminated,
    );
  }
}

function subtract(a, b) {
  return new Vector(a.x - b.x, a.y - b.y);
}

function touches_box(body, box) {
  let offset = subtract(body.position, box.center);
  let dx = $float.max(0.0, $float.absolute_value(offset.x) - (box.width / 2.0));
  let dy = $float.max(0.0, $float.absolute_value(offset.y) - (box.height / 2.0));
  return ((dx * dx) + (dy * dy)) <= (body.radius * body.radius);
}

function score_race(scene, walls) {
  let $ = $list.partition(
    scene.bodies,
    (body) => {
      return (body.sides === 0) && $list.any(
        walls,
        (entry) => {
          let box = entry[0];
          let hazardous = entry[3];
          return hazardous && touches_box(body, box);
        },
      );
    },
  );
  let eliminated = $[0];
  let bodies = $[1];
  let _block;
  let $1 = scene.winner;
  let $2 = scene.config.finish;
  if ($1 instanceof None && $2 instanceof Some) {
    let finish = $2[0];
    let _pipe = $list.find(
      bodies,
      (body) => { return (body.sides === 0) && touches_box(body, finish); },
    );
    let _pipe$1 = $result.map(_pipe, (body) => { return body.hue; });
    _block = $option.from_result(_pipe$1);
  } else {
    _block = $1;
  }
  let winner = _block;
  return new Scene(
    scene.config,
    bodies,
    scene.rings,
    scene.geometry,
    scene.replacements,
    scene.escapes,
    scene.crushed,
    scene.time,
    winner,
    scene.eliminated + $list.length(eliminated),
  );
}

function replace_ring(scene) {
  let $ = scene.replacements;
  if ($ instanceof $Empty) {
    return scene;
  } else if (!scene.crushed) {
    let template = $.head;
    let rest = $.tail;
    let replaced = append_ring(scene, template);
    let $1 = isEqual(replaced.rings, scene.rings);
    if ($1) {
      return scene;
    } else {
      return new Scene(
        replaced.config,
        replaced.bodies,
        replaced.rings,
        replaced.geometry,
        rest,
        replaced.escapes,
        replaced.crushed,
        replaced.time,
        replaced.winner,
        replaced.eliminated,
      );
    }
  } else {
    return scene;
  }
}

export function scale(vector, by) {
  return new Vector(vector.x * by, vector.y * by);
}

export function sine(angle) {
  let pi = turn / 2.0;
  let _block;
  let _pipe = $float.modulo(angle + pi, turn);
  _block = $result.unwrap(_pipe, 0.0);
  let angle$1 = _block;
  let angle$2 = angle$1 - pi;
  let _block$1;
  {
    let x = angle$2;
    if (x > (divideFloat(pi, 2.0))) {
      _block$1 = pi - x;
    } else {
      let x = angle$2;
      if (x < (0.0 - (divideFloat(pi, 2.0)))) {
        _block$1 = (0.0 - pi) - x;
      } else {
        _block$1 = angle$2;
      }
    }
  }
  let angle$3 = _block$1;
  let x2 = angle$3 * angle$3;
  let tail = (1.0 / 5040.0) - (x2 / 362880.0);
  let tail$1 = (1.0 / 120.0) - (x2 * tail);
  let tail$2 = (1.0 / 6.0) - (x2 * tail$1);
  return angle$3 * (1.0 - (x2 * tail$2));
}

export function unit(angle) {
  return new Vector(sine(angle + (turn / 4.0)), sine(angle));
}

function dot(a, b) {
  return (a.x * b.x) + (a.y * b.y);
}

function in_gap(direction, ring) {
  return (ring.gap > 0.0) && (dot(direction, unit(ring.angle)) > sine(
    (turn / 4.0) - (ring.gap / 2.0),
  ));
}

function magnitude(vector) {
  let _pipe = $float.square_root(dot(vector, vector));
  return $result.unwrap(_pipe, 0.0);
}

function escaped(before, after, previous, ring) {
  let clearance = after.radius + (ring.width / 2.0);
  let distance = magnitude(after.position);
  return (((before.sides === 0) && (magnitude(before.position) <= (previous.radius + clearance))) && (distance > (ring.radius + clearance))) && in_gap(
    scale(after.position, divideFloat(1.0, distance)),
    ring,
  );
}

function crushed(before, after, previous, ring) {
  return ((((before.sides === 0) && (ring.radius < previous.radius)) && ((ring.radius - (ring.width / 2.0)) <= after.radius)) && (magnitude(
    before.position,
  ) <= (previous.radius + before.radius))) && (magnitude(after.position) <= (ring.radius + after.radius));
}

function contain_axis(position, velocity, edge, restitution) {
  let clamped = $float.clamp(position, 0.0 - edge, edge);
  let $ = (clamped !== position) && ((position * velocity) > 0.0);
  if ($) {
    return [clamped, velocity * (0.0 - restitution)];
  } else {
    return [clamped, velocity];
  }
}

function contain(body, config) {
  let edge = $float.max(1.0, config.extent - body.radius);
  let $ = contain_axis(
    body.position.x,
    body.velocity.x,
    edge,
    config.restitution,
  );
  let x = $[0];
  let vx = $[1];
  let $1 = contain_axis(
    body.position.y,
    body.velocity.y,
    edge,
    config.restitution,
  );
  let y = $1[0];
  let vy = $1[1];
  return new Body(
    new Vector(x, y),
    new Vector(vx, vy),
    body.radius,
    body.sides,
    body.angle,
    body.spin,
    body.hue,
  );
}

function add(a, b) {
  return new Vector(a.x + b.x, a.y + b.y);
}

function normalized(vector, length) {
  let $ = length > 0.0;
  if ($) {
    return scale(vector, divideFloat(1.0, length));
  } else {
    return new Vector(0.0, -1.0);
  }
}

function direction_sign(value) {
  let $ = value < 0.0;
  if ($) {
    return -1.0;
  } else {
    return 1.0;
  }
}

function wall_contact(body, box, velocity, growth, restitution) {
  let $ = touches_box(body, box);
  if ($) {
    let offset = subtract(body.position, box.center);
    let half_x = box.width / 2.0;
    let half_y = box.height / 2.0;
    let x = $float.clamp(offset.x, 0.0 - half_x, half_x);
    let y = $float.clamp(offset.y, 0.0 - half_y, half_y);
    let _block;
    let $2 = (x === offset.x) && (y === offset.y);
    if ($2) {
      let side_x = direction_sign(x);
      let side_y = direction_sign(y);
      let $3 = (half_x - $float.absolute_value(x)) < (half_y - $float.absolute_value(
        y,
      ));
      if ($3) {
        _block = [new Vector(side_x * half_x, y), new Vector(side_x, 0.0)];
      } else {
        _block = [new Vector(x, side_y * half_y), new Vector(0.0, side_y)];
      }
    } else {
      let point = new Vector(x, y);
      let difference = subtract(offset, point);
      _block = [point, normalized(difference, magnitude(difference))];
    }
    let $1 = _block;
    let contact = $1[0];
    let normal = $1[1];
    let surface = add(
      velocity,
      new Vector(
        divideFloat((growth.x * contact.x), half_x),
        divideFloat((growth.y * contact.y), half_y),
      ),
    );
    let approach = dot(subtract(body.velocity, surface), normal);
    let impulse = $float.max(0.0, approach * ((0.0 - 1.0) - restitution));
    return new Body(
      add(add(box.center, contact), scale(normal, body.radius)),
      add(body.velocity, scale(normal, impulse)),
      body.radius,
      body.sides,
      body.angle,
      body.spin,
      body.hue,
    );
  } else {
    return body;
  }
}

function touches_bounds(body, bounds) {
  return ((((body.position.x + body.radius) >= bounds.left) && ((body.position.x - body.radius) <= bounds.right)) && ((body.position.y + body.radius) >= bounds.top)) && ((body.position.y - body.radius) <= bounds.bottom);
}

function bounce(body, point, surface, reach, restitution) {
  let offset = subtract(body.position, point);
  let distance = magnitude(offset);
  let $ = distance >= reach;
  if ($) {
    return body;
  } else {
    let normal = normalized(offset, distance);
    let approach = dot(subtract(body.velocity, surface), normal);
    let impulse = $float.max(0.0, approach * ((0.0 - 1.0) - restitution));
    return new Body(
      add(point, scale(normal, reach)),
      add(body.velocity, scale(normal, impulse)),
      body.radius,
      body.sides,
      body.angle,
      body.spin,
      body.hue,
    );
  }
}

function nearest_point(point, edge) {
  let start = edge[0];
  let end = edge[1];
  let axis = subtract(end, start);
  let amount = $float.clamp(
    divideFloat(dot(subtract(point, start), axis), dot(axis, axis)),
    0.0,
    1.0,
  );
  return add(start, scale(axis, amount));
}

function drawing_contact(body, path, restitution) {
  let $ = path.shape;
  let start = $.start;
  let end = $.end;
  let position = nearest_point(
    body.position,
    [new Vector(start.x, start.y), new Vector(end.x, end.y)],
  );
  return bounce(
    body,
    position,
    new Vector(0.0, 0.0),
    body.radius + $float.max(0.5, path.thickness / 2.0),
    restitution,
  );
}

function collide_geometry(loop$geometry, loop$body, loop$restitution) {
  while (true) {
    let geometry = loop$geometry;
    let body = loop$body;
    let restitution = loop$restitution;
    if (geometry instanceof Empty) {
      return body;
    } else if (geometry instanceof Segment) {
      let bounds = geometry.bounds;
      let path = geometry.path;
      let $ = touches_bounds(body, bounds);
      if ($) {
        return drawing_contact(body, path, restitution);
      } else {
        return body;
      }
    } else {
      let bounds = geometry.bounds;
      let left = geometry.left;
      let right = geometry.right;
      let $ = touches_bounds(body, bounds);
      if ($) {
        loop$geometry = right;
        loop$body = collide_geometry(left, body, restitution);
        loop$restitution = restitution;
      } else {
        return body;
      }
    }
  }
}

function perpendicular(vector) {
  return new Vector(0.0 - vector.y, vector.x);
}

function ring_contact(body, ring, radial_speed, restitution) {
  let distance = magnitude(body.position);
  let reach = body.radius + (ring.width / 2.0);
  let $ = $float.absolute_value(distance - ring.radius) >= reach;
  if ($) {
    return body;
  } else {
    let direction = normalized(body.position, distance);
    let gap = unit(ring.angle);
    let _block;
    let $1 = in_gap(direction, ring);
    if ($1) {
      let half = ring.gap / 2.0;
      let _block$1;
      let $2 = dot(direction, perpendicular(gap)) < 0.0;
      if ($2) {
        _block$1 = 0.0 - half;
      } else {
        _block$1 = half;
      }
      let side = _block$1;
      _block = unit(ring.angle + side);
    } else {
      _block = direction;
    }
    let contact = _block;
    let surface = add(
      scale(contact, radial_speed),
      scale(perpendicular(contact), ring.spin * ring.radius),
    );
    return bounce(
      body,
      scale(contact, ring.radius),
      surface,
      reach,
      restitution,
    );
  }
}

function separate_pair(a, b, normal, overlap, spin, restitution) {
  let inverse_a = divideFloat(1.0, (a.radius * a.radius));
  let inverse_b = divideFloat(1.0, (b.radius * b.radius));
  let total = inverse_a + inverse_b;
  let approach = dot(subtract(a.velocity, add(b.velocity, spin)), normal);
  let impulse = divideFloat(
    $float.max(0.0, approach * ((0.0 - 1.0) - restitution)),
    total
  );
  return [
    new Body(
      add(a.position, scale(normal, divideFloat((overlap * inverse_a), total))),
      add(a.velocity, scale(normal, impulse * inverse_a)),
      a.radius,
      a.sides,
      a.angle,
      a.spin,
      a.hue,
    ),
    new Body(
      subtract(
        b.position,
        scale(normal, divideFloat((overlap * inverse_b), total)),
      ),
      subtract(b.velocity, scale(normal, impulse * inverse_b)),
      b.radius,
      b.sides,
      b.angle,
      b.spin,
      b.hue,
    ),
  ];
}

function projection(points, axis) {
  let first;
  let rest;
  if (points instanceof $Empty) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "physics_world",
      500,
      "projection",
      "Pattern match failed, no pattern matched the value.",
      {
        value: points,
        start: 13672,
        end: 13707,
        pattern_start: 13683,
        pattern_end: 13698
      }
    )
  } else {
    first = points.head;
    rest = points.tail;
  }
  let initial = dot(first, axis);
  return $list.fold(
    rest,
    [initial, initial],
    (range, point) => {
      let value = dot(point, axis);
      return [$float.min(range[0], value), $float.max(range[1], value)];
    },
  );
}

function edges(points) {
  if (points instanceof $Empty) {
    return points;
  } else {
    let points$1 = points;
    let first = points.head;
    let rest = points.tail;
    return $list.zip(points$1, $list.append(rest, toList([first])));
  }
}

export function vertices(body) {
  let _pipe = $int.range(
    0,
    body.sides,
    $List$Empty$const,
    (vertices, index) => {
      let angle = body.angle + (divideFloat(
        (turn * $int.to_float(index)),
        $int.to_float(body.sides)
      ));
      return listPrepend(
        add(body.position, scale(unit(angle), body.radius)),
        vertices,
      );
    },
  );
  return $list.reverse(_pipe);
}

function polygon_pair(a, b, restitution) {
  let a_points = vertices(a);
  let b_points = vertices(b);
  let axes = $list.append(edges(a_points), edges(b_points));
  let contact = $list.try_fold(
    axes,
    [new Vector(0.0, -1.0), 4.0 * (a.radius + b.radius)],
    (best, edge) => {
      let start = edge[0];
      let end = edge[1];
      let axis = perpendicular(subtract(end, start));
      let axis$1 = normalized(axis, magnitude(axis));
      let $ = projection(a_points, axis$1);
      let a_min = $[0];
      let a_max = $[1];
      let $1 = projection(b_points, axis$1);
      let b_min = $1[0];
      let b_max = $1[1];
      let negative = a_max - b_min;
      let positive = b_max - a_min;
      let overlap = $float.min(negative, positive);
      let $2 = overlap <= 0.0;
      if ($2) {
        return new Error(undefined);
      } else if (overlap < best[1]) {
        let $3 = negative < positive;
        if ($3) {
          return new Ok([scale(axis$1, -1.0), overlap]);
        } else {
          return new Ok([axis$1, overlap]);
        }
      } else {
        return new Ok(best);
      }
    },
  );
  if (contact instanceof Ok) {
    let normal = contact[0][0];
    let depth = contact[0][1];
    return separate_pair(a, b, normal, depth, new Vector(0.0, 0.0), restitution);
  } else {
    return [a, b];
  }
}

function polygon_edges(body) {
  return edges(vertices(body));
}

function circle_polygon(ball, polygon, restitution) {
  let edges$1 = polygon_edges(polygon);
  if (edges$1 instanceof $Empty) {
    return [ball, polygon];
  } else {
    let first = edges$1.head;
    let rest = edges$1.tail;
    let nearest = $list.fold(
      rest,
      nearest_point(ball.position, first),
      (nearest, edge) => {
        let point = nearest_point(ball.position, edge);
        let $ = magnitude(subtract(ball.position, point)) < magnitude(
          subtract(ball.position, nearest),
        );
        if ($) {
          return point;
        } else {
          return nearest;
        }
      },
    );
    let inside = $list.all(
      edges$1,
      (edge) => {
        let a = edge[0];
        let b = edge[1];
        return dot(subtract(ball.position, a), perpendicular(subtract(b, a))) >= 0.0;
      },
    );
    let delta = subtract(ball.position, nearest);
    let distance = magnitude(delta);
    let $ = inside || (distance < ball.radius);
    if ($) {
      let normal = normalized(delta, distance);
      let _block;
      if (inside) {
        _block = [scale(normal, -1.0), ball.radius + distance];
      } else {
        _block = [normal, ball.radius - distance];
      }
      let $1 = _block;
      let normal$1 = $1[0];
      let overlap = $1[1];
      let spin = scale(
        perpendicular(subtract(nearest, polygon.position)),
        polygon.spin,
      );
      return separate_pair(ball, polygon, normal$1, overlap, spin, restitution);
    } else {
      return [ball, polygon];
    }
  }
}

function pair_contact(a, b, restitution) {
  let offset = subtract(a.position, b.position);
  let $ = magnitude(offset) >= (a.radius + b.radius);
  if ($) {
    return [a, b];
  } else {
    let $1 = a.sides;
    let $2 = b.sides;
    if ($1 === 0) {
      let sides = $2;
      if (sides > 0) {
        return circle_polygon(a, b, restitution);
      } else if ($2 === 0) {
        let sides = $1;
        if (sides > 0) {
          let $3 = circle_polygon(b, a, restitution);
          let ball = $3[0];
          let polygon = $3[1];
          return [polygon, ball];
        } else {
          let distance = magnitude(offset);
          return separate_pair(
            a,
            b,
            normalized(offset, distance),
            (a.radius + b.radius) - distance,
            new Vector(0.0, 0.0),
            restitution,
          );
        }
      } else {
        return polygon_pair(a, b, restitution);
      }
    } else if ($2 === 0) {
      let sides = $1;
      if (sides > 0) {
        let $3 = circle_polygon(b, a, restitution);
        let ball = $3[0];
        let polygon = $3[1];
        return [polygon, ball];
      } else {
        return polygon_pair(a, b, restitution);
      }
    } else {
      return polygon_pair(a, b, restitution);
    }
  }
}

function resolve_pairs(bodies, restitution) {
  if (bodies instanceof $Empty) {
    return bodies;
  } else {
    let first = bodies.head;
    let rest = bodies.tail;
    let $ = $list.map_fold(
      rest,
      first,
      (a, b) => {
        let $1 = pair_contact(a, b, restitution);
        let a$1 = $1[0];
        let b$1 = $1[1];
        return [a$1, b$1];
      },
    );
    let first$1 = $[0];
    let rest$1 = $[1];
    return listPrepend(first$1, resolve_pairs(rest$1, restitution));
  }
}

function integrate(body, config) {
  let velocity = add(body.velocity, scale(config.gravity, dt));
  let velocity$1 = scale(
    velocity,
    $float.min(1.0, divideFloat(config.speed_limit, magnitude(velocity))),
  );
  return new Body(
    add(body.position, scale(velocity$1, dt)),
    velocity$1,
    body.radius,
    body.sides,
    body.angle + (body.spin * dt),
    body.spin,
    body.hue,
  );
}

function move_rings(rings, inside) {
  if (rings instanceof $Empty) {
    return rings;
  } else {
    let ring = rings.head;
    let rest = rings.tail;
    let radius = $float.max(
      inside + (ring.width / 2.0),
      ring.radius - (ring.inward * dt),
    );
    let speed = divideFloat((radius - ring.radius), dt);
    let angle = ring.angle + (ring.spin * dt);
    return listPrepend(
      [
        new Ring(radius, ring.gap, angle, ring.spin, ring.inward, ring.width),
        speed,
      ],
      move_rings(rest, radius + (ring.width / 2.0)),
    );
  }
}

export function barrier_pose(barrier, time) {
  let phase = divideFloat((time * turn), barrier.period);
  let wave = sine(phase);
  let derivative = divideFloat(
    (sine(phase + (turn / 4.0)) * turn),
    barrier.period
  );
  return [
    new Box(
      add(barrier.box.center, scale(barrier.travel, wave)),
      barrier.box.width + (barrier.growth.x * wave),
      barrier.box.height + (barrier.growth.y * wave),
    ),
    scale(barrier.travel, derivative),
    scale(barrier.growth, derivative / 2.0),
  ];
}

function step(scene) {
  let config = scene.config;
  let time = scene.time + dt;
  let walls = $list.map(
    config.barriers,
    (wall) => {
      let $ = barrier_pose(wall, time);
      let box = $[0];
      let velocity = $[1];
      let growth = $[2];
      return [box, velocity, growth, wall.dangerous];
    },
  );
  let moving_rings = move_rings(scene.rings, 0.0);
  let rings = $list.map(moving_rings, (entry) => { return entry[0]; });
  let advanced = $list.map(
    scene.bodies,
    (_capture) => { return integrate(_capture, config); },
  );
  let bodies = resolve_pairs(advanced, config.restitution);
  let bodies$1 = $list.map(
    bodies,
    (body) => {
      let body$1 = $list.fold(
        moving_rings,
        body,
        (body, entry) => {
          let ring = entry[0];
          let speed = entry[1];
          return ring_contact(body, ring, speed, config.restitution);
        },
      );
      let body$2 = collide_geometry(scene.geometry, body$1, config.restitution);
      let body$3 = $list.fold(
        walls,
        body$2,
        (body, entry) => {
          let box = entry[0];
          let velocity = entry[1];
          let growth = entry[2];
          let dangerous = entry[3];
          let $ = dangerous && (body.sides === 0);
          if ($) {
            return body;
          } else {
            return wall_contact(body, box, velocity, growth, config.restitution);
          }
        },
      );
      return contain(body$3, config);
    },
  );
  let paired = $list.zip(scene.bodies, bodies$1);
  let updated = new Scene(
    scene.config,
    bodies$1,
    rings,
    scene.geometry,
    scene.replacements,
    scene.escapes,
    scene.crushed,
    time,
    scene.winner,
    scene.eliminated,
  );
  let _block;
  let $ = scene.rings;
  if ($ instanceof $Empty) {
    _block = updated;
  } else if (rings instanceof $Empty) {
    _block = updated;
  } else {
    let previous = $.head;
    let inner = rings.head;
    let outer = rings.tail;
    let $1 = $list.any(
      paired,
      (pair) => { return crushed(pair[0], pair[1], previous, inner); },
    );
    if ($1) {
      _block = new Scene(
        updated.config,
        updated.bodies,
        updated.rings,
        updated.geometry,
        updated.replacements,
        updated.escapes,
        true,
        updated.time,
        updated.winner,
        updated.eliminated,
      );
    } else {
      let escaped$1 = $list.any(
        paired,
        (pair) => { return escaped(pair[0], pair[1], previous, inner); },
      );
      if (escaped$1) {
        let _block$1;
        let $2 = config.replace_rings;
        if ($2) {
          _block$1 = $list.append(scene.replacements, toList([previous]));
        } else {
          _block$1 = $List$Empty$const;
        }
        let replacements = _block$1;
        _block = new Scene(
          updated.config,
          updated.bodies,
          outer,
          updated.geometry,
          replacements,
          scene.escapes + 1,
          updated.crushed,
          updated.time,
          updated.winner,
          updated.eliminated,
        );
      } else {
        _block = updated;
      }
    }
  }
  let updated$1 = _block;
  let _pipe = updated$1;
  let _pipe$1 = replace_ring(_pipe);
  return score_race(_pipe$1, walls);
}

export function race_ended(scene) {
  return $option.is_some(scene.winner) || (($option.is_some(scene.config.finish) && (scene.eliminated > 0)) && !$list.any(
    scene.bodies,
    (body) => { return body.sides === 0; },
  ));
}

export function advance_once(scene) {
  let $ = scene.crushed || race_ended(scene);
  if ($) {
    return scene;
  } else {
    return step(scene);
  }
}

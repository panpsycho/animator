//// The drawings that a browser with no saved library starts with: each one's
//// name and source.

pub const all = [
  #(
    "reactor_relay",
    "fn draw(shape_slider: Int) -> List(Path) {
  list.append(rails(-1, 0, 16 + shape_slider / 6), rails(1, 0, 16 + shape_slider / 6))
}

// Mirror the solid guide rails. The slider changes their pitch.
fn rails(side, index, pitch) {
  case index == 5 {
    True -> []
    False -> {
      let y = -320 + index * 139
      let x = 422 - index % 2 * 18
      let inner = x - 63
      let guide = Line(Point(side * x, y), Point(side * inner, y + pitch))
      [Path(guide, 0, 0, 8), ..rails(side, index + 1, pitch)]
    }
  }
}

fn physics(shape_slider: Int) -> List(PhysicsRule) {
  [
    world(480, 92, 1080, 4, 0),
    gravity(0, 0),
    racer(-34, -38, 55, 25, 16, 186),
    ring(105, 0, 0, 0, 12, 8),
    ring(173, 66, 110, -58, 10, 6),
    ring(248, 56, 230, 48, 8, 6),
    at(320 + 3 * shape_slider, ring_motion(0, 108, 0, 12)),
    at(500 + 3 * shape_slider, kick(0, 340, 0)),
  ]
}

fn physics_tick(ms, escapes, escaped, crushed, ball_count, shape_slider, positions, radii) {
  case escaped && escapes == 1 {
    True -> release_racers(shape_slider, random_starts())
    False ->
      case escapes == 0 {
        True -> steer_probe(positions)
        False -> []
      }
  }
}

// Feedback steers the probe toward the gate even after wall contact.
fn steer_probe(positions) {
  case positions {
    [probe, ..] -> [gravity(165, 0 - probe.y * 8)]
    _ -> []
  }
}

// Set this to False to replay the same starting positions.
fn random_starts() {
  True
}

fn starting_racer(x, y, vx, vy, hue, randomize) {
  case randomize {
    True -> racer(x + random(-14, 15), y + random(-18, 19), vx, vy, 15, hue)
    False -> racer(x, y, vx, vy, 15, hue)
  }
}

// The real escape event swaps the reactor for the race arena.
fn release_racers(shape_slider, randomize) {
  [
    clear_bodies(), clear_rings(), clear_walls(),
    world(480, 88, 1050, 4, 0),
    gravity(0, 520 + shape_slider * 2),
    starting_racer(-283, -384, 4, 0, 351, randomize),
    starting_racer(-94, -384, 38, -30, 199, randomize),
    starting_racer(99, -384, -34, 10, 128, randomize),
    starting_racer(273, -384, -14, 0, 47, randomize),

    // Wall zero blocks the shortcut until the first elimination.
    wall(10, 96, 198, 22, 24, 0, 54, 0, 1800),
    danger(-245, -239, 114, 24, 0, 0, 20, 0, 1960),
    wall(-104, -209, 164, 21, 42, 20, 48, 4, 1840),
    wall(192, -155, 23, 156, -61, 12, 8, 49, 2160),
    wall(-222, 24, 154, 20, 65, 17, 46, 6, 1900),
    danger(249, 106, 64, 20, -72, 0, 25, 0, 2100),
    wall(84, 231, 162, 24, 63, 15, 56, 6, 1700),
    polygon(5, 18, -54, 135, -34, 33, 20, 115),
    finish_line(0, 396, 858, 24),
    chime(),
  ]
}

fn race_event(ms, eliminated, won, winner_hue, shape_slider) {
  case won {
    True -> [chime()]
    False ->
      case eliminated {
        1 -> [remove_wall(0), gravity(90, 560 + shape_slider * 2), chime()]
        2 -> [
          remove_wall(4), remove_wall(0),
          gravity(-85, 600 + shape_slider * 2), chime(),
        ]
        _ -> []
      }
  }
}
",
  ),
  #(
    "ball_race",
    "fn physics(shape_slider: Int) -> List(PhysicsRule) {
  [
    world(480, 85, 920, 4, 0),
    gravity(0, 520 + shape_slider * 3),
    racer(-236, -392, 8, 0, 16, 5),
    racer(-78, -392, -8, 0, 16, 208),
    racer(78, -392, 12, 0, 16, 126),
    racer(235, -392, 14, 0, 16, 48),

    // Red hazards eliminate racers. Blue walls bounce them.
    danger(-245, -265, 76, 22, 0, 0, 0, 0, 1800),
    wall(-72, -222, 162, 20, 58, 0, 30, 0, 1900),
    wall(226, -173, 174, 22, -62, 16, 46, 4, 2200),
    wall(-235, -25, 200, 20, 45, 0, 64, 0, 2400),
    wall(57, 39, 26, 152, 73, 17, 8, 55, 1850),
    danger(246, 83, 75, 19, 58, 0, 28, 0, 2200),
    wall(-65, 196, 204, 25, 52, 0, 62, 7, 1950),
    wall(229, 238, 118, 20, -40, 23, 36, 0, 2500),
    finish_line(0, 391, 868, 24),
  ]
}

fn race_event(time_ms, eliminated, won, winner_hue, shape_slider) {
  case won {
    True -> [chime()]
    False -> []
  }
}
",
  ),
  #(
    "moving_wall_arena",
    "fn draw(shape_slider: Int) -> List(Path) {
  [
    Path(Line(Point(-408, 269), Point(-261, 353)), 0, 0, 10),
    Path(Line(Point(233, 311), Point(421, 213)), 0, 0, 10),
  ]
}

fn physics(shape_slider: Int) -> List(PhysicsRule) {
  [
    world(480, 96, 975, 4, 0),
    gravity(0, 270 + shape_slider * 3),
    racer(-287, -307, 310, -23, 20, 190),
    racer(248, -272, -240, -100, 17, 323),
    polygon(3, -140, -70, 130, -130, 35, 0, 110),
    polygon(4, 171, 42, -120, -150, 32, 30, -95),
    wall(-183, -109, 150, 23, 70, 35, 65, 9, 2100),
    wall(197, -44, 25, 158, -72, 38, 10, 67, 2300),
    wall(0, 230, 210, 34, 103, 29, 80, 13, 2900),
    at(1600, racer(-37, -368, 135, -20, 15, 68)),
  ]
}
",
  ),
  #(
    "physics_arena",
    "fn draw(shape_slider: Int) -> List(Path) {
  [Path(Line(Point(-160, 75), Point(-45, 115)), 0, 0, 7)]
}

fn physics(shape_slider: Int) -> List(PhysicsRule) {
  [
    world(480, 97, 1050, 4, 1),
    gravity(0, 430 + shape_slider * 5),
    ball(-38, -35, 260, -95, 13),
    ball(45, 0, -150, -155, 16),
    ring(145, 68, 30, 55, 15, 6),
    ring(225, 75, 130, -48, 15, 6),
    ring(305, 66, 220, 58, 15, 6),
    ring(385, 72, 300, -50, 15, 6),
    at(1200, polygon(3, 0, -110, 115, -80, 24, 0, 95)),
  ]
}

fn physics_tick(time_ms, escapes, escaped, crushed, ball_count, shape_slider, positions, radii) {
  case escaped {
    True -> [chime()]
    False -> []
  }
}
",
  ),
  #(
    "pinball_run",
    "fn draw(shape_slider: Int) -> List(Path) {
  [
    Path(Line(Point(-420, -210), Point(-175, -110)), 0, 0, 11),
    Path(Line(Point(160, -155), Point(425, -215)), 0, 0, 11),
    Path(Line(Point(-230, 42), Point(-66, 100)), 0, 0, 10),
    Path(Line(Point(85, 153), Point(302, 88)), 0, 0, 10),
  ]
}

fn physics(shape_slider: Int) -> List(PhysicsRule) {
  [
    world(480, 89, 970, 4, 0),
    gravity(0, 550 + shape_slider * 2),
    racer(-320, -370, 36, 0, 15, 174),
    racer(18, -380, 38, -30, 15, 324),
    racer(295, -365, -30, 0, 15, 46),
    wall(-95, -155, 68, 23, 60, 0, 22, 0, 1600),
    wall(180, -10, 27, 116, -55, 0, 0, 42, 1800),
    danger(-265, 172, 82, 22, 32, 0, 14, 0, 2000),
    at(950, polygon(3, -80, -220, 145, -100, 28, 15, 85)),
    finish_line(0, 396, 870, 24),
  ]
}

fn race_event(ms, eliminated, won, winner_hue, shape_slider) {
  case won {
    True -> [chime()]
    False -> []
  }
}
",
  ),
  #(
    "gravity_switch",
    "fn draw(shape_slider: Int) -> List(Path) {
  [
    Path(Line(Point(-420, 242), Point(-276, 318)), 0, 0, 8),
    Path(Line(Point(265, -303), Point(419, -227)), 0, 0, 8),
  ]
}

fn physics(shape_slider: Int) -> List(PhysicsRule) {
  [
    world(480, 96, 950, 4, 0),
    gravity(0, 410),
    racer(-220, -290, 205, 0, 20, 209),
    racer(237, -198, -170, -80, 17, 38),
    polygon(5, 92, -88, -45, -130, 31, 15, -110),
    wall(-150, 105, 216, 27, 51, 24, 50, 6, 1900),
    wall(166, -126, 30, 174, 65, 0, 8, 60, 2200),
    at(1400, gravity(0, -490)),
    at(1400, chime()),
    at(2850, gravity(550, 0)),
    at(2850, chime()),
    at(4200, gravity(-470, 90)),
    at(4200, chime()),
    at(4800, racer(0, 0, 15, 175, 14, 290)),
    at(5600, gravity(0, 410 + shape_slider * 2)),
  ]
}
",
  ),
  #(
    "ring_gate",
    "fn physics(shape_slider: Int) -> List(PhysicsRule) {
  [
    world(480, 97, 850, 4, 1),
    gravity(0, 35 + shape_slider),
    racer(0, 0, 90, 0, 21, 184),
    racer(-35, -42, -75, 35, 13, 320),
    ring(118, 0, 0, 0, 11, 8),
    ring(224, 105, 95, -58, 15, 8),
    ring(330, 95, 225, 45, 15, 8),
    at(400, ring_motion(0, 135, 0, 11)),
    at(500, kick(0, 320, 0)),
  ]
}

fn physics_tick(ms, escapes, escaped, crushed, ball_count, shape_slider, positions, radii) {
  case escaped {
    True -> [chime()]
    False -> []
  }
}
",
  ),
  #(
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {
  fan(30, Point(-200, -200))
}

fn fan(n: Int, start: Point) -> List(Path) {
  case n > 0 {
    True -> [Path(Line(start, Point(n * 10, 200)), 0, 30, 3), ..fan(n - 1, start)]
    False -> []
  }
}
",
  ),
  #(
    "square_spiral",
    "fn draw(shape_slider: Int) -> List(Path) {
  let turns = 20 + shape_slider / 4
  spiral(Point(0, 0), Point(1, 0), 0, turns)
}

fn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let len = { i / 2 + 1 } * 24
      let q = Point(p.x + d.x * len, p.y + d.y * len)
      [
        Path(Line(p, q), i * 3, i * 3 + 3, 3),
        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)
      ]
    }
  }
}
",
  ),
  #(
    "string_art",
    "fn draw(shape_slider: Int) -> List(Path) {
  let n = 8 + shape_slider / 10
  list.flatten([
    quadrant(1, 1, n, 0),
    quadrant(-1, 1, n, n + 1),
    quadrant(-1, -1, n, { n + 1 } * 2),
    quadrant(1, -1, n, { n + 1 } * 3),
  ])
}

fn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  strings(0, sx, sy, n, base)
}

fn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  case i > n {
    True -> []
    False -> {
      let a = Point(sx * 420 * i / n, 0)
      let b = Point(0, sy * 420 * { n - i } / n)
      let t = { base + i } * 2
      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]
    }
  }
}
",
  ),
  #(
    "tree",
    "fn draw(shape_slider: Int) -> List(Path) {
  let depth = 4 + shape_slider / 20
  branch(Point(0, 420), Point(0, -220), 0, depth)
}

fn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {
  case level == depth {
    True -> []
    False -> {
      let q = Point(p.x + d.x, p.y + d.y)
      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)
      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)
      [
        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),
        ..list.append(
          branch(q, left, level + 1, depth),
          branch(q, right, level + 1, depth),
        )
      ]
    }
  }
}
",
  ),
]

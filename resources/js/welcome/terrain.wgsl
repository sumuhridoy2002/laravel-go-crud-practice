struct Params {
  resolution: vec2f,
  time: f32,
  intro: f32,
  pixelRatio: f32,
  aspect: f32,
  columns: f32,
  rows: f32,
  pointer: vec2f,
}

@group(0) @binding(0) var<uniform> params: Params;

const WIDTH = 34.0;
const DEPTH = 34.0;
const NEAR = 0.6;
const SPEED = 0.45;
const CAMERA_Y = 2.6;
const PITCH = 0.2;
const FOCAL = 1.6;
const DEEP = vec3f(0.26, 0.24, 0.13);
const SAND = vec3f(0.85, 0.58, 0.29);
const HAZE = vec3f(1.0, 0.84, 0.66);
const FIREFLY = vec3f(1.0, 0.88, 0.62);

fn hash(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2f(1.0, 0.0)), u.x),
    mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), u.x),
    u.y,
  );
}

fn ridges(p: vec2f) -> f32 {
  var sum = 0.0;
  var amplitude = 0.5;
  var q = p;
  for (var i = 0; i < 4; i++) {
    let n = 1.0 - abs(noise(q) * 2.0 - 1.0);
    sum += n * n * amplitude;
    q = q * 2.03 + vec2f(17.0, 9.0);
    amplitude *= 0.5;
  }
  return sum;
}

struct VertexOut {
  @builtin(position) position: vec4f,
  @location(0) local: vec2f,
  @location(1) color: vec3f,
  @location(2) alpha: f32,
  @location(3) glow: f32,
}

@vertex fn vs_main(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> VertexOut {
  var quad = array<vec2f, 6>(
    vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0),
    vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0),
  );

  let corner = quad[vertex];

  let column = f32(instance % u32(params.columns));
  let row = f32(instance / u32(params.columns));
  let jitter = vec2f(hash(vec2f(column, row)), hash(vec2f(row, column))) - 0.5;
  let travel = params.time * SPEED;

  let x = ((column + jitter.x) / params.columns - 0.5) * WIDTH;
  let z = fract(((row + jitter.y) / params.rows * DEPTH - travel) / DEPTH) * DEPTH + NEAR;
  let ground = vec2f(x, z + travel);

  let sides = smoothstep(1.5, 13.0, abs(x));
  let crest = ridges(ground * 0.16);
  let y = (crest * (0.7 + sides * 4.6) + sides * 1.6) * params.intro;

  let sway = sin(params.time * 0.21) * 0.006;
  let pitch = PITCH + sway + params.pointer.y * 0.02;
  let camera_y = CAMERA_Y + sin(params.time * 0.33) * 0.04;

  let relative = vec3f(x - params.pointer.x * 0.8, y - camera_y, z);
  let depth = relative.z * cos(pitch) - relative.y * sin(pitch);
  let up = relative.y * cos(pitch) + relative.z * sin(pitch);
  let ndc = vec2f(relative.x * FOCAL / params.aspect, up * FOCAL) / depth;

  let far = 1.0 - smoothstep(DEPTH * 0.45, DEPTH, z);
  let near = smoothstep(NEAR + 1.0, NEAR + 9.0, z);
  let height = clamp(crest * 1.25, 0.0, 1.0);

  let spark = hash(vec2f(row * 3.1 + 0.5, column * 7.7 + 1.3));
  let hero = step(0.999, spark);
  let twinkle = 0.74 + 0.26 * sin(params.time * (0.6 + spark * 0.9) + spark * 43.0);

  var color = mix(DEEP, SAND, smoothstep(0.15, 0.75, height));
  color = mix(color, HAZE, smoothstep(13.0, 31.0, z) * 0.85);
  color = mix(color, FIREFLY, hero);

  var out: VertexOut;
  out.local = corner;
  out.color = color;
  out.alpha = min(1.0, far * near * (0.45 + height * 0.55) * params.intro * twinkle * (1.0 + hero * 0.9));
  out.glow = hero;

  let size = clamp(11.0 / depth, 0.9, 3.6) * (1.0 + hero * 2.4) * params.pixelRatio;

  out.position = vec4f(ndc + corner * size / params.resolution, 0.0, 1.0);

  if (depth <= 0.1) {
    out.position = vec4f(2.0, 2.0, 0.0, 1.0);
  }

  return out;
}

@fragment fn fs_main(in: VertexOut) -> @location(0) vec4f {
  let radius = length(in.local);
  let core = 1.0 - smoothstep(0.55, 1.0, radius);
  let halo = (1.0 - smoothstep(0.0, 1.0, radius)) * 0.4 * in.glow;
  let alpha = max(core, halo) * in.alpha;
  return vec4f(in.color * alpha, alpha);
}

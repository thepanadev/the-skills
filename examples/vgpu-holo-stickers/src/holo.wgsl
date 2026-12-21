// Holographic skate stickers — one fullscreen effect.
// Each sticker is a tilted 3D plane, ray-traced per pixel, textured from a 2d-array atlas.

struct Params {
  time: f32,
  aspect: f32,
  mouse: vec2f,     // world-space pointer on the z=0 plane
  mode: f32,        // 0 = angle rainbow, 1 = environment reflection
  intensity: f32,   // how much holographic color replaces the print
  scale: f32,       // rainbow band frequency
  light: f32,       // strength of the lamp that follows the pointer (0 = off)
  gloss: f32,       // specular sharpness / reflection strength
  tilt: f32,        // how far stickers lean toward the pointer
  style: f32,       // 0 = die-cut (white border), 1 = clear vinyl (ink only)
  surface: f32,     // 0 = grip tape, 1 = car paint
  haze: f32,        // clear vinyl: how visible the translucent film border is
  peelStyle: f32,   // 0 = curl (rolls around a cylinder), 1 = fold (flat dog-ear), 2 = lift (whole sticker hinges up)
  curl: f32,        // curl radius, in sticker-UV units
  peelAmt: vec4f,   // per sticker: how far the peel has travelled from its corner (UV units)
  peelDX: vec4f,    // per sticker: peel direction (corner -> center), UV space x
  peelDY: vec4f,    // per sticker: peel direction, UV space y (down)
}

// Result of mapping a screen-space sticker UV through the peel deformation.
struct Peel {
  uv: vec2f,      // where on the flat sticker this pixel's paper came from
  kind: u32,      // 0 = no paper here, 1 = front side, 2 = back side
  light: f32,     // shading from the curl's orientation
  shadow: f32,    // how much the lifted flap darkens what is underneath
}

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var art: texture_2d_array<f32>;
@group(0) @binding(2) var samp: sampler;

const STICKERS: u32 = 4u;
const HALF: f32 = 0.62;          // sticker half-size in world units
const CAM_Z: f32 = 4.0;
const FOCAL: f32 = 2.5;
const PI: f32 = 3.14159265;

fn center(i: u32) -> vec3f {
  // 2x2 grid, shifted left to leave room for the control panel.
  let col = f32(i % 2u) - 0.5;
  let row = 0.5 - f32(i / 2u);
  return vec3f(-0.75 + col * 1.48, row * 1.48, 0.0);
}

fn hash2(p: vec2f) -> f32 {
  let h = dot(p, vec2f(127.1, 311.7));
  return fract(sin(h) * 43758.5453);
}

fn vnoise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let a = hash2(i);
  let b = hash2(i + vec2f(1.0, 0.0));
  let c = hash2(i + vec2f(0.0, 1.0));
  let d = hash2(i + vec2f(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

fn spectral(x: f32) -> vec3f {
  return 0.5 + 0.5 * cos(2.0 * PI * (x + vec3f(0.0, 0.33, 0.67)));
}

// Procedural photo-studio environment: dark room, two softboxes, warm floor bounce.
fn env(r: vec3f) -> vec3f {
  let up = clamp(r.y * 0.5 + 0.5, 0.0, 1.0);
  var c = mix(vec3f(0.18, 0.16, 0.14), vec3f(0.45, 0.48, 0.55), up);
  // Big soft window behind the viewer: what a sticker facing you mostly reflects.
  c += vec3f(0.9, 0.92, 1.0) * smoothstep(0.55, 0.95, r.z) * (0.6 + 0.4 * smoothstep(-0.3, 0.5, r.y));
  let box1 = smoothstep(0.80, 0.86, dot(r, normalize(vec3f(-0.6, 0.55, 0.6))));
  let box2 = smoothstep(0.90, 0.95, dot(r, normalize(vec3f(0.7, 0.2, 0.7))));
  let strip = smoothstep(0.04, 0.0, abs(r.y - 0.35)) * smoothstep(0.2, 0.6, r.z);
  c += vec3f(1.6, 1.55, 1.45) * box1 + vec3f(1.1, 1.2, 1.5) * box2 + vec3f(0.6) * strip;
  return c;
}

fn rotX(a: f32) -> mat3x3f {
  let c = cos(a); let s = sin(a);
  return mat3x3f(vec3f(1.0, 0.0, 0.0), vec3f(0.0, c, s), vec3f(0.0, -s, c));
}

fn rotY(a: f32) -> mat3x3f {
  let c = cos(a); let s = sin(a);
  return mat3x3f(vec3f(c, 0.0, -s), vec3f(0.0, 1.0, 0.0), vec3f(s, 0.0, c));
}

fn stickerRot(i: u32) -> mat3x3f {
  let c = center(i);
  let d = params.mouse - c.xy;
  let near = exp(-dot(d, d) * 1.2);
  let idle = vec2f(sin(params.time * 0.7 + f32(i) * 1.7), cos(params.time * 0.6 + f32(i) * 2.3)) * 0.06;
  let lean = clamp(d, vec2f(-1.5), vec2f(1.5)) * params.tilt * (0.25 + 0.75 * near);
  return liftRot(i) * rotY(lean.x * 0.55 + idle.x) * rotX(-lean.y * 0.55 + idle.y);
}

// "Lift" peel style: the whole sticker hinges up on its far edge, corner first.
fn liftAngle(i: u32) -> f32 {
  return select(0.0, clamp(params.peelAmt[i], 0.0, 1.2) * 0.75, params.peelStyle == 2.0);
}

fn liftRot(i: u32) -> mat3x3f {
  let th = liftAngle(i);
  let Dw = normalize(vec2f(params.peelDX[i], -params.peelDY[i]) + vec2f(1e-5));
  let a = vec3f(-Dw.y, Dw.x, 0.0);
  let c = cos(th); let s = sin(th);
  let K = mat3x3f(vec3f(0.0, a.z, -a.y), vec3f(-a.z, 0.0, a.x), vec3f(a.y, -a.x, 0.0));
  let I = mat3x3f(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 1.0, 0.0), vec3f(0.0, 0.0, 1.0));
  let aa = mat3x3f(a * a.x, a * a.y, a * a.z);
  return I * c + K * s + aa * (1.0 - c);
}

fn cutAlpha(i: u32, uv: vec2f) -> f32 {
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) { return 0.0; }
  return textureSampleLevel(art, samp, uv, i, 0.0).a;   // layer i = die-cut shape
}

// Page-curl mapping, seen from above. The flap from the corner (s = 0) to the fold line (s = f) has
// lifted off and wrapped around a cylinder of radius r sitting on the fold line, then lies flat on top,
// face down, heading back over the sticker. r = 0 gives a flat dog-ear fold.
fn peelMap(i: u32, suv: vec2f) -> Peel {
  var out = Peel(suv, 1u, 1.0, 0.0);
  let f = params.peelAmt[i];
  if (f <= 0.0005 || params.peelStyle == 2.0) { return out; }
  let D = normalize(vec2f(params.peelDX[i], params.peelDY[i]));
  let r = select(params.curl, 0.0, params.peelStyle == 1.0);
  let s = dot(suv - 0.5, D) + 0.7072;     // distance from the corner along D
  let x = s - f;                           // distance past the fold line

  // 1) Flat part on top (z = 2r): arc length a = x + pi r from the fold, back side up.
  if (x >= 0.0) {
    let a = x + PI * r;
    if (a <= f) {
      let uv = suv - D * (s - (f - a));
      if (cutAlpha(i, uv) > 0.01) { return Peel(uv, 2u, 0.95, 0.0); }
    }
  }
  // 2) Upper and lower halves of the cylinder (x in [-r, 0]).
  if (r > 0.0 && x < 0.0 && x >= -r) {
    let q = asin(clamp(-x / r, 0.0, 1.0));
    let aUp = r * (PI - q);
    if (aUp <= f) {
      let uv = suv - D * (s - (f - aUp));
      if (cutAlpha(i, uv) > 0.01) { return Peel(uv, 2u, 0.55 + 0.45 * sin(aUp / r), 0.0); }
    }
    let aLo = r * q;
    if (aLo <= f) {
      let uv = suv - D * (s - (f - aLo));
      if (cutAlpha(i, uv) > 0.01) { return Peel(uv, 1u, 0.6 + 0.4 * cos(aLo / r), 0.0); }
    }
  }
  // 3) Still stuck down: unpeeled sticker, shaded near the fold where the flap overhangs it.
  let overhang = f - PI * r;                         // how far the flat flap reaches past the fold
  let under = select(0.0, 0.45 * exp(-max(x, 0.0) / max(r * 2.0 + 0.02, 0.02)) * smoothstep(0.0, 0.05, f), x >= 0.0 && x <= max(overhang, 0.0) + r);
  if (x >= 0.0) { return Peel(suv, 1u, 1.0, under); }
  // 4) Bare surface where the flap used to be: soft contact shadow next to the curl.
  return Peel(suv, 0u, 1.0, 0.35 * exp(x / max(r + 0.03, 0.03)));
}

fn gripTape(p: vec2f) -> vec3f {
  // Dark grip-tape: fine grain over a soft vignette.
  let g = hash2(floor(p * 420.0)) * 0.06 + vnoise(p * 9.0) * 0.03;
  let v = 1.0 - 0.35 * dot(p * vec2f(0.35, 0.6), p * vec2f(0.35, 0.6));
  return vec3f(0.075, 0.075, 0.085) * v + g;
}

// Gently curved car body panel: the normal a sticker on this spot would share.
fn panelNormal(p: vec2f) -> vec3f {
  return normalize(vec3f(-p.x * 0.06, -p.y * 0.10 + 0.04, 1.0));
}

// Car-body clear coat over metallic paint, reflecting the studio.
fn carPaint(p: vec2f, rd: vec3f, lightPos: vec3f) -> vec3f {
  let n = panelNormal(p);
  let v = -rd;
  let ndv = clamp(dot(n, v), 0.0, 1.0);
  let paint = vec3f(0.03, 0.09, 0.26);
  let body = paint * (0.45 + 0.55 * (0.5 + 0.5 * n.y)) * (0.6 + 0.4 * ndv);
  // Metallic flakes in the paint.
  let f = hash2(floor(p * 300.0));
  let flakes = vec3f(0.35, 0.45, 0.7) * step(0.93, f) * (0.3 + 0.7 * hash2(floor(p * 300.0) + 3.1));
  // Clear coat: Fresnel-weighted mirror reflection plus a long horizon highlight.
  let fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  let coat = env(reflect(rd, n)) * (0.18 + fres);
  let band = smoothstep(0.08, 0.0, abs(p.y - 1.2 + 0.015 * p.x * p.x)) * 0.4;
  let pos = vec3f(p, 0.0);
  let h = normalize(normalize(lightPos - pos) + v);
  let spec = pow(max(dot(n, h), 0.0), 220.0) * params.light * 1.2;
  return body + flakes * 0.25 + coat * 0.35 + vec3f(band + spec);
}

fn background(p: vec2f, rd: vec3f, lightPos: vec3f) -> vec3f {
  if (params.surface == 1.0) { return carPaint(p, rd, lightPos); }
  return gripTape(p);
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  // Zoom out on narrow screens so the whole row of stickers stays visible.
  let fit = max(max(1.0, 2.75 / (params.aspect * (CAM_Z / FOCAL))), 1.55 / (CAM_Z / FOCAL));
  let p = vec2f((uv.x * 2.0 - 1.0) * params.aspect, 1.0 - uv.y * 2.0) * (CAM_Z / FOCAL) * fit;
  let ro = vec3f(0.0, 0.0, CAM_Z);
  let rd = normalize(vec3f(p / (CAM_Z / FOCAL), -FOCAL));
  let lightPos = vec3f(params.mouse, 1.1);   // a small lamp hovering at the pointer

  var col = background(p, rd, lightPos);
  let layerBase = u32(params.style) * STICKERS;   // clear-vinyl art lives in layers 4–7

  // Soft drop shadow: sample each sticker's alpha, offset down-right, a few taps.
  var shadow = 0.0;
  for (var i = 0u; i < STICKERS; i++) {
    let c = center(i);
    for (var k = 0; k < 5; k++) {
      let o = vec2f(f32(k % 3) - 1.0, f32(k / 3) - 0.5) * 0.035;
      let suv = (p - c.xy - vec2f(0.06, -0.08) + o) / (2.0 * HALF) * vec2f(1.0, -1.0) + 0.5;
      if (all(suv > vec2f(0.0)) && all(suv < vec2f(1.0))) {
        // The die-cut layer's alpha is the full cut shape, film border included.
        shadow += textureSampleLevel(art, samp, suv, i, 0.0).a * 0.2;
      }
    }
  }
  // Thin clear vinyl sits almost flush with the surface, so it casts much less shadow.
  col *= 1.0 - mix(0.6, 0.18, params.style) * clamp(shadow, 0.0, 1.0);


  for (var i = 0u; i < STICKERS; i++) {
    let c = center(i) + vec3f(0.0, 0.0, sin(liftAngle(i)) * HALF);
    let R = stickerRot(i);
    let n = R * vec3f(0.0, 0.0, 1.0);
    let denom = dot(rd, n);
    if (abs(denom) < 1e-4) { continue; }
    let t = dot(c - ro, n) / denom;
    let hit = ro + rd * t;
    let local = transpose(R) * (hit - c);
    let suv0 = local.xy / (2.0 * HALF) * vec2f(1.0, -1.0) + 0.5;
    if (any(suv0 < vec2f(-0.3)) || any(suv0 > vec2f(1.3))) { continue; }

    // Peel: find which part of the (possibly curled) sticker covers this pixel.
    let pm = peelMap(i, suv0);
    // Bare spot: only darken where the sticker used to be (its contact shadow), nowhere else.
    if (pm.kind == 0u) { col *= 1.0 - pm.shadow * cutAlpha(i, suv0); continue; }
    let suv = pm.uv;
    if (any(suv < vec2f(0.0)) || any(suv > vec2f(1.0))) { continue; }

    if (pm.kind == 2u) {
      // Back of the sticker: white vinyl's matte adhesive side, or clear film showing the print mirrored through it.
      let shape = cutAlpha(i, suv);
      var back = vec3f(0.86, 0.86, 0.88) * pm.light;
      if (params.style == 1.0) {
        let ink = textureSampleLevel(art, samp, suv, i + layerBase, 0.0);
        let filmBack = mix(col, col * 0.85 + vec3f(0.12), 0.6) * pm.light;
        back = mix(filmBack, ink.rgb * 0.75 * pm.light, ink.a * 0.85);
      }
      col = mix(col, back, shape);
      continue;
    }

    let texel = textureSampleLevel(art, samp, suv, i + layerBase, 0.0);
    // Cut shape = die-cut layer alpha. For clear vinyl, the part outside the ink is clear film.
    let film = textureSampleLevel(art, samp, suv, i, 0.0).a;
    if (texel.a < 0.01 && (params.style == 0.0 || film < 0.01)) { continue; }
    let base = texel.rgb;

    let nn = n;

    let v = -rd;
    let ndv = clamp(dot(nn, v), 0.0, 1.0);
    let lum = dot(base, vec3f(0.299, 0.587, 0.114));
    let holoMask = mix(0.35, 1.0, lum);          // light inks catch more foil

    // Thin-film style hue: depends on viewing angle and position, so it shifts as the sticker tilts.
    let hue = params.scale * (nn.x * 1.6 + nn.y * 1.3 + (1.0 - ndv) * 2.0 + suv.x * 0.35 + suv.y * 0.55);
    let rainbow = spectral(hue);

    let lightDir = normalize(lightPos - hit);
    let h = normalize(lightDir + v);
    let spec = pow(max(dot(nn, h), 0.0), mix(12.0, 180.0, params.gloss)) * params.light;

    var shade = base;
    if (params.mode == 1.0) {
      // Mirror-like metallic foil reflecting the studio.
      let r = reflect(rd, nn);
      let refl = env(r);
      let metal = mix(base * 0.25, refl * mix(vec3f(1.0), rainbow, 0.25), params.intensity * holoMask);
      shade = mix(base, metal, params.intensity) + refl * params.gloss * 0.15 + vec3f(spec * 0.6);
    } else {
      let holo = mix(base, base * 0.35 + rainbow * 0.85, params.intensity * holoMask);
      shade = holo * (0.55 + 0.45 * ndv) + vec3f(spec * 0.6);
    }

    // Glossy laminate sheen over everything.
    let fres = pow(1.0 - ndv, 4.0) * 0.25;
    shade += vec3f(fres);
    // On a car, the studio also reflects faintly off the vinyl's own gloss.
    if (params.surface == 1.0) {
      shade += env(reflect(rd, n)) * 0.06;
    }

    shade *= pm.light * (1.0 - pm.shadow);

    if (params.style == 1.0) {
      // Clear vinyl film (≈3 mm margin): a glossy, slightly hazy plastic layer over the surface.
      // Cut edge: alpha gradient of the cut shape, read as a thin bright line where the edge catches light.
      let e = 3.0 / 1024.0;
      let gx = textureSampleLevel(art, samp, suv + vec2f(e, 0.0), i, 0.0).a - textureSampleLevel(art, samp, suv - vec2f(e, 0.0), i, 0.0).a;
      let gy = textureSampleLevel(art, samp, suv + vec2f(0.0, e), i, 0.0).a - textureSampleLevel(art, samp, suv - vec2f(0.0, e), i, 0.0).a;
      let edge = clamp(length(vec2f(gx, gy)) * 1.2, 0.0, 1.0);
      let fres = pow(1.0 - ndv, 4.0);
      let coat = env(reflect(rd, n));
      var filmCol = mix(col, col * 0.9 + vec3f(0.09), params.haze);       // milky haze
      filmCol += coat * (0.03 + 0.25 * fres) * (0.4 + params.gloss);      // gloss laminate reflection
      filmCol += vec3f(spec * 0.5);                                        // pointer light glints on the film
      filmCol += vec3f(0.35 + 0.4 * params.haze) * edge;                   // cut edge
      let withFilm = mix(col, filmCol, film);
      col = mix(withFilm, shade, texel.a);
    } else {
      col = mix(col, shade, texel.a);
    }
  }

  return vec4f(col, 1.0);
}

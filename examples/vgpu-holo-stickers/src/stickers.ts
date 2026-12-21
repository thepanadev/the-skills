// Original skate sticker art, drawn with Canvas 2D, in four art directions.
// Each design draws only its artwork; dieCut() adds the white border by dilating the art's
// silhouette (real die-cut lines follow the outer contour). Clear-vinyl versions keep the art only;
// the shader takes the cut shape from the die-cut layer's alpha to draw the translucent film border.

export const STICKER_SIZE = 1024;
const BORDER = 36; // die-cut margin in px (≈3 mm on a 3-inch sticker)
const INK = "#141414";

type Ctx = CanvasRenderingContext2D;
type Draw = (ctx: Ctx) => void;

// ---------- helpers ----------

function outlined(ctx: Ctx, path: Path2D, fill: string | CanvasGradient | CanvasPattern, lw = 10) {
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.lineWidth = lw;
  ctx.strokeStyle = INK;
  ctx.lineJoin = "round";
  ctx.stroke(path);
}

function circle(cx: number, cy: number, r: number): Path2D {
  const p = new Path2D();
  p.arc(cx, cy, r, 0, Math.PI * 2);
  return p;
}

function text(
  ctx: Ctx,
  str: string,
  x: number,
  y: number,
  size: number,
  fill: string,
  opts: { font?: string; outline?: number; shadow?: [number, number, string] } = {},
) {
  ctx.save();
  ctx.font = `900 ${size}px ${opts.font ?? "system-ui, sans-serif"}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  if (opts.shadow) {
    const [dx, dy, c] = opts.shadow;
    if (opts.outline) {
      ctx.lineWidth = opts.outline;
      ctx.strokeStyle = INK;
      ctx.strokeText(str, x + dx, y + dy);
    }
    ctx.fillStyle = c;
    ctx.fillText(str, x + dx, y + dy);
  }
  if (opts.outline) {
    ctx.lineWidth = opts.outline;
    ctx.strokeStyle = INK;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Text set along a circle, like the ring of a classic skate badge. */
function ringText(ctx: Ctx, str: string, cx: number, cy: number, r: number, size: number, fill: string, start = -Math.PI / 2) {
  ctx.save();
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.fillStyle = fill;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chars = [...str];
  const step = (Math.PI * 2) / chars.length;
  chars.forEach((ch, i) => {
    const a = start + i * step;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}

/** Screen-print style halftone dots clipped to a path, growing along the direction (x0,y0)→(x1,y1). */
function halftone(ctx: Ctx, path: Path2D, color: string, spacing: number, angle: number, fade: [number, number, number, number]) {
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = color;
  const [x0, y0, x1, y1] = fade;
  const len2 = (x1 - x0) ** 2 + (y1 - y0) ** 2 || 1;
  for (let y = -60; y < 580; y += spacing) {
    for (let x = -60; x < 580; x += spacing) {
      const rx = 256 + (x - 256) * Math.cos(angle) - (y - 256) * Math.sin(angle);
      const ry = 256 + (x - 256) * Math.sin(angle) + (y - 256) * Math.cos(angle);
      const t = Math.min(1, Math.max(0, ((rx - x0) * (x1 - x0) + (ry - y0) * (y1 - y0)) / len2));
      const r = spacing * 0.45 * t;
      if (r > 0.6) {
        ctx.beginPath();
        ctx.arc(rx, ry, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function star(cx: number, cy: number, r1: number, r2: number, n = 5, rot = -Math.PI / 2): Path2D {
  const p = new Path2D();
  for (let k = 0; k < n * 2; k++) {
    const r = k % 2 === 0 ? r1 : r2;
    const a = rot + (k * Math.PI) / n;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (k === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.closePath();
  return p;
}

function drips(ctx: Ctx, xs: number[], y: number, color: string, seed = 1) {
  xs.forEach((x, i) => {
    const len = 30 + ((i * 37 + seed * 13) % 60);
    const w = 14 + ((i * 7 + seed) % 8);
    const p = new Path2D();
    p.moveTo(x - w / 2, y);
    p.lineTo(x - w / 2, y + len);
    p.arc(x, y + len, w / 2, Math.PI, 0, true);
    p.lineTo(x + w / 2, y);
    p.closePath();
    outlined(ctx, p, color, 6);
  });
}

// ---------- direction 1: classic badge (ring logos, cartoon objects, thick ink, flat color) ----------

const classic: Draw[] = [
  (ctx) => {
    // Ring badge with a cartoon wheel
    outlined(ctx, circle(256, 256, 220), "#e8242b", 12);
    ringText(ctx, "ROLL FAST · SKATE HARD · ", 256, 256, 196, 30, "#ffffff");
    outlined(ctx, circle(256, 256, 170), "#ffd21f", 10);
    outlined(ctx, circle(256, 256, 118), "#fff3dc", 10);
    outlined(ctx, circle(256, 256, 52), "#e8242b", 9);
    outlined(ctx, circle(256, 256, 18), "#fff3dc", 7);
    ctx.lineWidth = 8;
    ctx.strokeStyle = INK;
    ctx.lineCap = "round";
    for (const [a, b] of [[-2.6, -2.1], [-0.9, -0.5], [2.2, 2.6]]) {
      ctx.beginPath();
      ctx.arc(256, 256, 90, a, b);
      ctx.stroke();
    }
  },
  (ctx) => {
    // Flaming wheel
    const flame = new Path2D(
      "M120 330 C90 250 150 230 140 150 C190 190 190 230 210 240 C200 160 250 120 240 50 C310 110 300 190 310 220 C330 180 360 170 380 120 C420 200 410 260 400 330 Z",
    );
    outlined(ctx, flame, "#ff5a1f", 12);
    const inner = new Path2D("M170 330 C160 280 200 270 200 230 C230 260 240 280 250 280 C250 230 280 210 290 170 C320 220 330 260 350 250 C370 280 360 310 350 330 Z");
    ctx.fillStyle = "#ffd21f";
    ctx.fill(inner);
    outlined(ctx, circle(256, 350, 120), "#fff3dc", 12);
    outlined(ctx, circle(256, 350, 48), "#2b6cff", 9);
    outlined(ctx, circle(256, 350, 16), "#fff3dc", 7);
  },
  (ctx) => {
    // Lightning deck
    ctx.save();
    ctx.translate(256, 240);
    ctx.rotate(-0.5);
    const deck = new Path2D();
    deck.roundRect(-80, -200, 160, 400, 80);
    outlined(ctx, deck, "#2b6cff", 12);
    halftone(ctx, deck, "#163a99", 13, 0.3, [-80, -200, 80, 200]);
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.stroke(deck);
    const bolt = new Path2D("M20 -160 L-55 10 L-5 10 L-30 160 L60 -40 L10 -40 L45 -160 Z");
    outlined(ctx, bolt, "#ffd21f", 10);
    ctx.restore();
    text(ctx, "VOLT", 256, 430, 84, "#ffffff", { outline: 16, shadow: [6, 6, "#e8242b"] });
  },
  (ctx) => {
    // Ribbon banner over a star
    const s = star(256, 220, 190, 90);
    outlined(ctx, s, "#ffd21f", 12);
    halftone(ctx, s, "#ff9a1f", 12, 0.5, [256, 120, 256, 400]);
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.stroke(s);
    outlined(ctx, new Path2D("M60 300 L120 300 L120 380 L60 380 L85 340 Z"), "#a3161b", 10);
    outlined(ctx, new Path2D("M452 300 L392 300 L392 380 L452 380 L427 340 Z"), "#a3161b", 10);
    outlined(ctx, new Path2D("M100 280 Q256 250 412 280 L412 370 Q256 340 100 370 Z"), "#e8242b", 12);
    text(ctx, "KICKFLIP CO.", 256, 318, 44, "#ffffff");
  },
];

// ---------- direction 2: graffiti / street (bubble letters, drips, spray, tags) ----------

const graffiti: Draw[] = [
  (ctx) => {
    // Bubble throw-up with drips
    drips(ctx, [130, 215, 305, 385], 300, "#ff8a1f", 2);
    const g = ctx.createLinearGradient(0, 180, 0, 320);
    g.addColorStop(0, "#ff4fd8");
    g.addColorStop(1, "#ff8a1f");
    ctx.save();
    ctx.translate(256, 250);
    ctx.rotate(-0.12);
    ctx.font = "900 140px 'Arial Rounded MT Bold', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 44;
    ctx.strokeStyle = INK;
    ctx.strokeText("ZOOM", 10, 14);
    ctx.lineWidth = 30;
    ctx.strokeStyle = "#2be0ff";
    ctx.strokeText("ZOOM", 0, 0);
    ctx.lineWidth = 10;
    ctx.strokeStyle = INK;
    ctx.strokeText("ZOOM", 0, 0);
    ctx.fillStyle = g;
    ctx.fillText("ZOOM", 0, 0);
    ctx.fillStyle = "#ffffff";
    for (const [x, y] of [[-140, -38], [-45, -40], [50, -40], [150, -38]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 12, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },
  (ctx) => {
    // Spray can with mist
    ctx.fillStyle = "#2be0ff";
    for (let i = 0; i < 140; i++) {
      const a = -1.2 + ((i * 0.37) % 1.4);
      const r = 40 + ((i * 53) % 110);
      ctx.beginPath();
      ctx.arc(300 + Math.cos(a) * r, 140 + Math.sin(a) * r * 0.6, 3 + (i % 5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(220, 300);
    ctx.rotate(0.35);
    const body = new Path2D();
    body.roundRect(-75, -140, 150, 270, 28);
    outlined(ctx, body, "#b26bff", 12);
    const label = new Path2D();
    label.rect(-75, -40, 150, 90);
    outlined(ctx, label, "#ffd21f", 8);
    text(ctx, "FRESH", 0, 5, 40, INK);
    outlined(ctx, new Path2D("M-50 -140 Q0 -200 50 -140 Z"), "#e6e6e6", 10);
    const nozzle = new Path2D();
    nozzle.roundRect(-14, -195, 28, 24, 6);
    outlined(ctx, nozzle, "#ffffff", 8);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillRect(-55, -120, 16, 230);
    ctx.restore();
  },
  (ctx) => {
    // Tag with crown
    drips(ctx, [205, 310], 330, "#39ff6a", 5);
    outlined(ctx, new Path2D("M150 170 L180 70 L225 130 L256 50 L287 130 L332 70 L362 170 Z"), "#ffd21f", 12);
    ctx.save();
    ctx.translate(256, 290);
    ctx.rotate(-0.1);
    ctx.font = "italic 900 170px 'Marker Felt', 'Comic Sans MS', cursive";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.strokeText("Rad", 0, 0);
    ctx.fillStyle = "#39ff6a";
    ctx.fillText("Rad", 0, 0);
    ctx.restore();
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(110, 420);
    ctx.bezierCurveTo(200, 390, 320, 450, 420, 400);
    ctx.stroke();
  },
  (ctx) => {
    // Brick wall piece
    const wall = new Path2D();
    wall.roundRect(66, 96, 380, 320, 20);
    outlined(ctx, wall, "#c4553a", 12);
    ctx.save();
    ctx.clip(wall);
    ctx.strokeStyle = "#8a3424";
    ctx.lineWidth = 5;
    for (let y = 96, row = 0; y < 420; y += 40, row++) {
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(450, y);
      ctx.stroke();
      for (let x = 66 + (row % 2) * 40; x < 450; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 40);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.stroke(wall);
    drips(ctx, [190, 330], 300, "#ffffff", 7);
    text(ctx, "OK!", 256, 250, 150, "#ffffff", { outline: 22, shadow: [10, 10, "#2be0ff"] });
  },
];

// ---------- direction 3: monster & skull (hot-rod cartoon, halftone shading) ----------

function skullPath(cx: number, cy: number, s: number): Path2D {
  const p = new Path2D();
  p.moveTo(cx - 110 * s, cy + 10 * s);
  p.bezierCurveTo(cx - 130 * s, cy - 140 * s, cx + 130 * s, cy - 140 * s, cx + 110 * s, cy + 10 * s);
  p.bezierCurveTo(cx + 105 * s, cy + 50 * s, cx + 70 * s, cy + 60 * s, cx + 70 * s, cy + 90 * s);
  p.lineTo(cx - 70 * s, cy + 90 * s);
  p.bezierCurveTo(cx - 70 * s, cy + 60 * s, cx - 105 * s, cy + 50 * s, cx - 110 * s, cy + 10 * s);
  p.closePath();
  return p;
}

function skull(ctx: Ctx, cx: number, cy: number, s: number) {
  const head = skullPath(cx, cy, s);
  outlined(ctx, head, "#f4ecd6", 11 * s);
  halftone(ctx, head, "#c9bb98", 11 * s, 0.6, [cx - 120 * s, cy - 120 * s, cx + 120 * s, cy + 100 * s]);
  ctx.lineWidth = 11 * s;
  ctx.strokeStyle = INK;
  ctx.stroke(head);
  ctx.fillStyle = INK;
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + sx * 48 * s, cy - 10 * s, 32 * s, 38 * s, sx * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(cx, cy + 25 * s);
  ctx.lineTo(cx - 14 * s, cy + 52 * s);
  ctx.lineTo(cx + 14 * s, cy + 52 * s);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 7 * s;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.moveTo(cx + k * 22 * s, cy + 66 * s);
    ctx.lineTo(cx + k * 22 * s, cy + 90 * s);
    ctx.stroke();
  }
}

const monster: Draw[] = [
  (ctx) => {
    // Skull over crossed decks
    for (const r of [-0.75, 0.75]) {
      ctx.save();
      ctx.translate(256, 300);
      ctx.rotate(r);
      const d = new Path2D();
      d.roundRect(-34, -215, 68, 430, 34);
      outlined(ctx, d, "#e8242b", 10);
      ctx.restore();
    }
    skull(ctx, 256, 245, 0.95);
  },
  (ctx) => {
    // One-eyed blob monster
    const blob = new Path2D(
      "M110 380 C60 300 90 150 200 110 C300 70 430 130 420 260 C415 330 440 380 400 410 C360 440 330 390 300 420 C270 450 240 400 210 430 C180 460 150 420 110 380 Z",
    );
    outlined(ctx, blob, "#5cd65c", 12);
    halftone(ctx, blob, "#2f9e3f", 12, 0.4, [256, 120, 256, 440]);
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.stroke(blob);
    outlined(ctx, circle(265, 220, 92), "#ffffff", 11);
    ctx.strokeStyle = "#e8242b";
    ctx.lineWidth = 4;
    for (const a of [0.3, 1.2, 2.4, 3.6, 4.9]) {
      ctx.beginPath();
      ctx.moveTo(265 + Math.cos(a) * 88, 220 + Math.sin(a) * 88);
      ctx.quadraticCurveTo(265 + Math.cos(a + 0.2) * 70, 220 + Math.sin(a + 0.2) * 70, 265 + Math.cos(a) * 55, 220 + Math.sin(a) * 55);
      ctx.stroke();
    }
    outlined(ctx, circle(280, 230, 42), "#2b6cff", 9);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(285, 233, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(274, 222, 8, 0, Math.PI * 2);
    ctx.fill();
    outlined(ctx, new Path2D("M170 340 Q260 400 360 330 Q300 360 170 340 Z"), "#7a1020", 9);
    outlined(ctx, new Path2D("M250 360 Q270 430 300 350 Z"), "#ff6b9a", 8);
  },
  (ctx) => {
    // Devil grin
    outlined(ctx, new Path2D("M130 170 C90 120 100 60 130 40 C140 100 170 120 200 130 Z"), "#ffd21f", 10);
    outlined(ctx, new Path2D("M382 170 C422 120 412 60 382 40 C372 100 342 120 312 130 Z"), "#ffd21f", 10);
    const face = circle(256, 280, 175);
    outlined(ctx, face, "#e8242b", 12);
    halftone(ctx, face, "#a3161b", 12, 0.5, [256, 140, 256, 460]);
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.stroke(face);
    for (const sx of [-1, 1]) {
      const eye = new Path2D();
      eye.ellipse(256 + sx * 65, 235, 40, 26, sx * -0.35, 0, Math.PI * 2);
      outlined(ctx, eye, "#ffd21f", 8);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(256 + sx * 60, 238, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    outlined(ctx, new Path2D("M140 320 Q256 440 372 320 Q256 370 140 320 Z"), "#ffffff", 10);
    ctx.lineWidth = 6;
    for (let x = 175; x <= 340; x += 33) {
      ctx.beginPath();
      ctx.moveTo(x, 335);
      ctx.lineTo(x, 375);
      ctx.stroke();
    }
  },
  (ctx) => {
    // Skull ring badge
    outlined(ctx, circle(256, 256, 220), INK, 4);
    ringText(ctx, "SKATE TILL DAWN · NO RULES · ", 256, 256, 194, 28, "#f4ecd6");
    outlined(ctx, circle(256, 256, 168), "#e8242b", 10);
    skull(ctx, 256, 250, 0.82);
  },
];

// ---------- direction 4: pop & patterns (checkers, signs, retro sunset, food cartoons) ----------

const pop: Draw[] = [
  (ctx) => {
    // Checkerboard disc with x-eyed smiley
    const disc = circle(256, 256, 215);
    ctx.save();
    ctx.clip(disc);
    for (let y = 0; y < 512; y += 48)
      for (let x = 0; x < 512; x += 48) {
        ctx.fillStyle = ((x + y) / 48) % 2 === 0 ? INK : "#ffffff";
        ctx.fillRect(x, y, 48, 48);
      }
    ctx.restore();
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.stroke(disc);
    outlined(ctx, circle(256, 256, 135), "#ffd21f", 11);
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    for (const sx of [-1, 1]) {
      const x = 256 + sx * 50;
      ctx.beginPath();
      ctx.moveTo(x - 20, 205);
      ctx.lineTo(x + 20, 245);
      ctx.moveTo(x + 20, 205);
      ctx.lineTo(x - 20, 245);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(256, 280, 70, 0.2, Math.PI - 0.2);
    ctx.stroke();
  },
  (ctx) => {
    // Retro sunset with palms
    const sun = new Path2D();
    sun.arc(256, 300, 200, Math.PI, 0);
    sun.closePath();
    const g = ctx.createLinearGradient(0, 100, 0, 300);
    g.addColorStop(0, "#ffd21f");
    g.addColorStop(1, "#ff3d7f");
    outlined(ctx, sun, g, 12);
    ctx.save();
    ctx.clip(sun);
    ctx.fillStyle = "#7a2bff";
    for (let k = 0; k < 6; k++) ctx.fillRect(40, 190 + k * 20 + k * k * 1.5, 440, 4 + k * 2.2);
    ctx.restore();
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.stroke(sun);
    ctx.fillStyle = INK;
    for (const [x, h] of [[130, 190], [390, 150]]) {
      ctx.fillRect(x - 7, 300 - h, 14, h);
      for (let k = 0; k < 6; k++) {
        ctx.save();
        ctx.translate(x, 300 - h);
        ctx.rotate(-Math.PI + k * (Math.PI / 5) + 0.2);
        ctx.beginPath();
        ctx.ellipse(40, 0, 45, 10, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    const strip = new Path2D();
    strip.roundRect(70, 300, 372, 90, 20);
    outlined(ctx, strip, "#2be0ff", 12);
    text(ctx, "SUNSET SESH", 256, 346, 48, INK);
  },
  (ctx) => {
    // Road sign parody
    outlined(ctx, new Path2D("M256 40 L472 256 L256 472 L40 256 Z"), "#ffd21f", 14);
    ctx.lineWidth = 8;
    ctx.strokeStyle = INK;
    ctx.stroke(new Path2D("M256 70 L442 256 L256 442 L70 256 Z"));
    ctx.fillStyle = INK;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(250, 160, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(250, 190);
    ctx.lineTo(240, 260);
    ctx.lineTo(200, 300);
    ctx.moveTo(240, 260);
    ctx.lineTo(290, 290);
    ctx.moveTo(250, 205);
    ctx.lineTo(200, 230);
    ctx.moveTo(250, 205);
    ctx.lineTo(305, 200);
    ctx.stroke();
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(170, 318);
    ctx.lineTo(320, 300);
    ctx.stroke();
    for (const x of [195, 295]) {
      ctx.beginPath();
      ctx.arc(x, 330 - (x - 195) * 0.12, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  (ctx) => {
    // Pizza slice with melting cheese
    outlined(ctx, new Path2D("M256 470 L80 110 Q256 40 432 110 Z"), "#ffcf4a", 12);
    outlined(ctx, new Path2D("M70 100 Q256 20 442 100 L428 135 Q256 70 84 135 Z"), "#d9852b", 11);
    for (const [x, y, r] of [[200, 180, 30], [310, 190, 28], [255, 280, 32], [245, 390, 20], [310, 300, 20]]) {
      outlined(ctx, circle(x, y, r), "#e8242b", 8);
      ctx.fillStyle = "#a3161b";
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  },
];

export const ART_DIRECTIONS = [
  { id: 0, label: "Classic badge", designs: classic },
  { id: 1, label: "Graffiti / street", designs: graffiti },
  { id: 2, label: "Monster & skull", designs: monster },
  { id: 3, label: "Pop & patterns", designs: pop },
] as const;

// ---------- die-cut ----------

function artCanvas(draw: Draw): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = STICKER_SIZE;
  const ctx = c.getContext("2d")!;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  // The built-in designs are authored on a 512 grid; scale up, then shrink a little for the die-cut margin.
  ctx.scale(STICKER_SIZE / 512, STICKER_SIZE / 512);
  ctx.translate(256, 256);
  ctx.scale(0.86, 0.86);
  ctx.translate(-256, -256);
  draw(ctx);
  return c;
}

/** White die-cut sticker: the art's silhouette dilated by BORDER px, filled white, art on top. */
function dieCut(art: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = STICKER_SIZE;
  const ctx = c.getContext("2d")!;
  for (let k = 0; k < 48; k++) {
    const a = (k / 48) * Math.PI * 2;
    for (const r of [BORDER, BORDER * 0.5]) ctx.drawImage(art, Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, STICKER_SIZE, STICKER_SIZE);
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(art, 0, 0);
  return c;
}

// ---------- your own art (drop PNGs in the project's art/ folder) ----------

const ART_MARGIN = 0.07; // empty space kept around dropped-in art so the die-cut border fits

// Vite picks up every PNG in art/ at build time; in dev, adding a file reloads the page.
const customFiles = import.meta.glob("../art/*.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

/** URLs of the user's art files, sorted by file name (01-…, 02-…). */
export const CUSTOM_ART = Object.keys(customFiles)
  .sort()
  .map((k) => customFiles[k]);

async function imageCanvas(url: string): Promise<HTMLCanvasElement> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = c.height = STICKER_SIZE;
  const ctx = c.getContext("2d")!;
  // Fit ("contain") inside the margin, keeping aspect ratio.
  const box = STICKER_SIZE * (1 - 2 * ART_MARGIN);
  const k = Math.min(box / img.width, box / img.height);
  const w = img.width * k;
  const h = img.height * k;
  ctx.drawImage(img, (STICKER_SIZE - w) / 2, (STICKER_SIZE - h) / 2, w, h);
  return c;
}

/** Die-cut versions (layers 0–3), then clear-vinyl versions (layers 4–7), for one art direction.
 *  direction 4 = "Your art": the first four PNGs in art/ (built-in designs fill any empty slot). */
export async function stickerCanvases(direction = 0): Promise<HTMLCanvasElement[]> {
  let arts: HTMLCanvasElement[];
  if (direction === 4 && CUSTOM_ART.length > 0) {
    const mine = await Promise.all(CUSTOM_ART.slice(0, 4).map(imageCanvas));
    arts = [...mine, ...classic.slice(mine.length).map(artCanvas)];
  } else {
    const designs = ART_DIRECTIONS[direction]?.designs ?? classic;
    arts = designs.map(artCanvas);
  }
  return [...arts.map(dieCut), ...arts];
}

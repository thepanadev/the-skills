import { clock, effect, frameLoop, init, sampler, surface, texture } from "vgpu";
import holoShader from "./holo.wgsl";
import { ART_DIRECTIONS, CUSTOM_ART, STICKER_SIZE, stickerCanvases } from "./stickers.ts";

const MODES = [
  { id: 0, label: "A · Angle rainbow", note: "Thin-film rainbow that shifts with the viewing angle. Cheap, very convincing." },
  { id: 1, label: "C · Environment reflection", note: "Mirror foil reflecting a studio (procedural here; an HDR photo would replace it)." },
] as const;

const SLIDERS = [
  { key: "intensity", label: "Holo intensity", min: 0, max: 1, step: 0.01, value: 0.8 },
  { key: "scale", label: "Rainbow scale", min: 0.2, max: 3, step: 0.01, value: 1.0 },
  { key: "light", label: "Pointer light", min: 0, max: 1.5, step: 0.01, value: 0.5 },
  { key: "gloss", label: "Gloss", min: 0, max: 1, step: 0.01, value: 0.6 },
  { key: "tilt", label: "Tilt toward pointer", min: 0, max: 1.5, step: 0.01, value: 0.8 },
  { key: "haze", label: "Clear border haze (clear vinyl)", min: 0, max: 1, step: 0.01, value: 0.4 },
  { key: "peelMax", label: "Peel amount (hover / click)", min: 0, max: 1, step: 0.01, value: 0.5 },
  { key: "curl", label: "Curl radius (curl style)", min: 0.01, max: 0.2, step: 0.005, value: 0.06 },
] as const;

type SliderKey = (typeof SLIDERS)[number]["key"];
type StateKey = SliderKey | "mode" | "style" | "surface" | "art" | "peelStyle" | "trigger";

const TOGGLES: { key: "art" | "style" | "surface" | "peelStyle" | "trigger"; title: string; options: readonly { id: number; label: string }[] }[] = [
  {
    key: "art",
    title: "Art direction",
    options: [
      ...ART_DIRECTIONS.map((d) => ({ id: d.id as number, label: d.label as string })),
      ...(CUSTOM_ART.length > 0 ? [{ id: 4, label: `Your art (${CUSTOM_ART.length})` }] : []),
    ],
  },
  {
    key: "style",
    title: "Sticker type",
    options: [
      { id: 0, label: "Die-cut (white border)" },
      { id: 1, label: "Clear vinyl (art only)" },
    ],
  },
  {
    key: "surface",
    title: "Surface",
    options: [
      { id: 0, label: "Grip tape" },
      { id: 1, label: "Car paint" },
    ],
  },
  {
    key: "peelStyle",
    title: "Peel style",
    options: [
      { id: 0, label: "Curl" },
      { id: 1, label: "Fold" },
      { id: 2, label: "Lift" },
    ],
  },
  {
    key: "trigger",
    title: "Peel trigger",
    options: [
      { id: 0, label: "Hover" },
      { id: 1, label: "Drag" },
      { id: 2, label: "Click" },
    ],
  },
];

const HALF = 0.62;
const stickerCenter = (i: number) => [-0.75 + ((i % 2) - 0.5) * 1.48, (0.5 - Math.floor(i / 2)) * 1.48];
const stickerAt = (wx: number, wy: number) => {
  for (let i = 0; i < 4; i++) {
    const [cx, cy] = stickerCenter(i);
    if (Math.abs(wx - cx) < HALF && Math.abs(wy - cy) < HALF) return i;
  }
  return -1;
};
/** Pointer position in a sticker's UV space (0..1, y down), matching the shader. */
const toUV = (i: number, wx: number, wy: number) => {
  const [cx, cy] = stickerCenter(i);
  return [(wx - cx) / (2 * HALF) + 0.5, -(wy - cy) / (2 * HALF) + 0.5];
};
/** Peel direction (corner -> center) for the corner nearest a UV point. */
const dirFrom = (u: number, v: number) => {
  const x = 0.5 - u;
  const y = 0.5 - v;
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};

const CAM_Z = 4.0;
const FOCAL = 2.5;

function buildUI(state: Record<StateKey, number>, onArt: (id: number) => void) {
  const panel = document.getElementById("panel")!;
  const modeWrap = document.createElement("div");
  modeWrap.className = "modes";
  const note = document.createElement("p");
  note.className = "note";
  for (const m of MODES) {
    const b = document.createElement("button");
    b.textContent = m.label;
    b.dataset.mode = String(m.id);
    b.onclick = () => {
      state.mode = m.id;
      modeWrap.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      note.textContent = m.note;
    };
    if (m.id === state.mode) {
      b.classList.add("on");
      note.textContent = m.note;
    }
    modeWrap.append(b);
  }
  panel.append(modeWrap, note);

  for (const t of TOGGLES) {
    const title = document.createElement("div");
    title.className = "group";
    title.textContent = t.title;
    const wrap = document.createElement("div");
    wrap.className = "seg";
    for (const o of t.options) {
      const b = document.createElement("button");
      b.textContent = o.label;
      b.dataset.key = t.key;
      b.dataset.val = String(o.id);
      b.classList.toggle("on", state[t.key] === o.id);
      b.onclick = () => {
        state[t.key] = o.id;
        // Clear vinyl is the car-window kind: show it on a car by default.
        if (t.key === "style" && o.id === 1) state.surface = 1;
        if (t.key === "art") onArt(o.id);
        panel.querySelectorAll<HTMLButtonElement>(".seg button").forEach((x) => {
          x.classList.toggle("on", Number(x.dataset.val) === state[x.dataset.key as StateKey]);
        });
      };
      wrap.append(b);
    }
    panel.append(title, wrap);
  }

  for (const s of SLIDERS) {
    const row = document.createElement("label");
    const name = document.createElement("span");
    name.textContent = s.label;
    const out = document.createElement("output");
    out.textContent = String(state[s.key]);
    const input = document.createElement("input");
    Object.assign(input, { type: "range", min: s.min, max: s.max, step: s.step, value: state[s.key] });
    input.dataset.key = s.key;
    input.oninput = () => {
      state[s.key] = Number(input.value);
      out.textContent = input.value;
    };
    row.append(name, input, out);
    panel.append(row);
  }
}

async function main() {
  const canvas = document.querySelector<HTMLCanvasElement>("#view")!;
  if (!("gpu" in navigator)) {
    document.body.classList.add("nogpu");
    return;
  }

  const gpu = await init();
  const canvasSurface = surface(gpu, canvas, { dpr: [1, 2] });

  // Sticker art lives in one 2d-array texture: 4 die-cut layers, then 4 clear-vinyl layers.
  const atlas = texture(gpu, {
    kind: "2d-array",
    size: [STICKER_SIZE, STICKER_SIZE],
    layers: 8,
    format: "rgba8unorm",
    usage: ["texture_binding", "copy_dst", "render_attachment"],
    label: "sticker-art",
  });
  const uploadArt = async (direction: number) => {
    (await stickerCanvases(direction)).forEach((art, layer) => {
      gpu.gpu.queue.copyExternalImageToTexture(
        { source: art },
        { texture: atlas.gpu, origin: [0, 0, layer], premultipliedAlpha: false },
        [STICKER_SIZE, STICKER_SIZE, 1],
      );
    });
  };

  const params = new URLSearchParams(location.search);
  const state: Record<StateKey, number> = {
    mode: Number(params.get("mode") ?? 0),
    style: Number(params.get("style") ?? 0),
    surface: Number(params.get("surface") ?? 0),
    // Open on your own art automatically once there are files in art/.
    art: Number(params.get("art") ?? (CUSTOM_ART.length > 0 ? 4 : 0)),
    peelStyle: Number(params.get("peelStyle") ?? 0),
    trigger: Number(params.get("trigger") ?? 0),
    ...Object.fromEntries(SLIDERS.map((s) => [s.key, Number(params.get(s.key) ?? s.value)])),
  } as Record<StateKey, number>;
  // Everything in state except the art direction, trigger and peel amount maps 1:1 to the shader's Params struct.
  const shaderState = () => {
    const { art: _art, trigger: _t, peelMax: _p, ...rest } = state;
    return rest;
  };
  await uploadArt(state.art);
  buildUI(state, uploadArt);

  // Pointer in world units on the z=0 plane (matches the shader's camera).
  const mouse = { x: -0.2, y: 0.9, tx: -0.2, ty: 0.9 };
  const pinned = params.get("mx") !== null;
  if (pinned) {
    mouse.x = mouse.tx = Number(params.get("mx"));
    mouse.y = mouse.ty = Number(params.get("my") ?? 0);
  }
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    const aspect = r.width / r.height;
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = 1 - ((e.clientY - r.top) / r.height) * 2;
    const fit = Math.max(1, 2.75 / (aspect * (CAM_Z / FOCAL)), 1.55 / (CAM_Z / FOCAL));
    mouse.tx = nx * aspect * (CAM_Z / FOCAL) * fit;
    mouse.ty = ny * (CAM_Z / FOCAL) * fit;
  });

  // Per-sticker peel state. amt eases toward target; (dx, dy) is the peel direction in UV space.
  const peel = [0, 1, 2, 3].map(() => ({ amt: 0, target: 0, dx: -0.7071, dy: 0.7071, on: false }));
  const peelAll = params.get("peelAll");
  if (peelAll !== null) peel.forEach((p) => (p.amt = p.target = Number(peelAll)));
  let drag: { i: number; u0: number; v0: number; s0: number } | null = null;
  const sAlong = (p: { dx: number; dy: number }, u: number, v: number) => (u - 0.5) * p.dx + (v - 0.5) * p.dy + 0.7072;

  canvas.addEventListener("pointerdown", (e) => {
    const i = stickerAt(mouse.tx, mouse.ty);
    if (i < 0) return;
    const [u, v] = toUV(i, mouse.tx, mouse.ty);
    const p = peel[i];
    if (state.trigger === 1) {
      [p.dx, p.dy] = dirFrom(u, v);
      drag = { i, u0: u, v0: v, s0: sAlong(p, u, v) };
      canvas.setPointerCapture(e.pointerId);
    } else if (state.trigger === 2) {
      p.on = !p.on;
      if (p.on) [p.dx, p.dy] = dirFrom(u, v);
    }
  });
  canvas.addEventListener("pointerup", () => {
    if (drag) peel[drag.i].target = 0; // let go: it sticks back down
    drag = null;
  });

  const updatePeel = () => {
    if (peelAll !== null) return;
    const hovered = stickerAt(mouse.tx, mouse.ty);
    peel.forEach((p, i) => {
      if (state.trigger === 0) {
        if (i === hovered) {
          const [u, v] = toUV(i, mouse.tx, mouse.ty);
          if (p.amt < 0.02) [p.dx, p.dy] = dirFrom(u, v); // pick the corner when the peel starts
          p.target = state.peelMax * 0.8;
        } else p.target = 0;
      } else if (state.trigger === 1) {
        if (drag && drag.i === i) {
          const [u, v] = toUV(i, mouse.tx, mouse.ty);
          const pull = Math.max(0, (u - drag.u0) * p.dx + (v - drag.v0) * p.dy);
          p.target = pull > 0.01 ? drag.s0 + pull / 2 : 0; // the fold sits halfway between grab point and hand
        } else if (!drag || drag.i !== i) p.target = 0;
      } else {
        p.target = p.on ? state.peelMax * 0.8 : 0;
      }
      p.amt += (p.target - p.amt) * 0.18;
    });
  };
  const peelUniforms = () => ({
    peelAmt: peel.map((p) => p.amt),
    peelDX: peel.map((p) => p.dx),
    peelDY: peel.map((p) => p.dy),
  });

  const holo = effect(gpu, holoShader, {
    label: "holo-stickers",
    set: {
      params: { time: 0, aspect: 1, mouse: [0, 0], ...shaderState(), ...peelUniforms() },
      art: atlas,
      samp: sampler(gpu, { minFilter: "linear", magFilter: "linear" }),
    },
  });

  const time = clock(gpu);
  frameLoop(gpu, (frame) => {
    mouse.x += (mouse.tx - mouse.x) * 0.12;
    mouse.y += (mouse.ty - mouse.y) * 0.12;
    const [w, h] = canvasSurface.size;
    updatePeel();
    holo.set({
      params: {
        time: pinned ? 0 : time.time,
        aspect: w / h,
        mouse: [mouse.x, mouse.y],
        ...shaderState(),
        ...peelUniforms(),
      },
    });
    frame.pass(canvasSurface, holo);
  });
}

main().catch((err) => {
  console.error(err);
  const pre = document.createElement("pre");
  pre.className = "error";
  pre.textContent = String(err?.stack ?? err);
  document.body.append(pre);
});

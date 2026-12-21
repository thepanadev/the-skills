// The two companion pages of the example: "Brief & decisions" and "Concepts & flow".
// Visual first: cards, chips and diagrams, with as little prose as possible.

import { ART_DIRECTIONS, stickerCanvases } from "./stickers.ts";
import "./pages.css";

type Status = "approved" | "proposed" | "rejected" | "open";

interface Decision {
  topic: string;
  title: string;
  status: Status;
  img?: string;
  /** Query string that opens the playground in this state. */
  try?: string;
}

const DECISIONS: Decision[] = [
  { topic: "Goal", title: "Interactive web playground", status: "approved", img: "A-angle-rainbow.jpg", try: "" },
  { topic: "Look", title: "A · Angle rainbow", status: "proposed", img: "A-angle-rainbow.jpg", try: "mode=0" },
  { topic: "Look", title: "C · Environment reflection", status: "proposed", img: "C-environment-reflection.jpg", try: "mode=1" },
  { topic: "Look", title: "B · Textured foil", status: "rejected", img: "B-textured-foil.jpg" },
  { topic: "Look", title: "D · Rainbow + foil", status: "rejected", img: "D-rainbow-plus-foil.jpg" },
  { topic: "Light", title: "Pointer light, adjustable to 0", status: "approved", img: "A-no-pointer-light.jpg", try: "light=0" },
  { topic: "Light", title: "Fixed pointer light", status: "rejected" },
  { topic: "Vinyl", title: "Clear vinyl + translucent border", status: "approved", img: "clear-vinyl-translucent-border.jpg", try: "style=1&surface=1&tilt=0.3" },
  { topic: "Vinyl", title: "Borderless clear vinyl", status: "rejected", img: "clear-vinyl-on-car.jpg" },
  { topic: "Art", title: "1 · Classic badge", status: "proposed", img: "art-1-classic-badge.jpg", try: "art=0&intensity=0.35" },
  { topic: "Art", title: "2 · Graffiti / street", status: "proposed", img: "art-2-graffiti.jpg", try: "art=1&intensity=0.35" },
  { topic: "Art", title: "3 · Monster & skull", status: "proposed", img: "art-3-monster-skull.jpg", try: "art=2&intensity=0.35" },
  { topic: "Art", title: "4 · Pop & patterns", status: "proposed", img: "art-4-pop-patterns.jpg", try: "art=3&intensity=0.35" },
  { topic: "Art", title: "Your PNGs dropped in art/", status: "approved" },
  { topic: "Peel", title: "Curl", status: "proposed", img: "peel-1-curl.jpg", try: "peelStyle=0&trigger=1&intensity=0.35&tilt=0.2" },
  { topic: "Peel", title: "Fold", status: "proposed", img: "peel-2-fold.jpg", try: "peelStyle=1&trigger=1&intensity=0.35&tilt=0.2" },
  { topic: "Peel", title: "Lift", status: "proposed", img: "peel-3-lift.jpg", try: "peelStyle=2&trigger=2&intensity=0.35&tilt=0.2" },
  { topic: "Peel", title: "Trigger: hover · drag · click", status: "open", img: "peel-drag-in-progress.jpg", try: "trigger=1&intensity=0.35&tilt=0.2" },
  { topic: "Look", title: "Pick A or C", status: "open" },
  { topic: "Art", title: "Final art", status: "open" },
  { topic: "Vinyl", title: "Car paint color", status: "open", img: "clear-vinyl-on-car.jpg", try: "style=1&surface=1" },
];

const EVIDENCE = [
  { label: "Clear border ≈ 3 mm, transparent", href: "https://support.stickergiant.com/hc/en-us/articles/235956948-What-Are-Clear-Stickers" },
  { label: "Gloss laminate default", href: "https://stickerize.gorgias.help/en-US/clear-(transparent-vinyl)-5459939" },
  { label: "Screaming Hand, 1985", href: "https://en.wikipedia.org/wiki/Jim_Phillips_(illustrator)" },
  { label: "Powell Peralta → World Industries", href: "https://www.surfertoday.com/skateboarding/powell-peralta-the-story-of-the-iconic-skateboard-company/amp" },
  { label: "Bold outlines, flat color", href: "https://clearly-sh.pages.dev/svg/style/sticker" },
  { label: "Peel = cylinder curl", href: "https://ggcrunchy.github.io/projects/GeometryArticles/PageCurl.html" },
  { label: "Die-cut backing shape", href: "https://www.shopify.com/blog/kiss-cut-vs-die-cut" },
  { label: "vgpu docs (0.6.0)", href: "https://vgpu.sh" },
];

const STATUS_META: Record<Status, { label: string; icon: string }> = {
  approved: { label: "Approved", icon: "✓" },
  proposed: { label: "Proposed", icon: "?" },
  rejected: { label: "Rejected", icon: "✕" },
  open: { label: "Open", icon: "…" },
};

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, html?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

// ---------------- Brief & decisions ----------------

function buildBrief(root: HTMLElement) {
  root.append(el("h2", "pg-title", "Holographic skate stickers <span>· brief &amp; decisions</span>"));

  // Status summary bar: one segment per decision, colored by status.
  const counts = { approved: 0, proposed: 0, rejected: 0, open: 0 } as Record<Status, number>;
  DECISIONS.forEach((d) => counts[d.status]++);
  const bar = el("div", "statbar");
  (Object.keys(counts) as Status[]).forEach((s) => {
    const seg = el("div", `seg-${s}`);
    seg.style.flex = String(counts[s]);
    seg.innerHTML = `<b>${counts[s]}</b> ${STATUS_META[s].label}`;
    bar.append(seg);
  });
  root.append(bar);

  // Filters
  const filters = el("div", "chips");
  const grid = el("div", "cards");
  const topics = ["All", ...new Set(DECISIONS.map((d) => d.topic))];
  let topic = "All";
  let status: Status | "all" = "all";
  const render = () => {
    grid.replaceChildren();
    DECISIONS.filter((d) => (topic === "All" || d.topic === topic) && (status === "all" || d.status === status)).forEach((d) => {
      const card = el("div", `card st-${d.status}`);
      const thumb = el("div", "thumb");
      if (d.img) {
        const img = el("img");
        img.src = `/captures/${d.img}`;
        img.loading = "lazy";
        img.onclick = () => openLightbox(`/captures/${d.img}`);
        thumb.append(img);
      } else thumb.append(el("div", "noimg", d.status === "open" ? "?" : STATUS_META[d.status].icon));
      const badge = el("span", "badge", `${STATUS_META[d.status].icon} ${STATUS_META[d.status].label}`);
      thumb.append(badge);
      const meta = el("div", "meta", `<small>${d.topic}</small><b>${d.title}</b>`);
      if (d.try !== undefined) {
        const a = el("a", "try", "▶ try it");
        a.href = `/?${d.try}#playground`;
        meta.append(a);
      }
      card.append(thumb, meta);
      grid.append(card);
    });
  };
  topics.forEach((t) => {
    const b = el("button", t === topic ? "on" : "", t);
    b.onclick = () => {
      topic = t;
      filters.querySelectorAll(".t").forEach((x) => x.classList.toggle("on", x === b));
      render();
    };
    b.classList.add("t");
    filters.append(b);
  });
  filters.append(el("span", "sep"));
  (["all", "approved", "proposed", "rejected", "open"] as const).forEach((s) => {
    const b = el("button", `s st-${s}${s === status ? " on" : ""}`, s === "all" ? "Any status" : `${STATUS_META[s].icon} ${STATUS_META[s].label}`);
    b.onclick = () => {
      status = s;
      filters.querySelectorAll(".s").forEach((x) => x.classList.toggle("on", x === b));
      render();
    };
    filters.append(b);
  });
  root.append(filters, grid);
  render();

  root.append(el("h3", "", "Evidence behind the decisions"));
  const ev = el("div", "evidence");
  EVIDENCE.forEach((e) => {
    const a = el("a", "", `↗ ${e.label}`);
    a.href = e.href;
    a.target = "_blank";
    a.rel = "noopener";
    ev.append(a);
  });
  root.append(ev);
}

function openLightbox(src: string) {
  const box = el("div", "lightbox");
  const img = el("img");
  img.src = src;
  box.append(img);
  box.onclick = () => box.remove();
  document.body.append(box);
}

// ---------------- Concepts & flow ----------------

const FLOW = [
  { n: 1, t: "Goal", d: "What does good look like?", done: true },
  { n: 2, t: "Inspect", d: "Skill, version, environment", done: true },
  { n: 3, t: "Gaps", d: "Explicit · implicit · missing · uncertain", done: true },
  { n: 4, t: "Research", d: "Evidence before guesses", done: true },
  { n: 5, t: "Options", d: "Built, visible, 2–4 at a time", now: true },
  { n: 6, t: "Brief", d: "Approved · proposed · rejected", now: true },
  { n: 7, t: "Prepare", d: "Requirements + acceptance criteria" },
  { n: 8, t: "Validate", d: "Compare result with intent" },
];

function flowSVG(): string {
  const W = 760, H = 380, cx = 380, cy = 190, rx = 300, ry = 140;
  let nodes = "";
  let arcs = "";
  FLOW.forEach((s, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / FLOW.length;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    const a2 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / FLOW.length;
    const x2 = cx + Math.cos(a2) * rx;
    const y2 = cy + Math.sin(a2) * ry;
    arcs += `<path d="M${x} ${y} Q ${cx + Math.cos((a + a2) / 2) * rx * 1.12} ${cy + Math.sin((a + a2) / 2) * ry * 1.18} ${x2} ${y2}" class="flow-arc" marker-end="url(#arr)"/>`;
    const cls = s.now ? "now" : s.done ? "done" : "todo";
    nodes += `<g class="flow-node ${cls}"><title>${s.d}</title><circle cx="${x}" cy="${y}" r="34"/><text x="${x}" y="${y - 4}" class="n">${s.n}</text><text x="${x}" y="${y + 14}" class="t">${s.t}</text></g>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="diagram">
    <defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#6d6a80"/></marker></defs>
    ${arcs}${nodes}
    <text x="${cx}" y="${cy - 10}" class="center-big">skill-enabler</text>
    <text x="${cx}" y="${cy + 16}" class="center-small">intent → specialist result</text>
    <g transform="translate(20 350)" class="legend"><circle r="6" class="l-done"/><text x="12" y="4">done</text><circle cx="70" r="6" class="l-now"/><text x="82" y="4">now</text><circle cx="130" r="6" class="l-todo"/><text x="142" y="4">next</text></g>
  </svg>`;
}

const PRINCIPLES = [
  ["🔍", "Inspect first"],
  ["🚫", "Never guess"],
  ["🏷️", "Version first"],
  ["🧭", "Skill = router"],
  ["💡", "Surface hidden expertise"],
  ["📚", "Research, don't ask"],
  ["🃏", "Propose, don't just ask"],
  ["🎓", "Teach through decisions"],
  ["🧱", "Layer by layer"],
  ["🎛️", "User keeps control"],
  ["👁️", "Make complexity visible"],
  ["🗂️", "Track decision status"],
  ["🎯", "Validate against intent"],
];

const GAPS: Record<string, string[]> = {
  Explicit: ["WGSL effects", "set() uniforms", "textures", "frame loop"],
  Implicit: ["thin-film hue", "die-cut = dilated outline", "page-curl math", "halftone"],
  Missing: ["sticker art", "HDR environment", "peel interaction"],
  Uncertain: ["vgpu version (0.3 → 0.6?)", "image upload API"],
};

function pipelineSVG(): string {
  const steps = [
    ["TypeScript", "state · sliders · peel"],
    ["Uniforms", "Params struct · set()"],
    ["Texture array", "8 layers: cut + clear"],
    ["Fullscreen effect", "effect(gpu)"],
    ["Fragment shader", "ray → plane → peel → shade"],
    ["Canvas surface", "frameLoop · frame.pass"],
  ];
  const w = 150, gap = 28;
  let g = "";
  steps.forEach(([t, d], i) => {
    const x = 10 + i * (w + gap);
    g += `<g class="pipe"><rect x="${x}" y="30" width="${w}" height="74" rx="12"/><text x="${x + w / 2}" y="62" class="pt">${t}</text><text x="${x + w / 2}" y="84" class="pd">${d}</text></g>`;
    if (i < steps.length - 1) g += `<path d="M${x + w + 4} 67 L${x + w + gap - 4} 67" class="flow-arc" marker-end="url(#arr2)"/>`;
  });
  return `<svg viewBox="0 0 ${10 + steps.length * (w + gap)} 130" class="diagram wide">
    <defs><marker id="arr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#6d6a80"/></marker></defs>${g}</svg>`;
}

function shaderSVG(): string {
  // Per-pixel story of the fragment shader, as a strip of pictograms.
  return `<svg viewBox="0 0 760 170" class="diagram wide">
    <g class="pic"><rect class="frame" x="10" y="20" width="160" height="120" rx="12"/>
      <circle cx="40" cy="80" r="8" class="cam"/><path d="M48 80 L150 50 M48 80 L150 110" class="ray"/><rect x="118" y="45" width="10" height="70" class="plane" transform="rotate(-12 123 80)"/>
      <text x="90" y="160" class="pd">1 · ray hits tilted plane</text></g>
    <g class="pic"><rect class="frame" x="200" y="20" width="160" height="120" rx="12"/>
      <path d="M230 120 L230 40 L330 40 L330 120 Z" class="paper"/><path d="M290 40 L330 40 L330 80 Z" class="hole"/><path d="M290 40 Q 300 70 330 80" class="curl"/>
      <text x="280" y="160" class="pd">2 · peel remaps UV</text></g>
    <g class="pic"><rect class="frame" x="390" y="20" width="160" height="120" rx="12"/>
      <defs><linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#ff4fa3"/><stop offset=".33" stop-color="#ffd21f"/><stop offset=".66" stop-color="#21c7d9"/><stop offset="1" stop-color="#7a3cff"/></linearGradient></defs>
      <rect x="420" y="50" width="100" height="60" rx="10" fill="url(#rb)"/>
      <text x="470" y="160" class="pd">3 · angle → rainbow hue</text></g>
    <g class="pic"><rect class="frame" x="580" y="20" width="160" height="120" rx="12"/>
      <rect x="610" y="45" width="100" height="70" rx="14" class="film"/><rect x="622" y="57" width="76" height="46" rx="8" class="ink"/>
      <text x="660" y="160" class="pd">4 · ink + film + gloss</text></g>
  </svg>`;
}

function curlSVG(): string {
  return `<svg viewBox="0 0 420 170" class="diagram">
    <path d="M20 140 L400 140" class="ground"/>
    <path d="M200 140 L380 140" class="paper-line"/>
    <path d="M200 140 A 40 40 0 1 1 200 60 L 320 60" class="paper-line back"/>
    <circle cx="200" cy="100" r="3" class="axis"/>
    <path d="M60 148 L200 148" class="dim"/><text x="130" y="165" class="pd">bare surface + contact shadow</text>
    <text x="300" y="52" class="pd">back side, face down</text>
    <text x="300" y="132" class="pd">still stuck</text>
    <text x="160" y="104" class="pd">r</text>
  </svg>`;
}

function buildConcepts(root: HTMLElement) {
  root.append(el("h2", "pg-title", "Concepts &amp; flow <span>· skill-enabler × vgpu</span>"));

  const row1 = el("div", "row");
  const flow = el("div", "panel-box");
  flow.append(el("h3", "", "The skill-enabler loop"), el("div", "", flowSVG()));
  const prin = el("div", "panel-box");
  prin.append(el("h3", "", "Principles"));
  const pg = el("div", "tiles");
  PRINCIPLES.forEach(([i, t], k) => pg.append(el("div", `tile${k === 1 ? " hot" : ""}`, `<span>${i}</span>${t}`)));
  prin.append(pg);
  row1.append(flow, prin);
  root.append(row1);

  const gaps = el("div", "panel-box");
  gaps.append(el("h3", "", "Gap analysis for this case"));
  const quad = el("div", "quad");
  Object.entries(GAPS).forEach(([k, items]) => {
    const q = el("div", `q q-${k.toLowerCase()}`, `<b>${k}</b>`);
    items.forEach((it) => q.append(el("span", "chip", it)));
    quad.append(q);
  });
  gaps.append(quad);
  root.append(gaps);

  const pipe = el("div", "panel-box");
  pipe.append(el("h3", "", "vgpu pipeline in this playground"), el("div", "", pipelineSVG()), el("div", "", shaderSVG()));
  root.append(pipe);

  const row2 = el("div", "row");
  const atlas = el("div", "panel-box");
  atlas.append(el("h3", "", "Texture array · live"));
  const sel = el("div", "chips");
  const strip = el("div", "atlas");
  const showAtlas = async (dir: number) => {
    strip.replaceChildren();
    (await stickerCanvases(dir)).forEach((c, i) => {
      const cell = el("div", "cell");
      c.className = "layer";
      cell.append(c, el("small", "", `${i} · ${i < 4 ? "die-cut" : "clear"}`));
      strip.append(cell);
    });
  };
  ART_DIRECTIONS.forEach((d) => {
    const b = el("button", d.id === 0 ? "on" : "", d.label);
    b.onclick = () => {
      sel.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      showAtlas(d.id);
    };
    sel.append(b);
  });
  atlas.append(sel, strip);
  const curl = el("div", "panel-box");
  curl.append(el("h3", "", "Peel = page curl"), el("div", "", curlSVG()));
  row2.append(atlas, curl);
  root.append(row2);
  showAtlas(0);
}


// ---------------- Learnings & limits ----------------

const REACH = [
  { t: "Shader & rendering", v: 95, c: "var(--ok)" },
  { t: "Interaction & controls", v: 90, c: "var(--ok)" },
  { t: "Material research", v: 85, c: "var(--ok)" },
  { t: "Peel physics", v: 80, c: "var(--ok)" },
  { t: "Sticker art", v: 35, c: "var(--no)", note: "limit → hand off" },
];

const LESSONS = [
  { ico: "🎨", t: "The agent's art is a placeholder", d: "Detailed illustration needs an image model or an artist. Know where you stop, then propose who can continue." },
  { ico: "🔍", t: "Research the material, don't guess it", d: "Clear vinyl keeps a translucent ~3 mm border. Guessing 'no border' was wrong." },
  { ico: "👁️", t: "Build options, don't describe them", d: "Seeing A/B/C/D side by side settled the look in minutes." },
  { ico: "🎚️", t: "Every effect needs a dial to zero", d: "A fixed cursor light and foil grain were rejected because they couldn't be turned down." },
];

type Price = "free" | "freemium" | "paid";
const PROVIDERS: { name: string; price: Price; cost: string; feats: [string, "yes" | "no" | "warn"][]; best: string; href: string }[] = [
  { name: "Recraft", price: "freemium", cost: "free tier · API ≈ $0.04/img", feats: [["transparent PNG", "yes"], ["SVG vector", "yes"], ["die-cut outline (vendor claim)", "warn"]], best: "Clean, consistent sticker sets", href: "https://www.recraft.ai" },
  { name: "Ideogram", price: "freemium", cost: "API $0.03–0.10 transparent", feats: [["transparent", "yes"], ["readable lettering", "yes"], ["SVG (Vector model)", "yes"]], best: "Stickers with text and logotypes", href: "https://ideogram.ai/blog/ideogram-api-pricing/" },
  { name: "OpenAI GPT Image", price: "paid", cost: "token-based API", feats: [["background=transparent (preview)", "warn"], ["follows long prompts", "yes"]], best: "Precise briefs, iterating in chat", href: "https://platform.openai.com/docs/guides/image-generation" },
  { name: "Google Nano Banana", price: "paid", cost: "≈ $0.034/img at 1K", feats: [["transparent (per aggregator)", "warn"], ["fast edits", "yes"]], best: "Quick variations of one design", href: "https://wavespeed.ai/blog/posts/best-ai-image-generators-2026/" },
  { name: "Adobe Firefly", price: "freemium", cost: "free daily gens · paid plans", feats: [["commercially safe training", "yes"], ["free-tier license terms", "warn"]], best: "Brand-safe commercial work", href: "https://www.adobe.com/products/firefly/plans.html" },
  { name: "Picsart AI Sticker", price: "freemium", cost: "free to try", feats: [["transparent by default", "yes"], ["less control", "warn"]], best: "Fast first drafts", href: "https://picsart.com/ai-sticker-maker/" },
  { name: "FLUX + LayerDiffuse (local)", price: "free", cost: "your GPU · ComfyUI", feats: [["true RGBA output", "yes"], ["no per-image cost", "yes"], ["check weight license", "warn"]], best: "Unlimited runs, full control", href: "https://github.com/huchenlei/ComfyUI-layerdiffusion" },
  { name: "Midjourney", price: "paid", cost: "subscription", feats: [["strong style", "yes"], ["no transparent output", "no"]], best: "Mood boards; needs background removal", href: "https://www.lilachbullock.com/best-ai-sticker-generators/" },
];

function handoffSVG(): string {
  const steps = [
    ["🤖", "Agent hits a limit", "sticker art"],
    ["🔎", "Research providers", "now, with sources"],
    ["🧑‍🎨", "You pick & generate", "free or paid"],
    ["📁", "Drop PNGs in art/", "transparent, 1024²"],
    ["✨", "Playground picks them up", "border + holo auto"],
  ];
  const w = 138, gap = 20;
  let g = "";
  steps.forEach(([i, t, d], k) => {
    const x = 6 + k * (w + gap);
    const hot = k === 0 ? " hot" : "";
    g += `<g class="pipe${hot}"><rect x="${x}" y="10" width="${w}" height="110" rx="14"/><text x="${x + w / 2}" y="48" style="font-size:26px">${i}</text><text x="${x + w / 2}" y="80" class="pt">${t}</text><text x="${x + w / 2}" y="100" class="pd">${d}</text></g>`;
    if (k < steps.length - 1) g += `<path d="M${x + w + 3} 65 L${x + w + gap - 3} 65" class="flow-arc" marker-end="url(#arr3)"/>`;
  });
  return `<svg viewBox="0 0 ${6 + steps.length * (w + gap)} 130" class="diagram wide">
    <defs><marker id="arr3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#6d6a80"/></marker></defs>${g}</svg>`;
}

function buildLearnings(root: HTMLElement) {
  root.append(el("h2", "pg-title", "Learnings &amp; limits <span>· what to carry to the next trial</span>"));

  root.append(el("h3", "", "How far the agent got"));
  const reach = el("div", "reach");
  REACH.forEach((r) => reach.append(el("div", "r", `<b>${r.t}</b><div class="meter"><i style="width:${r.v}%;background:${r.c}"></i></div><small>${r.note ?? `${r.v}%`}</small>`)));
  root.append(reach);

  root.append(el("h3", "", "When the agent stops, it hands off"));
  const box = el("div", "panel-box");
  box.append(el("div", "", handoffSVG()));
  root.append(box);

  root.append(el("h3", "", "Who can make the art · researched Dec 2026"));
  const pv = el("div", "providers");
  PROVIDERS.forEach((p) => {
    const a = el("a", "prov");
    a.href = p.href;
    a.target = "_blank";
    a.rel = "noopener";
    a.innerHTML = `<div class="top"><b>${p.name}</b><span class="price ${p.price}">${p.price}</span></div>
      <small style="color:#8d88a6">${p.cost}</small>
      <div class="feats">${p.feats.map(([f, s]) => `<span class="feat ${s}">${f}</span>`).join("")}</div>
      <div class="best">${p.best}</div>`;
    pv.append(a);
  });
  root.append(pv);
  root.append(el("div", "checked", "Prices and features change: re-check the vendor page before paying. A transparent PNG has no cut path, but this playground draws the die-cut border itself, so plain art is enough."));

  root.append(el("h3", "", "Lessons"));
  LESSONS.forEach((l) => root.append(el("div", "lesson", `<div class="ico">${l.ico}</div><div><b>${l.t}</b><span>${l.d}</span></div>`)));
}

// ---------------- router ----------------

const built = { brief: false, concepts: false, learnings: false };

function route() {
  const page = (location.hash.replace("#", "") || "playground") as "playground" | "brief" | "concepts" | "learnings";
  document.querySelectorAll<HTMLElement>(".page").forEach((p) => p.classList.toggle("on", p.id === `page-${page}`));
  document.querySelectorAll<HTMLAnchorElement>("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.page === page));
  if (page === "brief" && !built.brief) {
    buildBrief(document.getElementById("page-brief")!);
    built.brief = true;
  }
  if (page === "concepts" && !built.concepts) {
    buildConcepts(document.getElementById("page-concepts")!);
    built.concepts = true;
  }
  if (page === "learnings" && !built.learnings) {
    buildLearnings(document.getElementById("page-learnings")!);
    built.learnings = true;
  }
}

window.addEventListener("hashchange", route);
route();

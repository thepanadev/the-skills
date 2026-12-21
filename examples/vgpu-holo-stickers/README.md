# Holo stickers · vgpu playground

Made with the **skill-enabler** skill to test [vgpu](https://github.com/vercel-labs/vgpu) (Vercel Labs' TypeScript WebGPU library, 0.6.0) on a real case: holographic skate stickers with shine, texture and a peel animation. It is the example page every skill-enabler trial leaves behind.

![Playground](docs/screens/page-1-playground.jpg)

| Page | What it shows |
| --- | --- |
| ▶ Playground | The live WebGPU stickers with every option as a control |
| ◆ Brief & decisions | Decision cards (approved, proposed, rejected, open) with screenshots and "try it" links |
| ◎ Concepts & flow | The skill-enabler loop, gap analysis, the vgpu pipeline, live texture atlas, peel diagram |
| ⚑ Learnings & limits | Where the agent stopped (the art) and researched image providers to continue |

<p>
<img src="docs/screens/page-2-brief.jpg" width="49%"> <img src="docs/screens/page-3-concepts.jpg" width="49%">
<img src="docs/screens/page-3b-pipeline.jpg" width="49%"> <img src="docs/screens/page-4-learnings.jpg" width="49%">
</p>

```bash
npm install
npm run dev   # http://localhost:5199
```

Needs a browser with WebGPU (Chrome, Edge, Safari 26+).

- Two looks: A angle rainbow, C environment reflection (B foil and D mix were dropped after review).
- Sliders: holo intensity, rainbow scale, pointer light (0 turns it off), gloss, tilt toward pointer.
- Sticker type: die-cut (white border) or clear vinyl (art only). Surface: grip tape or car paint.
- Move the pointer: stickers lean toward it; an optional light follows it.
- URL parameters set the initial state, e.g. `?mode=1&light=0&style=1&surface=1&mx=0.4&my=1.2` (`mx`/`my` pin the pointer and freeze time, for captures).

Files: `src/holo.wgsl` (the whole effect), `src/stickers.ts` (placeholder art, swap for your own), `src/main.ts` (vgpu setup and UI), `src/pages.ts` + `src/pages.css` (the Brief, Concepts and Learnings pages), `BRIEF.md` (the brief as text).

## Your own art

Drop PNGs into `art/` (see `art/README.md`): transparent background, square, 1024 px or more, art only (the playground adds the die-cut border and the clear-vinyl film). Name them `01-…png` to `04-…png`. They appear as "Your art" in the Art direction selector, and the playground opens on them automatically.

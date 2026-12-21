# Project brief · Holographic skate stickers (vgpu)

_Maintained with the skill-enabler workflow. Last update: 2026-12-21._

## Goal
An interactive web page with a playground and controls, showing several holographic skate stickers with shiny reflections, texture, and a stick/peel motion.

## Approved
- Output: interactive web page with a playground (sliders, look selector).
- Library: vgpu 0.6.0 (vercel-labs/vgpu), WebGPU, Vite.
- Several stickers with different designs.
- No foil grain texture (looks B and D removed).
- The pointer light must be adjustable down to 0 (slider "Pointer light", 0–1.5).
- Clear vinyl stickers (the car-window kind): no white backing, but the die-cut border exists as a translucent, glossy plastic margin (~3 mm), as in Fer's Santa Cruz reference. Shown on a car-paint surface.

## Proposed (built, awaiting Fer's pick)
- Look A · angle rainbow, or look C · environment reflection.
- Placeholder designs: board, flame, star "99", "GRIND" badge (swap for real art later).
- Stickers lean toward the pointer (slider "Tilt toward pointer").
- "Sticker type" toggle: die-cut (white border) or clear vinyl (art only); choosing clear vinyl switches the surface to car paint.
- "Surface" toggle: grip tape or car paint (deep blue metallic, clear coat, studio reflections).
- Clear vinyl film rendering, based on printer specs: ~3 mm transparent border, gloss laminate reflection, light milky haze, thin bright cut edge. Slider "Clear border haze" (0–1, default 0.4).
- Clear vinyl casts a much lighter shadow (it sits flush); a low tilt (~0.3) reads more like a stuck-on decal.

- Art direction (built, awaiting Fer's pick), all original art inspired by skate sticker history, no real brand logos:
  1. Classic badge: ring logos with text around the edge, cartoon objects (wheel, flames, bolt deck, ribbon), thick black ink, flat red/yellow/blue, halftone shading.
  2. Graffiti / street: bubble throw-up letters with 3D shadow and drips, spray can, marker tag with crown, brick-wall piece.
  3. Monster & skull: halftone skulls, one-eyed blob monster, devil grin, skull ring badge.
  4. Pop & patterns: checkerboard x-eyed smiley, retro sunset with palms, road-sign skater parody, pizza slice.

## Unknown
- Final look (A or C) and preferred slider values.
- Peel style (built, awaiting pick): Curl (corner rolls around a cylinder, back side visible, contact shadow), Fold (flat dog-ear), Lift (whole sticker hinges up). Sliders: peel amount, curl radius.
- Peel trigger (built, awaiting pick): Hover (corner nearest the pointer lifts), Drag (grab and pull; sticks back on release), Click (toggle).
- Final sticker artwork: Fer will generate it with an image model. Asset spec: PNG, transparent background, square ≥1024 px, art only (no border/shadow), ~5–8% margin, named 01-…png to 04-…png, dropped into art/ (auto-loaded as "Your art").
- Car paint color and whether clear vinyl should stay flat (no tilt) once stuck.

## Rejected
- B · textured foil and D · rainbow + foil: Fer does not like the foil grain.
- A pointer light with no intensity control.
- Borderless clear vinyl (my first guess; real clear stickers keep a translucent border).

## Acceptance criteria (draft)
- Runs at a smooth frame rate in Chrome on Fer's Mac.
- The rainbow visibly shifts as stickers tilt.
- Every effect has a slider that can turn it off (0).

## Evidence
- Peeling: the curling part of a sheet behaves like a cylinder when started from a corner (page-curl write-up, ggcrunchy); production peel effects show the sticker's back as its own surface and a soft shadow that grows with lift (Framer sticker-peel components). Die-cut backing matches the sticker shape; the liner is silicone-coated paper or clear PET (Shopify, StickerGiant). Back of white vinyl rendered as matte off-white; clear vinyl shows the print mirrored through the film.
- Skate sticker art: Jim Phillips' 1985 Screaming Hand spread first as a sticker and set the bold cartoon-logo template (Santa Cruz); 80s Powell Peralta (VCJ) biker skulls, swords and dragons; 90s World Industries (Marc McKee, Sean Cliver) cartoon parody and pop-culture humor. Sticker craft: bold clean outlines and flat vibrant colors; outlines thick enough to die-cut; halftone dots for a screen-printed look. Fer's references: Ace Trucks die-cut sticker; a large sheet mixing graffiti, skulls, characters, circular logos, thick black outlines, flat saturated colors, white borders.
- Clear stickers keep a transparent die-cut border, typically 1/8 in (3.2 mm); gloss laminate is the usual finish; some printers' film looks lightly frosted; white ink goes under the art to keep it opaque. Sources: stickerize.gorgias.help, stickergiant support, stickerit.co, stickeryou.com.
- Visual reference: Fer's Santa Cruz clear sticker pack (project file).

## Learnings & limits

- **The agent's art is a placeholder.** Detailed sticker illustration is beyond what the agent draws well. Next step: generate the art with an image model or an artist and drop PNGs into `art/`.
- Providers researched (Dec 2026; re-check prices before paying): Recraft (transparent PNG + SVG, freemium), Ideogram (transparent, good lettering, API $0.03–0.10), OpenAI GPT Image (transparent background in preview, token-based), Google Nano Banana (≈ $0.034/img, transparency per aggregators), Adobe Firefly (free daily generations, commercially safe training), Picsart AI Sticker (transparent by default, free to try), FLUX + LayerDiffuse in ComfyUI (free, local, true RGBA; check the weights' license), Midjourney (strong style, no transparent output).
- A transparent PNG has no cut path; the playground draws the die-cut border itself, so plain art is enough.
- Sources: [AI sticker generators compared](https://www.lilachbullock.com/best-ai-sticker-generators/), [Ideogram API pricing](https://ideogram.ai/blog/ideogram-api-pricing/), [image generators 2026](https://wavespeed.ai/blog/posts/best-ai-image-generators-2026/), [Firefly plans](https://www.adobe.com/products/firefly/plans.html), [ComfyUI LayerDiffuse](https://github.com/huchenlei/ComfyUI-layerdiffusion).

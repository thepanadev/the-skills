---
name: afterglow
description: Builds glow-in-the-dark scenes for the web, where switching the light off shows things the day hides. Includes a tested WebGL2 engine with paint that stores light and fades like the real thing, black-light ink, a torch, heat and cold, bloom and an eye that adapts. Use for a dark mode that reveals something, luminous paint, secret messages under UV, light painting, or a glow that looks like a flat neon colour. In Spanish, "afterglow", "que brille a oscuras", "apagar la luz", "luz negra", "fosforescente", "tinta invisible". Not for an ordinary dark theme, a neon text shadow, or lighting inside a full 3D scene.
---

# Afterglow

A scene in the dark is a second reading of the same picture, not the same picture with darker colours. Your job is to decide what each light tells, then let the engine do the physics.

## 1. Decide what the dark says

Write one line for each light, before any drawing:

| Light | The question it answers | Behaviour |
| --- | --- | --- |
| Room light | What is this? | The ordinary picture |
| Darkness | What was here all along? | Paint that stored light and is spending it |
| Black light | What is someone hiding? | Ink that shines only while the lamp is on it |

If day and dark say the same thing, there is no scene yet. If the user hasn't said what the dark should reveal, offer three concrete pairs, or run `afinalo` if they have it. The subject is theirs to choose. The physics isn't a matter of taste.

Everyday words mix up four kinds of light. Name the right one, because each moves differently:

- **Persistent luminescence**, commonly called phosphorescence or glow in the dark: stored light, fades slowly. The `glow` map.
- **Fluorescence**: answers to ultraviolet and stops with it. The `uv` map.
- **Neon and LED signs**: switched by electricity. Blinking and taking turns belong here, never to paint.
- **Light sticks**: a chemical reaction. They can't be recharged with a lamp.

## 2. Make the three maps

Same size, same framing, black where nothing happens:

- `day`: the scene lit, as a finished picture. By day the secrets stay out of it: no outline, no relief, no odd gap.
- `glow`: only what stores light. Few areas and plenty of black. Real paint is mostly green, aqua or blue.
- `uv`: only what the black light shows. Pink, orange and yellow-green separate well from the glow.

Three more are optional. Add one only when the scene needs what it tells:

- `pace`: a grey picture of how long each area lasts. White lasts `tau`, dark grey goes first. Whatever stays lit last is what people remember.
- `solid`: white where something blocks light. The glow then lights its surroundings and leaves shadows behind objects.
- `lens`: another finished picture, seen only inside the `lens` lamp. Infrared, X-ray, raking light. Swap it with `glow.maps({ lens })` to change lamps.

They can come from a 2D canvas, an illustration tool or a 3D render. With 3D, render once with lights, then twice more with every material swapped for flat black or its emission colour: objects then hide each other correctly in all three. The recipe is in [references/maps.md](references/maps.md).

Look at the three side by side before going on. Most bad results are bad maps.

## 3. Use the engine

Copy [assets/afterglow.js](assets/afterglow.js) into the project. One module, no dependencies.

```js
import { createAfterglow, followPointer } from './afterglow.js';
const glow = createAfterglow(canvas, { maps: { day, glow: glowMap, uv }, tau: 6 });
if (!glow) { /* no WebGL2: show the day picture and write the hidden content as text */ }
glow.start();
glow.light(false);                       // the switch
followPointer(glow, stage, { kind: 'uv' }); // 'torch' charges, 'heat' spends, 'cold' holds
glow.expose(stencil, 4);                 // a flash: white charges, black leaves its shadow
```

What to adjust, in this order:

| Setting | Change it when |
| --- | --- |
| `tau` | The fade is too fast or slow. It is the seconds to half brightness. Real paint takes minutes, so 2 to 12 is already sped up |
| `floor` | Text or a control must stay readable for ever. 0.3 to 0.5 |
| `daylight: 0` | The visitor paints or plays, so the scene must start uncharged. Call `fill(0)` too |
| `gain`, `bloom`, `spill` | A large glowing area washes everything green. Lower all three before touching colours |
| `radius` | 0.35 to explore, 0.07 to draw |

## 4. Rules that make it believable

1. **The glow is there on the first dark frame.** It was already shining and the lamp hid it. A pause before it appears is wrong.
2. **Brightest at the start, then a long tail.** Never a linear fade or a CSS opacity transition.
3. **What adapts slowly is the eye.** The unlit room appears over a couple of seconds; the paint doesn't wait for it.
4. **Black-light ink dies with the lamp.** It leaves no trail.
5. **The light goes out as a light would.** No blinds, curtains or wipes.
6. **Sound falls with the light.** If touching a thing also sounds, give the note the same `1 / (1 + t/tau)` envelope, and start audio only from a tap.
7. **Cold hides the glow without spending it. Heat makes it brighter and shorter.**
8. **On a phone the lamp sits above the finger.** `followPointer` does this.

## 5. Keep it usable

- Leaving the dark is always the same visible control, in the same place. It works with the keyboard and says its state.
- Whatever the dark reveals also exists as text for screen readers. A canvas is invisible to them.
- Reduced motion: the engine changes the light at once and stops the grain. Do the same in the page around it. Never flash more than three times a second.
- The loop sleeps when nothing changes. Call `stop()` when the scene leaves the screen and `destroy()` when it is gone.
- Browsers limit how many WebGL canvases can be alive. For a gallery, keep one and swap its maps with `glow.maps()`.

## 6. Check it

If you edited the engine, run `node scripts/check.cjs`. It needs Playwright, and compares the decay with its formula at several frame rates. Then look at five captures of the real page: lit, the first dark frame, ten seconds later, with the black light on, and just after letting go. Do it at phone size as well.

It passes when someone who sees only the dark capture can say what it adds to the lit one.

Tell the user what is accelerated or simplified. The usual list: the fade is sped up, shadows are worked out on the flat picture and not in 3D, and without a `solid` map the spilled light goes through objects.

The numbers behind this, with their sources and doubts, are in [references/physics.md](references/physics.md). Read it before claiming anything about real materials.

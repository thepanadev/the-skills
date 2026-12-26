# Making the three maps

## From a 2D canvas

Draw the scene in one function that takes the layer, so positions can't drift apart:

```js
const layer = (w, h, kind) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d');
  x.fillStyle = kind === 'day' ? '#e2b23c' : '#000'; x.fillRect(0, 0, w, h);
  scene(x, kind); // draws only what belongs to that layer
  return c;
};
const maps = { day: layer(w, h, 'day'), glow: layer(w, h, 'glow'), uv: layer(w, h, 'uv') };
```

Wait for `document.fonts.load()` before drawing text, or the maps are made with the fallback font.

## From three.js

Give each mesh `userData.glow` and `userData.uv` with a colour, or nothing. Then, with the same camera:

```js
const black = new THREE.MeshBasicMaterial({ color: '#000', toneMapped: false });
const bake = (key) => {
  const saved = new Map(); scene.background = new THREE.Color('#000'); renderer.toneMapping = THREE.NoToneMapping;
  scene.traverse((m) => { if (!m.isMesh) return; saved.set(m, m.material);
    m.material = m.userData[key] ? new THREE.MeshBasicMaterial({ color: m.userData[key], toneMapped: false }) : black; });
  renderer.render(scene, camera); const url = renderer.domElement.toDataURL('image/webp', .9);
  for (const [m, x] of saved) m.material = x;
  return url;
};
```

- Render `day` first, with lights and tone mapping. Create the renderer with `preserveDrawingBuffer: true`.
- Black objects still cover what is behind them, which is what makes the dark scene solid. Hide glass in the `glow` and `uv` passes, or it covers what it holds.
- Hidden ink must not cast relief by day: hide those meshes in the `day` pass.
- Flat emission looks like a sticker on round objects. Darken it a little towards the edges with the angle between the surface and the camera.
- Bake once and ship pictures. The page then needs only the engine, and a square of 900 px weighs little in WebP.

## Stencils for `expose()`

A black picture with white where the flash lands. For a shadow, white wall and black silhouette. For piano keys or pads, one stencil each. A quarter of the size of the maps is enough, because the memory is stored at low resolution anyway.

// afterglow.js: glow-in-the-dark scenes for the web. WebGL2, no dependencies. MIT, thepanadev.
//
// Three pictures of the same scene, same size, same framing:
//   day   what you see with the light on
//   glow  what stores light and gives it back (black = nothing glows there)
//   uv    what only answers to the black light (black = nothing)
// And three optional ones:
//   pace  how long each area lasts, as a grey: white = tau, mid grey = half of it
//   solid what blocks the light of the glow (white). With it, the glow casts shadows
//   lens  another picture of the scene, seen only inside the 'lens' lamp: infrared, X-ray, raking light
//
//   const g = createAfterglow(canvas, { maps: { day, glow, uv } });
//   if (!g) { /* no WebGL2: show the day picture and keep the page usable */ }
//   g.start(); g.light(false); g.lamp('uv', x, y); g.lamp(null);
//
// Coordinates are fractions of the canvas, from the top left.

export const DEFAULTS = {
  tau: 6,         // seconds until the glow falls to half. Real paint takes minutes: this is sped up on purpose
  power: 1,       // tail of the decay, I = (1 + t/tau)^-power. Measured values are close to 1
  floor: 0,       // 0..1, glow that never fades. Raise it when the glow carries text that must stay readable
  gain: 1.5,      // brightness of a fully charged area
  charge: 5,      // how fast the room light and the torch fill the paint, per second
  daylight: 1,    // 0..1, how much the room light charges. 0 = only torch and flash do
  bloom: 1,       // halo around what shines
  spill: 1,       // light that the glow throws on its surroundings (blurred, no shadows)
  eye: 2.6,       // seconds the eye takes to find the unlit room. The glow itself never waits for it
  night: 0.6,     // 0..1, dim areas lose colour and turn blue, as in human night vision
  ambient: 1,     // what is left of the room in the dark. 0 = pitch black
  radius: 0.4,    // lamp radius, as a fraction of the short side
  fall: 0.28,     // seconds the room light takes to fall
  sun: [0.5, 0.1],// where the room light comes from
  maxPixels: 2.2e6,
};
const LAMPS = ['torch', 'uv', 'heat', 'cold', 'lens'];
const MAPS = { day: 'day', glow: 'glow', uv: 'uvMap', pace: 'pace', solid: 'solid', lens: 'lensMap' };

const VERT = `#version 300 es
out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,0.,1.);}`;
const HEAD = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform vec2 uA,uB,uSize;uniform float uRad;
// distance to the path the lamp travelled since the last frame, so a fast move leaves no gaps
float beam(vec2 p){vec2 s=uSize/min(uSize.x,uSize.y),q=(p-uA)*s,d=(uB-uA)*s;
 float k=clamp(dot(q,d)/max(dot(d,d),1e-8),0.,1.);return smoothstep(1.,.12,length(q-d*k)/uRad);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}`;
// The memory. r: brightness left (0..1). g: temperature, -1 frozen .. 1 hot
const MEMORY = `${HEAD}
uniform sampler2D uState,uMask,uPace;uniform float uDt,uDecay,uRoom,uTorch,uUv,uHeat,uCold,uTau,uPow,uCharge,uExpose;
void main(){vec2 s=texture(uState,v).rg;float h=beam(v),I=max(s.r,1e-6),T=s.g;
 float e=uCharge*(uRoom+h*(uTorch+.6*uUv))*uDt+uExpose*texture(uMask,v).r;
 I+=(1.-I)*(1.-exp(-e));
 T*=exp(-uDt/3.5);T+=(uHeat-uCold-T)*(1.-exp(-h*(uHeat+uCold)*5.*uDt));
 float speed=exp2(T>0.?2.*T:6.*T)/max(texture(uPace,v).r,.04);                       // heat empties the paint sooner, cold holds it
 I=pow(pow(I,-1./uPow)+speed*uDecay/uTau,-uPow);            // exact step: same curve at 30 or 120 fps
 o=vec4(I,T,0.,1.);}`;
const EMIT = `uniform sampler2D uGlow,uUvMap,uState;uniform float uUv,uFloor,uGain;
vec3 emit(vec2 p){vec2 s=texture(uState,p).rg;vec3 u=texture(uUvMap,p).rgb;float h=beam(p)*uUv;
 float I=(uFloor+(1.-uFloor)*s.r)*exp2(s.g>0.?2.*s.g:6.*s.g);
 return lin(texture(uGlow,p).rgb)*I*uGain*(1.-.95*min(1.,h*1.8)*smoothstep(0.,.5,max(u.r,max(u.g,u.b))))+lin(u)*h*1.15;}`;
const PASSES = {
  memory: MEMORY,
  emit: `${HEAD}${EMIT}void main(){o=vec4(emit(v),1.);}`,
  down: `${HEAD}uniform sampler2D uTex;uniform vec2 uPx;void main(){vec3 c=texture(uTex,v).rgb*4.;
 for(int i=0;i<4;i++)c+=texture(uTex,v+uPx*(vec2(i&1,i>>1)*2.-1.)).rgb;o=vec4(c/8.,1.);}`,
  up: `${HEAD}uniform sampler2D uTex,uAdd;uniform vec2 uPx;void main(){vec3 c=vec3(0.);
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture(uTex,v+uPx*vec2(i,j)).rgb*float((2-abs(i))*(2-abs(j)));
 o=vec4(c/16.*.95+texture(uAdd,v).rgb,1.);}`,
  // light that travels: from each point, look around until something solid gets in the way
  travel: `${HEAD}uniform sampler2D uTex,uSolid;
void main(){vec2 k=min(uSize.x,uSize.y)/uSize;ivec2 q=ivec2(gl_FragCoord.xy)&3;float j=(float(q.x*4+q.y)+.5)/16.;
 vec3 sum=vec3(0.);bool in0=texture(uSolid,v).r>.5;
 for(int a=0;a<28;a++){float w=(float(a)+j)*.2243995;vec2 d=vec2(cos(w),sin(w))*k;float t=.008*(1.+.2*j);bool inside=in0;
  for(int i=0;i<27;i++){vec2 p=v+d*t;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)break;
   vec3 e=texture(uTex,p).rgb;bool b=texture(uSolid,p).r>.5;
   if(b&&!inside){sum+=e*.35;break;}                          // a solid that shines still gives its light
   if(!b)inside=false;sum+=e*t*.2*1.6;t*=1.2;}}
 o=vec4(sum/28.,1.);}`,
  smooth4: `${HEAD}uniform sampler2D uTex;uniform vec2 uPx;void main(){vec3 c=vec3(0.);
 for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=texture(uTex,v+uPx*(vec2(i,j)-1.5)).rgb;o=vec4(c/16.,1.);}`,
  final: `${HEAD}${EMIT}
uniform sampler2D uDay,uHalo,uWide,uLensMap;uniform float uLens,uReach;uniform float uRoom,uTorch,uHeat,uCold,uBloom,uSpill,uEye,uNight,uAmb,uSeed;uniform vec2 uSun;
float grain(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// compress the strongest channel and carry the others along, or a bright green would turn cyan
vec3 knee(vec3 c){float m=max(c.r,max(c.g,c.b));return m<.7?c:c*(.7+.3*(1.-exp(-(m-.7)/.3)))/m;}
void main(){vec3 day=texture(uDay,v).rgb,alb=lin(day);float h=beam(v);
 // dark room, in units where a full charge is 1
 vec3 L=vec3(.009,.010,.018)*uEye*uAmb+uTorch*vec3(.85,.76,.60)*h+uUv*vec3(.045,.012,.16)*h+uHeat*vec3(.34,.05,.012)*h+uCold*vec3(.03,.10,.17)*h;
 vec3 e=emit(v);
 vec3 c=alb*(L+uSpill*texture(uWide,v).rgb*uReach)+uBloom*texture(uHalo,v).rgb*.15+e;
 c=knee(c);c=mix(c,vec3(1.),.35*smoothstep(.5,2.2,dot(e,vec3(.33))));
 float y=dot(c,vec3(.12,.58,.30)),dim=1.-smoothstep(.0,.10,y);   // rods: no colour, more blue
 c=mix(c,y*vec3(.62,.86,1.30),uNight*dim*.8);
 c=mix(c,lin(texture(uLensMap,v).rgb),smoothstep(0.,.5,h)*uLens);
 c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float d=length((v-uSun)*uSize/uSize.y);                         // the light leaves the far corners first
 float r=smoothstep(0.,1.,clamp(uRoom*1.6-d*.6*(1.-uRoom),0.,1.));
 c=1.-(1.-c*(1.-r))*(1.-day*r);
 o=vec4(c+(grain(gl_FragCoord.xy+uSeed)-.5)*(1.+2.*(1.-r))/255.,1.);}`,
};

export function createAfterglow(canvas, { maps, seed = 1, ...options } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: !!options.capture });
  if (!gl) return null;
  const p = { ...DEFAULTS, ...options };
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let prog, tex, levels, state, light2d, float, alive = true, raf = 0, last = 0, quiet = 0, current = maps;
  let beat = 0, fresh2d = true, on = true, room = 1, eye = 0, elapsed = 0, owed = 0, pendingMask = null;
  const lamp = { kind: null, x: .5, y: .5, px: .5, py: .5, fresh: true, torch: 0, uv: 0, heat: 0, cold: 0, lens: 0 };

  const texture = (filter = gl.LINEAR) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    return t;
  };
  const target = (w, h) => {
    const t = texture();
    gl.texImage2D(gl.TEXTURE_2D, 0, float ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, float ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  };
  const drop = (x) => { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } };
  const upload = (name, source) => {
    gl.bindTexture(gl.TEXTURE_2D, tex[name] ||= texture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(name === 'pace' ? [255, 255, 255, 255] : [0, 0, 0, 255]));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  };
  function build() {
    float = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    prog = {}; tex = {}; levels = []; state = light2d = null;
    for (const name in PASSES) {
      const program = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, PASSES[name]]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`afterglow ${name}: ${gl.getShaderInfoLog(s)}`);
        gl.attachShader(program, s);
      }
      gl.linkProgram(program);
      const u = {};
      for (let i = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(program, i).name; u[n] = gl.getUniformLocation(program, n); }
      prog[name] = { program, u };
    }
    upload('mask', null); setMaps(current); resize(true);
  }
  function pass(name, out, uniforms, textures) {
    const { program, u } = prog[name]; gl.useProgram(program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null);
    gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
    let i = 0;
    for (const n in textures) if (u[n]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, textures[n]); gl.uniform1i(u[n], i++); }
    for (const n in uniforms) if (u[n]) Array.isArray(uniforms[n]) ? gl.uniform2f(u[n], ...uniforms[n]) : gl.uniform1f(u[n], uniforms[n]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const shared = () => ({
    uA: [lamp.px, 1 - lamp.py], uB: [lamp.x, 1 - lamp.y], uSize: [canvas.width, canvas.height], uRad: p.radius,
    uTorch: lamp.torch, uUv: lamp.uv, uHeat: lamp.heat, uCold: lamp.cold, uLens: lamp.lens, uFloor: p.floor, uGain: p.gain,
  });
  // charged = 1 everywhere: the paint was already glowing with the light on, the lamp just hid it
  function fill(value) { for (const s of state) { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clearColor(value, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } wake(); }
  function resize(force) {
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
    const ratio = Math.min(globalThis.devicePixelRatio || 1, 2, Math.sqrt(p.maxPixels / (w * h)));
    const W = Math.max(8, Math.round(w * ratio)), H = Math.max(8, Math.round(h * ratio));
    if (!force && W === canvas.width && H === canvas.height) return;
    canvas.width = W; canvas.height = H;
    for (const l of levels) { drop(l.a); drop(l.b); } levels = [];
    for (let i = 0, a = W >> 1, b = H >> 1; i < 7 && Math.min(a, b) > 3; i++, a >>= 1, b >>= 1) levels.push({ a: target(a, b), b: target(a, b) });
    if (light2d) light2d.forEach(drop);
    { fresh2d = true; const k = Math.min(1, 160 / Math.max(W, H)); light2d = [0, 0].map(() => target(Math.max(8, Math.round(W * k)), Math.max(8, Math.round(H * k)))); }
    // the memory keeps its charge when the window changes size
    if (!state) { const k = Math.min(1, 384 / Math.max(W, H)); state = [0, 0].map(() => target(Math.max(8, Math.round(W * k)), Math.max(8, Math.round(H * k)))); fill(1); }
    wake();
  }
  function setMaps(next) { fresh2d = true; current = { ...current, ...next }; for (const k in MAPS) if (!next || k in next || !tex[MAPS[k]]) upload(MAPS[k], current[k]); wake(); }

  function step(dt) {
    dt = Math.min(dt, .25); elapsed += dt;
    const ease = (v, to, s) => (s <= 0 ? to : v + (to - v) * (1 - Math.exp(-dt / s)));
    room = still || p.fall <= 0 ? +on : on ? Math.min(1, room + dt / .14) : Math.max(0, room - dt / p.fall);
    eye = on ? 0 : still ? 1 : ease(eye, 1, p.eye);
    for (const k of LAMPS) { const v = ease(lamp[k], +(lamp.kind === k), .05); lamp[k] = v < .003 ? 0 : v; }
    // 16-bit targets round tiny steps away: with a tau of minutes the glow would never fade. Save them up
    owed += float ? dt : 0; const spend = owed >= p.tau / 256 ? owed : 0; owed -= spend;
    if (pendingMask) upload('mask', pendingMask.source);
    // below 16-bit targets the smallest steps would be lost, so the memory simply holds
    pass('memory', state[1], { ...shared(), uDt: float ? dt : 0, uDecay: spend, uRoom: room * p.daylight, uTau: p.tau, uPow: p.power, uCharge: p.charge, uExpose: pendingMask ? pendingMask.amount : 0 }, { uState: state[0].t, uMask: tex.mask, uPace: tex.pace });
    pendingMask = null; state.reverse();
  }
  function render() {
    const s = shared(), t = { uGlow: tex.glow, uUvMap: tex.uvMap, uState: state[0].t }, n = levels.length;
    pass('emit', levels[0].a, s, t);
    for (let i = 1; i < n; i++) pass('down', levels[i].a, { uPx: [.5 / levels[i].a.w, .5 / levels[i].a.h] }, { uTex: levels[i - 1].a.t });
    for (let i = n - 2; i >= 0; i--) { const b = levels[i + 1]; pass('up', levels[i].b, { uPx: [1 / b.a.w, 1 / b.a.h] }, { uTex: i === n - 2 ? b.a.t : b.b.t, uAdd: levels[i].a.t }); }
    const cast = !!current.solid && n > 2;
    // the dearest pass. Its result is soft and slow, so every other frame is enough
    if (cast && (beat++ % 2 === 0 || fresh2d)) { fresh2d = false; pass('travel', light2d[0], s, { uTex: levels[1].a.t, uSolid: tex.solid }); pass('smooth4', light2d[1], { uPx: [1 / light2d[0].w, 1 / light2d[0].h] }, { uTex: light2d[0].t }); }
    pass('final', null, { ...s, uRoom: room, uBloom: p.bloom, uSpill: p.spill, uReach: cast ? 2.2 : .6, uEye: .15 + .85 * eye, uNight: p.night, uAmb: p.ambient, uSeed: still ? seed : (elapsed * 60 | 0) % 97, uSun: [p.sun[0], 1 - p.sun[1]] },
      { ...t, uDay: tex.day, uHalo: levels[0].b.t, uWide: cast ? light2d[1].t : levels[Math.min(3, n - 2)].b.t, uLensMap: tex.lensMap });
    lamp.px = lamp.x; lamp.py = lamp.y;
  }
  // The loop sleeps once nothing can change any more: a dark page must not drain the battery
  const settled = () => quiet > (on ? .6 : Math.max(30, p.tau * 12));
  function frame(now) {
    raf = 0; if (!alive || !running) return;
    const dt = last ? (now - last) / 1000 : 1 / 60; last = now;
    quiet = lamp.kind ? 0 : quiet + dt;
    step(dt); render();
    if (!settled()) raf = requestAnimationFrame(frame); else last = 0;
  }
  let running = false;
  function wake() { quiet = 0; if (running && !raf && alive) { last = 0; raf = requestAnimationFrame(frame); } }

  const lost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; alive = false; };
  const back = () => { alive = true; build(); wake(); };
  canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', back);
  build();

  return {
    params: p,
    start() { running = true; wake(); }, stop() { running = false; cancelAnimationFrame(raf); raf = 0; last = 0; },
    set(next) { Object.assign(p, next); wake(); },
    maps: setMaps, resize: () => resize(false),
    light(value) { on = value; wake(); }, get isLit() { return on; }, get asleep() { return running && !raf; },
    // kind: 'torch' charges, 'uv' reveals, 'heat' spends the charge, 'cold' holds it, 'lens' shows the lens map, null lets go
    lamp(kind, x = lamp.x, y = lamp.y) {
      if (kind && !LAMPS.includes(kind)) throw new Error(`afterglow: unknown lamp ${kind}`);
      if (kind && lamp.kind !== kind) { lamp.px = x; lamp.py = y; for (const k of LAMPS) if (k !== kind) lamp[k] = 0; }
      lamp.kind = kind; lamp.x = x; lamp.y = y; wake();
    },
    // a flash through a stencil: white charges, black keeps its shadow
    expose(source, amount = 3) { pendingMask = { source, amount }; wake(); },
    fill, step, render,
    // brightness (0..1) and temperature stored at a point. For tests
    read(x, y) {
      const s = state[0], out = float ? new Float32Array(4) : new Uint8Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
      gl.readPixels(Math.min(s.w - 1, x * s.w | 0), Math.min(s.h - 1, (1 - y) * s.h | 0), 1, 1, gl.RGBA, float ? gl.FLOAT : gl.UNSIGNED_BYTE, out);
      return float ? [out[0], out[1]] : [out[0] / 255, out[1] / 255];
    },
    destroy() { alive = false; running = false; cancelAnimationFrame(raf); canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', back); for (const l of levels) { drop(l.a); drop(l.b); } state.forEach(drop); light2d.forEach(drop); for (const k in tex) gl.deleteTexture(tex[k]); for (const k in prog) gl.deleteProgram(prog[k].program); },
  };
}

// Finger or mouse as the lamp. On touch the lamp sits above the finger, which would hide it otherwise.
// Controls placed over the scene keep their clicks: the pointer is only captured outside them.
export function followPointer(glow, el, { kind = 'uv', lift = 52, hover = true } = {}) {
  const k = () => (typeof kind === 'function' ? kind() : kind);
  const move = (e) => {
    if (glow.isLit) return glow.lamp(null);
    const r = el.getBoundingClientRect();
    glow.lamp(k(), (e.clientX - r.left) / r.width, (e.clientY - r.top - (e.pointerType === 'mouse' ? 0 : lift)) / r.height);
  };
  let down = false; const off = () => { down = false; glow.lamp(null); };
  const on = { pointerdown: (e) => { down = true; if (!e.target.closest?.('button, a, input, label')) try { el.setPointerCapture(e.pointerId); } catch {} move(e); }, pointermove: (e) => { if (down || (hover && e.pointerType === 'mouse')) move(e); }, pointerup: (e) => { if (e.pointerType === 'mouse' && hover) down = false; else off(); }, pointercancel: off, pointerleave: off };
  for (const n in on) el.addEventListener(n, on[n]);
  return () => { for (const n in on) el.removeEventListener(n, on[n]); glow.lamp(null); };
}

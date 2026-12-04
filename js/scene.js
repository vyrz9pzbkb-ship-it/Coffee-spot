/* =====================================================================
   Procedural 3D coffee scene (three.js)
   Cup + saucer + crema surface + steam particles + coffee beans
   + a pastel de nata. Camera is driven by a plain `state` object that
   main.js animates with GSAP ScrollTrigger.
   ===================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

/* Camera keyframes.
   c* = camera position, t* = look-at target.
   shift = horizontal view offset on wide screens (fraction of width):
           negative pushes the cup to the right, positive to the left.
   lift  = vertical view offset on portrait screens (fraction of height):
           positive moves the cup up, leaving room for text below. */
export const KEYS = {
  // Wide "showroom" shot: small cup on a mirror floor in front of the glowing horizon
  hero:  { cx: 0.0,  cy: 1.05, cz: 7.8, tx: 0.0,  ty: 0.6,  tz: 0.0, shift: -0.17, lift: 0.12,  nata: 0, warm: 1.0,  spin: 0,   glow: 1.0 },
  // Looking down into the crema
  aroma: { cx: 0.35, cy: 3.5,  cz: 2.5, tx: 0.0,  ty: 0.8,  tz: 0.0, shift: -0.2,  lift: 0.2,   nata: 0, warm: 1.1,  spin: 0.5, glow: 0.8 },
  // Low side angle, the pastel de nata joins the cup
  nata:  { cx: 3.3,  cy: 0.95, cz: 3.6, tx: 0.8,  ty: 0.4,  tz: 0.3, shift: -0.18, lift: 0.2,   nata: 1, warm: 1.2,  spin: 1.1, glow: 1.15 },
  // Slow wide orbit
  casa:  { cx: -4.6, cy: 2.2,  cz: 5.8, tx: 0.4,  ty: 0.5,  tz: 0.1, shift: -0.15, lift: 0.18,  nata: 1, warm: 1.3,  spin: 1.7, glow: 1.3 },
  cta:   { cx: 0.0,  cy: 1.3,  cz: 9.0, tx: 0.4,  ty: 1.3,  tz: 0.0, shift: 0.0,   lift: -0.02, nata: 1, warm: 1.25, spin: 2.4, glow: 1.4 },
};

const GLSL_NOISE = /* glsl */`
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i+vec2(1.,0.)), c = hash(i+vec2(0.,1.)), d = hash(i+vec2(1.,1.));
    vec2 u = f*f*(3.-2.*f);
    return mix(a,b,u.x) + (c-a)*u.y*(1.-u.x) + (d-b)*u.x*u.y;
  }
  float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.03; a *= .5; } return v; }
`;

function radialTexture(inner, outer, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, inner);
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- Cup ---------- */
const CUP = { base: 0.04, height: 1.0, wall: 0.04 };
function outerR(t) { return 0.35 + 0.27 * Math.pow(Math.sin(t * Math.PI / 2), 1.15); }

function buildCup(ceramic) {
  const pts = [];
  const b = CUP.base;
  pts.push(new THREE.Vector2(0.0, b));
  pts.push(new THREE.Vector2(0.29, b));
  pts.push(new THREE.Vector2(0.32, b + 0.012));
  pts.push(new THREE.Vector2(0.335, b + 0.05));
  const N = 28;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    pts.push(new THREE.Vector2(outerR(t), b + 0.06 + t * (CUP.height - 0.06)));
  }
  const top = b + CUP.height;
  pts.push(new THREE.Vector2(outerR(1) - 0.008, top + 0.012));
  pts.push(new THREE.Vector2(outerR(1) - CUP.wall + 0.006, top + 0.008));
  for (let i = N; i >= 4; i--) {
    const t = i / N;
    pts.push(new THREE.Vector2(outerR(t) - CUP.wall, b + 0.06 + t * (CUP.height - 0.06)));
  }
  pts.push(new THREE.Vector2(0.0, b + 0.16));

  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), ceramic);
  group.add(body);

  // Handle: half torus on the +x side
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 18, 48, Math.PI), ceramic);
  handle.rotation.z = -Math.PI / 2;
  handle.scale.set(1, 1.08, 1);
  handle.position.set(0.56, b + 0.56, 0);
  group.add(handle);

  return group;
}

function buildSaucer(ceramic) {
  const p = [
    [0, 0.045], [0.4, 0.045], [0.45, 0.055], [0.75, 0.095], [0.98, 0.16], [1.03, 0.175],
    [1.06, 0.165], [1.03, 0.14], [0.78, 0.07], [0.52, 0.025], [0.46, 0.0], [0, 0.0],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.Mesh(new THREE.LatheGeometry(p, 96), ceramic);
}

function buildCrema() {
  const t = 0.86;
  const r = outerR(t) - CUP.wall - 0.002;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main(){ vUv = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; varying vec2 vUv;
      ${GLSL_NOISE}
      void main(){
        float r = length(vUv);
        float a = atan(vUv.y, vUv.x) + r*2.6 + uTime*.06;
        vec2 p = vec2(cos(a), sin(a))*r;
        float n = fbm(p*3.2 + vec2(uTime*.05, -uTime*.03));
        float swirl = fbm(p*7. - uTime*.04);
        vec3 dark = vec3(.16,.07,.03);
        vec3 crema = vec3(.62,.36,.16);
        vec3 light = vec3(.85,.62,.38);
        vec3 col = mix(dark, crema, smoothstep(.15,.75,r + n*.35));
        col = mix(col, light, smoothstep(.55,.85,swirl)*.55*(1.-smoothstep(.85,1.,r)));
        col *= mix(1., .45, smoothstep(.82,1.,r));
        col += vec3(1.,.85,.6)*.22*smoothstep(.35,0.,length(vUv-vec2(-.35,.35)));
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = CUP.base + 0.06 + t * (CUP.height - 0.06);
  return m;
}

/* ---------- Steam ---------- */
function buildSteam(count, pixelRatio) {
  const geo = new THREE.BufferGeometry();
  const seeds = new Float32Array(count);
  const offs = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seeds[i] = Math.random();
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 0.32;
    offs[i * 3] = Math.cos(a) * r;
    offs[i * 3 + 1] = 0;
    offs[i * 3 + 2] = Math.sin(a) * r;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(offs, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPR: { value: pixelRatio },
      uSize: { value: 520 },
      uColor: { value: new THREE.Color('#f3e4cc') },
      uAlpha: { value: 1 },
    },
    vertexShader: /* glsl */`
      uniform float uTime, uPR, uSize; attribute float aSeed; varying float vA;
      void main(){
        float life = fract(uTime*.11 + aSeed);
        vec3 p = position;
        float s = aSeed*40.;
        p.y += 1.08 + life*1.9;
        p.x *= 1. - life*.4;
        p.z *= 1. - life*.4;
        p.x += sin(life*5. + s + uTime*.5)*.22*life + life*.15;
        p.z += cos(life*4. + s*1.3 + uTime*.4)*.18*life;
        vec4 mv = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*mv;
        gl_PointSize = min(uSize*uPR*(.3 + life*1.2)/-mv.z, 140.*uPR);
        vA = smoothstep(0.,.18,life)*(1.-smoothstep(.45,1.,life));
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uAlpha; varying float vA;
      void main(){
        float d = length(gl_PointCoord-.5);
        float a = smoothstep(.5,0.,d);
        gl_FragColor = vec4(uColor, a*a*a*vA*.07*uAlpha);
      }`,
  });
  return new THREE.Points(geo, mat);
}

/* ---------- Studio backdrop: a curved wall with a glowing warm horizon ---------- */
function buildBackdrop() {
  const geo = new THREE.CylinderGeometry(11, 11, 10, 96, 1, true);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uGlow: { value: 1 }, uTime: { value: 0 } },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      uniform float uGlow, uTime; varying vec2 vUv;
      void main(){
        // wall spans y = -1 .. 9; horizon sits around y = 1.1
        float y = vUv.y*10. - 1.;
        float d = y - 1.1;
        float core = exp(-d*d*9.);                    // thin bright line
        float band = exp(-d*d*.9) * smoothstep(-1.2, .4, d); // wide warm glow, mostly above the line
        float above = exp(-max(d,0.)*.55) * step(0., d) * .35;
        // soft vertical "light panels" so the orbit has something to read
        float panels = .75 + .25*sin(vUv.x*6.2831*3. + .6);
        vec3 amber = vec3(.86,.42,.12);
        vec3 cream = vec3(1.,.86,.62);
        vec3 col = amber*band*1.1*panels + cream*core*1.4 + amber*above*.5*panels;
        col *= uGlow;
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.y = 4;
  return m;
}

/* ---------- Pastel de nata ---------- */
function buildNata() {
  const group = new THREE.Group();
  const h = 0.17;
  const shellGeo = new THREE.CylinderGeometry(0.36, 0.27, h, 72, 3, false);
  const pos = shellGeo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const rr = Math.hypot(v.x, v.z);
    if (rr > 0.2) {
      const ang = Math.atan2(v.z, v.x);
      const k = 1 + 0.035 * Math.sin(ang * 18);
      v.x *= k; v.z *= k;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  shellGeo.computeVertexNormals();
  const shell = new THREE.Mesh(shellGeo, new THREE.MeshStandardMaterial({ color: '#c98b45', roughness: 0.62, envMapIntensity: 0.7 }));
  shell.position.y = h / 2;
  group.add(shell);

  const custard = new THREE.Mesh(
    new THREE.CircleGeometry(0.33, 64),
    new THREE.ShaderMaterial({
      vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: /* glsl */`
        varying vec2 vUv;
        ${GLSL_NOISE}
        void main(){
          float r = length(vUv);
          float n = fbm(vUv*3.5 + 7.);
          float spots = smoothstep(.56,.72, fbm(vUv*5. + 2.) + r*.18);
          vec3 cust = mix(vec3(.95,.74,.32), vec3(.86,.55,.2), n);
          vec3 burnt = vec3(.22,.1,.04);
          vec3 col = mix(cust, burnt, spots*.9);
          col *= mix(1., .7, smoothstep(.85,1.,r));
          gl_FragColor = vec4(col*.85, 1.);
        }`,
    })
  );
  custard.rotation.x = -Math.PI / 2;
  custard.position.y = h + 0.002;
  group.add(custard);
  return group;
}

/* =====================================================================
   createScene
   ===================================================================== */
export function createScene(canvas, { mobile = false, reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  const pr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75);
  renderer.setPixelRatio(pr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  // Lights: warm key, amber rim, soft fill
  const key = new THREE.SpotLight('#ffd3a1', 90, 0, 0.55, 0.9, 2);
  key.position.set(2.6, 5.2, 3.2);
  key.target.position.set(0, 0.4, 0);
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#d9893a', 2.4);
  rim.position.set(-3, 2.2, -4);
  scene.add(rim);
  const fill = new THREE.DirectionalLight('#f1e2c8', 0.35);
  fill.position.set(-4, 1, 3);
  scene.add(fill);

  const ceramic = new THREE.MeshPhysicalMaterial({
    color: '#efe4d3', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12,
    envMapIntensity: 0.55, side: THREE.DoubleSide,
  });

  const world = new THREE.Group();
  scene.add(world);

  const cupGroup = new THREE.Group();
  const cup = buildCup(ceramic);
  cup.position.y = 0.045;
  const crema = buildCrema();
  crema.position.y += 0.045;
  const steam = buildSteam(mobile ? 60 : 160, pr);
  steam.position.y = 0.045;
  cupGroup.add(cup, crema, steam);
  cupGroup.rotation.y = -0.5;
  world.add(buildSaucer(ceramic), cupGroup);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 4.2),
    new THREE.MeshBasicMaterial({ map: radialTexture('rgba(0,0,0,0.75)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.001;
  world.add(shadow);

  const nata = buildNata();
  nata.position.set(1.55, 0, 0.55);
  nata.rotation.y = 0.4;
  const nataShadow = shadow.clone();
  nataShadow.scale.setScalar(0.32);
  nataShadow.position.set(1.55, 0.001, 0.55);
  world.add(nata, nataShadow);

  // Mirror floor (the Porsche-showroom look) + darkening vignette on top of it
  const floor = new Reflector(new THREE.CircleGeometry(12, 64), {
    textureWidth: Math.round(window.innerWidth * pr * (mobile ? 0.5 : 0.8)),
    textureHeight: Math.round(window.innerHeight * pr * (mobile ? 0.5 : 0.8)),
    color: 0x8a8a8a,
  });
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.002;
  scene.add(floor);
  const floorDim = new THREE.Mesh(
    new THREE.CircleGeometry(12, 64),
    new THREE.MeshBasicMaterial({ map: radialTexture('rgba(0,0,0,0.45)', 'rgba(0,0,0,1)', 512), transparent: true, depthWrite: false })
  );
  floorDim.rotation.x = -Math.PI / 2;
  floorDim.position.y = -0.001;
  scene.add(floorDim);

  const backdrop = buildBackdrop();
  scene.add(backdrop);

  /* ---------- state driven by GSAP ---------- */
  const state = { ...KEYS.hero };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const lookTarget = new THREE.Vector3();
  let width = 1, height = 1, portrait = false;
  let active = true;
  let raf = 0;
  const clock = new THREE.Clock();

  function resize() {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    portrait = width / height < 0.85;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = portrait ? 42 : 32;
    camera.updateProjectionMatrix();
  }

  function apply(time) {
    // Pointer parallax (desktop only)
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;

    const dist = portrait ? 1.4 : 1;
    camera.position.set(
      state.tx + (state.cx - state.tx) * dist + pointer.sx * 0.25,
      state.ty + (state.cy - state.ty) * dist + pointer.sy * 0.15,
      state.tz + (state.cz - state.tz) * dist
    );
    lookTarget.set(state.tx, state.ty, state.tz);
    camera.lookAt(lookTarget);

    // Framing: side offset on wide screens, vertical lift (fraction of height) on portrait screens
    if (portrait) camera.setViewOffset(width, height, 0, height * state.lift, width, height);
    else camera.setViewOffset(width, height, width * state.shift, 0, width, height);

    key.intensity = 90 * state.warm;
    rim.intensity = 2.4 * state.warm;

    world.rotation.y = state.spin * 0.35;

    backdrop.material.uniforms.uGlow.value = state.glow;

    nata.visible = nataShadow.visible = state.nata > 0.01;
    nata.scale.setScalar(Math.max(state.nata, 0.0001));
    nataShadow.material.opacity = state.nata;

    crema.material.uniforms.uTime.value = time;
    steam.material.uniforms.uTime.value = time;
  }

  function frame() {
    raf = 0;
    if (!active || document.hidden) return;
    apply(clock.getElapsedTime());
    renderer.render(scene, camera);
    if (!reducedMotion) raf = requestAnimationFrame(frame);
  }

  function renderOnce() {
    apply(reducedMotion ? 4 : clock.getElapsedTime());
    renderer.render(scene, camera);
  }

  function start() {
    if (reducedMotion) { renderOnce(); return; }
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function setActive(v) {
    if (v === active) return;
    active = v;
    if (active) start();
  }

  window.addEventListener('resize', () => { resize(); if (reducedMotion) renderOnce(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  if (!mobile && !reducedMotion) {
    window.addEventListener('pointermove', (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    }, { passive: true });
  }

  resize();
  // Compile shaders up front, then draw the first frame
  renderer.compile(scene, camera);
  renderOnce();

  return { state, start, setActive, renderOnce, renderer };
}

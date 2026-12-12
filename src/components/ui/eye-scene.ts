import {
  Color,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

// The I.R.I.S. hero eye (docs/REDESIGN_PLAN.md §5, "Hero"): a stylised glossy eyeball whose teal, fibrous
// iris is drawn in a shader (no model or texture files), lids drawn in screen space so they stay put while
// the eyeball turns, and a drifting teal mist behind it. Colours come from the design tokens at runtime.
// This module (and three.js) is loaded on demand, never in the first download.
// Token colours are converted to linear light by three; <colorspace_fragment> converts back on output, so the
// rendered teal matches the design tokens exactly.

export type EyeColors = {
  /** surface-100 (dark): the darkness the eye opens from */
  bg: string;
  /** surface-200 (dark): sclera */
  sclera: string;
  /** accent (dark): iris fibres, rim light, mist */
  accent: string;
  /** ink (dark): specular highlight */
  light: string;
};

export type EyeLayout = {
  /** Eye centre as a fraction of the canvas (0..1 from left / top). */
  cx: number;
  cy: number;
  /** Eye radius as a fraction of the canvas height. */
  r: number;
  /** Brightness multiplier (lower behind text on phones). */
  dim: number;
};

export interface EyeScene {
  /** 0 = lids closed (darkness), 1 = open. */
  setOpen(v: number): void;
  /** 0..1 mist strength. */
  setMist(v: number): void;
  /** Where the eye should look, -1..1 in each axis (screen space, +y = up). null = drift on its own. */
  setLook(target: { x: number; y: number } | null): void;
  /** Draw a single frame (used for reduced motion). */
  renderOnce(): void;
  start(): void;
  stop(): void;
  dispose(): void;
}

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
`;

const EYE_VERT = /* glsl */ `
  varying vec3 vObj;
  varying vec3 vNormalV;
  varying vec3 vViewPos;
  void main() {
    vObj = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = mv.xyz;
    vNormalV = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mv;
  }
`;

const EYE_FRAG = /* glsl */ `
  uniform float uTime, uOpen, uDim, uRadius, uDilate;
  uniform vec3 uAccent, uSclera, uBg, uLight, uCenterV;
  varying vec3 vObj;
  varying vec3 vNormalV;
  varying vec3 vViewPos;
  ${NOISE}
  void main() {
    vec3 n = normalize(vObj);
    float front = step(0.0, n.z);
    float r = mix(2.0, length(n.xy), front);   // distance from the iris centre (+z pole)
    float ang = atan(n.y, n.x);

    float irisR = 0.47;
    float pupilR = 0.16 + 0.035 * uDilate;

    // sclera: deep teal, faint texture
    vec3 col = uSclera * (0.8 + 0.25 * fbm(n.xy * 3.5 + 7.0));

    // iris: radial fibres + crypts, brighter collarette around the pupil
    float fib = fbm(vec2(ang * 7.0, r * 16.0 - uTime * 0.04));
    float streak = 0.5 + 0.5 * sin(ang * 96.0 + fib * 7.0);
    vec3 irisCol = mix(uSclera, uAccent, 0.3 + 0.7 * fib);
    irisCol *= 0.7 + 0.45 * streak;
    irisCol += uAccent * 0.45 * smoothstep(pupilR + 0.13, pupilR + 0.01, r);
    float limbal = smoothstep(irisR - 0.09, irisR, r);
    irisCol = mix(irisCol, uBg, limbal * 0.75);
    float irisMask = smoothstep(irisR + 0.01, irisR - 0.01, r);
    col = mix(col, irisCol, irisMask);

    // pupil: the background tone, darker (never pure black)
    float pupil = smoothstep(pupilR + 0.006, pupilR - 0.006, r);
    col = mix(col, uBg * 0.55, pupil);

    // light: soft key, gloss highlight, teal rim
    vec3 N = normalize(vNormalV);
    vec3 V = normalize(-vViewPos);
    vec3 L = normalize(vec3(-0.45, 0.55, 0.8));
    float diff = 0.5 + 0.5 * max(dot(N, L), 0.0);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 120.0);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.6);
    col = col * diff;
    col += mix(uAccent, uLight, 0.55) * spec * 0.6;
    col += uAccent * fres * 0.55;
    col *= uDim;

    // lids, in view space so they stay still while the eyeball turns
    vec2 lp = (vViewPos.xy - uCenterV.xy) / uRadius;
    float opening = uOpen * 0.6 * pow(max(1.0 - lp.x * lp.x, 0.0), 0.85);
    float d = abs(lp.y) - opening;
    float lid = smoothstep(-0.012, 0.012, d);
    col *= mix(1.0, 0.45, smoothstep(-0.16, 0.0, d)); // shadow under the lid edge
    float lash = smoothstep(0.035, 0.0, abs(d)) * step(0.001, uOpen);
    // Under the lids the eyeball is transparent, so the mist behind flows around the opening (no visible disc).
    vec3 outCol = col + uAccent * lash * 0.35 * uDim;
    float alpha = max(1.0 - lid, lash * 0.6);
    gl_FragColor = vec4(outCol, alpha);
    #include <colorspace_fragment>
  }
`;

const MIST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const MIST_FRAG = /* glsl */ `
  uniform float uTime, uMist, uAspect, uEyeR;
  uniform vec2 uEye;
  uniform vec3 uAccent;
  varying vec2 vUv;
  ${NOISE}
  void main() {
    vec2 p = vec2(vUv.x * uAspect, vUv.y) * 2.2;
    float n = fbm(p + vec2(uTime * 0.018, uTime * 0.007));
    n += 0.55 * fbm(p * 2.1 - vec2(uTime * 0.026, -uTime * 0.012));
    float mist = smoothstep(0.62, 1.25, n) * 0.32;
    vec2 e = vec2((vUv.x - uEye.x) * uAspect, vUv.y - uEye.y);
    float halo = exp(-dot(e, e) / (uEyeR * uEyeR * 1.6)) * 0.22;
    gl_FragColor = vec4(uAccent, (mist + halo) * uMist);
    #include <colorspace_fragment>
  }
`;

export function createEyeScene(
  container: HTMLElement,
  colors: EyeColors,
  layoutFor: (w: number, h: number) => EyeLayout,
  /** transparent: no background fill, so the eye sits on the page (the six-features orbit uses this). */
  options: { transparent?: boolean } = {},
): EyeScene | null {
  const transparent = !!options.transparent;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: transparent, powerPreference: "high-performance" });
  } catch {
    return null; // no WebGL: the hero keeps its dark background and text
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(new Color(colors.bg), transparent ? 0 : 1);
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%";
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const eyeUniforms = {
    uTime: { value: 0 },
    uOpen: { value: 0 },
    uDim: { value: 1 },
    uRadius: { value: 1 },
    uDilate: { value: 0 },
    uAccent: { value: new Color(colors.accent) },
    uSclera: { value: new Color(colors.sclera) },
    uBg: { value: new Color(colors.bg) },
    uLight: { value: new Color(colors.light) },
    uCenterV: { value: new Vector3() },
  };
  const eye = new Mesh(
    new SphereGeometry(1, 96, 96),
    new ShaderMaterial({
      uniforms: eyeUniforms,
      vertexShader: EYE_VERT,
      fragmentShader: EYE_FRAG,
      transparent: true,
    }),
  );
  eye.renderOrder = 1; // after the mist, so the lid areas blend over it
  scene.add(eye);

  const mistUniforms = {
    uTime: { value: 0 },
    uMist: { value: 0 },
    uAspect: { value: 1 },
    uEyeR: { value: 0.3 },
    uEye: { value: new Vector2(0.5, 0.5) },
    uAccent: { value: new Color(colors.accent) },
  };
  const mist = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      uniforms: mistUniforms,
      vertexShader: MIST_VERT,
      fragmentShader: MIST_FRAG,
      transparent: true,
      depthWrite: false,
    }),
  );
  const MIST_Z = -4;
  mist.position.z = MIST_Z;
  mist.renderOrder = -1;
  scene.add(mist);

  const viewHeightAt = (z: number) => 2 * Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - z);

  let width = 1;
  let height = 1;
  const layout = () => {
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    const L = layoutFor(width, height);
    const H = viewHeightAt(0);
    const W = H * camera.aspect;
    const radius = L.r * H;
    eye.scale.setScalar(radius);
    eye.position.set((L.cx - 0.5) * W, (0.5 - L.cy) * H, 0);
    eyeUniforms.uRadius.value = radius;
    eyeUniforms.uCenterV.value.set(eye.position.x, eye.position.y, eye.position.z - camera.position.z);
    eyeUniforms.uDim.value = L.dim;

    const mh = viewHeightAt(MIST_Z) * 1.02;
    mist.scale.set(mh * camera.aspect, mh, 1);
    mistUniforms.uAspect.value = camera.aspect;
    mistUniforms.uEye.value.set(L.cx, 1 - L.cy);
    mistUniforms.uEyeR.value = L.r * 1.25;
  };
  layout();
  const resizeObserver = new ResizeObserver(layout);
  resizeObserver.observe(container);

  // Look direction: smoothed toward the target; drifts slowly when there is no pointer.
  let target: { x: number; y: number } | null = null;
  const look = { x: 0, y: 0 };
  let open = 0;
  let nextBlink = 4 + Math.random() * 5;
  let blinkStart = -1;

  let raf = 0;
  let last = performance.now();
  let time = 0;
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;

    const t = target ?? { x: Math.sin(time * 0.31) * 0.55, y: Math.sin(time * 0.23 + 1.3) * 0.35 };
    const k = 1 - Math.exp(-dt * (target ? 7 : 1.6));
    look.x += (t.x - look.x) * k;
    look.y += (t.y - look.y) * k;
    eye.rotation.y = look.x * 0.5;
    eye.rotation.x = -look.y * 0.38;

    // gentle blink every few seconds once open (250ms down and up)
    let blink = 1;
    if (open > 0.99) {
      if (blinkStart < 0 && time > nextBlink) blinkStart = time;
      if (blinkStart >= 0) {
        const p = (time - blinkStart) / 0.25;
        blink = p < 1 ? Math.abs(Math.cos(p * Math.PI)) * 0.92 + 0.08 : 1;
        if (p >= 1) {
          blinkStart = -1;
          nextBlink = time + 5 + Math.random() * 6;
        }
      }
    }
    eyeUniforms.uOpen.value = open * blink;
    eyeUniforms.uDilate.value = 0.5 + 0.5 * Math.sin(time * 0.6);
    eyeUniforms.uTime.value = time;
    mistUniforms.uTime.value = time;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };

  return {
    setOpen(v) {
      open = v;
      eyeUniforms.uOpen.value = v;
    },
    setMist(v) {
      mistUniforms.uMist.value = v;
    },
    setLook(v) {
      target = v;
    },
    renderOnce() {
      eyeUniforms.uOpen.value = open;
      renderer.render(scene, camera);
    },
    start() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    dispose() {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      eye.geometry.dispose();
      (eye.material as ShaderMaterial).dispose();
      mist.geometry.dispose();
      (mist.material as ShaderMaterial).dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

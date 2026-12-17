// Scroll-driven varsity jacket film (shop page): seven camera shots over the ring, played by the page
// scroll, plus a 360° explore mode. Same world as the product-page viewer (world.ts).
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { J, buildPost, buildWorld, createRenderer, isLiteDevice, type LightLevels } from "./world";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = {
  io: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  sine: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
};
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.clone().lerp(b, t);
const bez = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, t: number) =>
  a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * (1 - t) * t).addScaledVector(c, t * t);
const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
// points on the jacket (pivot-local, jacket facing +z)
const P = { chest: V(0.12, 0.14, 0.11), shoulder: V(0.22, 0.27, 0.03), cuff: V(0.44, -0.16, 0.04) };

interface ShotFrame {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  focus: "look" | null;
  ap: number;
  rot: number;
  lv?: LightLevels;
  flash?: number;
}
interface Shot {
  dur: number;
  local?: boolean; // pos/look are in the jacket's frame
  open?: boolean;
  title?: number; // shot progress after which the title shows
  f(p: number, t: number, aspect: number): ShotFrame;
}

const SHOTS: Shot[] = [
  // 1. lights on: silhouette behind the top rope, fixtures switch on, push in
  { dur: 5.5, f(p, t) {
      const e = ease.out(p);
      return { pos: lerpV(V(-2.5, 0.72, 4.6), V(-1.35, 1.2, 2.85), e), look: lerpV(V(0, 1.45, 0), V(0, 1.62, 0), e), fov: 30, focus: null, ap: 0.006, rot: 0.75 - 0.5 * e,
        lv: { rim: ramp(t, 0.25, 0.45), over: ramp(t, 1.4, 1.6), top: ramp(t, 2.2, 3.4), key: ramp(t, 2.0, 3.6), fill: ramp(t, 2.5, 4), fix: t, sw: 0 } };
  } },
  // 2. orbit
  { dur: 6, f(p, t) {
      const e = ease.io(p), a = THREE.MathUtils.degToRad(25 + 215 * e), r = 2.35 - 0.35 * e;
      return { pos: V(Math.sin(a) * r, 1.05 + 1.1 * ease.sine(p), Math.cos(a) * r), look: V(0, 1.6 + 0.05 * e, 0), fov: 34, focus: null, ap: 0.003, rot: 0.3 - 0.9 * e, lv: { sw: 1, swPhase: t } };
  } },
  // 3. chest embroidery macro
  { dur: 5, local: true, f(p) {
      const e = ease.io(p);
      return { pos: lerpV(V(0.55, 0.0, 0.5), V(0.02, 0.17, 0.56), e), look: lerpV(V(0.22, 0.1, 0.1), V(0.04, 0.14, 0.11), e), fov: 26, focus: "look", ap: 0.012, rot: -0.12 + 0.2 * e, lv: { sw: 0.4, swPhase: p * 3 } };
  } },
  // 4. spin to the back patch
  { dur: 6, f(p, t) {
      const s = ease.io(clamp01(p / 0.6));
      return { pos: bez(V(1.0, 0.95, 2.5), V(0.7, 1.4, 2.1), V(0.0, 1.72, 1.7), ease.out(p)), look: lerpV(V(0, 1.6, 0), V(0, 1.62, 0.1), ease.out(p)), fov: 34, focus: null, ap: 0.004,
        rot: Math.PI * s, flash: Math.max(0, 1 - Math.abs(p - 0.6) * 14) * 0.05, lv: { sw: 0.7, swPhase: t * 0.6 } };
  } },
  // 5. along the sleeve to the cuff
  { dur: 4.5, local: true, f(p) {
      const e = ease.sine(p);
      return { pos: lerpV(V(0.95, 0.5, 0.75), V(1.15, -0.32, 0.62), e), look: lerpV(P.shoulder, P.cuff, e), fov: 30, focus: "look", ap: 0.009, rot: 0.25, lv: { sw: 0.3, swPhase: p } };
  } },
  // 6. worn open over a white tee
  { dur: 6, open: true, f(p, t) {
      const e = ease.io(p), a = THREE.MathUtils.degToRad(-28 + 40 * e), r = 2.3 - 1.05 * e;
      return { pos: V(Math.sin(a) * r, 1.32 + 0.3 * e, Math.cos(a) * r), look: lerpV(V(0, 1.5, 0), V(0, 1.58, 0.08), e), fov: 30 - 4 * e, focus: null, ap: 0.005, rot: 0.32 - 0.38 * e, lv: { sw: 0.5, swPhase: t * 0.4 } };
  } },
  // 7. hero: low behind the ropes, rises to eye level as the jacket turns to face us
  { dur: 8, title: 0.55, f(p, t, aspect) {
      const e = ease.io(clamp01(p / 0.8)), sx = aspect > 1 ? 0.42 : 0;
      return { pos: bez(V(-1.7, 0.85, 4.3), V(-0.5, 1.15, 4.1), V(sx, 1.78, 3.3), e), look: lerpV(V(-0.1, 1.5, 0), V(sx, 1.6, 0), ease.out(clamp01(p / 0.8))),
        fov: 34 - 4 * e, focus: null, ap: 0.0035, rot: -0.75 * (1 - e) + 0.02 * Math.sin(t), lv: { sw: 1, swPhase: t * 0.5 } };
  } },
];
const starts: number[] = [];
let acc = 0;
for (const s of SHOTS) {
  starts.push(acc);
  acc += s.dur;
}
const TOTAL = acc;
const T0 = 0.6; // top of the section: the jacket is already in silhouette
function locate(t: number): [number, number] {
  let i = SHOTS.length - 1;
  while (i > 0 && t < starts[i]) i--;
  return [i, t - starts[i]];
}

export interface FilmOptions {
  base: string;
  onReady?: () => void;
  /** Called when the end title should show / hide. */
  onTitle?: (show: boolean) => void;
}

export function createJacketFilm(canvas: HTMLCanvasElement, { base, onReady, onTitle }: FilmOptions) {
  const lite = isLiteDevice();
  const renderer = createRenderer(canvas, lite);
  const world = buildWorld(renderer, { base, lite, open: true });
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 120);
  const UP = V(0, 1, 0);

  let glide: THREE.Vector3 | null = null; // camera destination when entering 360°
  const controls = new OrbitControls(camera, canvas);
  controls.enabled = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = 1.0;
  controls.maxDistance = 4.5;
  controls.minPolarAngle = 0.6;
  controls.maxPolarAngle = 1.85;
  controls.rotateSpeed = 0.7;
  controls.autoRotateSpeed = 0.7;
  controls.addEventListener("start", () => {
    controls.autoRotate = false;
    glide = null; // the visitor takes over: stop the framing glide so it never fights the drag
  });

  let post: Awaited<ReturnType<typeof buildPost>> | null = null;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    post?.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ---------------------------------------------------------------- film state
  let target = 0; // 0..1 from the page scroll
  let tl = T0; // eased timeline (s)
  let lastShot = -1, flash = 0, titleShown = false, explore = false, jacketRot = 0;
  const mouse = new THREE.Vector2(), mouseS = new THREE.Vector2();
  const onMove = (e: PointerEvent) => mouse.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
  addEventListener("pointermove", onMove);

  function applyShot(dt: number) {
    const tgt = T0 + (TOTAL - T0 - 0.001) * clamp01(target);
    const [ti] = locate(tgt), [ci] = locate(tl);
    // ease toward the scroll position, but never glide across a cut (snap when jumping shots)
    tl = Math.abs(ti - ci) > 1 ? tgt : tl + (tgt - tl) * (1 - Math.exp(-dt * 6));
    const [i, st] = locate(tl);
    const S = SHOTS[i], p = clamp01(st / S.dur), r = S.f(p, st, camera.aspect);
    if (i !== lastShot) {
      if (lastShot !== -1) flash = 0.07;
      lastShot = i;
    }
    const show = !!S.title && p > S.title;
    if (show !== titleShown) onTitle?.((titleShown = show));
    jacketRot = r.rot;
    world.pivot.rotation.y = jacketRot;
    world.showOpen(!!S.open);
    let pos = r.pos, look = r.look;
    if (S.local) {
      pos = pos.clone().applyAxisAngle(UP, jacketRot).add(world.pivot.position);
      look = look.clone().applyAxisAngle(UP, jacketRot).add(world.pivot.position);
    }
    mouseS.lerp(mouse, 0.04);
    const right = V(1, 0, 0).applyQuaternion(camera.quaternion);
    pos = pos.clone().addScaledVector(right, mouseS.x * -0.08).addScaledVector(UP, mouseS.y * 0.05);
    camera.position.copy(pos);
    camera.lookAt(look);
    // portrait screens keep ~62% of the 16:9 horizontal field so the jacket stays whole
    camera.fov = camera.aspect >= 1 ? r.fov : THREE.MathUtils.radToDeg(2 * Math.atan((Math.tan(THREE.MathUtils.degToRad(r.fov) / 2) * (16 / 9) * 0.62) / camera.aspect));
    camera.updateProjectionMatrix();
    if (post?.bokeh) {
      const u = post.bokeh.uniforms as Record<string, THREE.IUniform>;
      u.focus.value = r.focus === "look" ? pos.distanceTo(look) : pos.distanceTo(world.pivot.position);
      u.aperture.value = r.ap;
    }
    flash = Math.max(flash, r.flash ?? 0);
    world.setLights(r.lv ?? {}, st);
  }

  // ---------------------------------------------------------------- loop (only while on screen)
  const clock = new THREE.Clock();
  let t = 0, running = false, loaded = false, disposed = false, visible = false;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;
    if (explore) {
      if (glide) {
        camera.position.lerp(glide, 1 - Math.exp(-dt * 4));
        if (camera.position.distanceTo(glide) < 0.01) glide = null;
      }
      controls.update(dt);
      if (post?.bokeh) {
        const u = post.bokeh.uniforms as Record<string, THREE.IUniform>;
        u.focus.value = camera.position.distanceTo(controls.target);
        u.aperture.value = 0.002;
      }
    } else applyShot(dt);
    world.update(t);
    flash *= 0.86;
    if (post) {
      post.grade.uniforms.uFlash.value = flash;
      post.grade.uniforms.uTime.value = t;
      post.composer.render();
    }
  }
  function sync() {
    const on = loaded && !!post && visible && !document.hidden && !disposed;
    if (on === running) return;
    running = on;
    clock.getDelta();
    renderer.setAnimationLoop(on ? frame : null);
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  });
  io.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  buildPost(renderer, world.scene, camera, [world.fx, world.bokehDots], { lite, dof: true }).then((p) => {
    if (disposed) return p.composer.dispose();
    post = p;
    resize();
    finish();
  });
  world.manager.onLoad = () => {
    loaded = true;
    finish();
  };
  function finish() {
    if (!loaded || !post || disposed) return;
    applyShot(1);
    world.update(0);
    post.composer.render();
    sync();
    onReady?.();
  }

  return {
    /** Scroll progress through the section, 0..1. */
    setProgress(p: number) {
      target = p;
    },
    /** 360° explore mode: orbit the closed jacket under full light; off = back to the film. */
    setExplore(on: boolean) {
      explore = on;
      controls.enabled = on;
      if (on) {
        world.showOpen(false);
        world.setLights({}, t);
        world.pivot.rotation.y = 0;
        controls.target.copy(J);
        // glide back to a full-jacket framing, keeping the current viewing side
        const dir = camera.position.clone().sub(J);
        dir.y = THREE.MathUtils.clamp(dir.y, -0.2, 0.6);
        glide = J.clone().add(dir.setLength(camera.aspect >= 1 ? 2.7 : 3.1));
        controls.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
        controls.update();
        if (titleShown) onTitle?.((titleShown = false));
      } else {
        glide = null;
        lastShot = -1;
      }
    },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      io.disconnect();
      ro.disconnect();
      removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", sync);
      controls.dispose();
      world.dispose();
      post?.composer.dispose();
      renderer.dispose();
    },
  };
}

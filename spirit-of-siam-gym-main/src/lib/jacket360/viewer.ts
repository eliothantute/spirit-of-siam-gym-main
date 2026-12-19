// Full-screen 360° viewer of a product's baked 3D model in the black studio (world.ts).
// The jacket turns slowly on its own until the visitor drags it; wheel / pinch zooms.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { J, LITE_DPR, buildPost, buildWorld, createRenderer, isLiteDevice } from "./world";

export function createJacketViewer(canvas: HTMLCanvasElement, { base, onReady }: { base: string; onReady?: () => void }) {
  const lite = isLiteDevice();
  const renderer = createRenderer(canvas, lite);
  const world = buildWorld(renderer, { base, lite });
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 80);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(J);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = 0.7;
  controls.maxDistance = 3.6;
  controls.minPolarAngle = 0.55;
  controls.maxPolarAngle = 1.72; // never below the floor
  controls.rotateSpeed = 0.7;
  controls.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  controls.autoRotateSpeed = 0.8;
  // opening move: a slow push-in on a front three-quarter view, until the visitor takes over
  let intro = 1;
  controls.addEventListener("start", () => {
    controls.autoRotate = false;
    intro = 0;
  });
  const dir = new THREE.Vector3(Math.sin(-0.5), -0.04, Math.cos(-0.5)).normalize();
  const dist = () => (camera.aspect >= 1 ? 2.05 : 1.95); // the CLO jacket is 74 cm tall: it fills ~2/3 of the frame
  camera.position.copy(J).addScaledVector(dir, dist() * 1.3);

  let post: Awaited<ReturnType<typeof buildPost>> | null = null;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    post?.setSize(w, h);
    camera.aspect = w / h;
    // portrait screens keep the jacket whole: widen the vertical field so ~45% of the 16:9 width stays in view (the jacket plus a margin)
    camera.fov = camera.aspect >= 1 ? 30 : THREE.MathUtils.radToDeg(2 * Math.atan((Math.tan(THREE.MathUtils.degToRad(30) / 2) * (16 / 9) * 0.45) / camera.aspect));
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const clock = new THREE.Clock();
  let t = 0, loaded = false, disposed = false, running = false;
  // adaptive resolution: a phone that can't hold ~40 fps renders fewer pixels instead of stuttering,
  // and climbs back to full sharpness once it keeps up again
  const dprMax = Math.min(devicePixelRatio, lite ? LITE_DPR : 2);
  let dpr = dprMax, slow = 0, fast = 0;
  function adapt(raw: number) {
    if (t < 1.5) return; // ignore the first frames (shader compilation, texture upload)
    if (raw > 1 / 40) (slow += raw), (fast = 0);
    else if (raw < 1 / 55) fast += raw;
    const next = slow > 0.5 ? Math.max(0.75, dpr - 0.15) : fast > 4 ? Math.min(dprMax, dpr + 0.1) : dpr;
    if (slow > 0.5 || fast > 4) (slow = 0), (fast = 0);
    if (next !== dpr) {
      dpr = next;
      renderer.setPixelRatio(dpr);
      post?.composer.setPixelRatio(dpr); // the composer keeps its own copy of the ratio
      resize();
    }
  }
  function frame() {
    const raw = clock.getDelta();
    const dt = Math.min(raw, 0.05);
    t += dt;
    adapt(raw);
    if (intro > 0) {
      // glide the camera distance from 1.3x to 1x of the framing, then hand over to the orbit
      intro = Math.max(0, intro - dt / 2.2);
      const k = 1 + 0.3 * intro * intro;
      const off = camera.position.clone().sub(J).setLength(dist() * k);
      camera.position.copy(J).add(off);
    }
    controls.update(dt);
    world.update(t);
    post?.composer.render();
  }
  function sync() {
    const on = loaded && !!post && !document.hidden && !disposed;
    if (on === running) return;
    running = on;
    clock.getDelta();
    renderer.setAnimationLoop(on ? frame : null);
  }
  document.addEventListener("visibilitychange", sync);
  buildPost(renderer, world.scene, camera, [], { lite, dof: false }).then((p) => {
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
    resize();
    controls.update();
    post.composer.render();
    sync();
    onReady?.();
  }

  return {
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      controls.dispose();
      world.dispose();
      post?.composer.dispose();
      renderer.dispose();
    },
  };
}

// The Spirit of Siam ring world shared by the 360° viewer (viewer.ts) and the scroll film (film.ts):
// ring, truss and fixtures, lights, haze beams, dust, and the varsity jacket (closed / open + white tee).
// The jacket's geometry and materials come from the Blender scene (3D/varsity-jacket.blend), baked into
// textures by 3D/scripts/bake_web.py; everything else is built here.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Shader = { uniforms: Record<string, THREE.IUniform>; vertexShader: string; fragmentShader: string };

/** Jacket pivot (chest height) and ring half size, in metres. */
export const J = new THREE.Vector3(0, 1.63, 0);
const H = 2.7;

/** Light levels, 0..1 per group (1 = full). `fix` is the time (s) since the fixtures started switching on. */
export interface LightLevels {
  rim?: number;
  over?: number;
  top?: number;
  key?: number;
  fill?: number;
  fix?: number;
  sw?: number;
  swPhase?: number;
}

export function isLiteDevice() {
  return matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) < 820;
}

export function createRenderer(canvas: HTMLCanvasElement, lite: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  return renderer;
}

export function buildWorld(renderer: THREE.WebGLRenderer, opts: { base: string; lite: boolean; open?: boolean }) {
  const { base, lite } = opts;
  RectAreaLightUniformsLib.init();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030304);
  scene.fog = new THREE.FogExp2(0x040507, 0.05);

  const manager = new THREE.LoadingManager();
  const tl = new THREE.TextureLoader(manager);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const disposables: { dispose(): void }[] = [];
  function tex(name: string, { srgb = false, repeat = 0, flip = true } = {}) {
    const t = tl.load(base + name);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = aniso;
    t.flipY = flip;
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat, repeat);
    }
    disposables.push(t);
    return t;
  }

  // ---------------------------------------------------------------- virtual studio environment
  // softboxes + strip lights around the jacket, so leather, snaps and ropes reflect real light shapes
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const panel = (w: number, h: number, x: number, y: number, z: number, rgb: [number, number, number], k: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };
  panel(3.2, 3.2, 0, 3.0, 0, [1, 0.95, 0.88], 2.2);
  panel(1.8, 1.3, -1.7, 0.75, 2.3, [1, 0.97, 0.93], 5.0);
  panel(0.5, 2.6, -2.6, 0.6, -2.4, [0.75, 0.85, 1], 7.0);
  panel(0.5, 2.6, 2.6, 0.4, -2.2, [1, 0.82, 0.6], 6.0);
  panel(1.4, 0.7, 2.2, -0.8, 1.9, [0.6, 0.7, 1], 1.2);
  panel(7, 7, 0, -1.6, 0, [0.03, 0.06, 0.2], 1.0);
  const studioEnv = pmrem.fromScene(envScene, 0, 0.1, 60).texture;
  envScene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  pmrem.dispose();
  scene.environment = studioEnv;
  scene.environmentIntensity = 0.35;

  // ---------------------------------------------------------------- ring
  const CW = 2 * (H + 0.45);
  {
    const mat = new THREE.MeshStandardMaterial({
      map: tex("linen_color.webp", { srgb: true, repeat: CW / 0.27 }),
      normalMap: tex("linen_normal.webp", { repeat: CW / 0.27 }),
      roughnessMap: tex("linen_rough.webp", { repeat: CW / 0.27 }),
      roughness: 1,
      normalScale: new THREE.Vector2(0.9, 0.9),
    });
    const logo = tex("logo.webp", { srgb: true });
    mat.onBeforeCompile = (s: Shader) => {
      s.uniforms.uLogo = { value: logo };
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vRaw;")
        .replace("#include <uv_vertex>", "#include <uv_vertex>\nvRaw = uv;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vRaw;\nuniform sampler2D uLogo;")
        .replace(
          "#include <map_fragment>",
          `vec4 lin = texture2D(map, vMapUv);
          float l = dot(lin.rgb, vec3(0.2126, 0.7152, 0.0722));
          vec3 col = l * vec3(0.03, 0.06, 0.2);
          vec2 lu = (vRaw - 0.5) * (${CW.toFixed(3)} / 2.4) + 0.5;
          float inside = step(0.0, lu.x) * step(lu.x, 1.0) * step(0.0, lu.y) * step(lu.y, 1.0);
          vec4 lg = texture2D(uLogo, lu);
          col = mix(col, vec3(0.62, 0.62, 0.66) * (0.55 + l), lg.a * 0.6 * inside);
          diffuseColor.rgb *= col;`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `float roughnessFactor = roughness;
          roughnessFactor *= texture2D(roughnessMap, vRoughnessMapUv).g * 0.3 + 0.6;`,
        );
    };
    const c = new THREE.Mesh(new THREE.PlaneGeometry(CW, CW), mat);
    c.rotation.x = -Math.PI / 2;
    c.receiveShadow = true;
    scene.add(c);
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(CW, 0.9, CW),
      new THREE.MeshPhysicalMaterial({ color: 0x05060c, roughness: 0.85, sheen: 0.6, sheenColor: 0x1a2340, sheenRoughness: 0.6 }),
    );
    skirt.position.y = -0.455;
    scene.add(skirt);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({
        map: tex("concrete_color.webp", { srgb: true, repeat: 60 / 2.08 }),
        color: 0x3a3a3a,
        normalMap: tex("concrete_normal.webp", { repeat: 60 / 2.08 }),
        roughnessMap: tex("concrete_rough.webp", { repeat: 60 / 2.08 }),
        roughness: 0.9,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.9;
    scene.add(floor);

    const metal = new THREE.MeshStandardMaterial({ color: 0x9a9ca2, metalness: 1, roughness: 0.28 });
    const pad = (hex: number) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 });
    const pads: Record<string, THREE.Material> = { "1,-1": pad(0x8a0c10), "-1,1": pad(0x0b1d6e), "1,1": pad(0xc9c6bc), "-1,-1": pad(0xc9c6bc) };
    const postG = new THREE.CylinderGeometry(0.05, 0.05, 1.75, 24);
    const padG = new RoundedBoxGeometry(0.22, 1.25, 0.22, 4, 0.045);
    for (const sx of [1, -1])
      for (const sz of [1, -1]) {
        const p = new THREE.Mesh(postG, metal);
        p.position.set(sx * H, 0.875, sz * H);
        p.castShadow = true;
        scene.add(p);
        const q = new THREE.Mesh(padG, pads[`${sx},${sz}`]);
        q.position.set(sx * (H - 0.06), 0.95, sz * (H - 0.06));
        q.rotation.y = Math.PI / 4;
        q.castShadow = q.receiveShadow = true;
        scene.add(q);
      }
    const ropeMat = (hex: number) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    const ropes: [number, THREE.Material][] = [
      [1.55, ropeMat(0x7a0a0e)],
      [1.18, ropeMat(0xc4c2ba)],
      [0.81, ropeMat(0x0a1c5c)],
      [0.44, ropeMat(0xc4c2ba)],
    ];
    const corners = [
      [-H, -H],
      [H, -H],
      [H, H],
      [-H, H],
    ];
    for (const [y, m] of ropes)
      for (let i = 0; i < 4; i++) {
        const [ax, az] = corners[i];
        const [bx, bz] = corners[(i + 1) % 4];
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 16; k++) {
          const t = k / 16;
          pts.push(new THREE.Vector3(ax + (bx - ax) * t, y - 0.035 * Math.sin(Math.PI * t), az + (bz - az) * t));
        }
        const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.028, 12), m);
        r.castShadow = true;
        scene.add(r);
      }
  }

  // ---------------------------------------------------------------- truss, fixtures, distant arena lights
  const fixtures: { mat: THREE.MeshBasicMaterial; delay: number }[] = [];
  const bokehDots = new THREE.Group();
  {
    const geos: THREE.BufferGeometry[] = [];
    const cyl = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {
      const d = new THREE.Vector3().subVectors(b, a);
      const g = new THREE.CylinderGeometry(r, r, d.length(), 6, 1, true);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
      g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      geos.push(g);
    };
    const TY = 5.1, TS = 3.7, w = 0.15;
    const C = [
      [-TS, -TS],
      [TS, -TS],
      [TS, TS],
      [-TS, TS],
    ];
    const lensG = new THREE.CircleGeometry(0.105, 32);
    const bodyG = new THREE.CylinderGeometry(0.12, 0.14, 0.34, 20);
    bodyG.rotateX(Math.PI / 2);
    const bodyM = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, metalness: 0.6, roughness: 0.45 });
    for (let i = 0; i < 4; i++) {
      const a = new THREE.Vector3(C[i][0], TY, C[i][1]);
      const b = new THREE.Vector3(C[(i + 1) % 4][0], TY, C[(i + 1) % 4][1]);
      const dir = new THREE.Vector3().subVectors(b, a).normalize();
      const side = new THREE.Vector3(-dir.z, 0, dir.x);
      const offs = [
        [w, w],
        [w, -w],
        [-w, w],
        [-w, -w],
      ].map(([s, u]) => side.clone().multiplyScalar(s).add(new THREE.Vector3(0, u, 0)));
      const A0 = a.clone().addScaledVector(dir, -w);
      const B0 = b.clone().addScaledVector(dir, w);
      for (const o of offs) cyl(A0.clone().add(o), B0.clone().add(o), 0.024);
      const n = 22;
      for (let k = 0; k < n; k++) {
        const p0 = A0.clone().lerp(B0, k / n);
        const p1 = A0.clone().lerp(B0, (k + 1) / n);
        for (let f = 0; f < 4; f++) {
          const o0 = offs[[0, 1, 3, 2][f]];
          const o1 = offs[[1, 3, 2, 0][f]];
          cyl(p0.clone().add(k % 2 ? o0 : o1), p1.clone().add(k % 2 ? o1 : o0), 0.012);
        }
      }
      for (let k = 0; k < 3; k++) {
        const p = new THREE.Vector3(C[i][0], TY - 0.32, C[i][1]).lerp(new THREE.Vector3(C[(i + 1) % 4][0], TY - 0.32, C[(i + 1) % 4][1]), (k + 1) / 4);
        const g = new THREE.Group();
        g.position.copy(p);
        g.lookAt(0, 0.6, 0);
        g.add(new THREE.Mesh(bodyG, bodyM));
        const lm = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false });
        const lens = new THREE.Mesh(lensG, lm);
        lens.position.z = 0.171;
        g.add(lens);
        scene.add(g);
        fixtures.push({ mat: lm, delay: 0.35 + (((i * 3 + k) * 7) % 12) * 0.09 });
      }
    }
    scene.add(new THREE.Mesh(mergeGeometries(geos), new THREE.MeshStandardMaterial({ color: 0x2b2c30, metalness: 1, roughness: 0.35 })));
    geos.forEach((g) => g.dispose());

    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const sg = new THREE.SphereGeometry(1, 10, 6);
    for (let i = 0; i < 70; i++) {
      const a = rnd() * Math.PI * 2, r = 11 + rnd() * 6;
      const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.72 + rnd() * 0.15, 0.45).multiplyScalar(4 + rnd() * 10), fog: false }));
      m.scale.setScalar(0.05 + rnd() * 0.08);
      m.position.set(Math.cos(a) * r, 2.5 + rnd() * 6, Math.sin(a) * r);
      bokehDots.add(m);
    }
    scene.add(bokehDots);
  }

  // ---------------------------------------------------------------- lights
  const top = new THREE.RectAreaLight(0xfff1e0, 0, 3.2, 3.2);
  top.position.set(0, 4.6, 0);
  top.lookAt(0, 0, 0);
  const key = new THREE.RectAreaLight(0xfff6ec, 0, 1.4, 1.0);
  key.position.set(-1.7, 2.35, 2.25);
  key.lookAt(J);
  const fill = new THREE.RectAreaLight(0xbcd0ff, 0, 1.6, 0.6);
  fill.position.set(1.9, 0.7, 1.8);
  fill.lookAt(J);
  scene.add(top, key, fill);
  function spot(color: number, pos: THREE.Vector3, angle: number, pen: number, shadow: boolean) {
    const s = new THREE.SpotLight(color, 0, 0, angle, pen, 2);
    s.position.copy(pos);
    s.target.position.copy(J);
    scene.add(s, s.target);
    if (shadow) {
      s.castShadow = true;
      s.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
      s.shadow.bias = -0.0002;
      s.shadow.normalBias = 0.02;
      s.shadow.radius = 10;
      s.shadow.blurSamples = 16;
      s.shadow.camera.near = 1;
      s.shadow.camera.far = 12;
    }
    return s;
  }
  const over = spot(0xffeedd, new THREE.Vector3(0.15, 5.0, 0.25), 0.5, 1, true);
  over.target.position.set(0, 0, 0);
  const keyS = spot(0xfff6ec, new THREE.Vector3(-1.7, 2.35, 2.25), 0.42, 1, true);
  const rimL = spot(0xbcd4ff, new THREE.Vector3(-2.4, 3.7, -2.6), 0.36, 0.75, false);
  const rimR = spot(0xffcf9a, new THREE.Vector3(2.6, 3.3, -2.3), 0.36, 0.75, false);
  const swA = spot(0xfff4e6, new THREE.Vector3(-3.3, 4.85, 3.3), 0.16, 0.5, false);
  const swB = spot(0xfff4e6, new THREE.Vector3(3.3, 4.85, 3.3), 0.16, 0.5, false);

  // ---------------------------------------------------------------- volumetric beams + dust
  const fx = new THREE.Group();
  scene.add(fx);
  const beams: { light: THREE.SpotLight; mat: THREE.ShaderMaterial; mesh: THREE.Mesh; k: number; level: number }[] = [];
  for (const [light, len, k] of [
    [over, 5.6, 0.03],
    [rimL, 6.5, 0.07],
    [rimR, 6.5, 0.06],
    [swA, 7.5, 0.22],
    [swB, 7.5, 0.22],
  ] as [THREE.SpotLight, number, number][]) {
    const g = new THREE.ConeGeometry(Math.tan(light.angle) * len, len, 64, 1, true);
    g.translate(0, -len / 2, 0);
    g.rotateX(-Math.PI / 2);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: light.color.clone() }, uI: { value: 0 }, uTime: { value: 0 }, uLen: { value: len } },
      vertexShader: `varying vec3 vW; varying vec3 vN; varying float vT; uniform float uLen;
        void main(){ vT = position.z / uLen; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vW; varying vec3 vN; varying float vT; uniform vec3 uColor; uniform float uI; uniform float uTime;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
        float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
        void main(){
          vec3 v = normalize(cameraPosition - vW);
          float edge = pow(abs(dot(normalize(vN), v)), 3.0);
          float t = clamp(vT, 0., 1.);
          float fall = smoothstep(0.0, 0.06, t) * pow(1.0 - t, 1.6);
          float n = n3(vW * 1.6 + vec3(0., -uTime * 0.12, uTime * 0.05)) * 0.6 + n3(vW * 4.0 + uTime * 0.2) * 0.4;
          gl_FragColor = vec4(uColor * uI * edge * fall * (0.45 + 0.75 * n), 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    const mesh = new THREE.Mesh(g, mat);
    mesh.frustumCulled = false;
    fx.add(mesh);
    beams.push({ light, mat, mesh, k, level: 0 });
  }
  const dust = (() => {
    const N = lite ? 1300 : 2600, p = new Float32Array(N * 3), sd = new Float32Array(N);
    let k = 11;
    const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) {
      const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 4.2;
      p.set([Math.cos(a) * r, 0.1 + rnd() * 5, Math.sin(a) * r], i * 3);
      sd[i] = rnd();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("seed", new THREE.BufferAttribute(sd, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPx: { value: renderer.getPixelRatio() },
        uB: { value: beams.map(() => new THREE.Vector3()) },
        uBD: { value: beams.map(() => new THREE.Vector3()) },
        uBI: { value: beams.map(() => new THREE.Vector2()) },
      },
      vertexShader: `attribute float seed; uniform float uTime, uPx; uniform vec3 uB[5]; uniform vec3 uBD[5]; uniform vec2 uBI[5]; varying float vA;
        void main(){
          vec3 p = position; float t = uTime * (0.05 + seed * 0.08);
          p.x += sin(t * 3.1 + seed * 40.) * 0.25; p.z += cos(t * 2.3 + seed * 17.) * 0.25;
          p.y = 0.1 + mod(position.y - uTime * (0.015 + seed * 0.03), 5.0);
          float lit = 0.03;
          for (int i = 0; i < 5; i++) {
            vec3 d = p - uB[i]; float along = dot(d, uBD[i]); vec3 perp = d - uBD[i] * along;
            float rad = along * uBI[i].x; float q = 1.0 - smoothstep(rad * 0.4, rad, length(perp));
            lit += q * step(0.0, along) * uBI[i].y;
          }
          vA = lit * (0.55 + 0.45 * sin(uTime * (1. + seed * 2.) + seed * 30.));
          vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
          gl_PointSize = (1.2 + seed * 2.4) * uPx * (3.0 / -mv.z);
        }`,
      fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.95, 0.88) * smoothstep(0.5, 0.0, d) * vA, 1.0); }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    fx.add(pts);
    return m;
  })();

  // ---------------------------------------------------------------- jacket
  const pivot = new THREE.Group();
  pivot.position.copy(J);
  scene.add(pivot);
  const res = lite ? "2k" : "4k";
  const color = tex(`jacket_color_${res}.webp`, { srgb: true, flip: false });
  const orm = tex(`jacket_orm_${res}.webp`, { flip: false });
  const nrm = tex(`jacket_normal_${res}.webp`, { flip: false });
  const jm = new THREE.MeshPhysicalMaterial({
    map: color,
    normalMap: nrm,
    roughnessMap: orm,
    aoMap: orm,
    aoMapIntensity: 0.9,
    roughness: 1,
    metalness: 0,
    sheen: 1,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(0.55, 0.55, 0.55),
    sheenColorMap: color,
    envMap: studioEnv,
  });
  const lining = new THREE.MeshStandardMaterial({ color: 0x06140b, roughness: 0.7 });
  const snap = new THREE.MeshStandardMaterial({ color: 0x8f8b82, metalness: 1, roughness: 0.42 });
  const tee = new THREE.MeshPhysicalMaterial({ color: 0xf3eee4, roughness: 0.94, sheen: 0.55, sheenRoughness: 0.75, sheenColor: 0xfff6ea, side: THREE.DoubleSide, envMap: studioEnv, envMapIntensity: 1.2 });
  disposables.push(jm, lining, snap, tee);
  const fibre = tex("wool_normal.webp", { repeat: 1 });
  // suede nap: RG = fibre normal, B = brushed-patch mottling (3D/scripts/suede_tex.py)
  const suedeD = tex("suede_detail.webp", { repeat: 1 });
  const VARYINGS = "varying vec3 vOP; varying vec3 vON; varying vec3 vAX; varying vec3 vAY; varying vec3 vAZ;";
  const passObjectFrame = (s: Shader) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${VARYINGS}`).replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      vOP = position; vON = normal;
      vAX = normalMatrix * vec3(1., 0., 0.); vAY = normalMatrix * vec3(0., 1., 0.); vAZ = normalMatrix * vec3(0., 0., 1.);`,
    );
  };
  // triplanar normal map (whiteout blend) in object space, at real-world scale
  const TRI_N = `vec3 triN(sampler2D t, float sc, vec3 n, vec3 w) {
      vec3 p = vOP / sc;
      vec3 tx = texture2D(t, p.zy).xyz * 2. - 1., ty = texture2D(t, p.xz).xyz * 2. - 1., tz = texture2D(t, p.xy).xyz * 2. - 1.;
      tx = vec3(tx.xy + n.zy, abs(tx.z) * n.x); ty = vec3(ty.xy + n.xz, abs(ty.z) * n.y); tz = vec3(tz.xy + n.xy, abs(tz.z) * n.z);
      return normalize(tx.zyx * w.x + ty.xzy * w.y + tz.xyz * w.z);
    }`;
  // same, for a two-channel normal (z rebuilt) whose blue channel carries a scalar, returned in .w
  const TRI_S = `vec3 unpackXY(vec3 c) { vec2 v = c.xy * 2. - 1.; return vec3(v, sqrt(max(0., 1. - dot(v, v)))); }
    vec4 triS(sampler2D t, float sc, vec3 n, vec3 w) {
      vec3 p = vOP / sc;
      vec3 a = texture2D(t, p.zy).xyz, b = texture2D(t, p.xz).xyz, c = texture2D(t, p.xy).xyz;
      vec3 tx = unpackXY(a), ty = unpackXY(b), tz = unpackXY(c);
      tx = vec3(tx.xy + n.zy, abs(tx.z) * n.x); ty = vec3(ty.xy + n.xz, abs(ty.z) * n.y); tz = vec3(tz.xy + n.xy, abs(tz.z) * n.z);
      return vec4(normalize(tx.zyx * w.x + ty.xzy * w.y + tz.xyz * w.z), a.z * w.x + b.z * w.y + c.z * w.z);
    }`;
  const tame = (s: Shader) => {
    // keep the cream leather and threads from blowing out under the spots
    s.fragmentShader = s.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      float lumC = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
      diffuseColor.rgb *= mix(1.0, 0.6, smoothstep(0.3, 0.6, lumC));`,
    );
  };
  lining.onBeforeCompile = tame;
  jm.onBeforeCompile = (s: Shader) => {
    tame(s);
    passObjectFrame(s);
    s.uniforms.uWN = { value: fibre };
    s.uniforms.uSD = { value: suedeD };
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${VARYINGS}\nuniform sampler2D uWN, uSD; float gSuede, gNap;\n${TRI_N}\n${TRI_S}`)
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          // sleeves = cream suede (mask baked into the ORM blue channel), the body = wool
          float suede = texture2D(roughnessMap, vRoughnessMapUv).b; gSuede = suede; gNap = 0.5;
          vec3 n0 = normalize(vON); vec3 w = pow(abs(n0), vec3(4.)); w /= w.x + w.y + w.z;
          vec3 nd = triN(uWN, 0.12, n0, w);
          vec3 dv = (vAX * (nd.x - n0.x) + vAY * (nd.y - n0.y) + vAZ * (nd.z - n0.z)) * faceDirection;
          normal = normalize(normal + dv * 0.55 * (1. - suede));
          if (suede > 0.004) {
            // nap fibres (fine, soft) + brushed patches that shift tone and sheen like real suede
            vec4 sd = triS(uSD, 0.06, n0, w); gNap = sd.w;
            vec3 ds = (vAX * (sd.x - n0.x) + vAY * (sd.y - n0.y) + vAZ * (sd.z - n0.z)) * faceDirection;
            normal = normalize(normal + ds * 0.7 * suede);
            // suede soaks up light: a touch darker and warmer than smooth leather, patchy where the nap turns
            diffuseColor.rgb *= mix(vec3(1.), vec3(0.86, 0.84, 0.8) * (0.86 + 0.24 * gNap), suede);
            roughnessFactor = mix(roughnessFactor, 0.9 + 0.08 * gNap, suede);
          }
        }`,
      )
      .replace(
        "#include <lights_physical_fragment>",
        `#include <lights_physical_fragment>
        // suede: weak, diffuse specular and a soft velvety rim (Charlie sheen) instead of a gloss
        material.specularColor *= 1. - 0.7 * gSuede;
        material.specularF90 = mix(material.specularF90, 0.3, gSuede);
        material.sheenRoughness = mix(material.sheenRoughness, 0.5, gSuede);
        material.sheenColor *= 1. - gSuede * (0.55 - 0.3 * gNap);`,
      );
  };
  tee.onBeforeCompile = (s: Shader) => {
    passObjectFrame(s);
    s.uniforms.uWN = { value: fibre };
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${VARYINGS}\nuniform sampler2D uWN;\n${TRI_N}`).replace(
      "#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
      {
        vec3 n0 = normalize(vON); vec3 w = pow(abs(n0), vec3(4.)); w /= w.x + w.y + w.z;
        vec3 nd = triN(uWN, 0.05, n0, w);
        normal = normalize(normal + (vAX * (nd.x - n0.x) + vAY * (nd.y - n0.y) + vAZ * (nd.z - n0.z)) * faceDirection * 0.25);
      }`,
    );
  };

  const variants: { closed?: THREE.Object3D; open?: THREE.Object3D; tee?: THREE.Object3D } = {};
  let wantOpen = false;
  const loader = new GLTFLoader(manager);
  loader.setMeshoptDecoder(MeshoptDecoder);
  const files: [keyof typeof variants, string][] = [["closed", "jacket.glb"]];
  if (opts.open) files.push(["open", "jacket_open.glb"], ["tee", "tee.glb"]);
  for (const [k, file] of files)
    loader.load(base + file, (gltf) => {
      const root = gltf.scene;
      root.position.sub(J);
      pivot.add(root);
      variants[k] = root;
      root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.castShadow = o.receiveShadow = true;
        const n = (o.material as THREE.Material).name;
        (o.material as THREE.Material).dispose();
        o.material = n === "JacketWeb" ? jm : n === "Lining" ? lining : n === "Tee" ? tee : snap;
        if (k === "open" && n === "Tee") o.visible = false; // the finer tee.glb replaces it
      });
      showOpen(wantOpen);
    });
  function showOpen(open: boolean) {
    wantOpen = open;
    if (variants.closed) variants.closed.visible = !open || !variants.open;
    if (variants.open) variants.open.visible = open;
    if (variants.tee) variants.tee.visible = open && !!variants.open;
  }

  // ---------------------------------------------------------------- light levels
  const BASE = { top: 2.0, key: 3.0, keyS: 14, fill: 0.8, over: 26, rimL: 140, rimR: 115 };
  function setLights(lv: LightLevels, t: number) {
    const g = (k: keyof LightLevels, d = 1) => lv[k] ?? d;
    rimL.intensity = BASE.rimL * g("rim");
    rimR.intensity = BASE.rimR * g("rim");
    over.intensity = BASE.over * g("over");
    top.intensity = BASE.top * g("top");
    key.intensity = BASE.key * g("key");
    keyS.intensity = BASE.keyS * g("key");
    fill.intensity = BASE.fill * g("fill");
    scene.environmentIntensity = 0.35 * Math.max(g("top"), g("rim") * 0.3);
    jm.envMapIntensity = Math.max(g("key"), g("rim") * 0.35);
    const fxT = lv.fix ?? 99;
    for (const f of fixtures) {
      const on = fxT - f.delay;
      f.mat.color.setRGB(1.0, 0.78, 0.5).multiplyScalar(on >= 0 ? 9 * Math.min(1, on * 6) * (on < 0.08 ? 1.6 : 1) : 0);
    }
    const sw = g("sw", 0), ph = lv.swPhase ?? t;
    swA.intensity = swB.intensity = 45 * sw;
    swA.target.position.set(Math.sin(ph * 0.9) * 1.2, 0.4, Math.cos(ph * 0.7) * 0.9 - 0.2);
    swB.target.position.set(-Math.sin(ph * 0.8 + 1) * 1.2, 0.4, Math.cos(ph * 0.6 + 2) * 0.9 - 0.2);
    beams[0].level = g("over");
    beams[1].level = beams[2].level = g("rim");
    beams[3].level = beams[4].level = sw;
  }
  setLights({}, 0);

  /** Per-frame: beams follow their lights, dust glows inside them, the jacket floats. */
  function update(t: number) {
    beams.forEach((b, i) => {
      b.mesh.position.copy(b.light.position);
      b.mesh.lookAt(b.light.target.position);
      b.mat.uniforms.uI.value = b.k * b.level;
      b.mat.uniforms.uTime.value = t;
      dust.uniforms.uB.value[i].copy(b.light.position);
      dust.uniforms.uBD.value[i].subVectors(b.light.target.position, b.light.position).normalize();
      dust.uniforms.uBI.value[i].set(Math.tan(b.light.angle), b.k * b.level * 2.2);
    });
    dust.uniforms.uTime.value = t;
    pivot.position.y = J.y + Math.sin(t * 0.8) * 0.018;
    pivot.rotation.z = Math.sin(t * 0.6) * 0.012;
  }

  function dispose() {
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
        o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m: THREE.Material) => m.dispose());
      }
    });
    disposables.forEach((d) => d.dispose());
    studioEnv.dispose();
  }

  return { scene, manager, pivot, fx, bokehDots, setLights, showOpen, update, dispose };
}

/** Post chain shared by both views: contact AO (desktop), optional depth of field, bloom, AA, grade. */
export async function buildPost(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, hide: THREE.Object3D[], opts: { lite: boolean; dof: boolean }) {
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }, { ShaderPass }, { GTAOPass }, { SMAAPass }, { BokehPass }] = await Promise.all([
    import("three/examples/jsm/postprocessing/EffectComposer.js"),
    import("three/examples/jsm/postprocessing/RenderPass.js"),
    import("three/examples/jsm/postprocessing/UnrealBloomPass.js"),
    import("three/examples/jsm/postprocessing/OutputPass.js"),
    import("three/examples/jsm/postprocessing/ShaderPass.js"),
    import("three/examples/jsm/postprocessing/GTAOPass.js"),
    import("three/examples/jsm/postprocessing/SMAAPass.js"),
    import("three/examples/jsm/postprocessing/BokehPass.js"),
  ]);
  // keep the additive FX out of the depth / normal pre-passes
  const withoutFx = <T extends (...a: never[]) => void>(fn: T) =>
    ((...a: Parameters<T>) => {
      const v = hide.map((o) => o.visible);
      hide.forEach((o) => (o.visible = false));
      fn(...a);
      hide.forEach((o, i) => (o.visible = v[i]));
    }) as T;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  if (!opts.lite) {
    const gtao = new GTAOPass(scene, camera, 1, 1);
    gtao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1.5, scale: 1.2, samples: 16 });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
    gtao.render = withoutFx(gtao.render.bind(gtao));
    composer.addPass(gtao);
  }
  let bokeh: InstanceType<typeof BokehPass> | null = null;
  if (opts.dof && !opts.lite) {
    bokeh = new BokehPass(scene, camera, { focus: 3, aperture: 0.004, maxblur: 0.012 });
    bokeh.render = withoutFx(bokeh.render.bind(bokeh));
    composer.addPass(bokeh);
  }
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.4, 1.0));
  composer.addPass(new OutputPass());
  composer.addPass(new SMAAPass(1, 1));
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uFlash: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uFlash; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        vec2 d = vUv - 0.5; float r = length(d * vec2(uRes.x / uRes.y, 1.0)) / 0.9;
        vec2 off = d * 0.0018 * r;
        vec3 c = vec3(texture2D(tDiffuse, vUv - off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv + off).b);
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(c, c * vec3(0.9, 1.0, 1.1), (1.0 - l) * 0.35);
        c = mix(c, c * vec3(1.06, 1.0, 0.9), smoothstep(0.4, 1.0, l) * 0.5);
        c *= mix(1.0, smoothstep(1.15, 0.25, r), 0.58);
        c += (hash(vUv * uRes + fract(uTime * 7.3) * 91.7) - 0.5) * 0.028;
        gl_FragColor = vec4(c + uFlash, 1.0);
      }`,
  });
  composer.addPass(grade);
  function setSize(w: number, h: number) {
    composer.setSize(w, h);
    grade.uniforms.uRes.value.set(w, h);
  }
  return { composer, bokeh, grade, setSize };
}

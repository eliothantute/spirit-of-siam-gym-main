// The black studio of the 360° viewer (viewer.ts): the same set as the product photos and the social ads
// (3D/scripts/studio_ad.py) — a dark wet floor that mirrors the jacket, light bars all around, soft studio
// lights — and the varsity jacket: a CLO garment recoloured to the Spirit of Siam design
// (3D/scripts/clo_tex.py, exported by clo_web.py + clo_web_tex.py).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

type Shader = { uniforms: Record<string, THREE.IUniform>; vertexShader: string; fragmentShader: string };

/** Jacket pivot (chest height), in metres. */
export const J = new THREE.Vector3(0, 1.63, 0);
/** The jacket hovers ~40 cm above the floor, like in the photos. */
const FLOOR_Y = J.y - 0.84;

/** Pixel-ratio cap on phones / tablets (the post chain runs at this resolution). */
export const LITE_DPR = 1.25;

export function isLiteDevice() {
  return matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) < 820;
}

export function createRenderer(canvas: HTMLCanvasElement, lite: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? LITE_DPR : 2)); // the viewer lowers it further if frames drop
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25; // the bake is true albedo (no sheen lift): expose a touch brighter
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  return renderer;
}

export function buildWorld(renderer: THREE.WebGLRenderer, opts: { base: string; lite: boolean }) {
  const { base, lite } = opts;
  RectAreaLightUniformsLib.init();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020203);
  scene.fog = new THREE.FogExp2(0x020203, 0.045);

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
  // softboxes + strip lights around the jacket, so the snaps and the suede's sheen reflect real light shapes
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
  scene.environmentIntensity = 0.45;

  // ---------------------------------------------------------------- black studio
  // wet floor = a low-res mirror (naturally soft) under a dark gloss layer that dims it, fades it into the
  // dark with distance and lays a soft contact shadow under the hovering jacket
  const mirror = new Reflector(new THREE.PlaneGeometry(40, 40), {
    textureWidth: lite ? 384 : 1024,
    textureHeight: lite ? 384 : 1024,
    color: 0x6e6e6e,
    clipBias: 0.003,
  });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = FLOOR_Y;
  scene.add(mirror);
  if (lite) {
    // phones: the reflection re-renders the whole scene, so refresh it every other frame (blurred anyway)
    const drawMirror = mirror.onBeforeRender;
    let odd = false;
    mirror.onBeforeRender = (...a: Parameters<typeof drawMirror>) => {
      odd = !odd;
      if (odd) drawMirror.apply(mirror, a);
    };
  }
  // unlit on purpose: the only gloss on the floor is the (dimmed) mirror, so it never washes out to grey
  const wet = new THREE.MeshBasicMaterial({ color: 0x020203, transparent: true, depthWrite: false });
  wet.onBeforeCompile = (s: Shader) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP = (modelMatrix * vec4(position, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace(
      "#include <dithering_fragment>",
      `float far = smoothstep(2.2, 7.5, length(vWP.xz));
      float under = 1.0 - smoothstep(0.15, 1.0, length(vWP.xz / vec2(0.75, 0.42)));
      gl_FragColor.a = clamp(0.42 + 0.58 * far + 0.4 * under, 0.0, 1.0);
      #include <dithering_fragment>`,
    );
  };
  const wetPlane = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), wet);
  wetPlane.rotation.x = -Math.PI / 2;
  wetPlane.position.y = FLOOR_Y + 0.002;
  scene.add(wetPlane);
  // light bars all around (always some behind the jacket while it turns) + a horizon line on the floor
  const barMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.86, 0.92, 1).multiplyScalar(3.2), toneMapped: false, fog: false });
  const barG = new THREE.BoxGeometry(0.045, 3.6, 0.045);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.11;
    const b = new THREE.Mesh(barG, barMat);
    b.position.set(Math.sin(a) * 5.4, FLOOR_Y + 1.8, Math.cos(a) * 5.4);
    scene.add(b);
  }
  const horizon = new THREE.Mesh(
    new THREE.TorusGeometry(5.4, 0.012, 6, 220),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.95, 0.88).multiplyScalar(2.2), toneMapped: false, fog: false }),
  );
  horizon.rotation.x = Math.PI / 2;
  horizon.position.y = FLOOR_Y + 0.012;
  scene.add(horizon);

  // ---------------------------------------------------------------- lights (soft key, top, cool rims, fill)
  const area = (color: number, intensity: number, w: number, h: number, pos: [number, number, number]) => {
    const l = new THREE.RectAreaLight(color, intensity, w, h);
    l.position.set(...pos);
    l.lookAt(J);
    scene.add(l);
    return l;
  };
  area(0xfff4e8, 3.2, 1.4, 1.0, [-1.6, J.y + 1.0, 2.1]);
  area(0xfff2e4, 1.8, 2.4, 2.4, [0, J.y + 2.4, 0.2]);
  area(0xc8d8ff, 0.7, 1.6, 0.8, [1.9, J.y - 0.4, 1.9]);
  area(0xd8e4ff, 5.0, 0.15, 2.6, [1.9, J.y + 0.1, -1.3]);
  area(0xd8e4ff, 5.0, 0.15, 2.6, [-1.9, J.y + 0.1, -1.3]);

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
    side: THREE.DoubleSide, // CLO cloth is a single layer of fabric: the inside shows through the collar
  });
  const lining = new THREE.MeshStandardMaterial({ color: 0x06140b, roughness: 0.7 });
  const snap = new THREE.MeshPhysicalMaterial({ color: 0xe9e2cf, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 }); // cream snaps
  disposables.push(jm, lining, snap);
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


  const loader = new GLTFLoader(manager);
  loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load(base + "jacket.glb", (gltf) => {
    const root = gltf.scene;
    root.position.sub(J);
    pivot.add(root);
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const n = (o.material as THREE.Material).name;
      (o.material as THREE.Material).dispose();
      o.material = n === "JacketWeb" ? jm : n === "Lining" ? lining : snap;
    });
  });

  /** Per-frame: the jacket floats. */
  function update(t: number) {
    pivot.position.y = J.y + Math.sin(t * 0.8) * 0.018;
    pivot.rotation.z = Math.sin(t * 0.6) * 0.012;
  }

  function dispose() {
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m: THREE.Material) => m.dispose());
      }
    });
    mirror.dispose();
    disposables.forEach((d) => d.dispose());
    studioEnv.dispose();
  }

  return { scene, manager, pivot, update, dispose };
}

/** Post chain: contact AO (desktop), optional depth of field, bloom, AA, grade. */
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
  if (!opts.lite) composer.addPass(new SMAAPass(1, 1)); // phones: their dense screens hide the edges, skip the 3 SMAA passes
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

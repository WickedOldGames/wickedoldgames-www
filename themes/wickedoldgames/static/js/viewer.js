/**
 * Shows a model, a .glb, in the lightbox, to turn about and look over. main.js loads this, and three.js with it,
 * once a visitor chooses something with a `data-model`: a page that is only read never fetches either.
 */
import {
  BackSide, Box3, Color, DirectionalLight, Mesh, NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Quaternion, Scene,
  ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer, GLTFLoader, MeshoptDecoder, OrbitControls,
} from './vendor/three-0.188.0.js';

const FOV = 30;

let renderer, scene, camera, controls, sun, model;
const sunward = new Vector3(), framed = new Quaternion(), lit = new Quaternion(), turned = new Quaternion();
let shown = 0; // which of the models asked for is wanted: one that comes after another was chosen is dropped

/** The light of the sky: bright overhead, brighter at the horizon, and the ground's below. */
function skyLight(renderer) {
  const sky = new Mesh(new SphereGeometry(10, 32, 16), new ShaderMaterial({
    side: BackSide,
    uniforms: {
      zenith: { value: new Color(0xb4c6d8) },
      horizon: { value: new Color(0xf6f4ee) },
      ground: { value: new Color(0x9a8f76) },
    },
    vertexShader: 'varying vec3 way; void main() { way = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 way; uniform vec3 zenith, horizon, ground;
      void main() {
        float up = normalize(way).y;
        vec3 color = up > 0.0 ? mix(horizon, zenith, pow(up, 0.6)) : mix(horizon * 0.8, ground, smoothstep(0.0, 0.15, -up));
        gl_FragColor = vec4(color, 1.0);
      }`,
  }));
  const scene = new Scene();
  scene.add(sky);
  const maker = new PMREMGenerator(renderer);
  const { texture } = maker.fromScene(scene);
  maker.dispose();
  return texture;
}

function setUp(canvas) {
  renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), 2)); // a wire is thinner than a pixel of a plain screen
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false; // light() draws it again as the model turns

  scene = new Scene();
  scene.environment = skyLight(renderer);
  sun = new DirectionalLight(0xfff4e2, 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  scene.add(sun, sun.target);

  camera = new PerspectiveCamera(FOV);
  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.autoRotateSpeed = 1.2;
  controls.addEventListener('start', () => {
    controls.autoRotate = false;
    canvas.parentElement.classList.add('handled');
  });
}

function draw() {
  const canvas = renderer.domElement, { clientWidth: width, clientHeight: height } = canvas;
  const size = renderer.getPixelRatio();
  if (canvas.width !== Math.floor(width * size) || canvas.height !== Math.floor(height * size)) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  controls.update();
  light();
  renderer.render(scene, camera);
}

/**
 * Keeps the sun and the sky where they are to the visitor. They turn the model, as they see it, though it is the camera
 * that goes round: so the lights go round with it, and the model's shadows move over it.
 */
function light() {
  if (camera.quaternion.equals(lit)) return;
  lit.copy(camera.quaternion);
  turned.copy(framed).invert().premultiply(lit);
  sun.position.copy(sunward).applyQuaternion(turned).add(sun.target.position);
  scene.environmentRotation.setFromQuaternion(turned);
  renderer.shadowMap.needsUpdate = true;
}

/**
 * The game bakes into a model's vertices how much of the sky each sees, which keeps the light of the sky from it, and
 * none of the sun's. three.js would paint the model with them.
 */
function shade(material) {
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', '').replace('#include <aomap_fragment>',
      'reflectedLight.indirectDiffuse *= vColor.r;\n\treflectedLight.indirectSpecular *= vColor.r;');
  };
}

/** Looks at the whole of the model from its left and a little above, as the hangar's pictures do, and lights it. */
function frame(model) {
  const box = new Box3().setFromObject(model);
  const center = box.getCenter(new Vector3()), size = box.getSize(new Vector3());
  const radius = size.length() / 2;
  const canvas = renderer.domElement;

  // as near as leaves it all in view while it turns
  const up = Math.tan(FOV * Math.PI / 360), across = Math.atan(up * canvas.clientWidth / canvas.clientHeight);
  const reach = Math.hypot(size.x, size.z) / 2;
  const distance = 1.05 * Math.max(reach / Math.sin(across), (size.y / 2 + reach * 0.3) / up);

  camera.near = distance / 200;
  camera.far = distance * 10;
  camera.position.copy(center).add(new Vector3(0.75, 0.32, -0.75).normalize().multiplyScalar(distance));
  camera.aspect = 0; // so that the next frame sets it
  controls.target.copy(center);
  controls.minDistance = radius * 0.15;
  controls.maxDistance = distance * 2;

  sun.target.position.copy(center);
  sunward.set(0.45, 1, -0.55).normalize().multiplyScalar(radius * 2);
  Object.assign(sun.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius, near: radius, far: radius * 3 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = radius / 1000;

  camera.lookAt(center);
  framed.copy(camera.quaternion);
  lit.set(0, 0, 0, 0); // so that the next frame lights it

  controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function drop() {
  if (!model) return;
  scene.remove(model);
  model.traverse(o => {
    if (!o.isMesh) return;
    o.geometry.dispose();
    for (const value of Object.values(o.material)) if (value?.isTexture) value.dispose();
    o.material.dispose();
  });
  model = null;
}

/**
 * Shows the model at the address on the canvas.
 *
 * @param say  is told how far along it is, and nothing once the model shows
 */
export async function show(canvas, url, say) {
  const turn = ++shown;
  say('Loading');
  if (!renderer) setUp(canvas);
  canvas.parentElement.classList.remove('handled');
  drop();
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: loaded } = await loader.loadAsync(url, e => {
    if (turn === shown && e.lengthComputable) say(`Loading ${Math.round(100 * e.loaded / e.total)}%`);
  });
  if (turn !== shown) return;
  model = loaded;
  scene.add(model);
  model.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = !o.material.transparent;
    o.receiveShadow = true;
    if (o.material.map) o.material.map.anisotropy = 8;
    if (o.geometry.hasAttribute('color')) shade(o.material);
  });
  frame(model);
  renderer.setAnimationLoop(draw);
  say('');
}

/** Stops drawing, and lets the model go. */
export function hide() {
  shown++;
  if (!renderer) return;
  renderer.setAnimationLoop(null);
  renderer.clear();
  drop();
}

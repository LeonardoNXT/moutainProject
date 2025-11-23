import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { FilmPass } from "three/addons/postprocessing/FilmPass.js";
import { EXRLoader } from "three/addons/loaders/EXRLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const canvas = document.querySelector("#webgl");

if (!canvas) {
  console.error("Não há nenhum canva disponível");
}

const scene = new THREE.Scene();

scene.fog = new THREE.FogExp2(0xffcc99, 0.03);

const camera = new THREE.PerspectiveCamera(
  30,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

// posição fixa da câmera
camera.position.set(40.086060963751706, 7.452476828505132, -30.03604757441162);

// ponto fixo para onde a câmera olha
camera.lookAt(0.700202594347885, 10.973750979832484, 0.6724059338452754);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(50, 10, -30);
light.lookAt(0, 0, 0);
light.castShadow = true;
light.color.set(0xffaa66);
light.intensity = 1.0;

light.shadow.mapSize.width = 2048;
light.shadow.mapSize.height = 2048;

// Configura área de projeção da sombra
light.shadow.camera.near = 0.1;
light.shadow.camera.far = 50;
light.shadow.camera.left = -20;
light.shadow.camera.right = 20;
light.shadow.camera.top = 20;
light.shadow.camera.bottom = -20;

// reduz artefatos na sombra
light.shadow.normalBias = 0.05;
light.shadow.bias = -0.001;

scene.add(light);

const hemi = new THREE.HemisphereLight(0xffccaa, 0x333366, 2);
hemi.intensity = 1.0;
scene.add(hemi);

const loader = new GLTFLoader();

loader.load("./mountain.glb", (glb) => {
  const model = glb.scene;

  model.scale.set(40, 40, 40);
  model.position.set(0, 0, 0);
  model.rotation.set(0, 0, 0);

  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true; // gera sombra
      child.receiveShadow = true; // recebe sombra
    }
  });

  scene.add(model);
});

const cube = new THREE.CircleGeometry(5);

// const plan = new THREE.PlaneGeometry(1000, 1000);
// const planMaterial = new THREE.MeshStandardMaterial({
//   color: 0x0000000,
//   metalness: 0.2,
//   roughness: 0.4,
//   fog: false,
// });
// const floor = new THREE.Mesh(plan, planMaterial);
// floor.rotation.x = -Math.PI / 2; // deita o plano (horizontal)
// floor.receiveShadow = true;

// scene.add(floor);

// recebe sombras

new EXRLoader().load("./sunset.exr ", (texture) => {
  texture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = texture;
  scene.background = texture;
  scene.environmentIntensity = 0.5;
  animate(); // anima só depois que carregar
});

scene.add(new THREE.AmbientLight(0xffffff, 0.3));

const renderTarget = new THREE.WebGLRenderTarget(
  window.innerWidth,
  window.innerHeight,
  {
    samples: 4,
  }
);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // suaviza movimento
controls.dampingFactor = 0.05;
controls.enablePan = true; // mover lateralmente
controls.enableZoom = true; // zoom com scroll
controls.target.set(0, 0, 0); // ponto que a câmera olha

const composer = new EffectComposer(renderer, renderTarget);

composer.addPass(new RenderPass(scene, camera)); // renderiza a cena normal

const filmPass = new FilmPass(0.2, 0, 2048, false);

composer.addPass(filmPass);

function animate() {
  composer.render();
  controls.update();
  requestAnimationFrame(animate);
  console.log(
    "Camera:",
    camera.position.x,
    camera.position.y,
    camera.position.z,
    "Target:",
    controls.target.x,
    controls.target.y,
    controls.target.z
  );
}
animate();

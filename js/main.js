// main.js — Orbit Controls Personalizado (Mini Galaxia Espiral)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let camera, controls, scene, renderer;
let planetPivots = [];

init();

function init() {
  // === Escena y cámara ===
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000010); // espacio profundo
  scene.fog = new THREE.FogExp2(0x000010, 0.0008);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setAnimationLoop(animate);
  document.body.appendChild(renderer.domElement);

  camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 1, 8000);
  camera.position.set(600, 400, 600);

  // === Controles ===
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 100;
  controls.maxDistance = 3000;

  // === Luces ===
  const ambient = new THREE.AmbientLight(0xaaaaaa, 0.6);
  scene.add(ambient);

  const starLight = new THREE.PointLight(0xffffff, 2, 0, 2);
  starLight.position.set(0, 0, 0);
  scene.add(starLight);

  // === Estrellas de fondo ===
  const starGeo = new THREE.BufferGeometry();
  const starCount = 2000;
  const starPositions = [];
  for (let i = 0; i < starCount; i++) {
    const x = (Math.random() - 0.5) * 5000;
    const y = (Math.random() - 0.5) * 5000;
    const z = (Math.random() - 0.5) * 5000;
    starPositions.push(x, y, z);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // === Galaxia espiral (puntos) ===
  const galaxyGeo = new THREE.BufferGeometry();
  const galaxyPositions = [];
  const galaxyCount = 1500;
  const arms = 4;
  for (let i = 0; i < galaxyCount; i++) {
    const arm = i % arms;
    const angle = (i / galaxyCount) * Math.PI * 10 + (arm * Math.PI * 2) / arms;
    const radius = Math.random() * 600;
    const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 20;
    const y = (Math.random() - 0.5) * 50;
    const z = Math.sin(angle) * radius + (Math.random() - 0.5) * 20;
    galaxyPositions.push(x, y, z);
  }
  galaxyGeo.setAttribute('position', new THREE.Float32BufferAttribute(galaxyPositions, 3));
  const galaxyMat = new THREE.PointsMaterial({ color: 0xffcc88, size: 3 });
  const galaxy = new THREE.Points(galaxyGeo, galaxyMat);
  scene.add(galaxy);

  // === Planetas ===
  addPlanet(200, 20, 0x88c0d0, 0.015); // azul
  addPlanet(350, 30, 0xa3be8c, 0.01);  // verde
  addPlanet(500, 25, 0xd08770, 0.008); // naranja

  // === Nave espacial ===
  const shipPivot = new THREE.Object3D();
  scene.add(shipPivot);
  planetPivots.push({ pivot: shipPivot, speed: 0.02 });

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(5, 5, 30, 16),
    new THREE.MeshStandardMaterial({ color: 0x4444ff, metalness: 0.6, roughness: 0.3 })
  );
  body.rotation.z = Math.PI / 2;
  body.position.x = 100;
  shipPivot.add(body);

  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(6, 12, 16),
    new THREE.MeshStandardMaterial({ color: 0xff3333 })
  );
  nose.position.set(115, 0, 0);
  nose.rotation.z = Math.PI / 2;
  shipPivot.add(nose);

  // === Asteroides ===
  const asteroidMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 1 });
  for (let i = 0; i < 300; i++) {
    const asteroid = new THREE.Mesh(new THREE.SphereGeometry(3, 8, 8), asteroidMat);
    asteroid.position.set(
      (Math.random() - 0.5) * 2000,
      (Math.random() - 0.5) * 200,
      (Math.random() - 0.5) * 2000
    );
    scene.add(asteroid);
  }

  // Resize
  window.addEventListener('resize', onWindowResize);
}

// === Función auxiliar para planetas ===
function addPlanet(distance, size, color, speed) {
  const pivot = new THREE.Object3D();
  scene.add(pivot);
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(size, 32, 24),
    new THREE.MeshStandardMaterial({ color })
  );
  planet.position.x = distance;
  pivot.add(planet);
  planetPivots.push({ pivot, speed });
}

// === Resize ===
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// === Animación ===
function animate() {
  planetPivots.forEach(obj => {
    obj.pivot.rotation.y += obj.speed;
  });

  controls.update();
  renderer.render(scene, camera);
}

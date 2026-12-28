// Hero object Lunaris Teams — bukan game, ini etalase compro.
// 12 teknik rendering diterapkan halus ke satu objek hero (bulan Lunaris
// di atas pedestal sistem/gudang abstrak) supaya materialnya realistis,
// bukan plastik, tapi tetap ringan dan tidak mengganggu teks.
// 1 PBR · 2 Normal map · 3 Roughness map · 4 Clearcoat · 5 AO (kontak/baked)
// 6 Environment lighting (PMREM) · 7 Planar reflection · 8 Fog + light shaft
// 9 GPU particles (debu cahaya) · 10 Emissive + HDR bloom
// 11 Motion blur halus (afterimage) · 12 ACES filmic tone mapping
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { AfterimagePass } from 'three/addons/postprocessing/AfterimagePass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const canvas = document.getElementById('hero-3d');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && !reduceMotion) {
  try {
    init(canvas);
  } catch (err) {
    canvas.remove(); // fallback: gradasi CSS hero tetap tampil
  }
} else if (canvas) {
  canvas.remove();
}

function makeNoiseTexture(size, base, spread, repeat) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = base + (Math.random() - 0.5) * spread;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

function makeNormalTexture(size, repeat) {
  // Normal map prosedural: permukaan batu/logam berpori halus.
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const n = Math.sin(x * 0.35) * Math.cos(y * 0.3) + (Math.random() - 0.5) * 0.9;
      img.data[i] = 128 + n * 42;
      img.data[i + 1] = 128 + Math.cos(x * 0.22 + y * 0.18) * 36;
      img.data[i + 2] = 235;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

function makeRadialShadowTexture() {
  // AO kontak/baked: bayangan lembut supaya objek menapak, tidak melayang.
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,0.72)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.34)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function init(canvas) {
  const hero = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; // 12
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07090f, 0.028); // 8: fog halus

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 1.55, 10.5);

  // 6: environment lighting 360° (PMREM) — pantulan material terasa nyata
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.6); // cahaya hangat
  keyLight.position.set(5, 8, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.radius = 6;
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x4d8dff, 1.7); // bayangan dingin
  rimLight.position.set(-7, 3, -5);
  scene.add(rimLight);
  scene.add(new THREE.HemisphereLight(0x8fb4ff, 0x0b0e18, 0.35));

  const normalTex = makeNormalTexture(256, 5); // 2
  const roughTex = makeNoiseTexture(256, 150, 130, 5); // 3
  const aoTex = makeNoiseTexture(256, 205, 70, 3); // 5 (aoMap)

  const group = new THREE.Group();
  group.position.set(2.55, -0.35, 0);
  scene.add(group);

  // Bulan Lunaris: batu PBR + clearcoat tipis seperti permukaan basah/pernis
  const moonMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8d2c2,
    metalness: 0.08,
    roughness: 0.62,
    roughnessMap: roughTex,
    normalMap: normalTex,
    normalScale: new THREE.Vector2(0.55, 0.55),
    aoMap: aoTex,
    aoMapIntensity: 0.85,
    clearcoat: 0.55, // 4
    clearcoatRoughness: 0.32,
    envMapIntensity: 0.9,
  });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.55, 72, 72), moonMat);
  moon.position.y = 2.05;
  moon.castShadow = true;
  group.add(moon);

  // Cincin orbit logam: PBR metal + emissive tipis (10)
  const ringMat = new THREE.MeshPhysicalMaterial({
    color: 0x9db8e8,
    metalness: 1,
    roughness: 0.24,
    roughnessMap: roughTex,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18,
    emissive: 0x1256c4,
    emissiveIntensity: 0.55,
    envMapIntensity: 1.5,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.045, 24, 180), ringMat);
  ring.position.y = 2.05;
  ring.rotation.set(1.18, 0.25, 0);
  group.add(ring);

  // Pedestal sistem: blok-blok seperti rak gudang / modul sistem
  const steelMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a3550,
    metalness: 0.85,
    roughness: 0.38,
    roughnessMap: roughTex,
    normalMap: normalTex,
    normalScale: new THREE.Vector2(0.22, 0.22),
    aoMap: aoTex,
    aoMapIntensity: 0.9,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.1,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x111111,
    emissive: 0xffc400,
    emissiveIntensity: 2.4,
    roughness: 0.4,
  });
  const blocks = [
    [-1.15, 0.28, 0, 1.15, 0.56, 1.15],
    [0.05, 0.28, 0.12, 1.3, 0.56, 1.3],
    [1.28, 0.28, -0.08, 1.0, 0.56, 1.0],
    [-0.62, 0.84, 0.05, 1.25, 0.56, 1.25],
    [0.72, 0.84, -0.02, 1.1, 0.56, 1.1],
    [0.02, 1.4, 0, 1.35, 0.56, 1.35],
  ];
  blocks.forEach(([x, y, z, w, h, d], i) => {
    const block = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), steelMat);
    block.position.set(x, y, z);
    block.castShadow = true;
    block.receiveShadow = true;
    group.add(block);
    if (i % 2 === 0) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.045, 0.02), glowMat);
      strip.position.set(x, y + 0.12, z + d / 2 + 0.012);
      group.add(strip);
    }
  });

  // 7: planar reflection lantai + lapisan gelap kasar di atasnya (pantulan lembut)
  const mirror = new Reflector(new THREE.CircleGeometry(5.4, 64), {
    clipBias: 0.003,
    textureWidth: 1024,
    textureHeight: 1024,
    color: 0x39445e,
  });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(2.55, -0.02, 0);
  scene.add(mirror);
  const floorVeil = new THREE.Mesh(
    new THREE.CircleGeometry(5.4, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0x0a0f1e,
      metalness: 0.2,
      roughness: 0.42,
      roughnessMap: roughTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(0.16, 0.16),
      transparent: true,
      opacity: 0.68,
      clearcoat: 0.6,
      clearcoatRoughness: 0.22,
    }),
  );
  floorVeil.rotation.x = -Math.PI / 2;
  floorVeil.position.set(2.55, 0.0, 0);
  floorVeil.receiveShadow = true;
  scene.add(floorVeil);

  // 5: AO kontak di bawah pedestal
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6),
    new THREE.MeshBasicMaterial({ map: makeRadialShadowTexture(), transparent: true, depthWrite: false }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(2.55, 0.02, 0);
  scene.add(contact);

  // 8: berkas cahaya volumetrik halus (kerucut aditif)
  const shaft = new THREE.Mesh(
    new THREE.ConeGeometry(2.5, 7.5, 48, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x8fb4ff,
      transparent: true,
      opacity: 0.055,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  shaft.position.set(3.6, 3.4, -0.6);
  shaft.rotation.z = 0.32;
  scene.add(shaft);

  // 9: partikel GPU — debu cahaya, bukan hujan game
  const particleCount = 420;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = 2.55 + (Math.random() - 0.5) * 9;
    positions[i * 3 + 1] = Math.random() * 5.2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      color: 0xe8dcc3,
      size: 0.035,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(particles);

  // Post-processing: 10 bloom halus + 11 motion blur sangat tipis
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42, 0.65, 0.82);
  composer.addPass(bloom);
  const afterimage = new AfterimagePass(0.72);
  composer.addPass(afterimage);
  composer.addPass(new OutputPass());

  let targetX = 0;
  let targetY = 0;
  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.55;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.3;
  });

  function resize() {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.position.z = w < 760 ? 13.5 : 10.5;
    group.position.x = w < 760 ? 0.9 : 2.55;
    mirror.position.x = floorVeil.position.x = contact.position.x = group.position.x;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let visible = true;
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
  });

  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = clock.getElapsedTime();
    group.rotation.y = Math.sin(t * 0.22) * 0.34 + targetX;
    moon.rotation.y = t * 0.06;
    moon.position.y = 2.05 + Math.sin(t * 0.8) * 0.07;
    ring.rotation.z = t * 0.14;
    particles.rotation.y = t * 0.018;
    particles.position.y = Math.sin(t * 0.35) * 0.12;
    camera.position.x += (targetX * 1.4 - camera.position.x) * 0.04;
    camera.position.y += (1.55 - targetY - camera.position.y) * 0.04;
    camera.lookAt(1.15, 1.35, 0);
    composer.render();
  }
  tick();
}

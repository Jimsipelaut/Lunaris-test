// Lunaris Teams hero 3D — objek sistem interaktif (Three.js)
// Inti icosahedron metalik + wireframe oranye, cincin orbit, node modul
// melayang, partikel debu data. Mengikuti mouse (lerp), berhenti saat
// di luar layar, statis pada prefers-reduced-motion.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const ORG = 0xff5a00, CYAN = 0x7ee7ff, VIO = 0x8b5cf6;

export function initHero3D() {
  const host = document.querySelector('[data-hero3d]');
  if (!host || host.dataset.ready) return;
  host.dataset.ready = '1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  scene.fog = new THREE.FogExp2(0x08090b, 0.045);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.4, 11.5);

  // ---- cahaya berlapis: oranye utama, cyan rim, violet fill ----
  scene.add(new THREE.AmbientLight(0x334155, 1.6));
  const key = new THREE.PointLight(ORG, 260, 40); key.position.set(6, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(CYAN, 180, 40); rim.position.set(-7, -3, 4); scene.add(rim);
  const fill = new THREE.PointLight(VIO, 110, 40); fill.position.set(-4, 6, -4); scene.add(fill);
  const front = new THREE.DirectionalLight(0xffffff, 1.1); front.position.set(2, 3, 8); scene.add(front);

  const world = new THREE.Group(); scene.add(world);

  // ---- inti: icosahedron metalik gelap + wireframe oranye + inti energi ----
  const core = new THREE.Group(); world.add(core);
  const coreSolid = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.55, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0x14181f, metalness: 0.92, roughness: 0.28,
      clearcoat: 1, clearcoatRoughness: 0.18, flatShading: true, iridescence: 0.65, iridescenceIOR: 1.6,
      sheen: 0.6, sheenColor: new THREE.Color(ORG), envMapIntensity: 1.5, specularIntensity: 1.2,
      emissive: 0x1a0a00, emissiveIntensity: 0.6,
    }));
  core.add(coreSolid);
  const coreWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.58, 1)),
    new THREE.LineBasicMaterial({ color: ORG, transparent: true, opacity: 0.95 }));
  core.add(coreWire);
  const energy = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.72, 2),
    new THREE.MeshStandardMaterial({
      color: 0x2a0e00, emissive: ORG, emissiveIntensity: 2.6,
      metalness: 0.1, roughness: 0.4, flatShading: true,
    }));
  core.add(energy);
  // halo gradien di belakang inti (sprite radial)
  const haloTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255,90,0,0.55)');
    grad.addColorStop(0.45, 'rgba(255,90,0,0.18)');
    grad.addColorStop(1, 'rgba(255,90,0,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  halo.scale.setScalar(9); halo.position.z = -1.6; world.add(halo);
  const halo2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: CYAN, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo2.scale.setScalar(13); halo2.position.set(-2.4, 1.4, -3); world.add(halo2);
  // cangkang fresnel: tepi objek menyala seperti postprocessing bloom
  const fresnel = new THREE.Mesh(new THREE.IcosahedronGeometry(1.72, 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    uniforms: { c: { value: new THREE.Color(ORG) } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(c, f * 0.85); }',
  }));
  core.add(fresnel);
  // berkas cahaya volumetrik semu dari atas
  const shaft = new THREE.Mesh(new THREE.ConeGeometry(3.4, 9, 32, 1, true), new THREE.MeshBasicMaterial({
    color: ORG, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  shaft.position.set(1.2, 3.4, -1); shaft.rotation.z = 0.32; world.add(shaft);
  const shadowBlob = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false }));
  shadowBlob.scale.set(7.5, 2.1, 1); shadowBlob.position.y = -3.25; scene.add(shadowBlob);

  // ---- cincin orbit miring (torus tipis) ----
  const rings = [];
  const ringDefs = [
    [2.75, 0.016, ORG, 1.15, 0.35], [3.25, 0.011, CYAN, 1.35, -0.5],
    [3.8, 0.008, 0x9aa3ad, 0.9, 0.9],
  ];
  for (const [r, tube, col, rx, rz] of ringDefs) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, tube, 10, 180),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75 }));
    ring.rotation.set(rx, 0, rz); world.add(ring); rings.push(ring);
  }

  // ---- node modul: kubus kecil metalik mengorbit inti ----
  const nodes = [];
  const nodeCols = [ORG, CYAN, VIO, ORG, CYAN, 0xf2f3f0];
  for (let i = 0; i < 6; i++) {
    const s = 0.2 + (i % 3) * 0.07;
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(s, s, s),
      new THREE.MeshPhysicalMaterial({
        color: 0x181d24, metalness: 0.9, roughness: 0.25, clearcoat: 0.8,
        emissive: nodeCols[i], emissiveIntensity: 0.55, flatShading: true, iridescence: 0.5, envMapIntensity: 1.4,
      }));
    const edge = new THREE.LineSegments(
      new THREE.EdgesGeometry(m.geometry),
      new THREE.LineBasicMaterial({ color: nodeCols[i], transparent: true, opacity: 0.9 }));
    m.add(edge); world.add(m);
    nodes.push({
      mesh: m, radius: 2.9 + (i % 3) * 0.55, speed: 0.22 + i * 0.045,
      phase: (i / 6) * Math.PI * 2, tilt: 0.35 + (i % 3) * 0.28, spin: 0.6 + i * 0.22,
    });
  }
  // garis penghubung inti -> node (data link)
  const linkGeo = new THREE.BufferGeometry();
  const linkPos = new Float32Array(nodes.length * 6);
  linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPos, 3));
  const links = new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial({
    color: ORG, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending,
  }));
  world.add(links);

  // ---- partikel debu data ----
  const N = 520, pPos = new Float32Array(N * 3), pCol = new Float32Array(N * 3);
  const palette = [new THREE.Color(ORG), new THREE.Color(CYAN), new THREE.Color(0xf2f3f0), new THREE.Color(VIO)];
  for (let i = 0; i < N; i++) {
    const r = 3.4 + Math.random() * 5.5, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pPos[i * 3 + 1] = r * Math.cos(ph) * 0.72;
    pPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 1.5;
    const c = palette[i % palette.length];
    pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: 0.045, vertexColors: true, transparent: true, opacity: 0.85,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  world.add(particles);

  // ---- lantai grid perspektif samar ----
  const grid = new THREE.GridHelper(26, 34, ORG, 0x232a33);
  grid.material.transparent = true; grid.material.opacity = 0.16;
  grid.position.y = -3.4; scene.add(grid);

  // ---- interaksi mouse / sentuh / scroll ----
  let mx = 0, my = 0, tx = 0, ty = 0, visible = true, raf = 0;
  const onMove = (e) => {
    tx = (e.clientX / innerWidth - 0.5) * 2;
    ty = (e.clientY / innerHeight - 0.5) * 2;
  };
  addEventListener('pointermove', onMove, { passive: true });

  const resize = () => {
    const w = host.clientWidth || 600, h = host.clientHeight || 600;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    const s = w < 560 ? 0.72 : 1; world.scale.setScalar(s);
  };
  resize(); addEventListener('resize', resize);

  const clock = new THREE.Clock();
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    mx += (tx - mx) * 0.045; my += (ty - my) * 0.045;
    world.rotation.y = mx * 0.55 + Math.sin(t * 0.12) * 0.08;
    world.rotation.x = my * 0.32;
    world.position.y = Math.sin(t * 0.9) * 0.16;
    core.rotation.y = t * 0.32; core.rotation.x = Math.sin(t * 0.4) * 0.22;
    energy.rotation.y = -t * 0.8; energy.rotation.z = t * 0.5;
    const pulse = 1 + Math.sin(t * 2.4) * 0.07; energy.scale.setScalar(pulse);
    halo.material.opacity = 0.8 + Math.sin(t * 2.4) * 0.2;
    shaft.material.opacity = 0.04 + Math.sin(t * 1.6) * 0.018;
    fresnel.scale.setScalar(1 + Math.sin(t * 2.4) * 0.03);
    rings[0].rotation.z += 0.0016; rings[1].rotation.z -= 0.0011; rings[2].rotation.z += 0.0007;
    nodes.forEach((n, i) => {
      const a = n.phase + t * n.speed;
      n.mesh.position.set(
        Math.cos(a) * n.radius,
        Math.sin(a * 1.7 + n.phase) * n.tilt + Math.sin(t * 1.3 + i) * 0.12,
        Math.sin(a) * n.radius * 0.62);
      n.mesh.rotation.x = t * n.spin; n.mesh.rotation.y = t * n.spin * 0.8;
      linkPos.set([0, 0, 0, n.mesh.position.x, n.mesh.position.y, n.mesh.position.z], i * 6);
    });
    linkGeo.attributes.position.needsUpdate = true;
    particles.rotation.y = t * 0.03;
    key.position.x = 6 + mx * 3; key.position.y = 5 - my * 3;
    camera.position.x = mx * 0.7; camera.position.y = 0.4 - my * 0.5;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };

  if (reduced) { // satu frame statis
    world.rotation.set(0.15, 0.5, 0); core.rotation.y = 0.6;
    nodes.forEach((n, i) => {
      n.mesh.position.set(Math.cos(n.phase) * n.radius, Math.sin(n.phase * 1.7) * n.tilt, Math.sin(n.phase) * n.radius * 0.62);
      linkPos.set([0, 0, 0, n.mesh.position.x, n.mesh.position.y, n.mesh.position.z], i * 6);
    });
    renderer.render(scene, camera);
    return;
  }
  new IntersectionObserver((es) => es.forEach((e) => { visible = e.isIntersecting; })).observe(host);
  frame();
  document.addEventListener('astro:before-swap', () => {
    cancelAnimationFrame(raf); removeEventListener('pointermove', onMove);
    removeEventListener('resize', resize); renderer.dispose();
  }, { once: true });
}

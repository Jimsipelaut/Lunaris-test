// Portofolio interaktif — tiap project satu objek 3D (Three.js).
// Hover: objek membesar + berputar lebih cepat + glow. Drag: putar bebas.
// Klik (tanpa drag): buka repositori. Label minimal di overlay kartu.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
let sharedEnv = null;

const ORG = 0xff5a00, CYAN = 0x7ee7ff, VIO = 0x8b5cf6, INK = 0xf2f3f0;
const mat = (color, emissive, ei = 0.5) => new THREE.MeshPhysicalMaterial({
  color: 0x161b22, metalness: 0.92, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15,
  iridescence: 0.55, iridescenceIOR: 1.55, sheen: 0.5, envMapIntensity: 1.45, specularIntensity: 1.15,
  emissive, emissiveIntensity: ei, flatShading: true,
});
const edge = (mesh, color, op = 0.9) => mesh.add(new THREE.LineSegments(
  new THREE.EdgesGeometry(mesh.geometry),
  new THREE.LineBasicMaterial({ color, transparent: true, opacity: op })));
const box = (w, h, d, col, ei) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(0, col, ei)); edge(m, col); return m; };

const builders = {
  // 01 Sistem toko material: tumpukan balok stok + cincin POS
  sagara(g) {
    const cols = [ORG, CYAN, INK, ORG, VIO, CYAN, ORG, INK, CYAN];
    let i = 0;
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) {
      const h = 0.7 + ((x + 2) * (z + 3)) % 3 * 0.55;
      const b = box(0.72, h, 0.72, cols[i++], 0.4);
      b.position.set(x * 0.85, h / 2 - 1.15, z * 0.85); g.add(b);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.03, 10, 120),
      new THREE.MeshBasicMaterial({ color: ORG, transparent: true, opacity: 0.9 }));
    ring.rotation.x = 1.25; ring.name = 'spin'; g.add(ring);
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 32), mat(0, ORG, 1.4));
    coin.position.set(0, 1.55, 0); coin.rotation.x = 1.1; coin.name = 'bob'; g.add(coin);
  },
  // 02 Presensi QR: panel QR kubus + garis scan
  qr(g) {
    const pattern = [1,1,1,0,1,0,1, 1,0,1,0,0,1,0, 1,1,1,0,1,1,1, 0,0,0,1,0,1,0, 1,0,1,1,1,0,1, 0,1,0,0,1,0,0, 1,1,1,0,1,0,1];
    pattern.forEach((on, i) => {
      if (!on) return;
      const c = box(0.3, 0.3, 0.3, i % 5 === 0 ? CYAN : INK, i % 5 === 0 ? 0.9 : 0.35);
      c.position.set((i % 7 - 3) * 0.38, (3 - Math.floor(i / 7)) * 0.38, 0); g.add(c);
    });
    const scan = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.05, 0.05),
      new THREE.MeshBasicMaterial({ color: ORG }));
    scan.name = 'scan'; scan.position.z = 0.45; g.add(scan);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.02, 8, 4),
      new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.7 }));
    frame.rotation.z = Math.PI / 4; frame.name = 'spin'; g.add(frame);
  },
  // 03 Retensi: batang cohort 3D naik
  cohort(g) {
    const cols = [VIO, CYAN, ORG, CYAN, VIO, ORG, CYAN];
    cols.forEach((col, i) => {
      const h = 0.7 + i * 0.34;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, h, 6), mat(0, col, 0.65));
      edge(bar, col); bar.position.set((i - 3) * 0.62, h / 2 - 1.3, Math.sin(i * 1.2) * 0.5);
      bar.name = 'bar' + i; g.add(bar);
    });
    const curve = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.025, 8, 90, Math.PI * 0.85),
      new THREE.MeshBasicMaterial({ color: ORG }));
    curve.rotation.z = 0.25; curve.position.y = -0.4; curve.name = 'spin'; g.add(curve);
  },
  // 04 Data warehouse: skema bintang — pusat + node dimensi
  star(g) {
    const center = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 1), mat(0, ORG, 1.1));
    edge(center, ORG); center.name = 'core'; g.add(center);
    const pts = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const col = [CYAN, VIO, INK][i % 3];
      const n = box(0.42, 0.42, 0.42, col, 0.7);
      n.position.set(Math.cos(a) * 2.05, Math.sin(a * 2) * 0.85, Math.sin(a) * 1.25);
      n.name = 'node' + i; g.add(n); pts.push(0, 0, 0, n.position.x, n.position.y, n.position.z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
    g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
      color: ORG, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending })));
  },
  // 05 OurSpace: HP melayang + orbit widget
  phone(g) {
    const body = box(1.25, 2.5, 0.16, CYAN, 0.45); body.name = 'core'; g.add(body);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.18),
      new THREE.MeshBasicMaterial({ color: 0x0b2530 }));
    screen.position.z = 0.09; g.add(screen);
    [[-0.26, 0.72, ORG], [0.26, 0.72, VIO], [-0.26, 0.05, CYAN], [0.26, 0.05, ORG]].forEach(([x, y, col]) => {
      const w = box(0.4, 0.52, 0.05, col, 1.0); w.position.set(x, y, 0.14); g.add(w);
    });
    const bar = box(0.92, 0.16, 0.05, INK, 0.8); bar.position.set(0, -0.72, 0.14); g.add(bar);
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 20), mat(0, [ORG, CYAN, VIO][i], 1.2));
      s.name = 'orbit' + i; g.add(s);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.02, 8, 110),
      new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.75 }));
    ring.rotation.x = 1.2; ring.name = 'spin'; g.add(ring);
  },
  // 06 Segmentasi ML: klaster titik berwarna
  cluster(g) {
    const centers = [[-1.15, 0.75, 0, ORG], [1.2, 0.55, -0.4, CYAN], [0, -1.0, 0.5, VIO], [1.35, -0.85, 0.6, INK]];
    centers.forEach(([cx, cy, cz, col], ci) => {
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), mat(0, col, 1.3));
      core.position.set(cx, cy, cz); core.name = 'core'; g.add(core);
      for (let i = 0; i < 14; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.07 + Math.random() * 0.06, 10, 10),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 }));
        const r = 0.45 + Math.random() * 0.75, th = Math.random() * 6.28, ph = Math.acos(2 * Math.random() - 1);
        s.position.set(cx + r * Math.sin(ph) * Math.cos(th), cy + r * Math.cos(ph), cz + r * Math.sin(ph) * Math.sin(th));
        g.add(s);
      }
    });
  },
};

export function initPorto3D() {
  document.querySelectorAll('[data-porto3d]').forEach((card) => {
    if (card.dataset.ready) return; card.dataset.ready = '1';
    const host = card.querySelector('.porto-stage');
    const kind = card.dataset.porto3d;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    if (!sharedEnv) { const pm = new THREE.PMREMGenerator(renderer); sharedEnv = pm.fromScene(new RoomEnvironment(), 0.04).texture; }
    scene.environment = sharedEnv; scene.environmentIntensity = 0.5;
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50); camera.position.set(0, 0.6, 8.6);
    scene.add(new THREE.AmbientLight(0x334155, 1.7));
    const key = new THREE.PointLight(ORG, 150, 30); key.position.set(5, 5, 6); scene.add(key);
    const rim = new THREE.PointLight(CYAN, 110, 30); rim.position.set(-6, -2, 4); scene.add(rim);
    const dir = new THREE.DirectionalLight(0xffffff, 1.2); dir.position.set(2, 4, 7); scene.add(dir);
    const group = new THREE.Group(); scene.add(group);
    (builders[kind] || builders.sagara)(group);
    group.rotation.x = 0.18;
    const pN = 130, pp = new Float32Array(pN * 3);
    for (let i = 0; i < pN; i++) { pp[i*3] = (Math.random()-0.5)*8; pp[i*3+1] = (Math.random()-0.5)*5.4; pp[i*3+2] = -1.5 - Math.random()*2.5; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: ORG, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(dust);
    const floor = new THREE.GridHelper(14, 22, ORG, 0x232a33);
    floor.material.transparent = true; floor.material.opacity = 0.13; floor.position.y = -2.35; scene.add(floor);
    const cursorLight = new THREE.PointLight(0xffffff, 0, 18); cursorLight.position.set(0, 1, 5); scene.add(cursorLight);

    let hover = 0, hoverT = 0, dragX = 0.5, dragY = 0.18, velX = 0, dragging = false, moved = 0, visible = true;
    let px = 0, py = 0;
    card.addEventListener('pointerenter', () => hoverT = 1);
    card.addEventListener('pointerleave', () => { hoverT = 0; dragging = false; card.classList.remove('dragging'); });
    card.addEventListener('pointerdown', (e) => {
      dragging = true; moved = 0; px = e.clientX; py = e.clientY;
      card.setPointerCapture(e.pointerId); card.classList.add('dragging');
    });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      cursorLight.position.x = ((e.clientX - r.left) / r.width - 0.5) * 9;
      cursorLight.position.y = (0.5 - (e.clientY - r.top) / r.height) * 6;
      if (!dragging) return;
      const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      dragX += dx * 0.012; velX = dx * 0.012;
      dragY = Math.max(-0.9, Math.min(1.1, dragY + dy * 0.008));
    });
    card.addEventListener('pointerup', () => { dragging = false; card.classList.remove('dragging'); });
    card.addEventListener('click', (e) => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);

    const resize = () => {
      const w = host.clientWidth || 400, h = host.clientHeight || 320;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize(); addEventListener('resize', resize);
    new IntersectionObserver((es) => es.forEach((e) => visible = e.isIntersecting)).observe(card);

    const clock = new THREE.Clock(); let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = clock.getElapsedTime();
      hover += (hoverT - hover) * 0.08;
      if (!dragging) { dragX += velX; velX *= 0.94; dragX += 0.0035 + hover * 0.014; }
      group.rotation.y = dragX; group.rotation.x = dragY + Math.sin(t * 0.8) * 0.04;
      group.position.y = Math.sin(t * 1.15) * 0.13;
      group.scale.setScalar(1 + hover * 0.13);
      key.intensity = 150 + hover * 170; cursorLight.intensity = hover * 90; dust.rotation.y = t * 0.05; dust.material.opacity = 0.35 + hover * 0.45;
      group.traverse((o) => {
        if (o.name === 'spin') o.rotation.z += 0.006 + hover * 0.02;
        else if (o.name === 'bob') { o.position.y = 1.55 + Math.sin(t * 2) * 0.16; o.rotation.z = t * 1.4; }
        else if (o.name === 'scan') o.position.y = Math.sin(t * (1.4 + hover * 2.2)) * 1.35;
        else if (o.name === 'core') { o.rotation.y = t * 0.7; o.rotation.x = Math.sin(t) * 0.3; }
        else if (o.name.startsWith('node')) { o.rotation.x = t; o.rotation.y = t * 0.8; }
        else if (o.name.startsWith('bar')) o.scale.y = 1 + Math.sin(t * 2.2 + (+o.name.slice(3))) * (0.05 + hover * 0.13);
        else if (o.name.startsWith('orbit')) {
          const i = +o.name.slice(5), a = t * (0.9 + hover) + i * 2.1;
          o.position.set(Math.cos(a) * 1.95, Math.sin(a * 1.6) * 0.9, Math.sin(a) * 1.1);
        }
      });
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    if (reduced) { group.rotation.set(0.18, 0.6, 0); renderer.render(scene, camera); return; }
    frame();
    document.addEventListener('astro:before-swap', () => {
      cancelAnimationFrame(raf); removeEventListener('resize', resize); renderer.dispose();
    }, { once: true });
  });
}

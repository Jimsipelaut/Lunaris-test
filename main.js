import * as THREE from 'three';

// =================================================================
// BAGIAN 1: LOGIKA APLIKASI (TETAP SAMA)
// =================================================================

// Fungsi untuk Sidebar Mobile
function setupSidebar() {
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const overlay = document.getElementById('overlay');
    const sidebarLinks = document.querySelectorAll('.sidebar-link');

    const toggleSidebar = () => {
        document.body.classList.toggle('sidebar-open');
    };

    hamburgerBtn.addEventListener('click', toggleSidebar);
    overlay.addEventListener('click', toggleSidebar);
    sidebarLinks.forEach(link => {
        link.addEventListener('click', toggleSidebar);
    });
}

async function fetchDataAndDisplay(url, container, cardRenderer) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`File tidak ditemukan: ${response.statusText}`);
        const data = await response.json();
        data.forEach((item, index) => {
            const cardElement = cardRenderer(item, index);
            container.appendChild(cardElement);
        });
    } catch (error) {
        console.error('Error fetching data:', error);
        container.innerHTML = `<p class="col-span-full text-center text-red-500">Gagal memuat konten.</p>`;
    }
}

function renderServiceCard(service) {
    const card = document.createElement('div');
    card.className = "reveal border border-[var(--border-color)] p-8 rounded-sm hover:shadow-xl transition-shadow duration-300";
    card.innerHTML = `
        <h4 class="text-3xl font-bold mb-3 font-serif">${service.title}</h4>
        <p class="text-gray-600 mb-6 text-base">${service.description}</p>
        <div class="flex flex-wrap gap-2">
            ${service.tags.map(tag => `<span class="bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1 rounded-full">${tag}</span>`).join('')}
        </div>
    `;
    return card;
}

function renderPortfolioCard(item, index) {
    const card = document.createElement('div');
    const isReversed = index % 2 !== 0; // Menentukan layout ganjil/genap
    card.className = `reveal grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-center`;
    
    const imageHTML = `
        <div class="overflow-hidden rounded-sm ${isReversed ? 'md:order-last' : ''}">
            <img src="${item.image}" alt="${item.title}" loading="lazy" class="w-full h-full object-cover aspect-[4/3] hover:scale-105 transition-transform duration-500">
        </div>`;

    const textHTML = `
        <div>
            <p class="text-lg" style="color: var(--accent-color);">${item.category}</p>
            <h4 class="text-4xl font-bold my-3 font-serif">${item.title}</h4>
            <p class="text-gray-600 text-base">${item.description}</p>
        </div>`;

    card.innerHTML = imageHTML + textHTML;
    return card;
}

document.addEventListener('DOMContentLoaded', async () => {
    setupSidebar(); // Menjalankan fungsi sidebar
    await Promise.all([
        fetchDataAndDisplay('./data/services.json', document.getElementById('services-container'), renderServiceCard),
        fetchDataAndDisplay('./data/portofolio.json', document.getElementById('portfolio-container'), renderPortfolioCard)
    ]);
    setupScrollAnimations();
    setupActiveLinkHighlighting();
});

function setupScrollAnimations() {
    setTimeout(() => {
        ScrollTrigger.batch(".reveal", {
            interval: 0.1,
            batchMax: 5,
            onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, stagger: 0.15, ease: 'power2.out', duration: 1 }),
            onLeaveBack: batch => gsap.set(batch, { opacity: 0, y: 40, overwrite: true })
        });
    }, 300);
}

function setupActiveLinkHighlighting() {
    const sections = gsap.utils.toArray('main section');
    const navLinks = gsap.utils.toArray('header .nav-link');
    sections.forEach(section => {
        ScrollTrigger.create({
            trigger: section,
            start: "top center",
            end: "bottom center",
            onToggle: self => {
                const targetLink = document.querySelector(`header .nav-link[href="#${section.id}"]`);
                if (targetLink && self.isActive) {
                    navLinks.forEach(link => link.classList.remove('nav-link-active'));
                    targetLink.classList.add('nav-link-active');
                }
            }
        });
    });
}

// =================================================================
// BAGIAN 2: LOGIKA 3D "PARTIKEL DINAMIS" (VERSI MODERN)
// =================================================================

// Inisialisasi Scene, Camera, dan Renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({
    canvas: document.querySelector('#bg-canvas'),
    antialias: true,
    alpha: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
camera.position.z = 5;

// Membuat Partikel
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 20000; // Jumlah partikel

const positions = new Float32Array(particlesCount * 3); // x, y, z untuk setiap partikel

for (let i = 0; i < particlesCount * 3; i++) {
    // Memberi posisi acak dalam sebuah kubus besar
    positions[i] = (Math.random() - 0.5) * 15;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

// Tekstur untuk setiap partikel (lingkaran halus)
const textureLoader = new THREE.TextureLoader();
// INI KODE PERBAIKANNYA
const particleTexture = textureLoader.load('https://threejs.org/examples/textures/sprites/disc.png');

// Material Partikel
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.025,
    sizeAttenuation: true, // Partikel mengecil saat jauh
    color: new THREE.Color('#BDB7AB'), // Menggunakan warna aksen dari web
    map: particleTexture,
    transparent: true,
    alphaMap: particleTexture,
    blending: THREE.AdditiveBlending, // Efek menyala saat partikel tumpang tindih
    depthWrite: false, // Menghindari artefak rendering
});

// Membuat objek Points (sistem partikel)
const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

// Mouse tracking
const mouse = new THREE.Vector2();
window.addEventListener('mousemove', (event) => {
    // Normalisasi posisi mouse dari -0.5 sampai 0.5
    mouse.x = (event.clientX / window.innerWidth) - 0.5;
    mouse.y = (event.clientY / window.innerHeight) - 0.5;
});

// Fungsi Animasi
const clock = new THREE.Clock();
function animate() {
    const elapsedTime = clock.getElapsedTime();

    // 1. Animasi partikel berputar secara perlahan
    particles.rotation.y = elapsedTime * 0.05;

    // 2. Interaksi mouse yang lebih halus untuk menggerakkan kamera
    // Memberikan efek paralaks yang elegan
    const targetX = mouse.x * 0.5;
    const targetY = -mouse.y * 0.5; // Dibalik agar terasa alami
    
    // Interpolasi untuk pergerakan kamera yang mulus
    camera.position.x += (targetX - camera.position.x) * 0.02;
    camera.position.y += (targetY - camera.position.y) * 0.02;
    camera.lookAt(scene.position);

    // Render scene
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();

// Menangani resize window
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
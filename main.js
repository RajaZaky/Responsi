import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://unpkg.com/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

// 1. SETUP WAJIB
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Warna langit biru muda

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(8, 5, 8); // Posisi awal kamera

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true; // Biar ada bayangan
document.body.appendChild(renderer.domElement);

// 2. CONTROLS
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableRotate = true; // Ubah ke true dulu biar bisa ngecek sekeliling
controls.enablePan = true;
controls.enableZoom = true;

// 3. LIGHT
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(5, 10, 5);
scene.add(dirLight);

// 4. LOADER & VARIABLES
const loader = new GLTFLoader();
let mixer;
let cow, bubble;
let clock = new THREE.Clock();

// Sesuaikan path ini. Coba hilangkan 'public/' jika pakai Vite
loader.load('public/models/farm.glb', (gltf) => {
    console.log("Model Loaded!", gltf); // Cek console apakah loaded
    scene.add(gltf.scene);

    // Cek nama objek di console browser untuk memastikan nama 'cow_main' benar
    // gltf.scene.traverse((child) => { console.log(child.name); }); 

    cow = gltf.scene.getObjectByName('cow_main');
    bubble = gltf.scene.getObjectByName('bubble_chat');

    mixer = new THREE.AnimationMixer(gltf.scene);

    // Pastikan nama animasi juga benar (case sensitive)
    const cowAnim = THREE.AnimationClip.findByName(gltf.animations, 'cow_idle');
    const bubbleAnim = THREE.AnimationClip.findByName(gltf.animations, 'bubble_float');

    if (cowAnim) {
        mixer.clipAction(cowAnim).play();
    } else {
        console.warn("Animasi cow_idle tidak ditemukan");
    }
    
    if (bubbleAnim) mixer.clipAction(bubbleAnim).play();

}, undefined, (error) => {
    console.error("Error loading model:", error); // Ini akan memberitahu kenapa gagal load
});

// 5. RAYCASTER
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    if (!cow) return;

    // recursive: true biar kena anak-anak objectnya juga
    const hits = raycaster.intersectObject(cow, true); 

    if (hits.length > 0) {
        zoomToCow();
    }
});

function zoomToCow() {
    if(!cow) return;
    const target = cow.position.clone();
    const camTarget = target.clone().add(new THREE.Vector3(3, 3, 3)); // Sedikit dijauhkan

    // Simple lerp manual (karena lerp native camera butuh loop update)
    // Untuk hasil smooth harus ditaruh di function animate, tapi ini quick fix:
    camera.position.copy(camTarget);
    controls.target.copy(target);
    controls.update();
}

// 6. RESIZE
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// 7. LOOP
function animate() {
    requestAnimationFrame(animate);
    if (mixer) mixer.update(clock.getDelta());
    controls.update();
    renderer.render(scene, camera);
}

animate();
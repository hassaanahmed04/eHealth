import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

let scene, camera, renderer, controls;
const meshes = {};

init();
loadModels();

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 200);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const light1 = new THREE.DirectionalLight(0xffffff, 1);
    light1.position.set(1, 1, 1);
    scene.add(light1);
    scene.add(new THREE.AmbientLight(0x888888));

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

function loadModels() {
    const loader = new GLTFLoader();
    const models = [
        { name: "gm", path: "/static/output_meshes/gray_matter.glb", color: 0xff5555 },
        { name: "wm", path: "/static/output_meshes/white_matter.glb", color: 0xffffff },
        { name: "csf", path: "/static/output_meshes/csf.glb", color: 0x5599ff },
    ];

    models.forEach(m => {
        loader.load(m.path, gltf => {
            const mesh = gltf.scene.children[0];
            mesh.traverse(node => {
                if (node.isMesh) {
                    node.material = new THREE.MeshStandardMaterial({
                        color: m.color,
                        transparent: true,
                        opacity: document.getElementById(m.name).value
                    });
                }
            });
            scene.add(mesh);
            meshes[m.name] = mesh;
        });
    });

    animate();
}

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

["gm", "wm", "csf"].forEach(id => {
    document.getElementById(id).addEventListener('input', e => {
        const mesh = meshes[id];
        if (mesh) {
            mesh.traverse(node => {
                if (node.isMesh) node.material.opacity = parseFloat(e.target.value);
            });
        }
    });
});

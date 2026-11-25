import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// 1. LA SCÈNE + BROUILLARD (Fog)
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111625); // Fond bleu nuit
// [AJOUT] Brouillard exponentiel assorti à la couleur du fond
scene.fog = new THREE.FogExp2(0x111625, 0.06);

// 2. LA CAMÉRA
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 5);

// 3. LE RENDERER
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 4. LES LUMIÈRES
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 2);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

// 5. TON OBJET GÉNÉRIQUE TEXTURÉ (décalé à gauche à x = -1.5)
const textureLoader = new THREE.TextureLoader();
const crateTexture = textureLoader.load('./ma texture.jpg');
crateTexture.colorSpace = THREE.SRGBColorSpace;

const geometry = new THREE.BoxGeometry(1.2, 1.2, 1.2);
const material = new THREE.MeshStandardMaterial({ map: crateTexture });
const cube = new THREE.Mesh(geometry, material);
cube.position.set(-1.5, 0, 0); // Décalé à gauche pour laisser de la place au modèle 3D
scene.add(cube);

// 6. [AJOUT] CHARGEMENT D'UN MODÈLE 3D EXTERNE (.gltf / .glb) à droite (x = 1.5)
const gltfLoader = new GLTFLoader();
let modele3D = null;

gltfLoader.load(
    'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Duck/glTF-Binary/Duck.glb',
    (gltf) => {
        modele3D = gltf.scene;
        modele3D.position.set(1.5, -0.8, 0);
        modele3D.scale.set(1, 1, 1);
        scene.add(modele3D);
        console.log("Canard chargé avec succès !");
    },
    undefined,
    (error) => console.error('Erreur chargement modèle 3D :', error)
);

// 7. [AJOUT] SYSTÈME DE PARTICULES (Pluie / Étoiles)
const nbParticules = 600;
const positions = new Float32Array(nbParticules * 3); // 3 coordonnées (x, y, z) par particule

for (let i = 0; i < nbParticules * 3; i += 3) {
    positions[i]     = (Math.random() - 0.5) * 20; // X entre -10 et +10
    positions[i + 1] = (Math.random() - 0.5) * 20; // Y entre -10 et +10
    positions[i + 2] = (Math.random() - 0.5) * 20; // Z entre -10 et +10
}

const particulesGeo = new THREE.BufferGeometry();
particulesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const particulesMat = new THREE.PointsMaterial({
    color: 0x88ccff,
    size: 0.08
});
const pluie = new THREE.Points(particulesGeo, particulesMat);
scene.add(pluie);

// 8. [AJOUT] CAPTEURS SMARTPHONE : DeviceOrientation & DeviceMotion
let modeSmartphone = false;
let targetRotX = 0;
let targetRotY = 0;

function activerEcouteursCapteurs() {
    // DeviceOrientation : inclinaison du téléphone (beta = avant/arrière, gamma = gauche/droite)
    window.addEventListener('deviceorientation', (event) => {
        if (event.beta !== null && event.gamma !== null) {
            modeSmartphone = true;
            // Conversion degrés -> radians (Math.PI / 180)
            targetRotX = (event.beta - 45) * (Math.PI / 180);
            targetRotY = event.gamma * (Math.PI / 180);

            const info = document.getElementById('sensor-info');
            if (info) {
                info.textContent = `Inclinaison : β=${Math.round(event.beta)}° γ=${Math.round(event.gamma)}°`;
            }
        }
    });

    // DeviceMotion : accélération / secousse du téléphone
    window.addEventListener('devicemotion', (event) => {
        const acc = event.acceleration;
        if (acc && (Math.abs(acc.x) > 12 || Math.abs(acc.y) > 12)) {
            // Si on secoue fort le téléphone, le cube grossit brièvement
            cube.scale.set(1.5, 1.5, 1.5);
        } else {
            // Retour progressif à la taille normale
            cube.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
        }
    });
}

// Gestion du clic sur le bouton (obligatoire sur iOS 13+, direct sur Android)
const btnCapteurs = document.getElementById('btn-capteurs');
if (btnCapteurs) {
    btnCapteurs.addEventListener('click', () => {
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
            DeviceOrientationEvent.requestPermission()
                .then(state => {
                    if (state === 'granted') activerEcouteursCapteurs();
                })
                .catch(console.error);
        } else {
            activerEcouteursCapteurs();
            document.getElementById('sensor-info').textContent = 'Capteurs activés (incline le téléphone)';
        }
    });
}

// Adaptation automatique si on redimensionne la fenêtre
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// 9. BOUCLE D'ANIMATION
function animate() {
    if (modeSmartphone) {
        // Les objets suivent l'inclinaison du smartphone
        cube.rotation.x = targetRotX;
        cube.rotation.y = targetRotY;
        if (modele3D) {
            modele3D.rotation.x = targetRotX;
            modele3D.rotation.y = targetRotY;
        }
    } else {
        // Sur PC (sans gyroscope), rotation automatique classique
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
        if (modele3D) {
            modele3D.rotation.y += 0.01;
        }
    }

    // Animation de la chute des particules de pluie
    const posArray = pluie.geometry.attributes.position.array;
    for (let i = 1; i < posArray.length; i += 3) {
        posArray[i] -= 0.05; // Descente sur l'axe Y
        if (posArray[i] < -10) {
            posArray[i] = 10; // Remonte en haut une fois arrivé en bas
        }
    }
    pluie.geometry.attributes.position.needsUpdate = true;

    controls.update();
    renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);
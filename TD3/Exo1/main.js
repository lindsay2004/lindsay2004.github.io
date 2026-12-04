import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// STUDIO 3D
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050814);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 4;
controls.maxDistance = 12;

// Lumière 
const ambientLight = new THREE.AmbientLight(0xffffff, 1.8);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(5, 3, 5);
scene.add(dirLight);

// 2. CRÉATION DU GLOBE TERRESTRE ET AJOUT DE LA TEXTURE
const RAYON_TERRE = 1;
const textureLoader = new THREE.TextureLoader();
const earthTexture = textureLoader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg');
earthTexture.colorSpace = THREE.SRGBColorSpace;

const earthGeo = new THREE.SphereGeometry(RAYON_TERRE, 64, 64);
const earthMat = new THREE.MeshStandardMaterial({ map: earthTexture });
const terre = new THREE.Mesh(earthGeo, earthMat);
scene.add(terre);

// 3. FONCTION DE CONVERSION LATITUDE / LONGITUDE -> COORDONNÉES 3D (X, Y, Z)
// Rappel du cours : dans Three.js, l'axe Y pointe vers le Nord
function latLonToCartesien(lat, lon, rayon) {
    const phi = (90 - lat) * (Math.PI / 180);        // Angle polaire depuis le pôle Nord
    const theta = (lon + 180) * (Math.PI / 180);     // Angle azimutal autour de l'équateur

    const x = -rayon * Math.sin(phi) * Math.cos(theta);
    const y =  rayon * Math.cos(phi);
    const z =  rayon * Math.sin(phi) * Math.sin(theta);

    return new THREE.Vector3(x, y, z);
}

// 4. RÉCUPÉRATION DE NOTRE POSITION GPS + MARQUEUR 3D
const statusDiv = document.getElementById('status');

if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;

            // Calcul de la position 3D légèrement au-dessus de la surface (RAYON_TERRE + 0.03)
            const maPos3D = latLonToCartesien(lat, lon, RAYON_TERRE + 0.03);

            // Création d'un marqueur 3D rouge vif pour notre position
            const markerGeo = new THREE.SphereGeometry(0.045, 16, 16);
            const markerMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
            const monMarqueur = new THREE.Mesh(markerGeo, markerMat);
            monMarqueur.position.copy(maPos3D);
            scene.add(monMarqueur);

            // On oriente la caméra face à notre position géographique !
            const camPos = latLonToCartesien(lat, lon, 5.2);
            camera.position.copy(camPos);
            controls.update();

            statusDiv.textContent = `Position GPS trouvée (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`;
        },
        (err) => {
            statusDiv.textContent = `GPS indisponible (${err.message})`;
            statusDiv.style.color = '#f87171';
        },
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 10000 }
    );
}

// 5. CHARGEMENT DES PAYS ET DRAPEAUX VIA RESTCOUNTRIES + FLAGCDN (sans blocage CORS)
fetch('https://api.restcountries.com/countries/v5?q=stan&limit=5&api_key=rc_live_3c016bda6b3d41239f68bcac382a955a')
    .then(res => res.json())
    .then(countries => {
        countries.forEach(country => {
            if (country.latlng && country.latlng.length === 2 && country.cca2) {
                const [lat, lon] = country.latlng;
                const codePays = country.cca2.toLowerCase(); // ex: 'fr', 'cm', 'us'
                const pos3D = latLonToVector3(lat, lon, RAYON_TERRE + 0.015);

                // Chargement du drapeau depuis flagcdn (compatible WebGL / Three.js)
                const flagUrl = `https://flagcdn.com/w80/${codePays}.png`;
                const flagTex = textureLoader.load(flagUrl);
                flagTex.colorSpace = THREE.SRGBColorSpace;

                const flagGeo = new THREE.PlaneGeometry(0.11, 0.07);
                const flagMat = new THREE.MeshBasicMaterial({
                    map: flagTex,
                    side: THREE.DoubleSide
                });
                const flagMesh = new THREE.Mesh(flagGeo, flagMat);

                flagMesh.position.copy(pos3D);
                flagMesh.lookAt(pos3D.clone().multiplyScalar(2));

                scene.add(flagMesh);
            }
        });
    })
    .catch(err => console.error('Erreur API RestCountries :', err));

// 6. BOUCLE D'ANIMATION
function animate() {
    controls.update();
    renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);
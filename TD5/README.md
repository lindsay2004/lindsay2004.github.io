# HOLOEARTH — Spatial Intelligence System
Prototype universitaire : IA de vision + géolocalisation + représentation 3D.


## Démonstration
- Glisser et zoomer avec la souris, cliquer sur un point du globe pour afficher latitude/longitude.
- Activer la caméra IA et autoriser la webcam. Montrer une main bien éclairée, paume ouverte ; déplacer la main horizontalement et verticalement. Le squelette des 21 points est superposé à l'image.
- Former une pince pouce/index et varier légèrement son ouverture pour zoomer. Plus fiable : montrer deux mains, les écarter ou les rapprocher. Fermer le poing pour arrêter la rotation automatique.
- Choisir une ville (Douala, par exemple), puis Explorer. Tracer une route depuis Nice et lire la distance à vol d'oiseau.
- Cliquer sur Ma position réelle et accepter la permission. La précision dépend du navigateur et du matériel. Le PC n'a pas forcément de GPS.
- Sur smartphone : héberger les fichiers sur un site HTTPS (par exemple GitHub Pages) pour utiliser caméra, géolocalisation et orientation. L'adresse locale HTTP du PC n'est généralement pas suffisante. Le mode mobile agit sur le globe du téléphone ; la synchronisation avec le PC n'est pas implémentée.

## Explication technique
- `index.html` structure l'interface, `style.css` la met en forme, `main.js` gère les interactions.
- Three.js : sphère, texture, caméra, lumière d'atmosphère (shader), marqueurs et trajectoires.
- MediaPipe Hand Landmarker : modèle préentraîné qui détecte 21 points par main. Le modèle s'exécute dans le navigateur. Les gestes sont ensuite interprétés par des règles géométriques (pas un second modèle entraîné). Le zoom à deux mains exploite la distance entre leurs centres.
- Conversion latitude/longitude : x=cos(lat)cos(lon), y=sin(lat), z=-cos(lat)sin(lon), angles en radians. Les points sont projetés sur la sphère de rayon 1 ; le clic inverse cette conversion par asin et atan2.
- Haversine : distance orthodromique avec rayon moyen terrestre de 6371 km ; ce n'est pas un itinéraire routier. Trajectoire tracée par interpolation sphérique entre les villes.
- Géolocalisation et orientation : API natives du navigateur, pas de l'IA. Permissions explicites. Aucune sauvegarde de la position ou des images par le code de l'application.

## Tests à faire avant la présentation
1. Vérifier que le globe et ses continents s'affichent ; tourner, zoomer et cliquer.
2. Sélectionner Douala : latitude ~4.0511°, longitude ~9.7679°. Distance Nice–Douala ~4417 km (ordre de grandeur).
3. Vérifier la détection des mains, puis tester chaque geste en bonne lumière. Ajuster les seuils dans interpret() si nécessaire.
4. Refuser puis autoriser la caméra/GPS pour vérifier les messages. Vérifier que la webcam s'arrête avec le bouton.
5. Tester sur le PC de présentation : modèle et bibliothèques nécessitent le réseau, WebGL et WebAssembly. Prévoir le contrôle souris en secours si le modèle IA ne charge pas.

## Limites
Prototype V1, non testé sur la webcam ni les capteurs physiques de l'utilisateur. La carte Natural Earth est simplifiée et ne représente pas les rues. Le contrôle gestuel repose sur des seuils heuristiques et n'est pas parfait. La voix, la sélection de pays par nom et la télécommande PC via smartphone ne sont pas incluses. Pas de vrai hologramme physique : affichage 3D interactif sur écran.

## Ressources
- Three.js https://threejs.org/manual/pages/installation.html
- MediaPipe https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker
- MDN https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- Cartographie : Natural Earth, jeu de données basse résolution (domaine public), texture générée pour ce prototype. https://www.naturalearthdata.com/about/terms-of-use/

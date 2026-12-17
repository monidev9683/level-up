# Level Up

Un jeu pour les enfants de 6 à 12 ans. Au départ, les jeux sont libres. Le parent peut activer des missions dans son espace : on joue alors quelques niveaux, puis une vraie mission (se laver les dents, faire ses devoirs) rend le jeu libre. Le parent vérifie directement la mission et la valide dans son espace protégé. Seules les missions validées rapportent des points.

"Projet imaginé et conçu par Morgane, codé avec l'aide de Claude."

- **Cinq mondes** : la forêt des lucioles avec ses squishies, Cubéo en 3D avec quatre héros au choix, Storm Rush en planche volante, Turbo Park, des courses avec un garage pour décorer sa voiture, et Studio Mode, pour inventer des tenues
- **Espace parent** avec un code : missions (tous les jours ou certains jours), heures limites, journées sans mission, points, récompense du mois, temps de jeu, difficulté
- **Données** : tout reste dans le téléphone (`localStorage`). Il n'y a pas encore de serveur : la validation se fait sur le même téléphone
- **Son** : une musique originale par monde et les bruitages, fabriqués par le téléphone. Voix de l'explication : [Piper](https://github.com/OHF-Voice/piper1-gpl), voix « siwis » (corpus SIWIS, licence CC-BY 4.0)
- **Technique** : HTML, CSS, JavaScript et [three.js](https://threejs.org) (licence MIT)

Pour l'essayer : `python3 -m http.server 8080`

# Level Up

Un jeu pour les enfants de 6 à 12 ans. On joue quelques niveaux, puis une vraie mission (se laver les dents, faire ses devoirs) rend le jeu libre. L'enfant envoie une photo de ce qu'il a fait, et le parent valide.

"Projet imaginé et conçu par Morgane, codé avec l'aide de Claude."

- **Trois mondes** : la forêt des lucioles (6 à 8 ans), Cubéo en 3D (8 à 10 ans), Storm Rush, une descente en planche volante en 3D (10 à 12 ans)
- **Espace parent** avec un code : missions (tous les jours ou certains jours), heures limites, journées sans mission, points, récompense du mois, temps de jeu, difficulté
- **Données** : tout reste dans le téléphone (`localStorage`). Il n'y a pas encore de serveur : la validation se fait sur le même téléphone
- **Son** : une musique originale par monde et les bruitages, fabriqués par le téléphone. Voix de l'explication : [Piper](https://github.com/OHF-Voice/piper1-gpl), voix « siwis » (corpus SIWIS, licence CC-BY 4.0)
- **Technique** : HTML, CSS, JavaScript et [three.js](https://threejs.org) (licence MIT)

Pour l'essayer : `python3 -m http.server 8080`

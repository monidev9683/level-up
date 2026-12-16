// Mettre Level Up sur l'écran d'accueil du téléphone, comme une vraie appli.
{
  let invite = null; const deja = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; });
  window.installerLevelUp = { visible: () => !deja(), async ouvrir() {
    if (invite) { const i = invite; invite = null; i.prompt(); await i.userChoice; return; }
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), b = document.querySelector('#mission'); b.hidden = false; b.classList.add('devant');
    b.innerHTML = `<div class="dedans"><h2>Mettre Level Up sur ton écran</h2><div class="consigne">${ios ? '1. Ouvre cette page dans Safari.<br>2. Touche Partager, le carré avec une flèche.<br>3. Choisis « Sur l’écran d’accueil ».' : '1. Ouvre le menu du navigateur, les trois points.<br>2. Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».'}</div><button class="b">Compris</button></div>`;
    b.querySelector('button').onclick = () => { b.hidden = true; b.innerHTML = ''; b.classList.remove('devant'); };
  } };
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
}

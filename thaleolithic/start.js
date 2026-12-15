const status = document.getElementById('start-status');
const play = document.getElementById('play');
const training = document.getElementById('relief-start');
const retry = document.getElementById('start-retry');
let ready = false;
let queued = false;
let failed = false;
let reason = 'Le village 3D est indisponible. Recharge la page ou utilise les exercices.';

// The village needs WebGL: say so plainly when the browser refuses it.
function webgl() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

function indicate(message) {
  status.textContent = message;
  status.hidden = !message;
}
retry.onclick = () => location.reload();
play.addEventListener('click', (event) => {
  if (ready) return;
  event.stopImmediatePropagation();
  queued = !failed;
  indicate(failed ? reason : 'Préparation du village… La partie démarrera automatiquement.');
}, true);

const exercises = import('./relief-ui.js?v=accueil-2');
exercises.catch(() => {});
training.addEventListener('click', async () => {
  // A click on the other mode replaces any pending campaign launch.
  queued = false;
  if (!failed) indicate('Chargement des exercices…');
  try {
    const { openReliefFromTitle } = await exercises;
    openReliefFromTitle();
    if (!failed) indicate('');
  } catch (error) {
    console.error('Chargement des exercices', error);
    indicate('Impossible de charger les exercices. Recharge la page pour réessayer.');
    retry.hidden = false;
  }
});

import('./main.js?v=accueil-2').then(() => {
  ready = true;
  indicate('');
  if (queued) play.click();
}).catch((error) => {
  failed = true;
  console.error('Démarrage du village', error);
  if (!webgl()) reason = 'Ton navigateur bloque la 3D (WebGL). Active l’accélération matérielle dans ses paramètres, relance-le, ou utilise les exercices.';
  else reason += ' Détail : ' + (error?.message || error);
  indicate(reason);
  retry.hidden = false;
});

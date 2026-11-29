// BUILD.md — registre des ressources graphiques.
//
// Chaque scène désigne ses images par un identifiant logique, jamais par un chemin. Le moteur
// garde les coordonnées et les dimensions déclarées ici ; remplacer une ressource (par exemple une
// photographie validée par la production, voir IMAGE_RESULTS.json) ne change que `src`.
//
// rights : own = créé pour Mathieu Comtesse et déjà publié dans ce dépôt ; aucune ressource tierce
// n'est référencée. status : final | interim (en attendant une photographie validée).

const A = (src, w, h, extra = {}) => ({ src, w, h, rights: 'own', status: 'final', ...extra });

export const ASSETS = {
  // personnage — portrait déjà publié sur le site ; la photographie de référence personnelle reste privée (voir BLOCKERS.md)
  portrait: A('assets/portrait.jpg', 435, 480, { role: 'protagonist', status: 'interim' }),
  hand: A('assets/figures/main-agent.webp', 360, 192, { role: 'prop' }),

  // machines (rendus 3D des projets, fond transparent)
  'fig-cerfa': A('assets/figures/cerfa-light.webp', 840, 600, { role: 'guest' }),
  'fig-finance': A('assets/figures/finance-light.webp', 840, 600, { role: 'guest' }),
  'fig-gares': A('assets/figures/gares-light.webp', 840, 600, { role: 'guest' }),
  'fig-moteur44': A('assets/figures/moteur-light.webp', 840, 600, { role: 'guest' }),
  'fig-powerbi': A('assets/figures/powerbi-light.webp', 840, 600, { role: 'guest' }),
  'fig-pa': A('assets/figures/pp-light.webp', 840, 600, { role: 'guest' }),
  'fig-studio': A('assets/figures/studio-light.webp', 840, 600, { role: 'guest' }),
  'fig-suivi': A('assets/figures/suivi-light.webp', 840, 600, { role: 'guest' }),
  'fig-vmvre': A('assets/figures/vm-light.webp', 840, 600, { role: 'guest' }),
  'fig-vre': A('assets/figures/vre-light.webp', 840, 600, { role: 'guest' }),
  'fig-vrestudio': A('assets/figures/vrestudio-light.webp', 840, 600, { role: 'guest' }),
  'fig-musicbox': A('assets/figures/vrestudio-musicbox-light.webp', 840, 600, { role: 'guest' }),

  // dioramas des projets (fenêtres narratives), convertis en WebP par tools/build-md/prepare_images.py
  'dio-cerfa': A('bmd/img/dioramas/cerfa.webp', 720, 560, { role: 'window' }),
  'dio-finance': A('bmd/img/dioramas/finance.webp', 720, 560, { role: 'window' }),
  'dio-gares': A('bmd/img/dioramas/gares.webp', 720, 560, { role: 'window' }),
  'dio-moteur44': A('bmd/img/dioramas/moteur44.webp', 720, 560, { role: 'window' }),
  'dio-pa': A('bmd/img/dioramas/pa.webp', 720, 560, { role: 'window' }),
  'dio-powerbi': A('bmd/img/dioramas/powerbi.webp', 720, 560, { role: 'window' }),
  'dio-studio': A('bmd/img/dioramas/studio.webp', 720, 560, { role: 'window' }),
  'dio-suivi': A('bmd/img/dioramas/suivi.webp', 720, 560, { role: 'window' }),
  'dio-vmvre': A('bmd/img/dioramas/vmvre.webp', 720, 560, { role: 'window' }),
  'dio-vre': A('bmd/img/dioramas/vre.webp', 720, 560, { role: 'window' }),

  // Nisaru : capture de l'interface locale, sans rapport chargé (statut « authentic » de docs/SHOWCASE.md)
  'shot-nisaru': A('assets/showcase/lecteur-vre/apprentissage.webp', 1100, 687, { role: 'window', proof: 'interface locale, ne prouve pas un traitement' }),

  // expérimentations (captures des jeux et démonstrateurs du dépôt)
  'shot-talas': A('thaleolithic/thaleolithic-accueil.webp', 1672, 941, { role: 'window' }),
  'shot-arene': A('assets/screenshots/arene-v52.webp', 640, 480),
  'shot-gouache': A('assets/screenshots/gouache-v52.webp', 640, 480),
  'shot-labyrinthe': A('assets/screenshots/labyrinthe-v52.webp', 640, 480),
  'shot-lettres': A('assets/screenshots/lettres-v2.webp', 960, 540),
  'shot-ligne': A('assets/screenshots/ligne-controle-v1.webp', 640, 480),
  'shot-limen': A('assets/screenshots/limen-v1.webp', 960, 540),
  'shot-atlas': A('assets/screenshots/nacre-v1.webp', 960, 662),
  'shot-pixels': A('assets/screenshots/pixels-v52.webp', 640, 480),
  'shot-route': A('assets/screenshots/route-v52.webp', 640, 480),
  'shot-rubik': A('assets/screenshots/rubik-v52.webp', 640, 480),
  'shot-sandboard': A('assets/screenshots/sandboard-v52.webp', 640, 480),
  'shot-timber': A('assets/screenshots/timber-v52.webp', 640, 480),
  'shot-villepliee': A('assets/screenshots/ville-pliee-v1.webp', 840, 600),

  // hublot (mécanisme de volet repris du site existant)
  'hub-outer': A('assets/hublot/window-outer-frame.webp', 1403, 1070),
  'hub-inner': A('assets/hublot/window-inner-frame.webp', 1300, 915),
  'hub-shutter': A('assets/hublot/window-shutter.webp', 1409, 932),
  'hub-poster': A('assets/hublot/paysage-poster.webp', 576, 432),
  'hub-video': A('assets/hublot/paysage-redresse.mp4', 576, 432, { kind: 'video' }),
};

// Surcharges publiées par la production photographique (IMAGE_RESULTS.json → bmd/js/assets.validated.js).
// Une ressource n'y figure que si son statut est VALIDATED et ses droits autorisent la publication.
let overrides = {};
export function useValidated(map) { overrides = map || {}; }
export function asset(id) {
  const a = ASSETS[id];
  if (!a) throw new Error(`BUILD.md : ressource inconnue « ${id} »`);
  return overrides[id] ? { ...a, ...overrides[id], w: a.w, h: a.h } : a;
}

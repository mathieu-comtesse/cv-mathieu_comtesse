function take(id, name, label, after, voit, change, raconte, transition, { text, cue, hold, needs = [] } = {}) {
  return {
    id, name, label, insert: { codex: id, after, cue, hold }, family: 'E', reuse: 5, voit, change, raconte, transition,
    lines: text ? [].concat(text) : [], apporte: [].concat(text || []).join(' ') || 'Le plan garde son silence.', needs,
  };
}

export const STUDIO_EDIT = {
  S10: [
    take('R01E', 'La quatrième place', 'ch1', 'S10', 'Trois chaises et l’Ekstrem reprennent le rang bleu et rose après la corde et les chapeaux.',
      'Trois flexions, trois contacts au même instant. Les regards restent face caméra.', 'Une même exigence peut admettre plusieurs formes.',
      'raccord de rangée et de couleurs vers les quatre axes', { text: ['La quatrième place attend.', 'L’exigence est la même. La méthode *diffère*.'], cue: 'assis', hold: ['regard frontal', .65],
        needs: ['AD23 · entrée, assise et lecture de Mathieu. Après validation, déclencher les regards à partir du contact.'] }),
    take('R09', 'La hauteur du lot', 'ch1', 'R01E', 'Quatre axes de même diamètre sur le sol rose.', 'Une seule hauteur varie.',
      'La cote attendue détermine ce qui compte dans le contrôle.', 'coupe vers la symétrie du plan suivant', { text: 'Je contrôle le diamètre.', cue: 'une hauteur diffère' }),
  ],
  S14: [take('R15', 'Le rapport introuvable', 'ch2', 'S14', 'Des dossiers se confondent sur le meuble à tiroirs.', 'Un onglet découvre R-17.',
    'Un rapport retrouvable a un repère. Nisaru et le Studio prolongent ce travail dans les PDF.', 'du repère lisible à la pile documentaire',
    { text: 'Il était là.', cue: 'un repère visible' })],
  S16: [take('R16', 'Suivre la trace', 'ch2', 'S16', 'Un axe et des étiquettes fictives.', 'Les liens se forment de l’équipement à l’intervention.',
    'Le rapprochement rend la fiche exploitable et prépare le suivi en GMAO.', 'les étiquettes cèdent la place à la circulation de l’information',
    { text: 'Je peux remonter jusqu’à la pièce.', cue: 'anomalie' })],
  S18: [take('R20', 'La transmission', 'ch3', 'S18', 'Deux figures d’origine se font face.', 'La feuille quitte une main, rejoint l’autre et reste à portée.',
    'Le passage de relais est une condition du suivi.', 'de la feuille transmise au contrôle qui l’alimente',
    { text: 'À toi.', cue: 'reçu', needs: ['Figures d’origine utilisées. Substitution facultative après validation de poses de transmission de Mathieu.'] })],
  S19: [take('R08', 'La juste mesure', 'ch4', 'S19', 'Un pied à coulisse rencontre un axe.', 'Le bec mobile se ferme sur la bande utile.',
    'Une mesure commence par le choix du repère.', 'de la cote au nombre qui entre dans le tableau',
    { text: 'C’est ici que je mesure.', cue: 'diamètre apparent' })],
  I4: [
    take('R10', 'Les traces', 'ch5', 'I4', 'Le même axe reste sur son repère.', 'La bande frotte, se dégrade, puis revient après remplacement.',
      'L’usure est observable avant l’arrêt. Le remplacement suppose une pièce disponible.', 'même établi, du remplacement à la prévention',
      { text: 'La trace était déjà là.', cue: 'usagé' }),
    take('R11', 'La maintenance invisible', 'ch5', 'R10', 'La came révèle un jeu discret.', 'Une cale rejoint l’appui. Le cycle repart.',
      'L’intervention préventive laisse surtout une machine disponible.', 'même établi, coupe du cycle à la dépose',
      { text: 'Ce jour-là, rien ne s’est arrêté.', cue: 'calé' }),
    take('R12', 'La dépose', 'ch5', 'R11', 'Le montage garde trois pièces en prise.', 'L’axe, la bague et l’anneau sont déposés dans l’ordre.',
      'Chercher la cause et penser l’accès à une pièce font partie de la maintenance.', 'trois pièces ouvertes avant la conception',
      { text: 'Je retire une pièce. Je vois la suivante.', cue: 'sortir l’axe' }),
  ],
  S26: [take('R14', 'Avant que ça roule', 'ch7', 'S26', 'Une roue au bord de son appui.', 'La cale entre pendant une oscillation et la roue tient.',
    'La prévention agit avant que l’effet se propage.', 'du mouvement retenu à la réaction qui continue', { text: 'Je cale la roue.', cue: 'approche' })],
  S27: [take('R13', 'La réaction en chaîne', 'ch7', 'S27', 'Une tomate face à trois colonnes.', 'De contact en contact, la rangée se couche.',
    'Les effets dépassent le premier geste.', 'silence sur la rangée couchée avant le tampon', { text: 'J’ai déplacé une seule chose.', cue: 'premier contact' })],
  S28: [
    take('R17', 'Le geste impeccable', 'ch8', 'S28', 'Un tampon travaille à côté de la feuille.', 'Deux cycles. La feuille reste blanche.',
      'Le défaut de méthode survit à l’automatisation.', 'raccord sur le geste qui se répète au sillon', { text: 'Le tampon fonctionne.', cue: 'tamponner' }),
    take('R18', 'Le même sillon', 'ch8', 'R17', 'La platine répète son tour.', 'Une languette entre. La rotation s’arrête.',
      'Une rupture physique permet enfin d’observer la répétition.', 'un temps d’arrêt avant les essais', { text: 'On a toujours fait comme ça.', cue: 'le sillon', hold: ['silence', .5] }),
  ],
  I7: [
    take('R19', 'Le temps long', 'more', 'I7', 'Le décor japonais garde le bonsaï et le chawan.', 'Une brindille se détache. La table reste en place.',
      'Le soin régulier tient parfois à un geste minuscule.', 'laisser le décor en silence avant la dernière machine', { hold: ['retaillé', .8] }),
    take('R21', 'La machine continue', 'more', 'R19', 'Une main enclenche deux roues.', 'L’avant-bras sort. Les roues continuent sous la lampe.',
      'La transmission a fonctionné si le système reste utile après le départ de son auteur.', 'raccord de lampe vers le dernier plan',
      { text: 'Je peux quitter la pièce.', cue: 'l’opérateur est parti', hold: ['après', .65] }),
  ],
};

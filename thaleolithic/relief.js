// A shift is a tabletop simulation. Only the records of this shift affect its later observations.
import { shuffle } from './context-sort.js';
const pick = xs => shuffle(xs)[0];
export const stations = ['Atelier','Dépôt','Berge','Carrière','Foyer','Porte'];
export function shift() {
  const [site, other, safe, rest] = shuffle(stations);
  return {site, other, safe, rest, weather:pick(['Pluie','Brume','Vent']),
    crew:pick(['porteurs','artisans','livreurs']), absent:pick(['Alban','Lorette','Ouways']),
    stock:pick([5,6,7]), night:Math.random()<.5};
}
export function casesFor(s, records = []) {
  const {site:a,other:b,safe:c,rest:d,crew,absent,stock,weather,night} = s;
  const prior = id => records.find(r=>r.id===id);
  const passage = prior('control');
  const audit = prior('audit');
  const climate = {Pluie:'Sol inondé',Brume:'Visibilité réduite',Vent:'Panneau arraché'}[weather];
  const lead = absent === 'Alban' ? 'Lorette' : 'Alban';
  const review = passage ? passage.ok ? 'Le croisement a disparu. La relève signale un détour trop long.' :
    'Le croisement subsiste. Les porteurs signalent un presque-accident.' : 'Un croisement imprévu est signalé.';
  const scenarios = [];
  function add(id,ref,title,task,items,target,why,kind='select',facts={}) {
    scenarios.push({id,ref,title,task,items,target,why,kind,facts});
  }
  add('context','4.1','Les traces de la nuit', 'Explore les six lieux. Marque les changements externes qui affectent les équipes.',
    stations,[a,b], 'Distingue les facteurs extérieurs des choix internes. Réexamine aussi la pertinence du changement climatique. Une météo ponctuelle ne tranche pas cette question.', 'map',
    {[a]:climate+' sur le trajet des '+crew+'.',[b]:'Le fournisseur impose un nouvel horaire aux équipes.',[c]:'Nouveau chef choisi par le village.',[d]:'Registre interne incomplet.'});
  add('voices','4.2','La parole au conseil','Relie chaque partie à son attente exprimée. Les témoignages se trouvent sous chaque nom.',
    ['Livreur','Porteuse','Voisin'],['Créneau de livraison','Repos entre tournées','Information sur le bruit'],
    'Recueille les besoins et détermine lesquels constituent ou peuvent devenir des exigences applicables.', 'pair',
    {Livreur:'Je dois savoir quand entrer.',Porteuse:'Je porte sans pause entre deux trajets.',Voisin:'Prévenez-moi avant les travaux bruyants.'});
  add('scope','4.3','Au-delà des palissades','Trace le périmètre des activités contrôlées ou influencées par le village et susceptibles d’affecter la SST.',
    stations,[a,c,d],'Le travail organisé hors des murs compte aussi. Documente les limites en tenant compte du contexte et des exigences pertinentes.', 'map',
    {[a]:'Atelier mobile de la tribu.',[c]:'Passage des prestataires organisé par la tribu.',[d]:'Chantier extérieur dirigé par la tribu.',[b]:'Marché indépendant sans interaction.'});
  add('lead','5.1','Le conseil des réserves','La direction assume la décision. Répartis les '+stock+' journées disponibles. Prévois au moins deux jours de consultation et un jour de suivi. Le reste finance les travaux, avec un minimum de '+(stock-3)+' jours.',
    ['Travaux','Consultation','Suivi'],[stock-3,2,1],'La direction reste responsable et rend les moyens disponibles. Ces durées sont propres au scénario.', 'budget');
  add('participation','5.4','Les voix oubliées','Constitue un conseil qui associe les personnes exposées à la décision et lève les obstacles signalés. Deux sièges et un aménagement.',
    ['Porteurs concernés','Artisans concernés','Chef seul','Observateur extérieur',night?'Relève rémunérée de nuit':'Interprète disponible','Affiche écrite seule'],
    ['Porteurs concernés','Artisans concernés',night?'Relève rémunérée de nuit':'Interprète disponible'],
    'Les travailleurs participent au choix des mesures. Prévois du temps, des moyens et une communication accessible.', 'select',
    {'Porteurs concernés':'Le passage coupe notre tournée.','Artisans concernés':night?'Nous travaillons uniquement la nuit.':'Nous ne lisons pas la langue du conseil.'});
  add('risks','6.1.2','La tournée des angles morts','Inspecte le plan et balise chaque lieu présentant une exposition décrite par les équipes.',
    stations,[a,d],'Relie le danger aux personnes exposées, y compris lors des activités occasionnelles. Évalue ensuite le risque et les mesures existantes.', 'map',
    {[a]:'Deux flux se croisent sans visibilité.',[d]:'Un remplaçant décharge seul une charge instable.',[b]:'Ancienne zone de chute supprimée et condamnée.'});
  add('goals','6.2','Un objectif vérifiable','Monte un plan pour supprimer les croisements en quatre semaines. Garde une pièce pour chaque fonction, responsable, moyen, délai et mesure du résultat.',
    [lead+' pilote','Deux journées réservées','Fin de semaine 4','Croisements observés par tournée','Nombre de réunions','Quand possible','Tout le monde'],
    [lead+' pilote','Deux journées réservées','Fin de semaine 4','Croisements observés par tournée'],
    'Compare le résultat à l’objectif, partage le suivi et adapte le plan. Compter les réunions ne mesure pas les croisements.');
  add('skills','7.2','La relève des métiers','Affecte chaque personne selon sa compétence démontrée. '+absent+' est absent.',
    ['Maë','Noé','Lou'],['Observation accompagnée','Conduite de la tournée','Évaluation des acquis'],
    'Une présence en formation ne suffit pas. Vérifie la compétence nécessaire et conserve les éléments probants.', 'pair',
    {'Maë':'Nouvelle arrivée sans évaluation.','Noé':'Trajet validé sur le terrain, ne forme pas.','Lou':'Tutrice qualifiée pour évaluer, indisponible pour la tournée.'});
  add('message','7.4','Le relais des messagers','Le trajet change avant la relève. Achemine chaque message vers le destinataire directement concerné.',
    ['Nouveau plan de tournée','Créneau modifié','Remontée des difficultés'],['Équipe de relève','Fournisseur','Pilote du changement'],
    'Précise qui communique, quoi, quand et comment. Vérifie la compréhension et tiens compte des retours.', 'pair');
  add('control','8.1.2','Le carrefour des porteurs','Transforme le poste. Une livraison directe permet de supprimer le croisement. Associe la mesure la plus en amont et le contrôle de son effet.',
    ['Livrer directement au dépôt','Peindre une ligne','Ajouter un panneau','Fournir des gilets','Observer les deux flux avec les équipes','Compter les panneaux'],
    ['Livrer directement au dépôt','Observer les deux flux avec les équipes'],
    'Privilégie la suppression du danger quand elle est possible. Vérifie les risques nouveaux ou résiduels avec les équipes.');
  add('change','8.1.3','La nouvelle piste','Replace les étapes du protocole local avant la mise en service du détour. Le dernier contrôle suit la mise en service.',
    ['Décrire le changement','Évaluer ses effets avec les équipes','Adapter et tester les mesures','Autoriser la nouvelle organisation','Observer les effets imprévus'],null,
    'Anticipe les conséquences du changement et traite les effets indésirables. Cette séquence est celle du village.', 'order');
  add('emergency','8.2','La corne sous la brume','Exercice fictif. Le poste '+a+' est indisponible. Retrouve le relais de secours testé et les lieux où des personnes restent à comptabiliser.',
    stations,[b,d,c],'Vérifie le dispositif prévu avec les personnes concernées, puis consigne les écarts et révise le plan si nécessaire.', 'map',
    {[a]:'Relais hors service. Personne sur place.',[b]:'Visiteurs absents de la liste.',[c]:'Relais de secours testé ce matin.',[d]:'Équipe de nuit non pointée.'});
  add('audit','9.2','Le registre et les traces',review+' Un auditeur indépendant vérifie le critère interne « contrôle à chaque relève ». Relie les sources aux constats justifiés.',
    ['Registre de jour','Entretien de nuit','Observation sur place'],['Contrôle de jour documenté','Alerte à recouper','Écart observé'],
    'Croise entretiens, observation et documents. Restitue les constats aux responsables et travailleurs concernés et suis les suites données.', 'pair',
    {'Registre de jour':'Fiche datée, signée, résultat du contrôle indiqué.','Entretien de nuit':'Je crois que personne ne vérifie.','Observation sur place':'La relève démarre sans effectuer le contrôle prévu.'});
  add('review','9.3','Le choix des anciens',(audit?.ok?'Les constats sont étayés. ': 'Le dossier reste à recouper. ')+'La direction réserve '+stock+' jours. Une journée de restitution, '+(audit?.ok?1:2)+' de vérification et tout le reste pour les corrections.',
    ['Vérification','Corrections','Restitution'],[audit?.ok?1:2,stock-(audit?.ok?2:3),1],
    'La revue exploite les résultats, statue sur les changements et ressources et communique les décisions pertinentes. Le budget est fictif.', 'budget');
  add('incident','10.2','Les empreintes du matin','Reconstitue les faits de ce presque-accident simulé à partir des horaires. La situation est sécurisée. Recherche la cause organisationnelle avec les travailleurs.',
    ['06 h · Changement sans revue préalable','07 h · L’ancien trajet reste affiché','08 h · Les flux se croisent','09 h · Les équipes signalent l’écart'],null,
    'La chronologie oriente l’enquête. Vérifie les causes et les situations similaires, évalue les risques, agis puis contrôle l’efficacité.', 'order');
  add('improve','10.3','Une lune plus tard',review+' Inspecte les relevés. Marque les endroits où les résultats justifient de rouvrir le plan.',
    stations,passage?.ok?[a,b]:[a,b,d],'Une action terminée peut rester inefficace. Partage les résultats et associe les travailleurs aux prochains essais.', 'map',
    {[a]:passage?.ok?'Détour entraînant une fatigue nouvelle.':'Trajets toujours en conflit.',[b]:'Trois signalements non traités.',[d]:passage?.ok?'Le contrôle est observé à chaque relève.':'Le contrôle est encore omis.'});
  return scenarios;
}
export function expected(c) { return c.target || c.items; }
export function correct(c, values) {
  const goal = expected(c);
  return values.length === goal.length && goal.every((x,i)=> ['map','select'].includes(c.kind) ? values.includes(x) : values[i] === x);
}

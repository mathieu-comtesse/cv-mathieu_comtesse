import { shift, casesFor, expected, correct } from './relief.js';
import { shuffle } from './context-sort.js';
import { paperize } from './paper-ui.js';

const key = 'thaleo.releves.v2';
const modes = {exam:'Examen', practice:'Entraînement', field:'Tournée'};
const escape = s => String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const button = (cmd,label,cls='',attrs='') => '<button type="button" class="btn'+(cls==='primary'?' go':cls?' '+cls:'')+'" data-do="'+cmd+'" '+attrs+'>'+escape(label)+'</button>';
const titles = ['Contexte','Leadership','Planification','Support','Opérations','Évaluation','Amélioration'];

let attach;
const offlineCampaign = { state: { evidence: [], done: [], progress: {} }, data: { activities: new Map() } };

export function openReliefFromTitle() {
  const offlineWorld = { H: {} };
  if (!attach) installRelief(offlineCampaign, offlineWorld, { resetClock() {} });
  attach.open();
}

export function installRelief(campaign,world,ui) {
  if (attach) {
    attach.connect(campaign, world, ui);
    return;
  }
  const box = document.createElement('dialog');
  box.id = 'relief'; box.setAttribute('aria-labelledby','relief-heading');
  // the same printed sheet as the game's panel: a scrolling page inside a cut-paper frame
  const page_ = document.createElement('div'); page_.className = 'rel-body';
  box.append(page_);
  document.body.append(box);
  paperize(box, { seed: 11, style: 'sheet', quantize: 36, watch: page_ });
  const capture = new URLSearchParams(location.search).has('capture');
  let db = {}, volatile = false, previous, page, chosen, detail, note, focus;
  try { if (!capture) db = JSON.parse(localStorage.getItem(key)) || {}; } catch { volatile = true; }
  const save = () => {
    try { if (!capture) localStorage.setItem(key,JSON.stringify(db)); } catch { volatile = true; }
    world.H.shiftRecord = db.field;
  };
  world.H.shiftRecord = db.field;
  const list = () => casesFor(chosen?.seed || {},chosen?.log);
  function open(id) {
    if (box.open) return;
    previous = document.activeElement;
    world.H.training = true;
    world.H.clearInput?.();
    if (typeof box.showModal === 'function') box.showModal();
    else {
      box.setAttribute('open', '');
      for (const element of document.body.children) {
        if (element === box || element.inert) continue;
        element.inert = true;
        element.dataset.reliefInert = '';
      }
    }
    page='home'; chosen=null; detail=''; note='';
    if (id && !db.run) start('practice', [id]); else draw();
  }
  // the game resumes at once; the sheet slides away like the panel, then the dialog closes
  function exit() {
    if (box.classList.contains('out')) return;
    world.H.training = false;
    ui.resetClock();
    const close = () => {
      box.classList.remove('out');
      if (typeof box.close === 'function') box.close();
      else {
        box.removeAttribute('open');
        for (const element of document.querySelectorAll('[data-relief-inert]')) {
          element.inert = false;
          delete element.dataset.reliefInert;
        }
      }
      previous?.focus();
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !box.getAnimations) return close();
    box.classList.add('out');
    setTimeout(close, 450);
  }
  // The dialog owns its keyboard. Keep native controls and scrolling, suppress village shortcuts.
  window.addEventListener('keydown',e=>{
    if (!box.open) return;
    if (e.key==='Escape') { e.preventDefault(); exit(); }
    e.stopImmediatePropagation();
  },true);
  box.addEventListener('cancel',e=>{ e.preventDefault(); exit(); });
  world.openRelief = open;
  attach = {
    open,
    connect(nextCampaign, nextWorld, nextUI) {
      campaign = nextCampaign;
      world = nextWorld;
      ui = nextUI;
      world.H.training = box.open;
      world.H.shiftRecord = db.field;
      world.openRelief = open;
      if (box.open && page === 'home') draw();
    }
  };
  function start(mode, ids) {
    const seed=shift(), pool=casesFor(seed);
    chosen=db.run={mode,seed,ids:ids || pool.map(c=>c.id),log:[]};
    next();
  }
  function next(reset=false) {
    note=''; detail='';
    const id=chosen.ids[chosen.log.length];
    if (!id) {
      delete db.run; delete chosen.round;
      db[chosen.mode]=chosen; db.latest=chosen.mode; page='report'; save(); draw(); return;
    }
    const c=list().find(x=>x.id===id);
    const order=reset ? chosen.round.order : shuffle(c.items);
    if(c.kind==='order' && correct(c,order)) order.reverse();
    chosen.round={order, tokens:reset?chosen.round.tokens:c.kind==='pair'?shuffle(c.target):[], values:
      c.kind==='budget'?c.items.map(()=>0):c.kind==='pair'?c.items.map(()=>null):[], seen:[],active:null};
    page='round'; save(); draw();
  }
  function dashboard() {
    const ongoing=db.run;
    const earned=campaign.state.evidence.filter(x=>x.stage===3);
    const chapters=titles.map((title,i)=>{
      const group=[...campaign.data.activities.values()].filter(a=>String(a.clause).startsWith(String(i+4)));
      const done=group.filter(a=>campaign.state.done.includes(a.id));
      const misses=group.filter(a=>campaign.state.progress[a.id]?.mistakes);
      return group.length?'<div class="rel-stat"><span>'+(i+4)+' · '+title+'</span><meter min="0" max="'+group.length+'" value="'+done.length+'"></meter><b>'+done.length+' / '+group.length+'</b></div>'+
        (misses.length?'<small>À revoir · '+escape(misses.map(a=>a.title).join(', '))+'</small>':''):'';
    }).join('');
    return '<h2 id="relief-heading">Les relèves du village</h2><p>Une tournée de 16 épreuves, du premier signalement au contrôle des résultats. La campagne reste en pause.</p>'+
      (ongoing?button('resume','Reprendre · '+modes[ongoing.mode]+' · '+(ongoing.log.length+1)+' / '+ongoing.ids.length,'primary')+button('abandon','Abandonner cet essai') :
      '<div class="rel-options">'+button('field','Tournée · 16 situations','primary')+button('practice','Entraînement à la carte')+button('exam','Examen · sans indice')+'</div>')+
      '<h3>Mon carnet</h3><p>'+earned.length+' preuves vérifiées en campagne. Les exercices ont leur propre bilan et ne débloquent aucune preuve.</p>'+
      '<details><summary>Progression des activités par chapitre</summary>'+chapters+'</details>'+
      Object.keys(modes).filter(m=>db[m]).map(m=>button('report-'+m,modes[m]+' · '+db[m].log.filter(r=>r.ok).length+' / '+db[m].log.length)).join('')+
      '<p class="rel-note">Simulation pédagogique ISO 45001 · Les résultats ne valent ni certification ni avis de conformité.</p>';
  }
  function report() {
    const {log,mode}=chosen;
    const total=log.filter(r=>r.ok).length;
    const cases=list();
    const rows=titles.map((title,i)=>{
      const part=log.filter(r=>r.ref.split('.')[0]===String(i+4));
      if(!part.length) return '';
      const n=part.filter(r=>r.ok).length;
      return '<div class="rel-stat"><span>'+(i+4)+' · '+title+'</span><meter min="0" max="'+part.length+'" value="'+n+'"></meter><b>'+n+' / '+part.length+'</b></div>';
    }).join('');
    return '<h2 id="relief-heading">'+modes[mode]+' · '+total+' / '+log.length+'</h2>'+rows+
      (total<log.length && !db.run?button('retry','Retravailler mes écarts','primary'):'')+
      '<h3>Journal des décisions</h3>'+log.map(r=>{
        const c=cases.find(x=>x.id===r.id);
        const desc=values=>values.map((v,i)=>['budget','pair'].includes(c.kind)?c.items[i]+' → '+(v??'—'):v).join(' · ') || 'Aucun choix';
        return '<details><summary>'+escape((r.ok?'Acquis':'À revoir')+' · '+r.ref+' · '+c.title)+'</summary><p>'+escape(c.task)+'</p><p>Mon choix · '+escape(desc(r.values))+'</p><p>Attendu · '+escape(desc(expected(c)))+'</p><p>'+escape(c.why)+'</p></details>';
      }).join('');
  }
  function exercise(c,r) {
    const {seed:s,mode,log,ids}=chosen;
    const pressed=on=>'aria-pressed="'+on+'"';
    let html='<div class="rel-top">'+modes[mode]+' · '+(log.length+1)+' / '+ids.length+' · § '+c.ref+'</div><h2 id="relief-heading">'+c.title+'</h2>'+
      '<p class="rel-note">'+s.weather+' · '+(s.night?'Nuit':'Jour')+' · '+s.crew+' · '+s.absent+' absent'+(s.absent==='Lorette'?'e':'')+'</p>'+
      '<p>'+escape(c.task)+'</p>';
    const value=r.values;
    if(c.kind==='budget') {
      const remaining=s.stock-value.reduce((a,b)=>a+b,0);
      html+='<strong>Réserve · '+remaining+' j</strong>'+r.order.map((item,i)=>{
        const n=value[c.items.indexOf(item)];
        return '<div class="rel-row"><b>'+item+'</b>'+button('dec-'+i,'−','','aria-label="Retirer un jour · '+item+'" '+(!n?'disabled':''))+'<output>'+n+' j</output>'+button('inc-'+i,'+','','aria-label="Ajouter un jour · '+item+'" '+(!remaining?'disabled':''))+'</div>';
      }).join('');
    } else if(c.kind==='pair') {
      html+='<p class="rel-note">Choisis une source puis pose sa tuile. Une tuile peut changer de place.</p><div class="rel-grid">'+r.order.map((x,i)=>button('source-'+i,x+' · '+(value[c.items.indexOf(x)]||'à relier'),'',pressed(r.active===x))).join('')+'</div>'+
        '<p class="rel-voice">'+escape(c.facts[r.active]||r.active||'Sélectionne une source')+'</p><div class="rel-grid">'+r.tokens.map((x,i)=>button('token-'+i,x,'',r.active?'':'disabled')).join('')+'</div>';
    } else if(c.kind==='map') {
      html+='<div class="rel-map">'+r.order.map((x,i)=>button('spot-'+i,(value.includes(x)?'Marqué · ':r.seen.includes(x)?'Vu · ':'')+x,'',pressed(r.active===x))).join('')+'</div>'+
        '<p class="rel-voice">'+escape(r.active?r.active+' · '+(c.facts[r.active]||'Zone indépendante sans activité du village ni exposition partagée.'):'Touche un lieu pour examiner ses traces.')+'</p>'+
        (r.active?button('flag',value.includes(r.active)?'Retirer la marque':'Marquer ce lieu'):'')+'<small> '+r.seen.length+' / 6 lieux visités</small>';
    } else {
      html+='<div class="rel-grid">'+r.order.map((x,i)=>button('pick-'+i,(c.kind==='order'&&value.includes(x)?(value.indexOf(x)+1)+' · ':'')+x,'',pressed(value.includes(x)))).join('')+'</div>';
      if(c.kind==='order') html+='<p>'+escape(value.join(' → '))+'</p>';
      if(detail) html+='<p class="rel-voice">'+escape(detail)+'</p>';
    }
    if(mode!=='exam') html+='<details><summary>Indice du mentor</summary>'+escape(c.why)+'</details>';
    return html+'<div class="rel-actions">'+button('submit',mode==='exam'?'Enregistrer et poursuivre':'Soumettre au conseil','primary')+button('reset','Recommencer cette étape')+'</div>';
  }
  function draw() {
    const old=page_.scrollTop;
    let html;
    if(page==='home') html=dashboard();
    if(page==='confirm') html='<h2 id="relief-heading">Abandonner cet essai ?</h2><p>Seule la tournée en cours sera effacée.</p>'+button('abandonYes','Effacer cet essai')+button('home','Conserver','primary');
    if(page==='menu') html='<h2 id="relief-heading">Choisir un atelier</h2><div class="rel-grid">'+casesFor(shift()).map(c=>button('case-'+c.id,c.ref+' · '+c.title)).join('')+'</div>';
    if(page==='report') html=report();
    if(page==='round') html=exercise(list().find(c=>c.id===chosen.ids[chosen.log.length]),chosen.round);
    if(page==='feedback') {
      const r=chosen.log.at(-1), c=list().find(x=>x.id===r.id);
      html='<h2 id="relief-heading">'+(r.ok?'Accord du conseil':'Décision à revoir')+'</h2><p>'+c.why+'</p><p>'+escape(expected(c).map((v,i)=>['pair','budget'].includes(c.kind)?c.items[i]+' → '+v:v).join(' · '))+'</p>'+button('next','Poursuivre','primary');
    }
    page_.innerHTML='<header><b>THALEOLITHIC</b><div>'+(page==='home'?'':button('home','Carnet'))+'</div><button type="button" class="rel-x" data-do="exit" aria-label="Fermer"><svg class="ico"><use href="#i-cross"/></svg></button></header>'+html+
      '<p role="status">'+escape(note)+'</p>'+(volatile?'<p>Stockage indisponible. Le suivi reste en mémoire pour cet onglet.</p>':'');
    const map=box.querySelector('.rel-map');
    if(map) map.querySelectorAll('button').forEach((el,i)=>el.insertAdjacentHTML('afterbegin',landmark(chosen.round.order[i])));
    if(map && world.navMap?.image) map.style.setProperty('--village','url("'+world.navMap.image+'")');
    const control=focus && box.querySelector('[data-do="'+focus+'"]:not(:disabled)');
    const target=control||box.querySelector('h2'); target.tabIndex=control?0:-1; target.focus({preventScroll:true});
    page_.scrollTop=focus?old:0; focus=null;
    if(note) box.querySelector('[role=status]').scrollIntoView({block:'nearest'});
  }
  box.addEventListener('click',event=>{
    const cmd=event.target.closest('button')?.dataset.do;
    if(!cmd) return;
    if(cmd!=='exit') world.H.sound?.flap?.({size:.12,up:true,key:'relief'});
    note='';
    const [action,arg]=cmd.split('-');
    if(cmd==='exit') return exit();
    if(cmd==='home') page='home';
    else if(cmd==='abandon') page='confirm';
    else if(cmd==='abandonYes') {delete db.run; save(); page='home';}
    else if(cmd==='practice') page='menu';
    else if(cmd==='field'||cmd==='exam') return start(cmd);
    else if(action==='case') return start('practice',[arg]);
    else if(cmd==='retry') return start('practice',chosen.log.filter(r=>!r.ok).map(r=>r.id));
    else if(action==='report') {chosen=db[arg];page='report';}
    else if(cmd==='resume') {detail=''; chosen=db.run;page=chosen.round?'round':'feedback';}
    else if(cmd==='next'||cmd==='reset') return next(cmd==='reset');
    else {
      const c=list().find(x=>x.id===chosen.ids[chosen.log.length]);
      const r=chosen.round, v=r.values, x=r.order[Number(arg)], i=c.items.indexOf(x);
      const toggle=item=>v.includes(item)?v.splice(v.indexOf(item),1):v.push(item);
      focus=cmd;
      if(action==='pick') {toggle(x); detail=c.facts[x]||'';}
      if(action==='spot') {r.active=x; if(!r.seen.includes(x)) r.seen.push(x);}
      if(cmd==='flag') toggle(r.active);
      if(action==='source') r.active=x;
      if(action==='token') {
        const token=r.tokens[arg];
        if(v.includes(token)) v[v.indexOf(token)]=null;
        v[c.items.indexOf(r.active)]=token; focus='source-'+r.order.indexOf(r.active); r.active=null;
      }
      if(action==='inc'||action==='dec') v[i]+=action==='inc'?1:-1;
      if(cmd==='submit') {
        if(c.kind==='map' && r.seen.length!==6) note='Termine la tournée des six lieux.';
        else if(v.includes(null)||!v.length || c.kind==='order' && v.length!==c.items.length) note='Complète le plateau avant de le transmettre.';
        else {
          chosen.log.push({id:c.id,ref:c.ref,values:v,ok:correct(c,v)});
          delete chosen.round; focus=null;
          if(chosen.mode==='exam') return next();
          page='feedback';
        }
      }
      save();
    }
    draw();
  });
}

// Tiny cut-paper landmarks stay attached to their names when the board is shuffled.
function landmark(place) {
  const motifs = {
    Atelier:'<path fill="#c1613b" d="M7 39V22L32 7l24 15v17z"/><path fill="#573439" d="M24 39V24h15v15M2 23L32 3l30 20-30-13z"/>',
    Carrière:'<path fill="#897583" d="M2 39L22 7l13 17L45 9l18 30z"/><path fill="#fff1cd" d="M13 21l9-14 10 13-9-3-4 5z"/>',
    Dépôt:'<path fill="#d89842" d="M5 38V21h26v17zm28 0V21h26v17zM19 20V4h26v16z"/><path d="M5 22l26 16M33 22l26 16M19 4l26 16"/>',
    Porte:'<path fill="#ae703d" d="M3 39V12l6-8 6 8v27zm46 0V12l6-8 6 8v27zM14 8h36v8H14zM15 16l12 23H15zm34 0L37 39h12z"/>',
    Foyer:'<path fill="#be4529" d="M19 36Q5 22 21 12l3 9L34 2q20 16 11 33z"/><path fill="#f3b64a" d="M26 34l7-15 6 15z"/><path d="M9 33l45 7M8 40l46-7" stroke-width="4"/>',
    Berge:'<path fill="#56818b" d="M1 22Q14 13 32 22T63 22v13Q48 43 32 35T1 35z"/><path d="M13 23L9 6m5 17 6-14m29 15 5-20m-6 20-4-15"/>'
  };
  return '<svg viewBox="0 0 64 44" width="48" height="33" stroke="#432938" stroke-width="2.2" stroke-linejoin="round" fill="none" aria-hidden="true">'+motifs[place]+'</svg>';
}

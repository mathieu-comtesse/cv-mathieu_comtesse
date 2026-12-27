import {shuffle} from './context-sort.js';
export const benches = {
  V17_SCOPE:['La frontière du village','Dépose les activités de chaque côté de la frontière.'],
  V17_DOCUMENTS:['Les archives de pierre','Classe les tablettes dans les trois rayons du dépôt.'],
  V17_OBJECTIVES:['Le chantier du conseil','Affecte un engagement à chaque chantier.'],
  V17_SKILLS:['Les équipes du matin','Affecte les personnes et la supervision aux trois postes.'],
  V17_COMMUNICATION:['Les messagers','Confie chaque message à son relais.']
};
const labels = {
  training:'Formation des bâtisseurs', stocks:'Remise en service des stocks', builder:'Vérification des assemblages',
  healer:'Préparation des secours', novice:'Accueil du débutant', internal:'Déplacement du poste de silex',
  external:'Arrivée d’une équipe extérieure'
};
export function workbench(body,campaign) {
  const a=campaign.current, p=campaign.progress(a.id), [title,task]=benches[a.id];
  const cards=a.cards.slice(p.card);
  const grouping=['scope','swipe'].includes(a.mode);
  const names = grouping ? (a.mode==='scope' ? cards[0].choices : ['Disponible','À mettre à jour','Archivé, usage retiré']) : [];
  // The pending placements are separate from submitted decisions, including in older saves.
  const table=p.table ??= {placed:{},focus:null,order:shuffle(names)};
  const box=document.createElement('section'); box.className='bench'; body.append(box);
  const make=(tag,label,parent=box)=>{
    const el=document.createElement(tag); el.textContent=label; parent.append(el); return el;
  };
  const button=(parent,label,click)=>{
    const el=make('button',label,parent); el.type='button'; el.className='btn'; el.onclick=click; return el;
  };
  const active=()=>cards.find(c=>c.id===table.focus);
  const name=c=>labels[c.id]||c.question;
  function paint(focusId) {
    const scroll=body.scrollTop;
    box.replaceChildren();
    make('h3',title);
    make('p',task+' Sélectionne une tablette puis sa destination. Tu peux modifier tes placements.');
    const grid=make('div',''); grid.className='bench-grid';
    const sources=make('div','',grid),targets=make('div','',grid);
    const count=cards.filter(c=>table.placed[c.id]!=null).length;
    make('strong','Tablettes · '+count+' / '+cards.length,sources);
    for(const c of cards) {
      const tile=button(sources,name(c)+(table.placed[c.id]!=null?' → '+table.placed[c.id]:''),()=>{
        table.focus=c.id; paint(c.id);
      });
      tile.dataset.piece=c.id; tile.setAttribute('aria-pressed',String(c===active()));
      tile.draggable=grouping;
      tile.ondragstart=e=>e.dataTransfer.setData('text/plain',c.id);
    }
    const selected=active();
    make('strong',grouping?'Destinations':'Affectations',targets);
    if(!selected && !grouping) make('p','Touche un poste pour ouvrir sa réserve.',targets);
    const place=(card,value)=>{
      if(!card) return;
      table.placed[card.id]=value;
      const next=cards.find(c=>table.placed[c.id]==null);
      table.focus=next?.id||null;
      paint(next?.id || 'check');
    };
    for(const value of grouping?table.order:selected?.choices||[]) {
      const el=button(targets,value,()=>place(selected,value));
      el.disabled=!grouping&&!selected;
      if(grouping) {
        el.ondragover=e=>e.preventDefault();
        el.ondrop=e=>{e.preventDefault();place(cards.find(c=>c.id===e.dataTransfer.getData('text/plain')),value);};
        const assigned=cards.filter(c=>table.placed[c.id]===value);
        make('small',assigned.length+' tablette'+(assigned.length===1?'':'s'),el);
      }
    }
    const check=button(box,'Présenter le plateau',()=>{
      if(!campaign.presentTable()) body.querySelector('.bench [role=status]')?.scrollIntoView({block:'nearest'});
    });
    check.classList.add('go'); check.disabled=count!==cards.length; check.dataset.piece='check';
    if(table.feedback) {
      const message=make('div',''); message.className='fb bad'; message.setAttribute('role','status');
      make('strong','Retour du conseil',message);
      for(const reason of table.feedback) make('p',reason,message);
    }
    campaign.save();
    body.scrollTop=scroll;
    if(focusId) Array.from(box.querySelectorAll('[data-piece]')).find(el=>el.dataset.piece===focusId)?.focus({preventScroll:true});
  }
  if(!active()) table.focus=cards.find(c=>table.placed[c.id]==null)?.id;
  paint();
}

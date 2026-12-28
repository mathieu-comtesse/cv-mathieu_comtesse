(()=>{
  "use strict";
  const byId=id=>document.getElementById(id);
  const all=selector=>Array.from(document.querySelectorAll(selector));
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const bar=document.querySelector(".masthead"),menu=bar.querySelector(".menu");
  const cover=byId("reel");
  function paintBar(){bar.classList.toggle("solid",!cover||scrollY>45)}
  paintBar();
  addEventListener("scroll",paintBar,{passive:true});
  addEventListener("pageshow",paintBar);
  function openMenu(open){
    bar.classList.toggle("expanded",open);
    menu.setAttribute("aria-expanded",String(open));
    menu.setAttribute("aria-label",open?"Fermer le menu":"Ouvrir le menu");
  }
  menu.addEventListener("click",()=>openMenu(!bar.classList.contains("expanded")));
  bar.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>openMenu(false)));
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&bar.classList.contains("expanded")){openMenu(false);menu.focus()}
  });
  document.addEventListener("pointerdown",e=>{if(!bar.contains(e.target))openMenu(false)});
  bar.addEventListener("focusout",e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))openMenu(false)});
  matchMedia("(min-width:801px)").addEventListener("change",()=>openMenu(false));
  if(!cover)return;
  // Choisir une seule version avant le premier téléchargement.
  const motion=byId("motion"),ring=motion.querySelector(".progress");
  const portrait=matchMedia("(orientation: portrait) and (max-width: 800px)");
  // Contrôle facultatif en lecture seule. Aucun envoi de résultat, aucune action sur la vidéo.
  if(new URLSearchParams(location.search).get("test-safari")==="1"){
    const label=document.createElement("output");
    label.setAttribute("role","status");
    label.id="lecture-locale";
    label.textContent="Test en cours… Ne touchez pas l’écran.";
    cover.after(label);
    let playing=false,done=false,first=null,last=-1,frames=0;
    const frameAPI=typeof cover.requestVideoFrameCallback==="function";
    const listeners=["pointerdown","touchstart","mousedown","click","keydown","wheel"];
    function finish(text){
      if(done)return;
      done=true;
      label.textContent=text;
      clearTimeout(timer);
      for(const type of listeners)removeEventListener(type,interrupt,true);
      cover.removeEventListener("timeupdate",progress);
    }
    function interrupt(e){
      if(e.isTrusted)finish("Test interrompu par une interaction. Rechargez la page sans la toucher.");
    }
    for(const type of listeners)addEventListener(type,interrupt,{capture:true,passive:true});
    const timer=setTimeout(()=>{
      if(done)return;
      if(reduced.matches||navigator.connection?.saveData)finish("Lecture désactivée par les préférences de mouvement ou de données.");
      else if(cover.error)finish("Échec du chargement de la vidéo.");
      else finish("Lecture automatique non confirmée après 25 secondes.");
    },25000);
    cover.addEventListener("playing",()=>{playing=true},{once:true});
    function progress(){observe(0,null)}
    function observe(time,meta){
      if(done)return;
      const rect=cover.getBoundingClientRect();
      const pos=meta?meta.mediaTime:cover.currentTime;
      const visible=!document.hidden&&rect.bottom>0&&rect.top<innerHeight&&rect.width>0;
      if(playing&&visible&&!cover.paused&&!cover.seeking&&cover.muted&&cover.playsInline&&cover.readyState>=2&&pos>last){
        if(first===null)first=pos;
        last=pos;
        frames++;
        let played=0;
        for(let i=0;i<cover.played.length;i++)played+=cover.played.end(i)-cover.played.start(i);
        if(pos-first>=1&&played>=1&&frames>=(meta?5:3)){
          const format=cover.videoWidth+" × "+cover.videoHeight;
          const measurement=meta?"images observées":"relevés du temps de lecture";
          finish("Lecture automatique confirmée sans interaction. "+format+" px · "+frames+" "+measurement+" en "+(pos-first).toFixed(2).replace(".",",")+" s.");
          return;
        }
      }
      if(meta)cover.requestVideoFrameCallback(observe)
    }
    if(frameAPI)cover.requestVideoFrameCallback(observe);
    else cover.addEventListener("timeupdate",progress)
  }

  let manual=null, inView=cover.getBoundingClientRect().bottom>0;
  let selected="", resume=0, failed=false;
  cover.defaultMuted=true;
  cover.muted=true;
  cover.playsInline=true;
  function updateButton(){
    const running=!cover.paused;
    motion.classList.toggle("playing",running);
    motion.setAttribute("aria-label",running?"Mettre en pause le film de l’atelier":"Lire le film de l’atelier")
  }
  function setPlayback(){
    const enabled=manual??(!reduced.matches&&!navigator.connection?.saveData);
    const visible=inView&&!document.hidden;
    const source=portrait.matches?"gestes-mobile":"gestes";
    const run=enabled&&visible&&!failed;
    cover.autoplay=run;
    if(selected!==source){
      const offset=cover.currentTime||resume;
      cover.pause();
      cover.poster=source+".webp";
      if(selected){cover.removeAttribute("src");cover.load()}
      selected=source;
      resume=offset;
    }
    if(!run){cover.pause();updateButton();return}
    cover.muted=true;
    if(!cover.hasAttribute("src"))cover.src=source+".mp4";
    if(cover.paused){
      const attempt=cover.play();
      if(attempt)attempt.catch(()=>updateButton());
    }
  }
  cover.addEventListener("loadedmetadata",()=>{
    if(resume>0&&cover.duration)cover.currentTime=resume%cover.duration;
    resume=0
  });
  motion.addEventListener("click",()=>{
    if(failed){cover.removeAttribute("src");failed=false}
    manual=cover.paused;
    setPlayback()
  });
  cover.addEventListener("play",updateButton);
  cover.addEventListener("pause",updateButton);
  cover.addEventListener("error",()=>{failed=true;cover.autoplay=false;updateButton()});
  cover.addEventListener("timeupdate",()=>{
    if(cover.duration)ring.style.strokeDashoffset=1-cover.currentTime/cover.duration
  });
  new IntersectionObserver(([entry])=>{
    if(inView===entry.isIntersecting)return;
    inView=entry.isIntersecting;setPlayback()
  }).observe(cover);
  portrait.addEventListener("change",()=>{failed=false;setPlayback()});
  reduced.addEventListener("change",()=>{manual=null;setPlayback()});
  document.addEventListener("visibilitychange",setPlayback);
  addEventListener("pageshow",setPlayback);
  setPlayback();
  const links=all("nav a");
  const scrollSpy=()=>{
    let active;
    for(const a of links)if(document.querySelector(a.hash).getBoundingClientRect().top<=window.innerHeight*.32)active=a;
    for(const a of links){
      if(a===active)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current')
    }
  };
  scrollSpy();
  addEventListener("scroll",scrollSpy,{passive:true});
  const reveals=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add("shown");reveals.unobserve(entry.target)}
  },{rootMargin:"0px 0px 4% 0px"});
  if(!reduced.matches)all(".appear").forEach(e=>{
    if(e.getBoundingClientRect().top>innerHeight||e.closest('[hidden]')){e.classList.add("waiting");reveals.observe(e)}
  });
  const choices=all("[data-skill]"),images=all(".demonstration img");
  function showSkill(n){
    for(const [i,choice] of choices.entries()){
      choice.setAttribute("aria-pressed",String(n===i));
      images[i].setAttribute("aria-hidden",String(n!==i))
    }
    byId("caption").textContent=images[n].alt;
  }
  choices.forEach((choice,n)=>{
    choice.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")showSkill(n)});
    choice.addEventListener("focus",()=>showSkill(n));
    choice.addEventListener("click",()=>showSkill(n));
    choice.addEventListener("keydown",e=>{
      const dir=({ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1})[e.key];
      if(dir){e.preventDefault();choices[(n+dir+choices.length)%choices.length].focus()}
    })
  });
  const more=byId("more"),collection=byId("collection");
  more.onclick=()=>{
    const expand=collection.hidden;
    collection.hidden=!expand;
    more.setAttribute("aria-expanded",String(expand));
    more.textContent=expand?"Masquer les autres travaux":"Voir les autres travaux";
    if(expand){
      collection.querySelector("button")?.focus({preventScroll:true});
      collection.scrollIntoView({block:"start"})
    }else byId("travaux").scrollIntoView({block:"start"});
  };
  const works=[
  {
    "title": "Secrétaire Louis-Philippe",
    "frames": [
      "photo00.webp",
      "photo01.webp",
      "photo02.webp",
      "photo03.webp",
      "photo04.webp",
      "photo05.webp",
      "photo06.webp",
      "photo07.webp"
    ],
    "alt": "Façade du secrétaire Louis-Philippe après restauration",
    "story": true,
    "poster": "photo00.webp",
    "studio": "secretaire"
  },
  {
    "title": "Table à ouvrage italienne",
    "frames": [
      "photo15.webp",
      "photo21.webp",
      "photo22.webp"
    ],
    "alt": "Table à ouvrage italienne de 1960 avec plateau en marqueterie",
    "story": false,
    "poster": "photo15.webp",
    "studio": "table-italienne"
  },
  {
    "title": "Banquette en pitchpin",
    "frames": [
      "photo16.webp",
      "photo17.webp",
      "photo18.webp",
      "photo19.webp",
      "photo20.webp"
    ],
    "alt": "Banquette réalisée à partir d’un lit ancien en pitchpin",
    "story": false,
    "poster": "photo16.webp",
    "studio": "banquette-pitchpin"
  },
  {
    "title": "Sculpture d’un ornement",
    "frames": [
      "faconnage-ornement.webp"
    ],
    "alt": "Dominique soulève un copeau en façonnant un ornement en bois.",
    "story": false,
    "poster": "faconnage-ornement.webp",
    "studio": ""
  },
  {
    "title": "L’atelier en exposition",
    "frames": [
      "photo13.webp",
      "photo12.webp",
      "photo14.webp"
    ],
    "alt": "Stand de L’Estampille et meubles exposés sous le chapiteau",
    "story": false,
    "poster": "photo13.webp",
    "studio": ""
  },
  {
    "title": "Façonnage à la main",
    "frames": [
      "photo09.webp"
    ],
    "alt": "Travail à la main sur une pièce de bois",
    "story": false,
    "poster": "photo09.webp",
    "studio": ""
  },
  {
    "title": "Marqueterie géométrique",
    "frames": [
      "photo10.webp"
    ],
    "alt": "Assemblage de losanges de bois en marqueterie",
    "story": false,
    "poster": "photo10.webp",
    "studio": ""
  }
];
  const dialog=byId("viewer"), stage=byId("media");
  const prev=byId("prev"),next=byId("next");
  let current=0,frame=0;
  function clear(){stage.replaceChildren()}
  function render(offset){
    clear();
    const item=works[current],len=item.frames.length;
    frame=(frame+offset+len)%len;
    const url=item.frames[frame];
    const el=document.createElement("img");
    el.alt=frame?item.title+" — vue "+(frame+1):item.alt;
    el.src=url;
    if(/^photo(09|10)\.webp$/.test(url))el.className="vertical";
    stage.append(el);
    byId("workTitle").textContent=item.title;
    byId("position").textContent=(frame+1)+" / "+len;
    prev.parentElement.hidden=len<2;
    byId("storyLink").hidden=!item.story;
  }
  all(".work").forEach(card=>card.addEventListener("click",()=>{
    current=Number(card.dataset.work);frame=0;
    dialog.showModal();
    render(0);
  }));
  prev.onclick=()=>render(-1);next.onclick=()=>render(1);
  dialog.addEventListener("keydown",e=>{
    if(e.key==="ArrowLeft")render(-1);
    if(e.key==="ArrowRight")render(1);
  });
  let x=0,y=0;
  stage.addEventListener("touchstart",e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
  stage.addEventListener("touchend",e=>{
    if(works[current].frames.length<2)return;
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)render(dx<0?1:-1)
  },{passive:true});
  dialog.querySelector(".dismiss").onclick=()=>dialog.close();
  dialog.addEventListener("click",e=>{
    const rect=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))dialog.close()
  });
  dialog.addEventListener("close",clear);
})();

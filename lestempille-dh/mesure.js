(()=>{
 const settings={
  "ga4": "",
  "clarity": "",
  "ads": "",
  "contactConversionLabel": ""
};
 settings.maps=true;
 const {ga4,clarity,ads,contactConversionLabel}=settings;
 const services={maps:'Google Maps — carte interactive de l’atelier',ga4:'Google Analytics — fréquentation et clics de contact',clarity:'Microsoft Clarity — cartes de chaleur et enregistrements de navigation',ads:'Google Ads — attribution publicitaire des clics de contact'};
 const active=Object.keys(services).filter(k=>settings[k]&&(k==='maps'||location.protocol==='https:'));
 if(!active.length)return;
 const key='estampille-v3-'+JSON.stringify(settings);
 function load(src){const s=document.createElement('script');s.src=src;s.async=true;document.head.append(s)}
 function start(allowed){
  if(allowed.includes('clarity')){
   window.clarity=function(){(window.clarity.q ||= []).push(arguments)};
   window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});
   load('https://www.clarity.ms/tag/'+clarity);
  }
  const stats=allowed.includes('ga4'),ad=allowed.includes('ads');
  if(!stats&&!ad)return;
  window.dataLayer=window.dataLayer||[];
  function gtag(){window.dataLayer.push(arguments)}
  gtag('consent','default',{analytics_storage:stats?'granted':'denied',ad_storage:ad?'granted':'denied',ad_user_data:ad?'granted':'denied',ad_personalization:'denied'});
  gtag('js',new Date());
  if(stats)gtag('config',ga4,{allow_google_signals:false});
  if(ad)gtag('config',ads);
  load('https://www.googletagmanager.com/gtag/js?id='+(stats?ga4:ads));
  document.addEventListener('click',e=>{
   const href=e.target.closest('a')?.getAttribute('href')||'';
   const method=href.startsWith('tel:')?'telephone':href.startsWith('mailto:')?'email':href.startsWith('https://ig.me/')?'instagram':'';
   if(!method)return;
   if(stats)gtag('event','contact_click',{method,send_to:ga4});
   if(ad&&contactConversionLabel)gtag('event','conversion',{send_to:ads+'/'+contactConversionLabel});
  });
 }
 const get=id=>document.getElementById(id);
 const frame=get('google-plan'),off=get('maps-off'),settingsButton=get('maps-toggle');
 const url='https://www.google.com/maps?hl=fr&q=20%20route%20de%20Picardie%2C%2060690%20Fontaine-Lavaganne%2C%20France&z=16&output=embed';
 function displayMap(enabled){
  if(enabled&&!frame.hasAttribute('src'))frame.src=url;
  if(!enabled&&frame.hasAttribute('src'))frame.removeAttribute('src');
  frame.hidden=off.hidden=!enabled;
  get('map-consent').hidden=enabled;
 }
 const panel=document.createElement('aside');
 panel.id='cookie-panel';
 panel.setAttribute('aria-labelledby','cookie-title');
 const multi=active.length>1;
 panel.innerHTML='<div><strong id="cookie-title">Vos choix de cookies</strong><p>Avec votre accord, Google Maps affiche la carte de l’atelier. Google peut recevoir votre adresse IP et utiliser des cookies. Votre choix est conservé 180 jours. <a href="#confidentialite">Confidentialité</a></p></div>'+
 (multi?'<div class="preferences">'+active.map(k=>'<label><input type="checkbox" value="'+k+'"> '+services[k]+'</label>').join('')+'</div>':'')+
 '<div class="cookie-actions"><button type="button" id="reject-cookies">Refuser</button><button type="button" id="accept-cookies">Autoriser</button>'+(multi?'<button type="button" id="save-cookies">Enregistrer ma sélection</button>':'')+'</div>';
 const edit=document.createElement('button');
 edit.id='privacy';edit.textContent='Gérer les cookies';edit.setAttribute('aria-controls',panel.id);
 document.querySelector('footer').append(edit);
 document.body.append(panel);
 const inputs=[...panel.querySelectorAll('input')];
 let selection=[],expiry,opener=null;
 function open(button){
  opener=button;
  inputs.forEach(i=>i.checked=selection.includes(i.value));
  panel.hidden=false;
  if(button)get('reject-cookies').focus({preventScroll:true})
 }
 function read(){
  try{
   const data=JSON.parse(localStorage.getItem(key));
   if(data?.until>Date.now()&&Array.isArray(data.allowed))return data
  }catch{}
  return null
 }
 function apply(data,initial=false){
  const next=active.filter(k=>data?.allowed.includes(k));
  const analyticsChanged=active.some(k=>k!=='maps'&&selection.includes(k)!==next.includes(k));
  displayMap(next.includes('maps'));

  panel.hidden=true;
  if(!initial&&analyticsChanged&&selection.some(k=>k!=='maps')){
   if(selection.includes('clarity')&&!next.includes('clarity'))window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});
   if(ga4)window['ga-disable-'+ga4]=true;
   location.reload();return
  }
  selection=next;
  if(initial||analyticsChanged)start(selection);
  clearTimeout(expiry);
  if(data){
   const check=()=>{
    const delay=data.until-Date.now();
    if(delay<=0)apply(null);
    else expiry=setTimeout(check,Math.min(delay,86400000))
   };
   check()
  }
 }
 function save(allowed){
  const data={allowed,until:Date.now()+180*86400000};
  try{localStorage.setItem(key,JSON.stringify(data))}catch{}
  apply(data);
  if(opener)(opener===settingsButton&&allowed.includes('maps')?frame:opener).focus({preventScroll:true});
  opener=null;
 }
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){panel.hidden=true;opener?.focus({preventScroll:true})}});
 get('reject-cookies').onclick=()=>save([]);
 get('accept-cookies').onclick=()=>save(active);
 if(multi)get('save-cookies').onclick=()=>save(inputs.filter(i=>i.checked).map(i=>i.value));
 edit.onclick=()=>open(edit);
 settingsButton.onclick=()=>open(settingsButton);
 off.onclick=()=>{save(selection.filter(k=>k!=='maps'));settingsButton.focus({preventScroll:true})};
 panel.querySelector('a').onclick=()=>{get('confidentialite').open=true;panel.hidden=true};
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(read())});
 window.addEventListener('pageshow',e=>{if(e.persisted)apply(read())});
 apply(read(),true);
})();

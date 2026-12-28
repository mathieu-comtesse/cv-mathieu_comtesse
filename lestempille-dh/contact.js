(()=>{
 const get=id=>document.getElementById(id);
 const groups=[...document.querySelectorAll('.coord')];
 function reveal(group){
  groups.forEach(g=>g.querySelector('button').setAttribute('aria-expanded',String(g===group)));
 }
 groups.forEach(g=>{
  const b=g.querySelector('button');
  g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')reveal(g)});
  g.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!g.contains(document.activeElement))reveal(null)});
  g.addEventListener('focusin',()=>reveal(g));
  g.addEventListener('focusout',e=>{if(!g.contains(e.relatedTarget))reveal(null)});
  b.onclick=()=>reveal(g);
 });
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.coord'))reveal(null)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const g=document.activeElement.closest('.coord');if(g)g.querySelector('button').focus();reveal(null)}});
 const form=get('inquiry'),msg=get('message'),fullname=get('fullname'),callback=get('callback'),status=get('status');
 const send=form.querySelector('button[type="submit"]'),email=get('reply');
 const unavailable='Envoi direct indisponible. Vous pouvez copier votre texte ou joindre l’atelier grâce aux icônes de contact.';
 let busy=false,ready=false;
 get('copy').disabled=false;
 async function check(){
  try{
   if(location.protocol==='file:'||document.documentElement.hasAttribute('data-offline'))throw Error();
   const response=await fetch('/api/contact',{cache:'no-store',signal:AbortSignal.timeout(8000)});
   ready=response.ok&&(await response.json()).code==='ready'
  }catch{ready=false}
  
  send.disabled=false;
  if(!ready){
    send.textContent="Préparer un e-mail";
    get("contact-note").textContent="Votre messagerie s’ouvrira avec votre demande. Vous pourrez la relire avant l’envoi.";
    get("copy").hidden=false;
  }
 }
 check();
 function valid(){
  msg.setCustomValidity(msg.value.trim()?'':'Décrivez votre demande.');
  callback.setCustomValidity(callback.value && callback.value.replace(/\D/g,'').length<6?'Indiquez un numéro valide ou laissez le champ vide.':'');
  return form.reportValidity()
 }
 form.oninput=()=>{msg.setCustomValidity('');callback.setCustomValidity('');if(!busy&&ready)status.textContent=''};
 form.onsubmit=async e=>{
  e.preventDefault();
  if(busy||!valid())return;
  if(!ready){
    const text=[msg.value.trim(),fullname.value.trim(),email.value.trim(),callback.value.trim()].filter(Boolean).join("\n\n");
    location.href=get('mail').href+"?subject="+encodeURIComponent("Demande de restauration")+"&body="+encodeURIComponent(text);
    status.textContent="Si votre messagerie ne s’ouvre pas, copiez le message et écrivez à "+get('mail').textContent+".";
    return
  }
  const body=JSON.stringify({email:email.value.trim(),fullname:fullname.value.trim(),callback:callback.value.trim(),message:msg.value.trim(),company:get('company').value});
  busy=true;send.disabled=true;form.setAttribute('aria-busy','true');
  const fields=[email,fullname,callback,msg];fields.forEach(el=>el.readOnly=true);
  status.textContent='Envoi en cours…';
  const uncertain='Envoi non confirmé. Votre texte est conservé dans ce formulaire. Vérifiez auprès de l’atelier avant de réessayer.';
  try{
   const res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body,cache:'no-store',signal:AbortSignal.timeout(16000)});
   const result=await res.json();
   if(res.status===202&&result.code==='accepted'){
    form.reset();status.textContent='Merci, votre demande a été prise en charge pour envoi à l’atelier.';
   }else if(res.status===429)status.textContent='Trop de tentatives. Veuillez patienter dix minutes.';
   else if(res.status===400)status.textContent='Vérifiez vos coordonnées et le contenu du message.';
   else if(result.code==='uncertain')status.textContent=uncertain;
   else status.textContent=unavailable;
  }catch{status.textContent=uncertain}
  finally{get('copy').hidden=!msg.value.trim();busy=false;send.disabled=!ready;form.removeAttribute('aria-busy');fields.forEach(el=>el.readOnly=false)}
 };
 get('copy').onclick=async()=>{
  const body=[fullname.value.trim(),callback.value.trim(),msg.value.trim()].filter(Boolean).join('\n\n');
  if(!body){msg.focus();return}
  try{await navigator.clipboard.writeText(body);status.textContent='Texte copié.'}
  catch{msg.focus();msg.select();status.textContent='Copiez manuellement le message sélectionné.'}
 };
 function privacy(){if(location.hash==='#confidentialite')get('confidentialite').open=true}
 window.addEventListener('hashchange',privacy);privacy();
 document.querySelectorAll('a[href="#confidentialite"]').forEach(a=>a.onclick=()=>get('confidentialite').open=true);
})();

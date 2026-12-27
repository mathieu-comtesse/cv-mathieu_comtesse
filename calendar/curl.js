// La feuille reste fixée sous les anneaux. Deux courbes décrivent le bord
// libre et le bas de l'arrondi, dont la tangente varie avec la prise.
(() => {
 const main=document.querySelector('main'),foot=main.querySelector('.foot')
 const grain=new Image()
 grain.src='papier.webp'
 let grip=null,blockUntil=0
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function openFold(g){
   const under=document.createElement('div')
   under.className='under';under.inert=true
   under.innerHTML=page((month+g.dir+12)%12,false,1)
   stage.prepend(under)
   const canvas=document.createElement('canvas'),r=Math.min(2,devicePixelRatio)
   canvas.className='bend'
   canvas.width=g.w*r;canvas.height=g.h*r
   stage.append(canvas)
   const ctx=canvas.getContext('2d')
   ctx.scale(r,r)
   const paper=grain.naturalWidth?ctx.createPattern(grain,'repeat'):null
   if(paper)paper.setTransform(new DOMMatrix().scale(590/grain.width))
   Object.assign(g,{canvas,ctx,under,paper})
   main.classList.add('lifting')
   anim=()=>finish(g,false)
 }
 function paint(g){
   // Même modèle de pli dans les deux sens. Seul le papier est réfléchi,
   // les deux calendriers restent lisibles et la reliure reste fixe.
   g.ctx.save()
   if(g.dir<0){
     g.ctx.translate(0,g.h)
     g.ctx.scale(1,-1)
   }
   drawFold(g)
   g.ctx.restore()
 }
 function drawFold(g){
   const {w,h,ctx:c,dy,x,dx}=g
   c.clearRect(0,0,w,h)
   const rise=Math.min(1,dy/85), tension=rise*clamp(1.9-dy/h,0,1)
   const slope=clamp(((.5-x/w)*.43+dx/w*.38)*tension,-.36,.36)
   const bow=Math.min(32,w*.055)*tension
   const radius=Math.min(dy*.33,h*.115)*tension
   const edge=h-dy, fold=h-dy*.54
   const free=u=>edge+(u-x)*slope+bow*((u-x)/w)**2
   const roll=u=>fold+(u-x)*slope*.51+bow*.42*((u-x)/w)**2
   const points=[]
   for(let i=0;i<=32;i++){
     const u=w*i/32
     points.push(u+'px '+(g.dir<0?h-roll(u):roll(u))+'px')
   }
   const fixed=g.dir<0?'100%':'0%'
   current.style.clipPath='polygon(0 '+fixed+',100% '+fixed+','+points.reverse().join(',')+')'
   if(reduced.matches)return
   const sheet=new Path2D()
   sheet.moveTo(-2,free(-2))
   sheet.quadraticCurveTo(w/2,2*free(w/2)-(free(-2)+free(w+2))/2,w+2,free(w+2))
   sheet.lineTo(w+2,roll(w+2))
   sheet.quadraticCurveTo(w/2,2*roll(w/2)-(roll(-2)+roll(w+2))/2,-2,roll(-2))
   sheet.closePath()
   c.save()
   // Pénombre sous le rouleau, puis ombre portée du bord sur le recto.
   c.fillStyle='#f5ecdc'
   c.shadowColor='rgba(55,28,9,'+(.47*rise)+')'
   c.shadowBlur=(4+radius*.42)*c.getTransform().a
   c.shadowOffsetY=(2+radius*.15)*c.getTransform().a
   c.fill(sheet)
   c.shadowOffsetY=-radius*.12*c.getTransform().a
   c.shadowBlur=(2+radius*.22)*c.getTransform().a
   c.fill(sheet)
   c.restore()
   c.save();c.clip(sheet)
   c.translate(x,edge);c.transform(1,slope,0,1,0,0)
   c.fillStyle=g.paper||'#f5ecdc'
   c.fillRect(-w,-h,w*2,h*3)
   c.restore()
   // Dégradé perpendiculaire à la ligne de pli, ombre de contact et liseré.
   c.save();c.clip(sheet)
   const s=slope*.51,depth=Math.max(1,radius)
   const light=c.createLinearGradient(x+s*depth,fold-depth,x,fold)
   for(const [t,v] of [[0,'#66331012'],[.25,'#fff9e729'],[.47,'#fffcea77'],[.69,'#e5c89c31'],[.89,'#77441d54'],[1,'#3e220b99']])light.addColorStop(t,v)
   c.fillStyle=light;c.fillRect(0,0,w,h)
   c.strokeStyle='#fffdf2';c.lineWidth=2;c.stroke(sheet)
   c.restore()
 }
 function finish(g,advance){
   if(grip!==g)return
   cancelAnimationFrame(g.frame)
   g.under?.remove();g.canvas?.remove()
   current.style.clipPath=''
   main.classList.remove('lifting')
   grip=null
   if(!g.canvas)return
   window.paperAudio?.stop()
   anim=null
   if(advance)show(month+g.dir,1,g.dir,true)
 }
 function settle(g,advance){
   g.released=true
   cancelAnimationFrame(g.frame)
   const from=g.dy,to=advance?g.h*1.91:0,begin=performance.now()
   const duration=reduced.matches?0:advance?470:280
   function frame(now){
     const t=duration?clamp((now-begin)/duration,0,1):1
     if(t>=1){if(g.landing)window.paperAudio?.land(g);return finish(g,advance)}
     const ease=advance?t*t*(3-2*t):1-(1-t)**3
     g.dy=from+(to-from)*ease
     paint(g);g.frame=requestAnimationFrame(frame)
   }
   g.frame=requestAnimationFrame(frame)
 }
 main.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||anim||grip)return
   const box=stage.getBoundingClientRect()
   const list=e.target.closest('.entries')
   if(list&&list.scrollHeight>list.clientHeight+1)return
   const zone=Math.min(125,box.height*.19)
   const top=e.clientY-box.top,bottom=box.bottom-e.clientY
   const dir=top<=zone?-1:1
   if(dir===1&&bottom>zone&&!foot.contains(e.target))return
   grip={id:e.pointerId,x:e.clientX-box.left,y:e.clientY,w:box.width,h:box.height,
     last:e.clientY,time:e.timeStamp,v:0,dy:0,dx:0,dir,gap:dir<0?top:bottom}
 })
 main.addEventListener('pointermove',e=>{
   const g=grip
   if(!g||g.id!==e.pointerId||g.released)return
   const distance=g.dir*(g.y-e.clientY)
   g.dx=e.clientX-g.x
   if(!g.canvas){
     if(Math.abs(g.dx)>10&&Math.abs(g.dx)>distance){grip=null;return}
     if(distance<5)return
     start=null
     main.setPointerCapture(e.pointerId)
     openFold(g)
   }
   const dt=e.timeStamp-g.time
   if(dt>0)g.v=.4*g.v+.6*g.dir*(g.last-e.clientY)/dt
   window.paperAudio?.move(g)
   g.last=e.clientY;g.time=e.timeStamp
   g.dy=Math.max(0,distance+g.gap*clamp(distance/140,0,1))
   cancelAnimationFrame(g.frame)
   g.frame=requestAnimationFrame(()=>paint(g))
 })
 function release(e){
   if(e.type==="lostpointercapture"&&e.target!==main)return
   const g=grip
   if(!g||g.id!==e.pointerId||g.released)return
   if(!g.canvas){grip=null;return}
   blockUntil=performance.now()+350
   const v=e.timeStamp-g.time>100?0:g.v
   const complete=e.type==='pointerup'&&v>-.45&&(g.dy>g.h*.39||(v>.55&&g.dy>g.h*.15))
   if(e.type==='pointerup')window.paperAudio?.release(g,complete,v)
   else window.paperAudio?.stop()
   settle(g,complete)
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])main.addEventListener(type,release)
 main.addEventListener('click',e=>{
   if(e.detail&&performance.now()<blockUntil){e.preventDefault();e.stopPropagation()}
 },true)
 window.addEventListener('resize',()=>{if(grip)finish(grip,false)})
 window.addEventListener('blur',()=>{if(grip)finish(grip,false)})
})()
;(() => {
 const resize=new ResizeObserver(entries=>{
   for(const {target} of entries)target.classList.toggle('scrollable',target.scrollHeight>target.clientHeight+1)
 })
 function observe(){
   resize.disconnect()
   const list=current.querySelector('.entries')
   if(list)resize.observe(list)
 }
 new MutationObserver(observe).observe(current,{childList:true})
 observe()
})()

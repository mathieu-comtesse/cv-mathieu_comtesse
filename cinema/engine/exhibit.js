import {projects} from '../content/catalogue.js';
import {makeOpticalPass} from './optics.js';
const cuts=['fade','portal-in','line','tear','flaps','wash','line','fold','daybreak','portal-out','fade'];
const fallback=new URL('../../assets/hublot/paysage-poster.webp',import.meta.url).href;
export function exhibitScenes(chapters, cameraPath, phase) {
  return chapters.map((chapter,index)=>({
    id:chapter.id,title:chapter.title,enterWith:cuts[index],
    beats:[{dur:3.8,hold:4,page:String(index+1).padStart(2,'0')}],
    hud:{font:'arial',alpha:.75},
    create(ctx) {
      const T=ctx.THREE;
      const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.03,120);
      const art=phase==='cinema';
      const optics=art?makeOpticalPass(ctx,index):null;
      const bg=art?0x10181d:0xf0f0eb;
      if(!art)scene.background=new T.Color(bg);
      const pose={p:new T.Vector3(),t:new T.Vector3(),roll:0,fov:34};
      const group=new T.Group();
      scene.add(group);
      const heading=ctx.overlay();
      const title=ctx.text(chapter.title,{font:'arial',x:115,y:885,size:58,color:art?'#ebece4':'#161918',valign:'middle'});
      heading.add(title);
      const resources=[];
      function own(obj){resources.push(obj);return obj;}
      const plane=own(new T.PlaneGeometry(1,1));
      const entries=chapter.projects.slice(0,3).map(key=>projects[key]);
      if(!entries.length) entries.push({poster:fallback});
      return {
        async init(){
          const loader=new T.TextureLoader();
          await Promise.all(entries.map(async (project,j)=>{
            const tex=own(await loader.loadAsync(project.poster));
            tex.colorSpace=T.NoColorSpace;
            if(optics && !j)optics.u.image.value=tex;
            const m=own(new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));
            const mesh=new T.Mesh(plane,m);
            const ratio=tex.image.width/tex.image.height;
            const h=(j===0?1.56:1.0)/Math.max(1,ratio/1.85);
            mesh.scale.set(h*ratio,h,1);
            mesh.position.set(j===0?0:j===1?-1.95:1.95,.78+j*.16,j===0?0:-.95);
            mesh.rotation.y=(j===1?.18:j===2?-.23:0);
            group.add(mesh);
          }));
        },
        update(state){
          const t=state.t;
          if(optics){optics.u.clock.value=t;optics.u.aspect.value=ctx.gfx.aspect;}
          camera.aspect=ctx.gfx.aspect;
          cameraPath(.75+.4*Math.min(1,t/4),camera.aspect,pose);
          camera.position.copy(pose.p);
          camera.lookAt(pose.t);
          camera.fov=pose.fov;camera.updateProjectionMatrix();
          group.position.x=-.55+(state.mouse.x||0)*.025;
          group.rotation.y=Math.sin(index*.9)*.07;
          title.alpha=Math.min(1,.35+t*.8);
          title.x=ctx.view.x0+ctx.view.w*.065;title.y=ctx.view.y1-140;
          title.animate((glyph,style)=>{style.dy=(1-Math.min(1,t*.9))*18;style.clip=1;});
        },
        render(target){
          const renderer=ctx.gfx.r;
          renderer.setRenderTarget(target);
          renderer.setClearColor(bg);renderer.clear();
          if(optics)optics.render(target);
          renderer.render(scene,camera);heading.render(target);
        },
        dispose(){for(const r of resources)r.dispose();title.dispose?.();optics?.dispose?.();}
      };
    }
  }));
}

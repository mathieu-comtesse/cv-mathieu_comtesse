import {exhibitScenes} from './exhibit.js';
export async function mountCinema(canvas,chapters,{initial=0,phase='cinema',test=false}={}) {
  const {createDeck,transitions,cameraPath}=await import('./local/tlbs.mjs');
  const controller=new AbortController();
  const scenes=exhibitScenes(chapters,cameraPath,phase);
  const deck=await createDeck({canvas,scenes,transitions,headless:test,signal:controller.signal});
  deck.mute(true);
  await deck.start(chapters[initial].id);
  const resize=new ResizeObserver(()=>deck.resize());
  resize.observe(canvas);
  let desired=initial, pending=false;
  async function navigate(){
    if(pending)return;
    pending=true;
    try{
      while(!controller.signal.aborted){
        const index=desired;
        if(deck.trans)deck.settle();
        if(index!==deck.cur)await deck.go(index,{with:scenes[index].enterWith});
        if(index===desired)break;
      }
    } finally{pending=false;}
  }
  if(test)window.__cinemaTest=deck;
  return {
    available:true,
    go(index){if(index===desired)return;desired=index;navigate().catch(e=>console.warn('Projection',e));},
    suspend(value){deck.suspend(value);},
    dispose(){controller.abort();resize.disconnect();deck.dispose();if(test)delete window.__cinemaTest;}
  };
}

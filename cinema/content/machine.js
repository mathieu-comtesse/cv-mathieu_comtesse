import * as THREE from 'three';
import { MACHINES } from '../../refonte/m3d/registry.js';
import { setDA } from '../../refonte/m3d/core.js';
import { toLines } from '../../refonte/m3d/lines.js';
import { buildControlBar } from '../../refonte/m3d/control-bar.js';

const canvas = document.querySelector('canvas');
const status = document.getElementById('status');
const model = new URLSearchParams(location.search).get('model');
async function start() {
  if (!Object.hasOwn(MACHINES,model)) throw Error('Modèle inconnu');
  const {build} = await import('../../refonte/m3d/'+MACHINES[model]+'.js');
  const renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1,1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  setDA(model);
  const machine = build();
  const scene = new THREE.Scene();
  scene.add(machine.group);
  const blue = new THREE.Color('#508dff');
  blue.b = 1.22;
  const trace = toLines(machine.group,{fill:blue,color:0xffffff,opacity:1,facets:true,halo:true,focus:.4});
  machine.group.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(machine.group);
  const center = bounds.getCenter(new THREE.Vector3());
  const radius = bounds.getSize(new THREE.Vector3()).length()/2;
  const camera = new THREE.PerspectiveCamera(31,1,.1,Math.max(10000,radius*40));
  const focus = center.clone();
  const target = center.clone();
  let focusRadius = radius;
  let targetRadius = radius;
  let yaw = .56;
  let pitch = .55;
  const forward = new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  const right = new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const up = new THREE.Vector3().crossVectors(forward,right);
  const extents = [];
  machine.group.traverse(mesh => {
    if (!mesh.isMesh || mesh.userData.glowShell || !mesh.visible) return;
    const geometry = mesh.geometry;
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    if(!box || box.isEmpty()) return;
    for(const x of [box.min.x,box.max.x]) for(const y of [box.min.y,box.max.y]) for(const z of [box.min.z,box.max.z]) {
      const offset = new THREE.Vector3(x,y,z).applyMatrix4(mesh.matrixWorld).sub(center);
      extents.push([Math.abs(offset.dot(right)),Math.abs(offset.dot(up)),offset.dot(forward)]);
    }
  });
  let fittedDistance = radius*2;
  let elapsed = 0;
  let speed = 1;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctl = {
    time:() => elapsed,
    seek(t) {elapsed=t;},
    get paused(){return paused;},
    setPaused(value) {paused=value;},
    get speed(){return speed;},
    setSpeed(value) {speed=value;},
    scenario(index) {machine.api?.setScenario?.(index);},
    focus(anchor) {
      const part=machine.api?.anchors?.[anchor];
      if (part) part.getWorldPosition(target); else target.copy(center);
      targetRadius=part ? radius*.38 : radius;
    }
  };
  const bar = buildControlBar(document.getElementById('controls'),machine,ctl,{label:'machine de démonstration'});
  const size = new ResizeObserver(() => {
    const {width,height}=canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width,height,false);
    camera.aspect=width/height; camera.updateProjectionMatrix();
    const tangent=Math.tan(camera.fov*Math.PI/360)*.94;
    fittedDistance=extents.reduce((d,[x,y,z])=>Math.max(d,z+Math.max(x/camera.aspect,y)/tangent),radius);
  });
  size.observe(canvas);
  const pick = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function ray(event) {
    const box = canvas.getBoundingClientRect();
    ndc.set((event.clientX-box.left)*2/box.width-1,1-(event.clientY-box.top)*2/box.height);
    pick.setFromCamera(ndc,camera);
    return pick.ray;
  }
  const limitPitch = value => Math.max(-1.25,Math.min(1.4,value));
  let drag;
  canvas.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button!==0) return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,part:machine.api?.drag?.pick(ray(event))};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event => {
    if (drag?.id!==event.pointerId) return;
    if (drag.part) machine.api.drag.move(ray(event));
    else {
      yaw -= (event.clientX-drag.x)*.009;
      pitch=limitPitch(pitch+(event.clientY-drag.y)*.006);
    }
    drag.x=event.clientX;drag.y=event.clientY;
  });
  function end() { if(drag?.part) machine.api.drag.end();drag=null; }
  canvas.addEventListener('lostpointercapture',end);
  canvas.addEventListener('pointercancel',end);
  canvas.addEventListener('pointerup',end);
  canvas.addEventListener('keydown',event => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if(event.key==='ArrowLeft') yaw-=.1;
    if(event.key==='ArrowRight') yaw+=.1;
    if(event.key==='ArrowDown') pitch=limitPitch(pitch-.1);
    if(event.key==='ArrowUp') pitch=limitPitch(pitch+.1);
  });
  let frameId = 0;
  let previous = 0;
  let released = false;
  function render(time) {
    if (document.hidden || released) return;
    const dt=Math.min(.05,(time-(previous||time))/1000);
    previous=time;
    if(!paused) elapsed+=dt*speed;
    const k=1-Math.exp(-8*dt);
    focus.lerp(target,k);focusRadius+=(targetRadius-focusRadius)*k;
    const distance=fittedDistance*focusRadius/radius;
    camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(focus);
    camera.lookAt(focus);
    machine.update?.(elapsed);trace();
    renderer.render(scene,camera);
    canvas.dataset.ready='true';
    status.hidden=true;
    frameId=requestAnimationFrame(render);
  }
  document.addEventListener('visibilitychange',() => {
    cancelAnimationFrame(frameId); previous=0;
    if(!document.hidden && !released) frameId=requestAnimationFrame(render);
  });
  canvas.addEventListener('webglcontextlost',e => {
    e.preventDefault();cancelAnimationFrame(frameId);
    status.textContent='Le rendu de la machine a été interrompu.';status.hidden=false;
  });
  canvas.addEventListener('webglcontextrestored',() => {previous=0;cancelAnimationFrame(frameId);frameId=requestAnimationFrame(render);});
  addEventListener('pagehide',() => {
    released=true;cancelAnimationFrame(frameId);size.disconnect();bar.dispose();
    const textures=new Set(),materials=new Set(),geometries=new Set();
    scene.traverse(obj=>{
      if(obj.geometry) geometries.add(obj.geometry);
      if(obj.material) for(const m of [].concat(obj.material)) materials.add(m);
    });
    for(const m of materials){for(const value of Object.values(m)) if(value?.isTexture) textures.add(value);m.dispose();}
    for(const t of textures)t.dispose();
    for(const g of geometries)g.dispose();
    renderer.dispose();renderer.forceContextLoss();
  },{once:true});
  frameId=requestAnimationFrame(render);
}
start().catch(error => {
  status.textContent='La machine requiert WebGL 2. Les étapes du mécanisme sont disponibles dans la fiche.';
  status.className='fault';
  document.querySelector('footer').hidden=true;
  console.warn('Machine indisponible',error.message);
});

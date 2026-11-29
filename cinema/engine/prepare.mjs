import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const [source, destination = fileURLToPath(new URL('./local/tlbs.mjs', import.meta.url))] = process.argv.slice(2);
if (!source) throw new Error('Usage: node prepare.mjs "The Last Boring Slide (Copy).html" [output.mjs]');
const bytes = await readFile(source);
const digest = createHash('sha256').update(bytes).digest('hex');
if (digest !== 'c0219937cce2590e6fbbb54894c54e8bcb89b4a9c564c3b61b9ae1328d53fb96') throw new Error('Unknown source edition: ' + digest);
const html = bytes.toString('utf8');
function between(start, end) {
  const a = html.indexOf(start);
  const b = html.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error('Missing boundary ' + start);
  return html.slice(a,b);
}

// Three, GPU allocation/parking, the native text compositor, and the complete deck clock.
// Embedded font/media assets, sound bank, presenter and thirteen talk scenes stay in the source.
let core = between('var cw=Object.defineProperty', 'function R3(');
function adapt(original, replacement) {
  if (core.split(original).length !== 2) throw new Error('Unexpected lifecycle boundary: ' + original);
  core = core.replace(original, () => replacement);
}
adapt('await M3();', 'await document.fonts.ready;');
adapt('makeAudio:s=null}){','makeAudio:s=null,signal}){');
adapt('function tt(W){if(requestAnimationFrame(tt),R)return;', [
  'let frame=0, suspended=false;',
  'function schedule(){if(!n&&!suspended&&!signal.aborted&&!frame)frame=requestAnimationFrame(tt)}',
  'st.suspend=value=>{suspended=Boolean(value);if(suspended){cancelAnimationFrame(frame);frame=0}else{T=performance.now();schedule()}};',
  'st.resize=Mt;st.settle=ct;',
  'st.dispose=()=>{st.suspend(true);m.forEach(entry=>entry.inst?.dispose?.());a.disposeTargets();a.r.dispose()};',
  'function tt(W){frame=0;if(signal.aborted||suspended)return;schedule();if(R)return;'
].join('\n'));
adapt('n||(T=performance.now(),requestAnimationFrame(tt))','n||(T=performance.now(),schedule())');
adapt('if(!(W._warm||R)){','if(!(W._warm||R||signal.aborted||suspended||W.i===g||b)){');
adapt('addEventListener("resize",Mt);','addEventListener("resize",Mt,{signal});');
adapt('owner:null,park(v,m){','disposeTargets(){for(const rt of a)rt.dispose();a.clear()},owner:null,park(v,m){');
// Keep pointer tracking while the DOM owns chapter navigation and gestures.
const eventsStart = core.indexOf('addEventListener("pointermove",gt=>', core.indexOf('function tt(W)'));
const automatic = core.indexOf(';let D=0,z=0,pt=0,ht=!1;', eventsStart);
const end = core.indexOf('}return st.start=', automatic);
if (eventsStart < 0 || automatic < 0 || end < 0) throw new Error('Missing pointer bindings');
core = core.slice(0,automatic-1) + ',{signal})' + core.slice(end);
const fade = between('var P3={dur:', 'var So=Math.PI');
const transitions = between('var na=i=>i<0?0:i>1?1:i,we=', 'C3({createDeck:A3,scenes:');
const cameraCoordinates = 'var '+between('g0=Math.sin,o5=', ',VA=-150')+';';
const cameraRig = between('var Ts=(i,t,e)=>new F(i,t,e)', 'function x5(');
const output = [
  '// LOCAL ONLY. Derived from the supplied The Last Boring Slide. Rights review required before redistribution.',
  core, fade, cameraCoordinates, cameraRig, transitions,
  'const transitions={fade:P3,"portal-in":Xb,"portal-out":Yb,fold:$b,wash:Zb,flaps:tw,slam:iw,daybreak:sw,line:aw,tear:lw};',
  'export { A3 as createDeck, transitions, Fv as cameraPath, bt as easing };'
].join('\n');
await mkdir(dirname(destination), {recursive:true});
await writeFile(destination,output);
console.log('Generated ' + destination + ' (' + Buffer.byteLength(output) + ' bytes).');

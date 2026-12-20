/* Papercraft — paper-sound.js (extraits pour le bruit de feuille)
MIT License

Copyright (c) 2026 Shikhar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
window.paperAudio=(()=>{
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// RBJ biquad (bp = constant 0 dB peak gain)
class Biquad {
  constructor(type, f, q, sr) {
    const w0 = (2 * Math.PI * clamp(f, 20, sr * 0.45)) / sr, cs = Math.cos(w0), al = Math.sin(w0) / (2 * q), a0 = 1 + al;
    let b0, b1, b2;
    if (type === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; } else if (type === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; } else { b0 = al; b1 = 0; b2 = -al; }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = (-2 * cs) / a0; this.a2 = (1 - al) / a0;
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}

function noiseGen(seed) { let s = (seed | 0) || 0x2545f491; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s | 0) / 2147483648; }; }

/** One crackle grain: enveloped noise burst (3-sample fade-in, exponential decay tau seconds). */
function grain(buf, sr, noise, t, amp, tau) {
  const i0 = Math.floor(t * sr), n = buf.length;
  if (i0 < 0 || i0 + 4 >= n) return;
  const d = Math.exp(-1 / Math.max(1, tau * sr)), end = Math.min(n, i0 + Math.ceil(tau * sr * 5.5) + 4);
  let e = amp;
  for (let i = i0, j = 0; i < end; i++, j++) { buf[i] += noise() * e * (j === 0 ? 0.15 : j === 1 ? 0.5 : j === 2 ? 0.85 : 1); e *= d; }
}

/** Fades, "loudest sample in the onset" rule, and loudness-aware normalisation (peak ~1). */
function finish(out, sr, { attack, tailFrom, peakWithin = 0.0055 }) {
  const n = out.length, na = Math.max(1, Math.round(attack * sr));
  for (let i = 0; i < na && i < n; i++) { const u = i / na; out[i] *= u * u * (3 - 2 * u); }
  const f0 = Math.floor(tailFrom * n), nf = Math.max(1, n - f0);
  for (let i = f0; i < n; i++) { const u = 1 - (i - f0) / nf; out[i] *= u * u * (3 - 2 * u); }
  const np = Math.min(n, Math.round(peakWithin * sr));
  let early = 1e-9; for (let i = 0; i < np; i++) early = Math.max(early, Math.abs(out[i]));
  const knee = early * 0.42, room = early * Math.min(0.17, 0.97 - 0.42);
  let peak = 0, ss = 0;
  for (let i = 0; i < n; i++) {
    let v = out[i]; const a = Math.abs(v);
    if (i >= np && a > knee) { v = Math.sign(v) * (knee + room * Math.tanh((a - knee) / room)); out[i] = v; }
    peak = Math.max(peak, Math.abs(v)); ss += v * v;
  }
  const crest = peak / Math.sqrt(ss / n + 1e-12);
  const g = (1 / early) * clamp(Math.pow(crest / 8, 0.85), 0.8, 1.25);
  for (let i = 0; i < n; i++) out[i] *= g;
  return out;
}

/** Final, ear-approved flap voicing. All frequencies scale with fs = pitch * brightness(size). */
const FLAP = {
  gain: 0.13, downGainDb: -9, downBright: 0.9, sizeGainMin: 0.85,
  durMin: 0.096, durMax: 0.23, durCurve: 1.4, durPitch: 0.3, durJitter: 0.035,
  pitchMin: 0.5, pitchMax: 0.82, pitchRandSt: 4.3, pitchSizeSt: 0.4, pitchMinStepSt: 0.7,
  brightSmall: 0.95, brightLarge: 0.72, brightFrom: 0.25, brightTo: 0.75,
  bedHz: 2500, bedQ: 0.4, bedGain: 0.45, bedGainDown: 0.4,
  resHz: [1350, 2750, 4900], resQ: [1.5, 1.8, 2.0], resGain: [0.3, 0.15, 0.05], grainDirect: 0.7,
  tiltSmall: 4200, tiltLarge: 1700, tiltSmallDown: 3400, tiltLargeDown: 1700, airTilt: 0.45, airLp: 0.35,
  lpHz: 2600, hpHz: 520, downHp: 0.78,
  decayNepers: 2.2, decayFast: 8, decayFastMix: 0.42, lumpMin: 0.2, lumpEvery: 0.022, gateEvery: 0.00035, bedSmooth: 0.35,
  grainsMin: 16, grainsMax: 38, microMin: 50, microMax: 130, grainAmp: 0.1, microAmp: 0.025, grainThin: 3.2, stopShare: 0.3,
  tick: 0.04, onsetGrains: 5, stopTick: 0.15, downTick: 1.15, downGrains: 0.5, patGain: 2.4,
  thump: 0.5, thumpHz: 430, thumpQ: 1.6, thumpDown: 0.4,
  airHz: 1100, airQ: 0.75, airLpHz: 2400, airGain: 0.55, airGainDown: 0.3, airSmall: 0.7, airRise: 0.016, airRiseDown: 0.03,
  lowHz: 190, lowQ: 1.1, lowGain: 2.2, lowFrom: 0.4, lowTau: 0.014, lowDown: 0.1,
  downSwell: 0.022, downSwellFrom: 0.3, downStop: 0.5, attackUp: 0.0022, attackDown: 0.0048,
};

function synthFlap({ size = 0.5, up = true, pitch = 0.7, dur = 0.15, seed = 1, air = 0, sr = 48000 }, F = FLAP) {
  const s = clamp(size, 0, 1), T = dur, n = Math.ceil((T + 0.012) * sr);
  const rng = mulberry32(seed);
  const resF = [0, 1, 2].map(() => 1 + (rng() * 2 - 1) * 0.06), resG = [0, 1, 2].map(() => 1 + (rng() * 2 - 1) * 0.18);
  const big01 = smooth((s - F.brightFrom) / (F.brightTo - F.brightFrom));
  const bright = F.brightSmall * Math.pow(F.brightLarge / F.brightSmall, big01) * (up ? 1 : F.downBright);
  const tiltHz = (up ? F.tiltSmall * Math.pow(F.tiltLarge / F.tiltSmall, big01) : F.tiltSmallDown * Math.pow(F.tiltLargeDown / F.tiltSmallDown, big01)) * Math.pow(pitch, 0.5) * (1 - F.airTilt * air);
  const fs = pitch * bright, ts = 1 / Math.sqrt(fs);
  const noise = noiseGen((rng() * 4294967296) | 0);
  const bed = new Float32Array(n), gr = new Float32Array(n), th = new Float32Array(n), out = new Float32Array(n);

  // brush bed: noise x two-stage decay x lumps x heavy-tailed micro gate (x swell-in when closing)
  const tauE = T / F.decayNepers * (up ? 1 : 1.1), tauF = T / F.decayFast, mixF = F.decayFastMix;
  const E = (t) => (1 - mixF) * Math.exp(-t / tauE) + mixF * Math.exp(-t / tauF);
  const segN = Math.max(4, Math.round((T / F.lumpEvery) * (0.8 + rng() * 0.4))), segLen = Math.ceil(n / segN);
  const gateEvery = Math.max(2, Math.round((F.gateEvery * sr) / fs)), gSmooth = 1 - Math.exp(-2.2 / gateEvery);
  const kSw = up ? 0 : Math.exp(-1 / (F.downSwell * sr));
  let v0 = up ? 0.7 + rng() * 0.3 : 0.5 + rng() * 0.3, v1 = F.lumpMin + rng() * (1 - F.lumpMin);
  let gate = 1, gTarget = 1, gateLeft = 0, sw = up ? 0 : 1 - F.downSwellFrom;
  for (let i = 0; i < n; i++) {
    if (i > 0 && i % segLen === 0) { v0 = v1; v1 = F.lumpMin + rng() * (1 - F.lumpMin); }
    if (--gateLeft <= 0) { gateLeft = gateEvery; const r = noise(), r2 = r * r; gTarget = F.bedSmooth + (1 - F.bedSmooth) * 5 * r2 * r2; }
    gate += gSmooth * (gTarget - gate);
    const u = (i % segLen) / segLen;
    bed[i] = noise() * E(i / sr) * (v0 + (v1 - v0) * u * u * (3 - 2 * u)) * gate * (1 - sw);
    sw *= kSw;
  }
  // onset: a handful of grains over ~4 ms (a soft "fp", not a click)
  const nOn = up ? F.onsetGrains : F.onsetGrains - 1;
  for (let k = 0; k < nOn; k++) {
    const t = (up ? 0.0008 : 0.0014) + rng() * (up ? 0.0034 : 0.0036);
    grain(gr, sr, noise, t, F.tick * (k === 0 ? 1 : 0.5 + rng() * 0.45) * (up ? 1 : F.downTick), (up ? 0.0005 + rng() * 0.0008 : 0.001 + rng() * 0.001) * ts);
  }
  // crackle clusters thinning out as the card slows, 30 % around the stop; micro fizz
  const dens = up ? 1 : F.downGrains, span = 1 - Math.exp(-F.grainThin);
  const thin = () => (-Math.log(1 - rng() * span) / F.grainThin) * T * 0.84;
  const tStop = T * (up ? 0.38 + rng() * 0.24 : F.downStop + rng() * 0.16);
  let left = Math.round(lerp(F.grainsMin, F.grainsMax, s) * dens);
  while (left > 0) {
    const tc = rng() < F.stopShare ? Math.max(0.003, tStop + (rng() + rng() - 1) * T * 0.11) : 0.003 + thin();
    const inCl = Math.min(left, 1 + Math.floor(rng() * rng() * 7)), width = 0.0012 + rng() * 0.006, r = rng();
    const ac = F.grainAmp * (0.14 + r * r * r) * E(tc);
    let tg = tc;
    for (let k = 0; k < inCl; k++) { grain(gr, sr, noise, tg, ac * (0.45 + 0.55 * rng()), (0.00015 + rng() * 0.0008) * ts); tg += (-Math.log(1 - rng() * 0.95) * width) / 2.2; }
    left -= inCl;
  }
  const nMic = Math.round(lerp(F.microMin, F.microMax, s) * dens);
  for (let k = 0; k < nMic; k++) { const t = 0.001 + thin() * 1.1; grain(gr, sr, noise, t, F.microAmp * (0.2 + rng()) * E(t), (0.0001 + rng() * 0.0003) * ts); }
  // stop: up = a few crisp grains; down = a dull pat in the bed band
  if (up) { const k = 3 + Math.floor(rng() * 3); for (let i = 0; i < k; i++) grain(gr, sr, noise, tStop + rng() * 0.003, F.tick * F.stopTick * (0.6 + rng() * 0.4), (0.0003 + rng() * 0.0006) * ts); }
  else { const k = 2 + Math.floor(rng() * 2); for (let i = 0; i < k; i++) grain(bed, sr, noise, tStop + rng() * 0.004, F.grainAmp * F.patGain * (0.5 + rng() * 0.5) * E(tStop), 0.0012 + rng() * 0.0014); }
  // quiver after the stop
  const nq = 2 + Math.floor(rng() * 4);
  for (let k = 0; k < nq; k++) { const t = tStop + 0.007 + rng() * Math.max(0, 0.88 * T - tStop - 0.007); grain(gr, sr, noise, t, F.grainAmp * (0.25 + rng() * 0.5) * E(t), (0.0002 + rng() * 0.0005) * ts); }
  // thump excitation for big cards
  if (s > 0.3) { const big = (s - 0.3) / 0.7, k = 1 + Math.floor(rng() * 2); for (let i = 0; i < k; i++) grain(th, sr, noise, 0.001 + rng() * 0.004, F.thump * Math.pow(big, 1.4) * (up ? 1 : F.thumpDown), 0.0035); }

  // filters: y = HP( LP( LP( tilt( gBed*BPbed(bed) + sum gRes*BPk(gr) + direct*gr ) ) ) ) + BPthump(th)
  const bpBed = new Biquad('bp', F.bedHz * fs, F.bedQ, sr), gBed = up ? F.bedGain : F.bedGainDown;
  const modes = F.resHz.map((h, k) => new Biquad('bp', h * fs * resF[k], F.resQ[k], sr));
  const gRes = F.resGain.map((g, k) => g * resG[k]);
  const aT = 1 - Math.exp((-2 * Math.PI * Math.min(tiltHz, sr * 0.45)) / sr);
  const lp1 = new Biquad('lp', F.lpHz * (1 - F.airLp * air), 0.6, sr), lp2 = new Biquad('lp', F.lpHz * (1 - F.airLp * air), 0.6, sr);
  const hp = new Biquad('hp', F.hpHz * Math.sqrt(fs) * (up ? 1 : F.downHp), 0.7, sr);
  const bpTh = new Biquad('bp', (F.thumpHz * pitch) / (0.8 + 0.4 * s), F.thumpQ, sr);
  let tl = 0;
  for (let i = 0; i < n; i++) {
    let x = gBed * bpBed.run(bed[i]) + F.grainDirect * gr[i];
    for (let k = 0; k < 3; k++) x += gRes[k] * modes[k].run(gr[i]);
    tl += aT * (x - tl);
    out[i] = hp.run(lp2.run(lp1.run(tl))) + bpTh.run(th[i]);
  }
  // air whoosh (alpha-function swell just behind the onset) and a low body for large cards, un-tilted
  const fA = 2 * Math.sin((Math.PI * F.airHz * Math.sqrt(pitch) * (up ? 1 : F.downBright)) / sr), qA = 1 / F.airQ;
  const tr = (up ? F.airRise : F.airRiseDown) * (0.8 + 0.4 * rng()) * (0.7 + 0.6 * s), kA = Math.exp(-1 / (tr * sr));
  const gA = (up ? F.airGain : F.airGainDown) * lerp(F.airSmall, 1, big01) * Math.E * (1 - kA);
  const aL = 1 - Math.exp((-2 * Math.PI * F.airLpHz * Math.sqrt(pitch)) / sr);
  const lowAmp = F.lowGain * Math.pow(clamp((s - F.lowFrom) / (1 - F.lowFrom), 0, 1), 0.8) * (up ? 1 : F.lowDown);
  const fT = 2 * Math.sin((Math.PI * ((F.lowHz * Math.sqrt(pitch)) / (0.8 + 0.4 * s))) / sr), qT = 1 / F.lowQ, kT = Math.exp(-1 / (F.lowTau * sr));
  let e1 = 1, e2 = 0, al = 0, ab = 0, aw = 0, lo2 = 0, lb = 0, eT = lowAmp;
  for (let i = 0; i < n; i++) {
    const x = noise();
    e2 = e2 * kA + e1; e1 *= kA;
    al += fA * ab; ab += fA * (x - al - qA * ab);
    aw += aL * (ab - aw);
    let y = aw * e2 * gA;
    if (lowAmp > 0) { lo2 += fT * lb; lb += fT * (x * eT - lo2 - qT * lb); eT *= kT; y += lb; }
    out[i] += y;
  }
  return finish(out, sr, { attack: up ? F.attackUp : F.attackDown, tailFrom: 0.82 });
}

// La texture continue de la feuille est distincte des deux impulsions
// mécaniques (mise en tension et contact de la feuille avec la pile).
const sr=24000
const stock={...FLAP,lpHz:4450,tiltLarge:3450,tiltLargeDown:2850,thump:.23,lowGain:.6}
const rub=synthFlap({sr,seed:2027,size:.52,pitch:1.12,dur:1.83},{
  ...stock,airGain:0,lowGain:0,thump:0,tick:0,decayFastMix:0,decayNepers:.02,
  grainsMax:480,microMax:1150,lumpMin:.19,grainAmp:.058,lpHz:5600
})
// Lisser la jonction et conserver les variations de densité au milieu.
const texture=rub.slice(sr*.12,sr*1.5)
for(let i=0;i<720;i++)texture[i]=lerp(rub[1.5*sr+i],texture[i],smooth(i/720))
const impulses=[true,false].map(up=>[1,2,3].map(i=>
  synthFlap({sr,up,seed:377*i,size:up ? .61 : .86,pitch:.79+i*.065,dur:up ? .29 : .2},stock)))
let ctx,bed,bank,friction
let enabled=soundEnabled
const playing=new Set()
function setEnabled(value){
  enabled=value
  if(enabled){unlock();return}
  stop()
  // Couper également les sons de contact programmés après la rotation.
  for(const node of playing)node.stop()
  playing.clear()
}
function buffer(data){
  const b=ctx.createBuffer(1,data.length,sr)
  b.getChannelData(0).set(data)
  return b
}
function unlock(){
  if(!enabled||document.hidden)return
  try{
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext
      if(!Audio)return
      ctx=new Audio({latencyHint:'interactive'})
      bed=buffer(texture)
      bank=impulses.map(group=>group.map(buffer))
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{ctx=null}
}
for(const name of ['pointerdown','touchstart','touchend','keydown','click'])
  document.addEventListener(name,unlock,{capture:true,passive:true})

function source(buf,level,rate){
  const node=ctx.createBufferSource(),gain=ctx.createGain()
  node.buffer=buf
  node.playbackRate.value=rate
  gain.gain.value=level
  node.connect(gain).connect(ctx.destination)
  playing.add(node)
  node.onended=()=>{playing.delete(node);node.disconnect();gain.disconnect()}
  return {node,gain:gain.gain}
}
function impulse(landing,dir,strength,delay=0){
  if(!enabled||!ctx||document.hidden)return
  // Certains navigateurs n’autorisent l’audio qu’au premier relâchement.
  // Ne jamais rejouer un geste ancien après le déverrouillage.
  if(ctx.state!=='running'){
    const when=performance.now()
    ctx.resume().then(()=>{
      if(ctx.state==='running'&&performance.now()-when<180)impulse(landing,dir,strength,delay)
    }).catch(()=>{})
    return
  }
  const buf=bank[landing?1:0][Math.floor(Math.random()*3)]
  const rate=(dir>0 ? .94 : .86)+.15*strength+Math.random()*.055
  const {node}=source(buf,(landing ? .17 : .21)*strength,rate)
  node.start(ctx.currentTime+delay)
}
function stop(){
  if(!friction)return
  const {node,gain}=friction,t=ctx.currentTime
  gain.cancelScheduledValues(t)
  gain.setTargetAtTime(0,t,.018)
  node.stop(t+.12)
  friction=null
}
document.addEventListener('visibilitychange',stop)
function intensity(speed){return Math.sqrt(clamp(Math.abs(speed)/1.9,0,1))}
function move(g){
  const amount=intensity(g.v)
  g.power=Math.max(amount,(g.power||0)*.965)
  if(!enabled||!ctx||ctx.state!=='running'||document.hidden)return
  if(!friction){
    friction=source(bed,0,1)
    friction.node.loop=true
    friction.node.start(0,Math.random()*bed.duration)
    impulse(false,g.dir,.09+.46*amount)
  }
  const {node,gain}=friction,t=ctx.currentTime
  node.playbackRate.setTargetAtTime(.68+amount*.56,t,.034)
  gain.cancelScheduledValues(t)
  gain.setTargetAtTime(.235*amount,t,.013)
  // Sans nouveau mouvement, le frottement disparaît même si le doigt reste posé.
  gain.setTargetAtTime(0,t+.038,.026)
}
function release(g,complete,speed){
  stop()
  const power=.18+.52*(g.power||0)+.30*intensity(speed)
  g.landing=power*(complete?1:.42)
  impulse(false,g.dir,power*(complete ? .94 : .32))
}
function turn(dir,speed){
  const power=.24+.76*intensity(speed)
  impulse(false,dir,power)
  impulse(true,dir,power*.82,matchMedia('(prefers-reduced-motion: reduce)').matches ? .17 : .5)
}
return {setEnabled,move,release,stop,turn,land:g=>impulse(true,g.dir,g.landing)}
})()

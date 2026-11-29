const mediaDir = new URL('./media/', import.meta.url);
let manifest;
let active;
export async function attachPreview(parent, id, title) {
  manifest ??= fetch(new URL('clips.json', mediaDir)).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const clip = (await manifest)[id];
  if (!clip || !parent.isConnected) return;
  const figure = document.createElement('figure');
  figure.className = 'preview';
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'none';
  video.poster = new URL(clip.poster, mediaDir).href;
  video.setAttribute('aria-label', 'Capture de ' + title);
  const button = document.createElement('button');
  const stop = () => { video.pause(); button.textContent = 'Lire la capture'; if(active === stop) active = null; };
  const start = async () => {
    if (document.hidden || !figure.isConnected) return;
    if (active && active !== stop) active();
    active = stop;
    video.src ||= new URL(clip.src, mediaDir).href;
    try { await video.play(); button.textContent = 'Mettre en pause'; } catch { stop(); }
  };
  const automatic = () => matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches;
  let visible = false;
  const observe = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if(!visible) stop(); }, {threshold:.1});
  figure.addEventListener('pointerenter', () => { if(automatic() && visible) start(); });
  figure.addEventListener('pointerleave', () => { if(automatic()) stop(); });
  button.addEventListener('focus', () => { if(automatic() && visible) start(); });
  button.addEventListener('blur', stop);
  button.onclick = () => video.paused ? start() : stop();
  video.onended = stop;
  stop();
  figure.append(video,button);
  parent.append(figure);
  observe.observe(figure);
  return () => { observe.disconnect(); stop(); video.removeAttribute('src'); video.load(); figure.remove(); };
}
export function stopPreview() { active?.(); }
document.addEventListener('visibilitychange', () => { if(document.hidden) stopPreview(); });

// Composition optique originale. La carte de densité vient du vrai visuel du chapitre.
const shader = `
uniform sampler2D image;
uniform float chapter, clock, aspect;
void main(){
  vec2 uv=vUv;
  float lane=fract(chapter*.381966);
  vec2 p=uv-vec2(.48+.16*sin(chapter*2.),.48);
  p.x*=aspect;
  float angle=(lane-.5)*.54;
  p=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p;
  float drift=.013*sin(clock*.21+chapter);
  vec2 film=vec2(fract(p.x*.32+.5+drift),.47+.07*sin(clock*.12+chapter)+.018*p.y);
  vec4 sampleColor=texture(image,film);
  float relief=dot(sampleColor.rgb,vec3(.27,.59,.14))*sampleColor.a;
  float edge=abs(dFdx(relief))*uRes.x*.015+abs(dFdy(relief))*uRes.y*.012;
  float plate=exp(-abs(p.y+drift+.07*sin(p.x*3.+chapter))*(9.+15.*lane));
  float comb=.35+.65*smoothstep(-.2,.8,cos(p.x*(26.+11.*chapter)+relief*12.));
  float slit=exp(-abs(p.y+.18*(lane-.5)+drift)*125.);
  vec3 spectrum=.55+.45*cos(vec3(.55,2.8,4.45)+p.x*3.4+1.7*relief+chapter*.4);
  vec3 c=vec3(.026,.035,.042)+vec3(.027,.042,.052)*relief;
  c+=spectrum*plate*comb*(.12+relief*.39+min(.3,edge));
  c+=vec3(.8,.4,.18)*slit*comb*(.13+.65*relief);
  c*=.92+.08*cos(gl_FragCoord.y*2.);
  o=vec4(c,1.);
}`;
export function makeOpticalPass(ctx,index) {
  return ctx.gfx.pass(shader,{image:null,chapter:index+1,clock:0,aspect:1});
}

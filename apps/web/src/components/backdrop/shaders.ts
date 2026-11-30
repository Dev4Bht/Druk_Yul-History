/** Nine distinct full-screen worlds, one per kind of page. Each is a cheap fragment shader with its own palette and motion. */
export type Kind = "folio" | "rain" | "contour" | "stage" | "flags" | "constellation" | "ink" | "clouds" | "lamps";
export function kindForPath(p: string): Kind | null {
  if (p === "/" || p === "/journey" || p.startsWith("/admin")) return null;
  if (p.startsWith("/archive")) return "folio";
  if (p.startsWith("/timeline")) return "rain";
  if (p.startsWith("/atlas")) return "contour";
  if (p.startsWith("/museum")) return "stage";
  if (p.startsWith("/dzongkhags")) return "flags";
  if (p.startsWith("/sources")) return "constellation";
  if (p.startsWith("/methodology")) return "ink";
  if (p.startsWith("/contribute")) return "lamps";
  return "clouds"; // /about, /journey/contents, /journey/[era]
}
export const VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const COMMON = `
precision highp float;
uniform float uTime,uScroll,uSat; uniform vec2 uRes,uMouse; varying vec2 vUv;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 hash2(vec2 p){ return vec2(hash(p),hash(p+19.19)); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+vec2(17.1,9.7); a*=.5; } return s; }
vec2 aspectUv(){ vec2 p=vUv*2.-1.; p.x*=uRes.x/uRes.y; return p; }
vec3 finish(vec3 c){ float v=smoothstep(1.15,.25,length((vUv-.5)*vec2(1.25,1.))); c*=mix(.5,1.,v); float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,uSat); gl_FragColor=vec4(c,1.); return c; }
`;
const W = (body: string) => COMMON + body;

export const FRAG: Record<Kind, string> = {
  // Drifting manuscript leaves in depth: parallax, slight tumble, gold edges, ruled "text".
  folio: W(`void main(){
  vec2 p=aspectUv(); vec3 col=mix(vec3(.018,.016,.03),vec3(.06,.045,.04),vUv.y); vec2 m=uMouse-.5;
  for(int i=0;i<4;i++){ float l=3.-float(i); float s=2.2+l*1.6;
    vec2 q=p*s+vec2(uTime*.035*(4.-l)+m.x*.5*(4.-l), -uScroll*2.4*(4.-l)+uTime*.02+m.y*.4*(4.-l));
    vec2 id=floor(q), f=fract(q)-.5; float h=hash(id+l*17.); if(h<.5) continue;
    float a=(h-.5)*1.1; float c=cos(a), sn=sin(a); f=mat2(c,-sn,sn,c)*f;
    vec2 sz=vec2(.36+.2*hash(id+3.),.55+.28*hash(id+7.)); vec2 d=abs(f)-sz*.5; float inside=step(max(d.x,d.y),0.);
    float edge=smoothstep(.014,0.,abs(max(d.x,d.y)));
    float rows=floor((f.y+sz.y*.5)*20.); float ln=step(.5,fract((f.y+sz.y*.5)*20.))*step(.22,hash(vec2(rows,h*9.)))*step(abs(f.x),sz.x*.38)*step(abs(f.y),sz.y*.42);
    float depth=.3+.2*(3.-l); vec3 leaf=vec3(.92,.86,.74)*(.05+.05*h)*depth*3.;
    col=mix(col,leaf,inside*.9); col+=vec3(.8,.65,.35)*edge*depth*.9; col+=vec3(.9,.8,.6)*ln*depth*.45*inside; }
  finish(col); }`),

  // Years fall like rain: columns of glowing streaks, gold → ivory → blue across the page, faint era strata.
  rain: W(`void main(){
  vec2 uv=vUv; vec3 col=vec3(.01,.012,.028)+vec3(0.,.012,.03)*uv.y; vec3 gold=vec3(.95,.72,.3),ivory=vec3(.95,.92,.85),blue=vec3(.3,.5,.95);
  vec3 pc=mix(mix(gold,ivory,smoothstep(.15,.5,uv.x)),blue,smoothstep(.55,.95,uv.x));
  for(int l=0;l<3;l++){ float fl=float(l); float cols=60.-fl*14.; float cx=floor(uv.x*cols), fx=fract(uv.x*cols); float h=hash(vec2(cx,fl));
    float sp=.05+h*.2; float y=fract(uv.y+uTime*sp+h*13.+uScroll*(1.+fl)*1.5);
    float on=step(.55,hash(vec2(cx,fl+5.))); float w=smoothstep(.5,.05,abs(fx-.5));
    float streak=pow(1.-y,7.)*.55+exp(-y*70.)*1.4; float near=exp(-pow((uv.x-uMouse.x)*5.,2.))*.8+1.;
    col+=pc*on*w*streak*near*(.5-.12*fl); }
  float strata=smoothstep(.002,0.,abs(fract((uv.y-uScroll*.6)*9.)-.5)-.497)*.5; col+=vec3(.5,.42,.25)*strata*.18;
  finish(col); }`),

  // A living contour map: isolines of drifting terrain; the cursor raises a hill; every fifth line is an index line.
  contour: W(`void main(){
  vec2 p=aspectUv()*1.25; p+=vec2(uTime*.012,-uScroll*.9); vec2 mo=(uMouse*2.-1.)*vec2(uRes.x/uRes.y,1.)*1.25; mo.y*=-1.; mo+=vec2(uTime*.012,-uScroll*.9);
  float h=fbm(p*1.25+fbm(p*.6+uTime*.015)*.9); h+=exp(-dot(p-mo,p-mo)*3.)*.2;
  float k=h*18.; float w=fwidth(k)+1e-4; float line=1.-smoothstep(0.,1.6*w,abs(fract(k)-.5)*2.-.0);
  line=1.-smoothstep(0.,1.4*w,abs(fract(k-.5)-.5)); float idx=1.-smoothstep(0.,1.8*w*.2,abs(fract(k/5.-.5)-.5));
  vec3 col=vec3(.012,.018,.026)+vec3(.015,.03,.05)*h; col+=vec3(.77,.63,.35)*(line*.32+idx*.55)*(.6+.8*h); col+=vec3(.16,.07,.02)*smoothstep(.62,.9,h);
  finish(col); }`),

  // A dark gallery: three swaying spotlights, pools of light on the floor, dust turning gold inside the beams.
  stage: W(`void main(){
  vec2 p=aspectUv(); vec3 col=vec3(.012,.013,.026)+vec3(.03,.024,.018)*smoothstep(-.3,-1.,p.y); float beams=0.;
  for(int i=0;i<3;i++){ float fi=float(i); float lx=(fi-1.)*1.15+sin(uTime*.25+fi*2.)*.22+(i==1?(uMouse.x-.5)*.9:0.);
    float t=clamp((1.35-p.y)/2.4,0.,1.); float ax=mix(lx,lx*.55,t); float w=.05+.55*t; float d=abs(p.x-ax)/w;
    float b=smoothstep(1.,0.,d)*(1.-t*.4)*step(0.,1.35-p.y); beams+=b; col+=vec3(1.,.8,.5)*b*.17;
    float pool=exp(-(pow((p.x-lx*.55)/.75,2.)+pow((p.y+.92)/.15,2.))); col+=vec3(1.,.78,.45)*pool*.3; }
  vec2 q=p*vec2(15.,11.)+vec2(0.,-uTime*.2-uScroll*2.); vec2 id=floor(q); vec2 o=(hash2(id)-.5)*.5; float dm=length(fract(q)-.5-o);
  float mote=smoothstep(.07,0.,dm)*step(.78,hash(id+3.)); col+=vec3(1.,.85,.55)*mote*(beams*2.4+.12);
  finish(col); }`),

  // Prayer-flag winds: five ribbons in the traditional colours streaming across the dark, with wind streaks.
  flags: W(`vec3 fc(int i){ if(i==0) return vec3(.2,.42,.7); if(i==1) return vec3(.92,.9,.82); if(i==2) return vec3(.75,.27,.22); if(i==3) return vec3(.28,.58,.38); return vec3(.92,.72,.27); }
void main(){
  vec2 p=vUv; vec3 col=vec3(.01,.014,.03)+vec3(.02,.03,.05)*(1.-p.y);
  for(int i=0;i<5;i++){ float fi=float(i); float y0=.16+.17*fi-uScroll*.12*(fi-2.)*.5;
    float wave=sin(p.x*4.2+uTime*.7+fi*1.7)*.045+(fbm(vec2(p.x*3.+uTime*.18,fi*3.))-.5)*.16+(uMouse.y-.5)*.06*sin(p.x*3.+fi);
    float d=p.y-(y0+wave); float band=smoothstep(.06,0.,abs(d)); float streak=fbm(vec2(p.x*24.-uTime*1.1,d*55.));
    float a=band*(.3+.7*streak); col+=fc(i)*a*.55; col+=fc(i)*smoothstep(.2,0.,abs(d))*.035; }
  finish(col); }`),

  // A constellation of sources: drifting stars joined to their neighbours, in three depth layers; the cursor is a star too.
  constellation: W(`float seg(vec2 p,vec2 a,vec2 b){ vec2 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
vec3 layer(vec2 uv,float s,float spd,float br){
  vec2 q=uv*s+vec2(0.,uTime*.012*spd+uScroll*spd*1.6); vec2 id=floor(q), f=fract(q); vec2 P[9];
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)); vec2 o=hash2(id+g); o=.5+.38*sin(uTime*.45+6.28*o); P[(j+1)*3+(i+1)]=g+o; }
  vec2 c=P[4]; vec3 acc=vec3(0.);
  for(int k=0;k<9;k++){ if(k==4) continue; float d=seg(f,c,P[k]); float len=length(c-P[k]); acc+=vec3(.82,.72,.46)*smoothstep(.014,0.,d)*smoothstep(1.3,.45,len)*.55; }
  float st=length(f-c); acc+=vec3(1.,.92,.74)*(smoothstep(.07,0.,st)*1.3+exp(-st*16.)*.45)*(.55+hash(id)); return acc*br; }
void main(){
  vec2 p=aspectUv(); vec3 col=vec3(.008,.011,.026)+vec3(.0,.012,.03)*vUv.y;
  col+=layer(p*.5,5.5,1.,.9)+layer(p*.5+7.,9.,1.6,.55)+layer(p*.5+13.,14.,2.4,.35);
  vec2 mo=(uMouse*2.-1.)*vec2(uRes.x/uRes.y,1.); col+=vec3(1.,.85,.55)*exp(-dot(p-mo*vec2(1.,-1.),p-mo*vec2(1.,-1.))*14.)*.35;
  finish(col); }`),

  // Marbled ink: warped fields of blue-black ink with maroon bleeds and gold veins; the cursor stirs it.
  ink: W(`void main(){
  vec2 p=aspectUv()*1.1; float t=uTime*.05; p+=(uMouse-.5)*.35; p.y+=uScroll*.5;
  vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t)); vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*1.5),fbm(p+3.*q+vec2(8.3,2.8)+t*1.2)); float f=fbm(p+3.*r);
  vec3 col=mix(vec3(.008,.008,.018),vec3(.07,.12,.25),smoothstep(.2,.85,f)); col=mix(col,vec3(.38,.07,.1),smoothstep(.55,1.,length(q))*.55);
  col+=vec3(.78,.6,.25)*pow(smoothstep(.55,.82,f),3.)*.4; col=mix(col,vec3(.9,.86,.76),smoothstep(.8,.95,f*length(r)*1.2)*.22);
  finish(col); }`),

  // Dawn above a sea of cloud: a low sun, glowing cloud rims, stars still overhead.
  clouds: W(`void main(){
  vec2 uv=vUv; vec3 col=mix(vec3(.95,.42,.17),vec3(.03,.06,.15),smoothstep(0.,.78,uv.y))*.6;
  vec2 sp=(uv-vec2(.72+(uMouse.x-.5)*.05,.26))*vec2(1.2,1.7); col+=vec3(1.,.76,.42)*exp(-length(sp)*4.5)*.75;
  vec2 sg=uv*vec2(110.*uRes.x/uRes.y,110.); vec2 sq=floor(sg); vec2 sf=fract(sg)-.5-(hash2(sq)-.5)*.5; col+=vec3(.9,.92,1.)*step(.93,hash(sq))*smoothstep(.09,0.,length(sf))*smoothstep(.5,.95,uv.y)*(.6+.4*sin(uTime*2.+hash(sq)*40.));
  for(int l=0;l<3;l++){ float fl=float(l); float hor=.5-fl*.13;
    vec2 q=vec2(uv.x*(2.2+fl)+uTime*.012*(fl+1.)+(uMouse.x-.5)*.15*(fl+1.),uv.y*(4.5+2.*fl)-uScroll*.6*(fl+1.)); float n=fbm(q*vec2(1.,2.)+fl*7.);
    float m=smoothstep(.45,.75,n)*smoothstep(hor+.2,hor-.15,uv.y); float lit=clamp((n-fbm(q*vec2(1.,2.)+fl*7.+vec2(-.06,.05)))*7.,0.,1.);
    vec3 cc=mix(vec3(.08,.09,.17),vec3(1.,.7,.42),lit*.85)*(.55+.3*fl); col=mix(col,cc,m*.92); }
  finish(col); }`),

  // Butter-lamp light: warm flames drift upward in the dark, each flickering on its own.
  lamps: W(`void main(){
  vec2 p=aspectUv(); vec3 col=mix(vec3(.06,.018,.014),vec3(.008,.006,.01),vUv.y);
  for(int l=0;l<3;l++){ float fl=float(l); float s=3.+fl*2.6; vec2 q=p*s+vec2(0.,-uTime*(.07+.035*fl)-uScroll*(1.2+fl)); vec2 id0=floor(q), f0=fract(q)-.5;
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)); vec2 id=id0+g; float h=hash(id+fl*9.); if(h<.45) continue;
      vec2 o=(hash2(id+3.)-.5)*.55; o.x+=sin(uTime*.6+h*20.)*.1; float d=length(f0-g-o);
      float fk=.72+.28*sin(uTime*6.+h*50.)*sin(uTime*3.7+h*11.); float gl=exp(-d*d*(46.-8.*fl)); vec3 am=mix(vec3(1.,.5,.14),vec3(1.,.88,.55),exp(-d*22.));
      col+=am*gl*fk*(.95-.22*fl); col+=vec3(.5,.18,.05)*exp(-d*d*7.)*.12*fk; } }
  vec2 mo=(uMouse*2.-1.)*vec2(uRes.x/uRes.y,1.); mo.y*=-1.; col+=vec3(1.,.6,.25)*exp(-dot(p-mo,p-mo)*2.2)*.14;
  finish(col); }`),
};

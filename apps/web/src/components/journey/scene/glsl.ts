/** Shared GLSL: procedural Himalayan valley. The same height function drives the particle field and the solid terrain, so they always agree. */
export const NOISE = /* glsl */ `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=p*2.03+vec2(17.1,9.7); a*=.5; } return s; }
float ridge(vec2 p){ float s=0., a=.55; for(int i=0;i<5;i++){ float n=1.-abs(vnoise(p)*2.-1.); s+=a*n*n; p=p*2.07+vec2(5.3,13.1); a*=.5; } return s; }
// Periodic (400 units) so the shader never sees large coordinates: float precision degrades far down the valley.
float valleyX(float z){ float w=6.2831853/400.; return sin(z*w)*20. + sin(z*w*2.+1.3)*7.; }
float terrainH(vec2 xz0){
  vec2 xz=vec2(xz0.x, mod(xz0.y,400.));
  float d=abs(xz0.x-valleyX(xz0.y));
  float wall=smoothstep(9.,70.,d);
  return (ridge(xz*.017)*62. + 24.)*wall + fbm(xz*.05)*14.*wall + fbm(xz*.18)*.5*(1.-wall) - 2.*(1.-wall);
}
`;
export const desat = /* glsl */ `vec3 desat(vec3 c,float s){ float g=dot(c,vec3(.3,.59,.11)); return mix(vec3(g),c,s); }`;

export const POINTS_VERT = /* glsl */ `
${NOISE}
${desat}
attribute vec3 aSeed;
uniform float uTime,uCamX,uCamZ,uW,uL,uPx,uSat,uExp;
uniform vec2 uMouse; uniform vec3 uBot,uTop,uSun,uFog;
varying vec3 vCol; varying float vA;
void main(){
  float x = uCamX - uW*.5 + mod(aSeed.x*uW - uCamX + uW*.5, uW);
  float z = uCamZ + 20. - mod(aSeed.y*uL + uCamZ, uL);
  float y = terrainH(vec2(x,z));
  float md = length(vec2(x,z)-uMouse);
  float rip = exp(-md*md/110.)*sin(uTime*4.-md*.9);
  y += rip*1.8;
  vec4 mv = modelViewMatrix*vec4(x-uCamX,y,z-uCamZ,1.);   // camera-relative: nothing is ever drawn far from the origin
  float dist = -mv.z;
  float t = smoothstep(0.,58.,y);
  vec3 c = mix(uBot*1.1, uTop*1.25, t);
  c = mix(c, vec3(1.)*(.7+.5*uSun), smoothstep(44.,64.,y));              // snow line catches the sun
  c *= .55 + .9*t + .28*sin(uTime*1.8+aSeed.z*40.);
  c += uSun*max(rip,0.)*.9;                                                // cursor ripple glows
  float fog = 1.-exp(-pow(dist*.0056,1.8));
  c = mix(c, uFog, fog);
  vCol = desat(c, uSat)*uExp;
  vA = (1.-fog*.85) * smoothstep(1.5,9.,dist);
  gl_PointSize = uPx*(.55+aSeed.z*1.25)*(60./max(dist,4.));
  gl_Position = projectionMatrix*mv;
}`;
export const POINTS_FRAG = /* glsl */ `
varying vec3 vCol; varying float vA;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.05,d); if(a<.01) discard; gl_FragColor=vec4(vCol,a*vA); }`;

export const TERRAIN_VERT = /* glsl */ `
${NOISE}
uniform float uCamX,uCamZ,uW,uL,uCellX,uCellZ;
varying vec3 vW; varying vec3 vL; varying float vH; varying vec3 vN;
void main(){
  float x = floor(uCamX/uCellX)*uCellX + position.x;
  float z = floor(uCamZ/uCellZ)*uCellZ + 20. - (position.y + uL*.5);
  float h = terrainH(vec2(x,z));
  float e=.6; vec3 n = normalize(vec3(terrainH(vec2(x-e,z))-terrainH(vec2(x+e,z)), 2.*e, terrainH(vec2(x,z-e))-terrainH(vec2(x,z+e))));
  vec3 w = vec3(x,h-.3,z);
  vec3 l = w - vec3(uCamX,0.,uCamZ);
  vW=w; vL=l; vH=h; vN=n;
  gl_Position = projectionMatrix*viewMatrix*vec4(l,1.);
}`;
export const TERRAIN_FRAG = /* glsl */ `
${NOISE}
${desat}
uniform float uTime,uSat,uExp; uniform vec3 uBot,uTop,uSun,uFog,uSunDir,uCam;
varying vec3 vW; varying vec3 vL; varying float vH; varying vec3 vN;
void main(){
  float t = smoothstep(0.,58.,vH);
  float lam = clamp(dot(normalize(vN), normalize(uSunDir))*.5+.55,0.,1.);
  vec3 c = mix(uBot*.34, uTop*.5, t) * (.12 + 1.5*lam*lam);
  // forested valley floors once colour arrives (Era VI onward); rock above
  float green = uSat*(1.-smoothstep(5.,34.,vH))*(1.-smoothstep(.0,.35,.5-vN.y*.5));
  c = mix(c, vec3(.16,.36,.17)*(.55+1.7*lam), green*.9);
  c = mix(c, uBot*(.55+1.1*lam), uSat*.28*(1.-green));      // sunlit rock takes the sky's warmth once colour arrives
  c = mix(c, vec3(1.)*(.55+.4*uSun), smoothstep(46.,66.,vH)*lam);
  // river in the valley floor
  float vd = abs(vW.x - valleyX(vW.z));
  float water = (1.-smoothstep(1.6,4.2,vd))*(1.-smoothstep(.4,2.2,vH));
  float glint = pow(max(vnoise(vec2(vW.x*1.6, vW.z*.35 - uTime*1.4))*vnoise(vec2(vW.x*3.1+9., vW.z*.6 - uTime*2.1)),0.),2.)*5.;
  c = mix(c, mix(uBot*.5, vec3(.55,.72,.85), .5) + uSun*glint*.35, water*.85);
  // low mist in the valley
  float mist = fbm(vW.xz*.03 + vec2(uTime*.01, 0.))*smoothstep(26.,0.,vH);
  c = mix(c, uFog*1.15, mist*.4);
  float dist = length(vL);
  c = mix(c, uFog, 1.-exp(-pow(dist*.0056,1.8)));
  gl_FragColor = vec4(desat(c,uSat)*uExp,1.);
}`;

export const SKY_VERT = /* glsl */ `varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
export const SKY_FRAG = /* glsl */ `
${NOISE}
${desat}
uniform vec3 uTop,uBot,uSun,uSunDir; uniform float uSat,uTime,uExp;
varying vec3 vDir;
void main(){
  float h = clamp(vDir.y,0.,1.);
  vec3 c = mix(uBot, uTop, smoothstep(0.,.65,h));
  float sd = max(dot(normalize(vDir), normalize(uSunDir)),0.);
  c += uSun*(pow(sd,22.)*.32 + pow(sd,260.)*1.2);
  float lum = dot(uTop,vec3(.3,.59,.11));
  float stars = step(.9965, hash(floor(vDir.xz/(abs(vDir.y)+.4)*260.+vDir.y*40.)))*smoothstep(.3,.0,lum)*smoothstep(.05,.3,h);
  c += stars*(.6+.4*sin(uTime*2.+h*90.));
  gl_FragColor = vec4(desat(c,uSat)*uExp,1.);
}`;

export const MISTSHEET_VERT = /* glsl */ `uniform float uCamX,uCamZ; varying vec3 vW; varying vec3 vL; void main(){ vec4 w=modelMatrix*vec4(position,1.); vL=w.xyz; vW=w.xyz+vec3(uCamX,0.,uCamZ); gl_Position=projectionMatrix*viewMatrix*w; }`;
export const MISTSHEET_FRAG = /* glsl */ `
${NOISE}
${desat}
uniform float uTime,uSat,uScale,uDensity,uExp; uniform vec3 uCol,uCam;
varying vec3 vW; varying vec3 vL;
void main(){
  float n = fbm(vW.xz*uScale + vec2(uTime*.018*uScale*40., uTime*.01));
  float dist = length(vL.xz);
  float a = smoothstep(.42,.85,n)*uDensity*smoothstep(8.,40.,dist)*(1.-smoothstep(150.,330.,dist));
  gl_FragColor = vec4(desat(uCol,uSat)*uExp, a*uExp*uExp);
}`;

export const SPRITE_VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
export const SPRITE_FRAG = /* glsl */ `
${desat}
uniform sampler2D uMap; uniform float uSat,uAlpha,uReveal; uniform vec3 uTint;
varying vec2 vUv;
void main(){
  vec4 t = texture2D(uMap,vUv);
  if(vUv.y > uReveal) discard;
  float edge = smoothstep(uReveal-.04, uReveal, vUv.y) * step(uReveal,.999);    // glowing build-line while it rises
  vec3 c = desat(t.rgb*uTint, uSat) + edge*vec3(.9,.8,.5)*t.a*.8;
  gl_FragColor = vec4(c, t.a*uAlpha);
}`;

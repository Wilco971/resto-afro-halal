/* ── Cuisine · Resto Afro Halal, « Composer mon repas » ───────────────────────────────────────
   De vrais aliments photographiés, posés directement dans l'assiette noire au liseré doré.
   Un seul canevas WebGL, même caméra que le configurateur (46°, 1 unité = rayon de l'assiette).
   Tout est fonction du temps écoulé : riz qui tombe grain par grain, louche et sauce qui s'étale,
   morceaux posés un à un, persil, vapeur sur ce qui est chaud, tour complet de l'assiette.
   Sans WebGL ou en animations réduites, le même repas est dessiné en Canvas 2D. */
(()=>{
'use strict';
const DIST=8,S=Math.sin(46*Math.PI/180),C=Math.cos(46*Math.PI/180),PI=Math.PI,TAU=2*PI;
const borne=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mel=(a,b,t)=>a+(b-a)*t,doux=t=>{t=borne(t);return t*t*(3-2*t)},sortie=(t,p=3)=>1-Math.pow(1-borne(t),p),entree=(t,p=2)=>Math.pow(borne(t),p);
const elan=u=>{u=borne(u);return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2};
const hasard=n=>{let a=n|0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};

/* ── Programmes de la carte graphique ─────────────────────────────────────────── */
const CAMERA=`const float S=.71933980,C=.69465837,D=8.;uniform vec3 cam;uniform vec2 taille;
vec4 ecran(vec2 q){vec2 e=(cam.xy+q*cam.z)/taille;return vec4(e.x*2.-1.,1.-e.y*2.,0.,1.);}
vec2 plan(vec2 q,float h,float a){float z=(q.y*(D-h*S)+D*h*C)/(D*S+q.y*C),s=D/(D-h*S-z*C),x=q.x/s,co=cos(a),si=sin(a);vec2 r=vec2(x*co+z*si,z*co-x*si);s=D/(D-h*S-r.y*C);return vec2(r.x,r.y*S-h*C)*s;}
uniform vec4 tas;uniform float pied; // tas de riz : centre à l'écran, aplatissement, rayon, et pied du tas sous ce centre. Il tourne sur lui-même et garde sa hauteur.
vec2 centre(float h,float a){return plan(tas.xy+vec2(0.,pied),h,a)-vec2(0.,pied);}
uniform vec4 rot; // un accompagnement peut être posé en biais : rotation à plat autour de son centre
vec2 virer(vec2 q){if(rot.y==0.)return q;vec2 d=(q-rot.zw)*vec2(1.,1./S);return rot.zw+vec2(d.x*rot.x-d.y*rot.y,(d.x*rot.y+d.y*rot.x)*S);}
vec2 tourner(vec2 q,float h,float a){if(a==0.)return q;if(tas.w==0.)return plan(q,h,a);vec2 d=(q-tas.xy)*vec2(1.,tas.z);float co=cos(a),si=sin(a);return centre(h,a)+vec2(d.x*co+d.y*si,d.y*co-d.x*si)*vec2(1.,1./tas.z);}`;
const V_CALQUE=`attribute vec2 p;uniform vec4 c;uniform float h,tour;varying vec2 v,vl;${CAMERA}void main(){v=p;vec2 q=tourner(virer(c.xy+p*c.zw),h,tour);vl=tas.w==0.?p:(q-(tour==0.?tas.xy:centre(h,tour))+tas.xy-c.xy)/c.zw;gl_Position=ecran(q);}`; // posé sur l'assiette : tourne avec elle, en perspective
const V_OBJET=`attribute vec2 p;uniform vec4 c;uniform vec4 r;varying vec2 v;${CAMERA}void main(){v=p;vec2 q=(p-r.zw)*c.zw;gl_Position=ecran(c.xy+vec2(q.x*r.x-q.y*r.y,q.x*r.y+q.y*r.x));}`; // libre : position, taille, pivot, rotation
const V_GRAIN=`attribute vec4 p;attribute vec3 q;varying vec2 v;varying float o;uniform float gros;${CAMERA}void main(){v=p.zw;o=q.z;vec2 d=vec2(p.z*q.x*.5,p.w*.5)*gros;gl_Position=ecran(p.xy+vec2(d.x*cos(q.y)-d.y*sin(q.y),d.x*sin(q.y)+d.y*cos(q.y)));}`;
const V_PLEIN='attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
const P='precision highp float;varying vec2 v;',PL='uniform vec4 pl;float seuil(){return mix(1.,smoothstep(pl.x,pl.x+pl.y,pl.w-gl_FragCoord.y),pl.z);}'; // plafond de la scène : ce qui vole ou fume s'efface avant le titre
const F_CALQUE=P+`varying vec2 vl;uniform sampler2D tex,rayons,eclat;uniform vec2 src,asp;uniform vec4 uv;uniform float lm,av,op,gr,rel;
vec4 rayon(vec2 d){return texture2D(rayons,vec2(atan(d.y,d.x)/6.2831853+.5,.5));}
vec2 al(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
void main(){vec4 c=texture2D(tex,uv.xy+v*uv.zw);
  if(av<1.){vec2 q=v*asp/gr,i=floor(q),k=q;float m=9.; // le riz monte grain par grain, du pied du tas vers le bord
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(float(x),float(y)),o=g+al(g),e=o-q;float n=dot(e,e);if(n<m){m=n;k=o;}}
    vec2 d=k*gr-src*asp;c*=step(length(d)/max(rayon(d).r*lm,1.)+(al(k).x-.5)*.18,av*1.2-.09);}
  if(rel>0.)c.rgb=min(c.rgb*clamp(texture2D(eclat,vl).r/max(texture2D(eclat,v).r,.05),.74,1.5),vec3(c.a)); // la lumière reste en place quand le tas tourne
  gl_FragColor=c*op;}`;
const F_OMBRE=P+`uniform vec4 t;void main(){vec2 d=(v-.5)*2.;float a=1.-smoothstep(t.w,1.,length(d));gl_FragColor=vec4(0.,0.,0.,a*a*t.x);}`;
const F_SILHOUETTE=P+`uniform sampler2D tex;uniform float op,mir,niv;uniform vec2 dec;void main(){vec2 w=(v-.5)*1.16+.5-dec;vec2 b=smoothstep(vec2(-.08),vec2(.09),w)*smoothstep(vec2(1.08),vec2(.91),w);if(mir<0.)w.x=1.-w.x;float a=texture2D(tex,clamp(w,0.,1.),niv).a*.55+texture2D(tex,clamp(w,0.,1.),niv-1.3).a*.45;gl_FragColor=vec4(0.,0.,0.,a*op*b.x*b.y);}`;
/* La sauce arrive en `src` et progresse selon une carte des heures d'arrivée, calculée dans sa forme finale :
   elle contourne donc le riz et ne peut pas déborder. À la fin, l'image est exactement la photo du plat. */
const NAPPE=`uniform sampler2D tex,carte;uniform vec2 src,asp;uniform float T,tps,flux,op;
vec3 front(vec2 w){vec2 e=vec2(5./asp.x,0.),f=vec2(0.,5./asp.y);float a=texture2D(carte,w).r;vec2 g=vec2(texture2D(carte,w+e).r-texture2D(carte,w-e).r,texture2D(carte,w+f).r-texture2D(carte,w-f).r)/10.;
  float n=max(length(g),.0006);return vec3((1.03*(1.-pow(1.-T,2.05))-a)/n,g/n);}`; // distance au bord mouvant, en pixels de l'image, et sens de l'écoulement
const F_NAPPE=P+NAPPE+`uniform float clair;void main(){vec4 c=texture2D(tex,v);if(T>=1.){gl_FragColor=c*op;return;}vec3 k=front(v);float b=k.x,m=1.-smoothstep(.72,1.,T);if(b<-3.||c.a<.004){gl_FragColor=vec4(0.);return;}
  vec2 d=(v-src)*asp;float r=length(d);
  vec2 u=v+(k.yz*96.*pow(1.-T,2.3)+d/max(r,1.)*flux*7.*sin(r*.052-tps*13.)*exp(-r/150.)*smoothstep(0.,14.,r))/asp; // la matière glisse vers sa place
  vec4 e=texture2D(tex,u);float plein=smoothstep(.93,.99,texture2D(tex,u,2.5).a)*step(.995,e.a);vec3 o=mix(c.rgb/c.a,e.rgb/max(e.a,.01),plein);
  float q=clamp(b/38.,0.,1.),f=dot(k.yz,vec2(-.62,-.78)),p=1.-q; // bord épais et arrondi, éclairé d'en haut à gauche
  o*=1.+m*p*p*(.70*f-.46);o+=vec3(1.,.86,.66)*m*clair*(.62*pow(max(0.,1.-abs(q-.36)/.26),2.)*max(f,0.)+.13*pow(max(0.,1.-abs(q-.46)/.30),2.));
  float a=c.a*smoothstep(-1.4,1.8,b);gl_FragColor=vec4(o*a,a)*op;}`;
const F_NAPPE_OMBRE=P+NAPPE+`uniform vec2 dec;void main(){vec2 w=v-dec;if(w.x<0.||w.y<0.){gl_FragColor=vec4(0.);return;}float a=texture2D(tex,w,3.6).a,b=T>=1.?99.:front(w).x;gl_FragColor=vec4(0.,0.,0.,a*smoothstep(-16.,12.,b)*op);}`;
const F_FILET=P+PL+`uniform sampler2D tex;uniform vec4 e;uniform float tps,rep,larg,op; // e : tête, queue, débit, déport
void main(){float y=v.y,w=larg*mix(1.,.74,smoothstep(0.,.9,y))*(1.+.07*sin(y*15.-tps*21.)+.05*sin(y*29.-tps*33.))*e.z;
  w*=1.+.9*smoothstep(.94,1.,y);w*=sqrt(clamp((e.x-y)/.05,0.,1.))*sqrt(clamp((y-e.y)/.10,0.,1.)+.0001);
  float x=.5+e.w*(1.-y)+.016*sin(y*5.2-tps*9.)*smoothstep(.05,.6,y),u=(v.x-x)/max(w,.0001)+.5;
  if(u<0.||u>1.||y>e.x||y<e.y){gl_FragColor=vec4(0.);return;}
  float k=abs(fract((y*rep-tps*1.9)*.5)*2.-1.);vec4 c=texture2D(tex,vec2(u,mix(.02,.98,k)));
  gl_FragColor=c*(1.-smoothstep(.975,1.,y))*op*seuil();}`;
// assiette : la lumière reste en place, le grès moucheté et l'usure du liseré tournent dessous
const F_ASSIETTE=P+`uniform sampler2D lum,grain;uniform vec4 c;uniform float tour,op;const float S=.71933980,C=.69465837,D=8.;
float prof(float r){float t=clamp((r-.52)/.48,0.,1.);return .03+.088*t*t*(3.-2.*t);}
void main(){vec4 l=texture2D(lum,v);if(l.a<.004){gl_FragColor=vec4(0.);return;}vec2 q=c.xy+v*c.zw,p=vec2(0.);float y=.05,r=0.;
  for(int i=0;i<7;i++){float z=(q.y*(D-y*S)+D*y*C)/(D*S+q.y*C),s=D/(D-y*S-z*C);p=vec2(q.x/s,z);r=length(p);y=prof(r);}
  float a=atan(p.y,p.x)+tour,d=texture2D(grain,vec2(fract(a/6.2831853),min(r,.995))).r,k=1.-smoothstep(1.006,1.022,r);
  vec3 o=l.rgb/l.a;o=mix(o,(o+.012)*exp((d-.5)*2.4)-.012,k);gl_FragColor=vec4(max(o,0.)*l.a,l.a)*op;}`;
const F_OBJET=P+PL+`uniform sampler2D tex;uniform vec4 t;uniform vec4 uv;void main(){vec4 c=texture2D(tex,uv.xy+v*uv.zw);gl_FragColor=vec4(c.rgb*t.rgb,c.a)*t.a*seuil();}`;
const F_GRAIN='precision highp float;varying vec2 v;varying float o;uniform vec3 teinte;'+PL+`void main(){float x=max(abs(v.x)-.62,0.)/.38,d=length(vec2(x,v.y));float a=1.-smoothstep(.80,1.,d);if(a<=0.)discard;
  float l=.80+.20*(-v.y*.7+.3)-.16*smoothstep(.5,1.,d);vec3 c=teinte*l;c=mix(c,vec3(1.),.30*smoothstep(.35,0.,length(v-vec2(-.2,-.35))));a*=o*.96*seuil();gl_FragColor=vec4(c*a,a);}`;
const F_VAPEUR=P+PL+`uniform float tps,force,graine;
float al(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(al(i),al(i+vec2(1.,0.)),f.x),mix(al(i+vec2(0.,1.)),al(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*br(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
void main(){float y=1.-v.y,x=v.x-.5,h=pow(y,.8);
  float vx=(fbm(vec2(x*1.7+graine,y*1.3-tps*.34))-.5)*1.15*h+(fbm(vec2(x*3.9-graine,y*2.6-tps*.62)+7.)-.5)*.42*h; // l'air plie et enroule les volutes
  float X=x+vx,l=.115+.17*y,env=exp(-X*X/(2.*l*l));
  float n=fbm(vec2(X*4.6+graine*2.,y*1.15-tps*.46)),f=1.-abs(2.*n-1.),fil=pow(clamp(f,0.,1.),7.); // filaments
  float voile=smoothstep(.36,.80,fbm(vec2(X*2.6-graine,y*1.5-tps*.40)+3.)); // voile diffus
  float souffle=.72+.28*sin(tps*.8+graine*5.+y*1.4);
  float d=env*(fil*.66+voile*.15)*souffle*smoothstep(.02,.40,y)*(1.-smoothstep(.46,.98,y))*smoothstep(0.,.14,v.x)*smoothstep(1.,.86,v.x);
  float a=.46*(1.-exp(-d*force*2.2))*seuil();gl_FragColor=vec4(vec3(1.,.985,.955)*a,a);}`;
const F_COPIE=P+'uniform sampler2D tex;void main(){gl_FragColor=texture2D(tex,v);}';

/* ── Rendu WebGL ──────────────────────────────────────────────────────────────── */
function rendreGL(toile,{base,suffixe,tampon,logiciel}){
  const at={alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance',preserveDrawingBuffer:!!tampon,failIfMajorPerformanceCaveat:!logiciel};
  const gl=toile.getContext('webgl2',at)||toile.getContext('webgl',at);if(!gl)return null;
  const web2=!!gl.bindVertexArray,progs={};
  const prog=(n,vs,fs)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(n+' : '+gl.getProgramInfoLog(p)+gl.getAttachedShaders(p).map(o=>gl.getShaderInfoLog(o)).join(' '));
    const u={};for(let i=0,k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<k;i++){const a=gl.getActiveUniform(p,i);u[a.name]=[gl.getUniformLocation(p,a.name),a.type]}
    progs[n]={p,u,a:gl.getAttribLocation(p,'p'),b:gl.getAttribLocation(p,'q')}};
  try{prog('calque',V_CALQUE,F_CALQUE);prog('ombre',V_CALQUE,F_OMBRE);prog('silhouette',V_CALQUE.replace('c.xy+p*c.zw','c.xy+((p-.5)*1.16+.5)*c.zw'),F_SILHOUETTE);prog('assiette',V_CALQUE.replace('tourner(virer(c.xy+p*c.zw),h,tour)','c.xy+p*c.zw'),F_ASSIETTE);prog('nappe',V_CALQUE,F_NAPPE);prog('nappeOmbre',V_CALQUE,F_NAPPE_OMBRE);prog('filet',V_OBJET,F_FILET);prog('objet',V_OBJET,F_OBJET);prog('grain',V_GRAIN,F_GRAIN);prog('vapeur',V_CALQUE,F_VAPEUR);prog('copie',V_PLEIN,F_COPIE)}catch(e){console.warn('Cuisine',e.message);return null}
  const N=14,pts=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=i/N,b=j/N,c=(i+1)/N,d=(j+1)/N;pts.push(a,b,c,b,a,d,a,d,c,b,c,d)}
  const grille=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,grille);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.STATIC_DRAW);const volant=gl.createBuffer();
  const textures=new Map();let mort=false;
  const reglages=(m,rs)=>{for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,m?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,rs?gl.REPEAT:gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)};
  function texture(im,{repete=false,net=false}={}){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!net);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    if(im.data)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,im.width,im.height,0,gl.RGBA,gl.UNSIGNED_BYTE,im.data);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    const m=web2&&!net&&!repete;if(m)gl.generateMipmap(gl.TEXTURE_2D);reglages(m,repete);return t}
  const obtenir=(n,faire)=>textures.get(n)||textures.set(n,new Promise((ok,non)=>{const i=new Image();i.decoding='async';i.onload=()=>{if(mort)return non(Error('fermé'));const t=faire(i);textures.set(n,t);ok(t)};i.onerror=()=>{textures.delete(n);non(Error(n))};i.src=base+n+'.webp'+suffixe})).get(n);
  // carte des heures d'arrivée : 16 bits sur deux canaux, agrandie quatre fois par une spline, puis lue en virgule flottante
  const carte=i=>{const w=i.naturalWidth,h=i.naturalHeight,k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,w,h).data,K=4,W=(w-1)*K,H=(h-1)*K;
    const v=new Float32Array(w*h);for(let p=0;p<w*h;p++)v[p]=(d[p*4]*256+d[p*4+1])/65535;const B=t=>[(1-t)**3/6,(3*t*t*t-6*t*t+4)/6,(-3*t*t*t+3*t*t+3*t+1)/6,t*t*t/6],cl=(x,m)=>x<0?0:x>m?m:x,mi=new Float32Array(W*h),o=new Float32Array(W*H);
    for(let x=0;x<W;x++){const f=(x+.5)/K,ix=Math.floor(f),b=B(f-ix);for(let y=0;y<h;y++){let s=0;for(let a=0;a<4;a++)s+=b[a]*v[y*w+cl(ix+a-1,w-1)];mi[y*W+x]=s}}
    for(let y=0;y<H;y++){const f=(y+.5)/K,iy=Math.floor(f),b=B(f-iy);for(let x=0;x<W;x++){let s=0;for(let a=0;a<4;a++)s+=b[a]*mi[cl(iy+a-1,h-1)*W+x];o[y*W+x]=s}}
    const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    if(web2)gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,W,H,0,gl.RED,gl.FLOAT,o);else{const e=new Uint8Array(W*H*4);for(let p=0;p<W*H;p++){e[p*4]=e[p*4+1]=e[p*4+2]=o[p]*255+Math.random()-.5;e[p*4+3]=255}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,e)}
    reglages(false,false);return t};
  const blanc=texture({data:new Uint8Array([255,255,255,255]),width:1,height:1},{net:true});
  const rayonsDe=new WeakMap();
  const rayons=d=>{let t=rayonsDe.get(d);if(!t){const r=Uint8Array.from(atob(d.rayons),c=>c.charCodeAt(0)),o=new Uint8Array(512);for(let i=0;i<128;i++){o[i*4]=o[i*4+1]=o[i*4+2]=r[i];o[i*4+3]=255}t=texture({data:o,width:128,height:1},{repete:true,net:true});rayonsDe.set(d,t)}return t};
  let cam=[0,0,100],L=1,H=1,tas=[0,0,1,0],pied=0,rot=[1,0,0,0],plafond=[0,.2,0];
  function employer(n,val,tampon=grille,compte=pts.length/2){const q=progs[n];gl.useProgram(q.p);let unite=0;const met=(k,v)=>{const u=q.u[k];if(!u)return;
      if(u[1]===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+unite);gl.bindTexture(gl.TEXTURE_2D,v||blanc);gl.uniform1i(u[0],unite++)}else if(typeof v==='number')gl.uniform1f(u[0],v);else gl['uniform'+v.length+'f'](u[0],...v)};
    met('cam',cam);met('tas',tas);met('pied',pied);met('rot',rot);met('taille',[L,H]);if(q.u.pl){const d=toile.height/H;met('pl',[(cam[1]+plafond[0]*cam[2])*d,Math.max(1,plafond[1]*cam[2]*d),plafond[2],toile.height])}if(q.u.rayons&&!val.rayons)met('rayons',blanc);if(q.u.eclat){met('eclat',val.eclat||blanc);met('rel',val.eclat?1:0)}if(q.u.uv&&!val.uv)met('uv',[0,0,1,1]);for(const k in val)if(k!=='eclat')met(k,val[k]);
    gl.bindBuffer(gl.ARRAY_BUFFER,tampon);gl.enableVertexAttribArray(q.a);
    if(n==='grain'){gl.enableVertexAttribArray(q.b);gl.vertexAttribPointer(q.a,4,gl.FLOAT,false,28,0);gl.vertexAttribPointer(q.b,3,gl.FLOAT,false,28,16)}else gl.vertexAttribPointer(q.a,2,gl.FLOAT,false,0,0);
    gl.drawArrays(gl.TRIANGLES,0,compte);if(n==='grain')gl.disableVertexAttribArray(q.b)}
  let cache=null,cL=0,cH=0; // copie de l'image fixe : au repos, seule la vapeur est redessinée
  function figer(dessin){const w=toile.width,h=toile.height;
    if(!cache||cL!==w||cH!==h){if(cache){gl.deleteFramebuffer(cache.f);gl.deleteTexture(cache.t)}const t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);reglages(false,false);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);cache={t,f};cL=w;cH=h}
    gl.bindFramebuffer(gl.FRAMEBUFFER,cache.f);dessin();gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  const enCours=[];let retard=0;
  return {genre:'gl',gl,charger:(n,o)=>obtenir(n,i=>texture(i,o)),chargerCarte:n=>obtenir(n,carte),rayons,employer,figer,
    pret:n=>{const t=textures.get(n);return t&&!(t instanceof Promise)?t:null},
    grains(l,gros,teinte){const o=new Float32Array(l.length/5*42);let k=0;for(let i=0;i<l.length;i+=5)for(const [p,q] of COINS){o[k++]=l[i];o[k++]=l[i+1];o[k++]=p;o[k++]=q;o[k++]=l[i+2];o[k++]=l[i+3];o[k++]=l[i+4]}gl.bindBuffer(gl.ARRAY_BUFFER,volant);gl.bufferData(gl.ARRAY_BUFFER,o,gl.DYNAMIC_DRAW);employer('grain',{gros,teinte},volant,k/7)},
    copier(){gl.disable(gl.BLEND);employer('copie',{tex:cache.t});gl.enable(gl.BLEND)},
    cadrer(x,y,u){cam=[x,y,u]},bomber(t,p=0){tas=t;pied=p},virer(r){rot=r},plafonner(p){plafond=p},calquer(){},
    dimension(l,h,d){L=l;H=h;toile.width=Math.round(l*d);toile.height=Math.round(h*d)},
    vider(){gl.viewport(0,0,toile.width,toile.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST)},
    // au plus trois images en attente : un processeur graphique lent ne fige jamais la page
    libre(){if(!gl.fenceSync)return true;while(enCours.length&&gl.getSyncParameter(enCours[0],gl.SYNC_STATUS)===gl.SIGNALED)gl.deleteSync(enCours.shift());if(enCours.length>2){retard++;return false}retard=0;return true},
    rendu(){if(gl.fenceSync){enCours.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0));gl.flush()}},get epuise(){return retard>150||gl.isContextLost()},
    fermer(){mort=true;textures.forEach(t=>{if(!(t instanceof Promise))gl.deleteTexture(t)});textures.clear();if(cache){gl.deleteFramebuffer(cache.f);gl.deleteTexture(cache.t)}gl.deleteBuffer(grille);gl.deleteBuffer(volant);for(const n in progs)gl.deleteProgram(progs[n].p);gl.getExtension('WEBGL_lose_context')?.loseContext()}};
}
const COINS=[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]];

/* ── Même repas en Canvas 2D : appareils sans WebGL, animations réduites ───────── */
function rendre2D(toile,{base,suffixe}){
  const g0=toile.getContext('2d');let g=g0,gv=null,rot=[1,0,0,0],plafond=[0,.2,0];if(!g)return null;const images=new Map();let cam=[0,0,100],D=1,L=1,H=1;
  const charger=n=>images.get(n)||images.set(n,new Promise((ok,non)=>{const i=new Image();i.onload=()=>{images.set(n,i);ok(i)};i.onerror=()=>{images.delete(n);non(Error(n))};i.src=base+n+'.webp'+suffixe})).get(n);
  const pret=n=>{const i=images.get(n);return i&&!(i instanceof Promise)?i:null};
  const X=x=>cam[0]+x*cam[2],Y=y=>cam[1]+y*cam[2];
  function image(im,c,uv,op){if(!im||op<=0)return;const [a,b,w,h]=uv||[0,0,1,1],l=im.naturalWidth,k=im.naturalHeight;g.globalAlpha=Math.min(1,op);if(w<0){g.save();g.translate(X(c[0]+c[2]),0);g.scale(-1,1);g.drawImage(im,(a+w)*l,b*k,-w*l,h*k,0,Y(c[1]),c[2]*cam[2],c[3]*cam[2]);g.restore()}else g.drawImage(im,a*l,b*k,w*l,h*k,X(c[0]),Y(c[1]),c[2]*cam[2],c[3]*cam[2]);g.globalAlpha=1}
  const biais=f=>{if(!rot[1])return f();g.save();const [co,si,a,b]=rot;g.translate(X(a),Y(b));g.transform(co,si*S,-si/S,co,0,0);g.translate(-X(a),-Y(b));f();g.restore()};
  function employer(n,v){if(n==='calque'||n==='silhouette')biais(()=>tracer(n,v));else tracer(n,v)}
  function tracer(n,v){
    if(n==='assiette')image(pret('assiette-noire'),v.c,null,v.op);
    else if(n==='calque'||n==='nappe'){const part=n==='nappe'?v.T:v.av;if(part===undefined||part>=1){image(v.tex,v.c,v.uv,v.op);return}if(part<=0)return;
      g.save();g.beginPath();g.ellipse(X(v.c[0]+v.c[2]*v.src[0]),Y(v.c[1]+v.c[3]*v.src[1]),v.c[2]*cam[2]*1.05*part+1,v.c[3]*cam[2]*1.05*part+1,0,0,TAU);g.clip();image(v.tex,v.c,v.uv,v.op);g.restore()}
    else if(n==='silhouette'){if(!v.tex||v.op<=0)return;g.save();g.shadowColor='rgba(0,0,0,'+v.op+')';g.shadowBlur=(v.niv>4?.11:.045)*cam[2]*D;g.shadowOffsetX=(v.niv>4?.035:.012)*cam[2]*D;g.shadowOffsetY=(v.niv>4?.045:.018)*cam[2]*D;image(v.tex,v.c,v.uv,1);g.restore()}
    else if(n==='objet'){if(!v.tex||v.t[3]<=0)return;const [x,y,l,h]=v.c,im=v.tex,[a,b,w,k]=v.uv||[0,0,1,1];g.save();g.globalAlpha=Math.min(1,v.t[3]);g.translate(X(x),Y(y));g.rotate(Math.atan2(v.r[1],v.r[0]));if(w<0)g.scale(-1,1);const r=w<0?1-v.r[2]:v.r[2];g.drawImage(im,(w<0?a+w:a)*im.naturalWidth,b*im.naturalHeight,Math.abs(w)*im.naturalWidth,k*im.naturalHeight,-r*l*cam[2],-v.r[3]*h*cam[2],l*cam[2],h*cam[2]);g.restore()}
    else if(n==='filet'){if(!v.tex)return;const [x,y,l,h]=v.c,a=v.e[1]*h,b=Math.min(1,v.e[0])*h,w=l*.24*v.e[2];if(b>a){g.globalAlpha=v.op;g.drawImage(v.tex,X(x)-w*cam[2]/2,Y(y+a),w*cam[2],(b-a)*cam[2]);g.globalAlpha=1}}
    else if(n==='ombre'){const x=X(v.c[0]+v.c[2]/2),y=Y(v.c[1]+v.c[3]/2),r=v.c[2]*cam[2]/2;if(r<=0||v.t[0]<=0)return;g.save();g.translate(x,y);g.scale(1,v.c[3]/v.c[2]);const d=g.createRadialGradient(0,0,r*v.t[3],0,0,r);d.addColorStop(0,'rgba(0,0,0,'+v.t[0]+')');d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.restore()}
  }
  return {genre:'2d',charger,chargerCarte:()=>Promise.resolve(),rayons:()=>null,employer,figer:null,pret,
    grains(l,gros,t){g.fillStyle='rgb('+t.map(v=>Math.round(v*232)).join(',')+')';g.beginPath();for(let i=0;i<l.length;i+=5){const x=X(l[i]),y=Y(l[i+1]),r=gros*cam[2]*.5;g.moveTo(x+r,y);g.ellipse(x,y,r*l[i+2]*.92,r*.9,l[i+3],0,TAU)}g.fill()},
    cadrer(x,y,u){cam=[x,y,u]},bomber(){},virer(r){rot=r},plafonner(p){plafond=p},
    calquer(oui){ // les aliments en vol sont dessinés à part, puis effacés sous le titre
      if(!plafond[2])return;if(oui){gv=gv||document.createElement('canvas').getContext('2d');const k=gv.canvas;if(k.width!==toile.width||k.height!==toile.height){k.width=toile.width;k.height=toile.height}g=gv;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,k.width,k.height);g.setTransform(D,0,0,D,0,0);g.imageSmoothingQuality='high';return}
      if(g!==gv)return;const a=Y(plafond[0]),b=a+Math.max(1,plafond[1]*cam[2]),d=g.createLinearGradient(0,a,0,b);d.addColorStop(0,'rgba(0,0,0,'+plafond[2]+')');d.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-out';g.fillStyle=d;g.fillRect(0,0,L,b);g.globalCompositeOperation='source-over';g=g0;g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(gv.canvas,0,0);g.restore()},
    dimension(l,h,d){L=l;H=h;D=d;toile.width=Math.round(l*d);toile.height=Math.round(h*d)},vider(){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,L,H);g.imageSmoothingQuality='high'},
    libre:()=>true,rendu(){},epuise:false,fermer(){images.clear();toile.width=toile.height=1}};
}
window.Cuisine={rendreGL,rendre2D,borne,mel,doux,sortie,entree,elan,hasard,S,C,DIST,TAU};
})();

/* ── Service · le déroulé du repas dans l'assiette ────────────────────────────────────────────
   Les données (repas.json) décrivent chaque mets : photo complète, étapes d'arrivée, persil, vapeur, place.
   Ce fichier les met en scène : chaque ajout fait tourner l'assiette, le repas se resserre et reste centré. */
(()=>{
'use strict';
const {rendreGL,rendre2D,borne,mel,doux,sortie,entree,elan,hasard,S,C,DIST,TAU}=Cuisine,PI=Math.PI;
const CADRE={x:-1.5,y:-2.35,l:3,h:3.47}; // zone couverte par le canevas, autour du centre de l'assiette
const CHUTE=.40,OMBRES=[[5,.46,.026,.034],[3,.58,.007,.010]]; // ombres d'un aliment posé : large et douce, puis nette au contact

/* Places dans l'assiette : [taille, x, y, miroir]. Le repas forme toujours un ensemble plein et centré ;
   chaque accompagnement ajouté resserre un peu le plat, et tout se range pendant que l'assiette tourne. */
const ORDRE=['riz','bobolo','alloco','chikwangue'];
const T_={ // selon le nombre d'accompagnements posés à côté du plat ; tailles à l'échelle de l'assiette (27 cm), angle en degrés pour suivre le bord
  sauceRiz:[{plat:[1,0,0]},
    {plat:[.94,-.05,-.03],alloco:[.60,.55,.29,1,34],chikwangue:[.66,.40,.39,0,-14],bobolo:[.74,-.56,.17,0,-10]},
    {plat:[.91,-.01,-.03],alloco:[.56,.57,.29,1,32],chikwangue:[.60,-.41,.39,1,12],bobolo:[.68,-.58,.06,0,-8],'bobolo+chikwangue':{chikwangue:[.62,.42,.39,0,-14]}},
    {plat:[.87,0,-.03],alloco:[.53,.58,.29,1,32],chikwangue:[.56,-.40,.41,1,12],bobolo:[.60,-.59,-.18,0,-6]}],
  sauce:[{plat:[1,0,0]},
    {plat:[.94,-.06,-.01],alloco:[.74,.58,.06,1,10],chikwangue:[.76,.40,.33,0,-16],bobolo:[.86,.54,.02,0,9]},
    {plat:[.90,0,-.02],alloco:[.66,.59,.06,1,12],chikwangue:[.66,-.36,.38,1,12],bobolo:[.76,-.56,0,0,-8],'bobolo+chikwangue':{chikwangue:[.68,.42,.36,0,-16]}},
    {plat:[.87,0,-.02],alloco:[.60,.60,.05,1,12],chikwangue:[.58,-.35,.41,1,12],bobolo:[.66,-.58,-.12,0,-6]}],
  thiep:[{plat:[1.02,0,0]},
    {plat:[.95,.04,-.03],riz:[.60,-.46,.27],alloco:[.60,-.51,.32,0,-46],chikwangue:[.62,-.42,.37,1,14],bobolo:[.68,-.55,.25,0,-16]},
    {plat:[.91,.04,-.02],arc:[.53,152,104,.92]},{plat:[.88,.04,-.03],arc:[.48,171,92,.94]},{plat:[.85,.04,-.04],arc:[.44,185,80,.96]}],
  poulet:[{plat:[1.10,0,0]},
    {plat:[1,-.36,.02],riz:[1.04,.42,-.05],alloco:[.90,.50,.02,1,14],chikwangue:[.92,.43,.12,0,-10],bobolo:[1.06,.47,0,0,8]},
    {plat:[.97,-.38,.01],'riz+bobolo':{riz:[.92,.42,-.23],bobolo:[.88,.47,.33,0,64]},'riz+alloco':{riz:[.94,.43,-.22],alloco:[.68,.41,.35,1,58]},'riz+chikwangue':{riz:[.94,.43,-.23],chikwangue:[.76,.40,.36,0,-8]},'bobolo+alloco':{bobolo:[.94,.44,-.26,0,70],alloco:[.72,.43,.27,1,50]},'bobolo+chikwangue':{bobolo:[.96,.44,-.25,0,70],chikwangue:[.78,.40,.33,0,-8]},'alloco+chikwangue':{alloco:[.72,.50,-.14,1,-14],chikwangue:[.76,.40,.36,0,-8]}},
    {plat:[.91,-.43,.01],'riz+bobolo+alloco':{riz:[.80,.21,-.30],bobolo:[.70,.62,-.12,0,16],alloco:[.60,.37,.36,1,58]},'riz+bobolo+chikwangue':{riz:[.82,.22,-.29],bobolo:[.74,.62,-.10,0,16],chikwangue:[.70,.35,.37,0,-8]},'riz+alloco+chikwangue':{riz:[.82,.22,-.29],alloco:[.58,.64,-.03,1,6],chikwangue:[.70,.32,.39,0,-8]},'bobolo+alloco+chikwangue':{bobolo:[.80,.24,-.30,0,66],alloco:[.58,.64,-.03,1,6],chikwangue:[.70,.32,.39,0,-8]}},
    {plat:[.88,-.46,.01],riz:[.74,.12,-.33],bobolo:[.62,.53,-.25,0,22],alloco:[.54,.67,.08,1,8],chikwangue:[.68,.28,.39,0,-8]}],
  pastels:[{plat:[1.10,0,0]},
    {plat:[.97,-.22,-.03],riz:[.86,.55,.10],alloco:[.70,.58,.14,1,24],chikwangue:[.76,.48,.33,0,-14],bobolo:[.82,.58,.10,0,12]},
    {plat:[.94,-.24,-.04],arc:[.64,-4,56,.96]},{plat:[.90,-.25,-.06],arc:[.55,-10,78,.96]},{plat:[.86,-.24,-.09],arc:[.48,-12,102,.98]}]};
const GENRE=c=>c==='mafe-riz'||c==='saka-riz'?'sauceRiz':c==='mafe'||c==='saka'?'sauce':c.startsWith('thiep')?'thiep':c;
function composer(plat,cotes){ // plat : clé du mets ; cotes : accompagnements choisis. Renvoie la liste à servir, du fond vers l'avant.
  const mijote=plat==='mafe'||plat==='saka',riz=mijote&&cotes.includes('riz'),cle=riz?plat+'-riz':plat,ids=ORDRE.filter(i=>cotes.includes(i)&&!(riz&&i==='riz')),n=ids.length,t=T_[GENRE(cle)],p=t[Math.min(n,t.length-1)],exc=p[ids.join('+')]||{};
  const l=ids.map((id,i)=>{let q;if(p.arc){const [k,a,b,m=1]=p.arc,u=(n===1?(a+b)/2:a+(b-a)*i/(n-1))*PI/180,x=.665*Math.cos(u),y=.50*Math.sin(u)*(id==='alloco'?m:1)+.015;q=[k*(id==='riz'?1:id==='bobolo'?1.02:id==='alloco'?.94:.98),x,y,id==='alloco'?x>0:id==='chikwangue'?x<-.05:0,id==='alloco'?(x>0?u*180/PI*.85:(u*180/PI-180)*.85):id==='bobolo'?(x>0?14:-14):id==='chikwangue'?(x<-.05?12:-12):0]}else q=exc[id]||p[id]||[.5,0,0];return {id,cle:id,k:q[0],x:q[1],y:q[2],miroir:!!q[3],a:(q[4]||0)*PI/180}});
  const P={id:'plat',cle,k:p.plat[0],x:p.plat[1],y:p.plat[2]};l.sort((a,b)=>a.y-b.y);
  return plat==='poulet'?[...l.filter(q=>q.id==='riz'),P,...l.filter(q=>q.id!=='riz')]:[P,...l];
}

function ouvrir(toile,{base,suffixe='',donnees:D=Cuisine.DONNEES,simple=false,mouvement=true,logiciel=false,tampon=false,surPanne}){
  const m=(!simple&&mouvement&&rendreGL(toile,{base,suffixe,tampon,logiciel}))||rendre2D(toile,{base,suffixe});if(!m)return null;
  const gl=m.genre==='gl';let temps=0,vitesse=1,derniere=0,raf=0,mort=false,fige=false,demande=true,echelle=100,plateau=1,persil=true,tPersil=-99,numero=0,haut=-9; // haut : plafond de la scène, sous le titre
  const mets=[],tours=[],glisse={a:0,v:0,vise:null};
  /* Géométrie : même loi que la carte graphique, pour ce qui vole et se pose */
  let tour=0;
  const plan=(x,y,h,a)=>{const z=(y*(DIST-h*S)+DIST*h*C)/(DIST*S+y*C);let s=DIST/(DIST-h*S-z*C);const X=x/s,co=Math.cos(a),si=Math.sin(a),x2=X*co+z*si,z2=z*co-X*si;s=DIST/(DIST-h*S-z2*C);return [x2*s,(z2*S-h*C)*s]};
  const tasDe=(g,oui=true)=>{const t=oui&&g.d.tas;return t?[g.X+t[0]*g.k,g.Y+t[1]*g.k,t[2],t[3]*g.k,t[4]*g.k]:[0,0,1,0,0]},bomber=(g,oui)=>{const t=tasDe(g,oui);m.bomber(t.slice(0,4),t[4]);return t[3]>0};
  function tourne(x,y,h,g,tas=false){if(!tour)return [x,y];const T=tasDe(g,tas);if(!T[3])return plan(x,y,h,tour);const c=plan(T[0],T[1]+T[4],h,tour),dx=x-T[0],dy=(y-T[1])*T[2],co=Math.cos(tour),si=Math.sin(tour);return [c[0]+dx*co+dy*si,c[1]-T[4]+(dy*co-dx*si)/T[2]]}
  const lieu=(g,x,y)=>{const dx=(g.miroir?-x:x)*g.k,dy=y*g.k;if(!g.A)return [g.X+dx,g.Y+dy];const co=Math.cos(g.A),si=Math.sin(g.A);return [g.X+dx*co-dy/S*si,g.Y+dx*si*S+dy*co]}; // point d'un accompagnement posé en biais
  const virer=g=>m.virer(g&&g.A?[Math.cos(g.A),Math.sin(g.A),g.X,g.Y]:[1,0,0,0]);
  const pose=(g,c)=>[g.X+c[0]*g.k,g.Y+c[1]*g.k,c[2]*g.k,c[3]*g.k];
  const miroir=(g,uv)=>g.miroir?[uv[0]+uv[2],uv[1],-uv[2],uv[3]]:uv, poseM=(g,c)=>pose(g,g.miroir?[-c[0]-c[2],c[1],c[2],c[3]]:c);
  const bords=new WeakMap(),lireBords=d=>{let t=bords.get(d);if(!t){t=Uint8Array.from(atob(d.rayons),c=>c.charCodeAt(0));bords.set(d,t)}return t};
  const rayon=(d,a)=>{const t=lireBords(d),u=((a/TAU+.5)*128-.5+128)%128,i=Math.floor(u),f=u-i;return mel(t[i],t[(i+1)%128],f)/255*d.lm};

  /* Riz : les grains tombent, le tas monte grain par grain */
  const semis=new WeakMap();
  function grainsDe(R){let l=semis.get(R);if(!l){const h=hasard(7),n=R.n||760;l=Array.from({length:n},(_,i)=>{const f=Math.pow((i+.5)/n,.80),a=h()*TAU,r=rayon(R,a)*Math.sqrt(h())*Math.min(1,f*1.05+.05);
    return {x:R.c[0]+(R.src[0]*R.asp[0]+Math.cos(a)*r)/R.asp[0]*R.c[2],y:R.c[1]+(R.src[1]*R.asp[1]+Math.sin(a)*r)/R.asp[1]*R.c[3],f,ch:.30+.06*h(),h:1.25+.25*h(),dx:(h()+h()+h()-1.5)*.17,l:2+.8*h(),r:h()*PI,v:(h()-.5)*9}});semis.set(R,l)}return l}
  function piedDe(g,op){const T=tasDe(g),[x,y]=tour?plan(T[0],T[1]+T[4],.06,tour):[T[0],T[1]+T[4]],r=T[3]*1.30;m.bomber([0,0,1,0]);m.employer('ombre',{c:[x-r+.05*g.k,y-r*.74+.035*g.k,2*r,r*1.48],h:0,tour:0,t:[.66*op,0,0,.56]})} // ombre de contact, au pied du tas quel que soit l'angle
  const eclat=g=>g.d.tas&&gl?m.pret('riz-lum'):null;
  const rizDessous=(g,R,t,op,nu=false)=>{const av=borne((t-.20)/R.duree);if(t<=0)return;const bombe=bomber(g,!!R.tas);const k=1+.035*Math.sin(borne((t-R.duree-.1)/.34)*PI),s=sortie(av,2),c=R.c,[x,y]=[g.X+(c[0]+c[2]*.52)*g.k,g.Y+(c[1]+c[3]*.60)*g.k],l=c[2]*1.2*g.k;
    if(!g.passage&&!nu)m.employer('ombre',{c:[x-l*.5*s+.05,y-l*.32*s+.05,l*s,l*.64*s],h:.03,tour,t:[.62*av*op,0,0,.30]});
    if(av>0)m.employer('calque',{tex:m.pret(R.img),rayons:m.rayons(R),c:pose(g,[c[0]-c[2]*(k-1)/2,c[1]-c[3]*(1/k-1),c[2]*k,c[3]/k]),h:.08,tour,src:R.src,asp:R.asp,lm:R.lm,av,op,gr:R.gr,eclat:bombe?eclat(g):null});m.bomber([0,0,1,0])};
  const rizVol=(g,R,t,op)=>{if(t<0||t>R.duree+.7)return;const o=[],[cx]=tourne(g.X+(R.c[0]+R.c[2]*R.src[0])*g.k,g.Y+(R.c[1]+R.c[3]*.3)*g.k,.1,g,!!R.tas);
    for(const q of grainsDe(R)){const fin=.20+R.duree*q.f,u=(t-fin+q.ch)/q.ch;if(u<=0||u>=1)continue;const e=Math.pow(u,1.75),[tx,ty]=tourne(g.X+q.x*g.k,g.Y+q.y*g.k,.1,g,!!R.tas);o.push(mel(cx+(tx-cx)*.42+q.dx,tx,e),ty-Math.min(q.h,ty-haut+.16)*(1-e),q.l*(1+.35*u),q.r+q.v*u*q.ch,Math.min(1,u*7)*op)}
    if(o.length)m.grains(o,.0145*g.k*(R.gros||1),R.teinte)};

  /* Morceaux : ils quittent le haut de l'image, tombent en tournant, s'écrasent à peine et se posent */
  const chute=e=>e.g?.50:CHUTE;
  function morceauxDessous(g,E,t,op){for(const e of E.liste){const v=t-e.d-chute(e);if(v<0)continue;const s=.11*Math.exp(-v*9)*Math.cos(v*25),l=e.l*(1+s*.55),h=e.h*(1-s),x=e.x,y=e.y+e.h*s*.5,[sx,sy]=tourne(...lieu(g,x,e.y+e.h*.16),.06,g),w=e.l*g.k*1.16;virer(null);
      m.employer('ombre',{c:[sx-w*.46,sy-e.h*g.k*.42,w,e.h*g.k*.98],h:0,tour:0,t:[.62*op,0,0,.34]});virer(g);
      m.employer('calque',{tex:m.pret(E.planche),c:poseM(g,[x-l/2,y-h/2,l,h]),uv:miroir(g,e.uv),h:.08,tour,av:1,op});virer(null)}}
  function morceauxVol(g,E,t,op){for(const e of E.liste){const c=chute(e),v=(t-e.d)/c;if(v<=0||v>=1)continue;const [tx,ty]=tourne(...lieu(g,e.x,e.y),.08,g),q=Math.pow(v,1.85),x=mel(mel(g.sx,tx,.45),tx,sortie(v,1.6)),y=mel(Math.max(Math.min(g.sy,ty-1.15),haut-e.h*g.k*.35),ty,q),k=g.k*(mel(.90,1,v)+.12*Math.sin(PI*v)),a=e.droit?0:(g.miroir?-1:1)*e.r*Math.pow(1-v,1.15)-tour+(g.A||0),w=e.l*g.k*mel(1.7,1.15,q);
      m.employer('ombre',{c:[tx-w*.46+.10*(1-q),ty+e.h*g.k*.08-w*.30,w,w*.66],h:0,tour:0,t:[.50*q*op,0,0,.12+.2*q]});
      m.employer('objet',{tex:m.pret(E.planche),c:[x,y,e.l*k,e.h*k],r:[Math.cos(a),Math.sin(a),.5,.5],uv:miroir(g,e.uv),t:[1,1,1,Math.min(1,v*6)*op]})}}

  /* Louche : la sauce tombe au pied du riz, s'étale sans déborder et porte viande et carottes à leur place */
  const V={verse:.62,chute:.24,debit:1.45,coule:1.95},T1=V.verse+V.chute,T2=V.verse+V.debit,TF=T1+V.coule-.12;
  const suivre=(N,k,T)=>{const e=borne((1.03*(1-Math.pow(1-T,2.05))-.19*(1-T*T))/Math.max(.02,k.a));return [mel(N.c[0]+N.c[2]*N.src[0],k.x,e),mel(N.c[1]+N.c[3]*N.src[1],k.y,e)]};
  function nappeDessous(g,N,t,op){const T=borne((t-T1)/V.coule);if(T<=0)return;const flux=doux((t-T1)/.15)*(1-doux((t-T2-.12)/.4)),u={tex:m.pret(N.img),carte:m.pret(N.carte),src:N.src,asp:N.asp,c:pose(g,N.c),h:.08,tour,T,tps:temps,flux,clair:N.clair??1,op};
    m.employer('nappeOmbre',{...u,op:.42*op,dec:[.012,.020]});m.employer('nappe',u);const x0=N.c[0]+N.c[2]*N.src[0],y0=N.c[1]+N.c[3]*N.src[1];
    for(const k of N.ordre||(N.ordre=[...N.liste].sort((a,b)=>a.z-b.z))){const v=t-T1-k.d;if(v<0)continue;const e=sortie(v/.55,2.4),[qx,qy]=suivre(N,k,T),x=g.X+mel(x0+(k.dx||0)*.10,qx,e)*g.k,y=g.Y+mel(y0-.02,qy,e)*g.k,r=v<.30?Math.sin(v/.30*PI):0,p=1+.05*r,fin=T>.92||e>=1&&Math.hypot(qx-k.x,qy-k.y)<.004;
      if(fin){m.employer('calque',{tex:m.pret(N.planche),c:pose(g,[k.x-k.l/2,k.y-k.h/2,k.l,k.h]),uv:k.uv,h:.08,tour,av:1,op});continue}
      const a=k.r*(1-e)-tour,[X,Y]=tourne(x,y,.08,g);m.employer('objet',{tex:m.pret(N.planche),c:[X,Y,k.l*p*g.k,k.h*(2-p)*g.k],r:[Math.cos(a),Math.sin(a),.5,.5],uv:k.uv,t:[1,1,1,Math.min(1,.25+v*14)*op]})}}
  function nappeVol(g,N,t,op){if(t<=0||t>T2+1)return;const L=D.louche,I=N.imp||N.src,[ix,iy]=tourne(g.X+(N.c[0]+N.c[2]*I[0])*g.k,g.Y+(N.c[1]+N.c[3]*I[1])*g.k,.12,g),k=mel(1,g.k,.6),larg=.15*k,hv=Math.max(.30,Math.min(.80*k,iy-haut-.44*k-.05));
    const e=sortie(borne(t/V.verse),3),s=entree(borne((t-T2-.10)/.62),2.2),x=ix+1.05*(1-e)+1.25*s,y=iy-hv-.62*(1-e)-.95*s+.012*Math.sin(t*9)*e*(1-s),r=.30*(1-doux((t-.18)/(V.verse-.10)))+.26*doux((t-T2+.10)/.34);
    const tete=entree(borne((t-V.verse)/V.chute),1.7),queue=entree(borne((t-T2-.06)/.30),1.8),deb=doux((t-V.verse)/.12)*mel(1,.34,doux((t-T2+.30)/.38));
    if(tete>0&&queue<1){const w=larg*3.4,porter=pair=>N.liste.forEach((q,i)=>{if(i%2!==pair)return;const v=(t-T1-q.d+.27)/.27;if(v<=0||v>=1)return;const f=Math.pow(v,1.8),a=q.r*(1.6-.6*v),s=mel(.72,1,f)*g.k;m.employer('objet',{tex:m.pret(N.planche),c:[mel(x,ix,f)+(q.dx||0)*.07,mel(y-.02,iy-.02,f),q.l*s,q.h*s],r:[Math.cos(a),Math.sin(a),.5,.5],uv:q.uv,t:[1,1,1,Math.min(1,v*5)*op]})});
      porter(0);m.employer('filet',{tex:m.pret(N.filet),c:[ix,y,w,iy-y+.015],r:[1,0,.5,0],e:[tete*1.03,queue*1.02-.0001,deb,(x-ix)/w],tps:temps,rep:1.35,larg:1/3.4,op});porter(1)}
    if(s<1)m.employer('objet',{tex:m.pret(N.louche),c:[x,y,L.l*k,L.h*k],r:[Math.cos(r),Math.sin(r),L.bec[0],L.bec[1]],uv:[0,0,1,1],t:[1,1,1,op]})}
  const DUREE={grains:E=>.35+E.duree,pieces:E=>Math.max(...E.liste.map(e=>e.d+chute(e)))+.34,nappe:()=>TF};

  /* Persil : quelques feuilles tournoient puis se posent ; retirables d'un geste */
  function feuilles(g,p,t,vol,op){const h=hasard(p.graine||3);p.liste.forEach((f,i)=>{const d=i*.055+h()*.05,ch=.46+.12*h(),r0=(h()-.5)*4.2,bal=(h()-.5)*.30,u=borne((t-d)/ch);if(u<=0||(u<1)!==vol)return;
      const e=Math.pow(u,1.7),n=D.persil[f.n%D.persil.length],k=(f.k||1)*mel(1.22,1,e)*mel(1,g.k,.8),l=n.l*k,ht=n.h*k*(1-.35*Math.sin(u*9+i)*(1-u)),[tx,ty]=tourne(g.X+f.x*g.k,g.Y+f.y*g.k,.12,g,!!p.tas),x=tx+bal*(1-e)*Math.cos(u*5),y=ty-Math.min(.95,Math.max(.3,ty-haut+.12))*(1-e),a=(f.r||0)+r0*(1-e)-tour*.85,sx=tx+.012+.10*(1-e),sy=ty+.016+.05*(1-e),w=l*(1.05+.8*(1-e));
      m.employer('ombre',{c:[sx-w/2,sy-w*.36,w,w*.72],h:0,tour:0,t:[.42*e*op,0,0,.15]});m.employer('objet',{tex:m.pret('persil'),c:[x,y,l,ht],r:[Math.cos(a),Math.sin(a),.5,.5],uv:n.uv,t:[1,1,1,op]})})}
  const feuillage=(g,t,vol,op)=>{if(!g.d.persil)return;const s=temps-tPersil,k=persil?1:1-doux(s/.35);if(k<=0)return;for(const p of g.d.persil)feuilles(g,p,persil&&tPersil>g.t0+p.t?s:t-p.t,vol,op*k)};

  /* ── Une image du repas ── */
  function etatDe(g,t){ // place courante, présence, avancement
    const u=elan((t-g.tm)/g.dm);g.k=mel(g.de[0],g.vers[0],u);g.X=mel(g.de[1],g.vers[1],u);g.Y=mel(g.de[2],g.vers[2],u);g.A=mel(g.de[3]||0,g.vers[3]||0,u);g.op=g.entre===null?1:doux((t-g.entre)/.45);
    if(g.sort!==null){const s=borne((t-g.sort)/.36);g.op*=1-doux(s);g.Y-=.10*s*s}
  }
  function fixe(t){ // assiette et tout ce qui est posé
    m.bomber([0,0,1,0]);if(plateau>0)m.employer('assiette',{lum:m.pret('assiette-noire-lum'),grain:m.pret('assiette-noire-grain'),c:D.assiette.c,tour,op:plateau});
    for(const g of mets){if(g.t0===null||g.op<=0)continue;const u=t-g.t0,f=g.net?1:g.passage?0:doux((u-g.duree)/.36);
      if(g.d.dessus&&f>0)for(const c of g.d.complet){bomber(g,!!c.tas);virer(g);for(const [niv,o,dx,dy] of OMBRES)m.employer('silhouette',{tex:m.pret(c.img),c:poseM(g,c.c),uv:miroir(g,[0,0,1,1]),mir:g.miroir?-1:1,h:.03,tour,niv,op:o*f*g.op,dec:[dx,dy]});virer(null)}
      m.bomber([0,0,1,0]);if(f<1)for(const E of g.d.etapes){if(E.type==='grains')rizDessous(g,E,u-E.t,g.op);else if(E.type==='pieces')morceauxDessous(g,E,u-E.t,g.op);else nappeDessous(g,E,u-E.t,g.op)}
      const photo=g.d.complet.filter(c=>!c.tas).pop();if(f>0)for(const c of g.d.complet){if(f<1&&!c.tas&&c!==photo)continue; // sauce seule : utile quand tout est posé, elle voilerait les morceaux pendant le fondu
        if(c.tas){piedDe(g,f*g.op);if(f<1)for(const E of g.d.etapes)if(E.type==='grains')rizDessous(g,E,u-E.t,g.op,true)} // pendant le fondu, la sauce ne passe jamais devant le riz
        const b=bomber(g,!!c.tas);virer(g);m.employer('calque',{tex:m.pret(c.img),c:poseM(g,c.c),uv:miroir(g,[0,0,1,1]),h:.08,tour,av:1,op:f*g.op,eclat:b?eclat(g):null});virer(null)}m.bomber([0,0,1,0]);
      feuillage(g,g.net&&!(tPersil>g.t0)?99:u,false,g.op)}
  }
  function envol(t){for(const g of mets){if(g.t0===null||g.op<=0)continue;const u=t-g.t0;m.bomber([0,0,1,0]);
      if(!g.net&&u<g.duree+.4)for(const E of g.d.etapes){if(E.type==='grains')rizVol(g,E,u-E.t,g.op);else if(E.type==='pieces')morceauxVol(g,E,u-E.t,g.op);else nappeVol(g,E,u-E.t,g.op)}
      feuillage(g,g.net&&!(tPersil>g.t0)?99:u,true,g.op)}}
  function vapeur(t){if(!gl||plateau<.02)return false;let vu=false;m.bomber([0,0,1,0]);for(const g of mets){if(!g.d.vapeur||g.t0===null)continue;const u=t-g.t0;g.d.vapeur.forEach((v,i)=>{const f=v[4]*doux((u-(g.net?-9:v[6]??g.duree*.6))/1.1)*g.op*plateau;if(f<=0)return;vu=true;const [x,y]=tour?plan(g.X+(v[0]+v[2]/2)*g.k,g.Y+.05,.1,tour):[g.X+(v[0]+v[2]/2)*g.k,g.Y+.05],l=v[2]*mel(1,g.k,.7),h=v[3]*mel(1,g.k,.5);
      m.employer('vapeur',{c:[x-l/2,y-h,l,h],h:0,tour:0,tps:t*.9+v[5]*3,force:f*mel(.8,1,borne(g.k)),graine:v[5]})})}return vu}
  const finDe=g=>g.net?-9:g.t0+g.duree+.4+(g.d.persil?.6:0);
  function anime(t){return tours.length>0||glisse.vise!==null||!!glisse.v||glisse.tenu||temps-tPersil<1.8||mets.some(g=>g.sort!==null||(g.entre!==null&&t<g.entre+.5)||t<g.tm+g.dm||(g.t0!==null&&t<Math.max(finDe(g),g.t0+(g.d.fin||0))))}
  function dessiner(){tour=glisse.a;for(const T of tours)tour+=T.n*TAU*elan((temps-T.t)/T.d);tour%=TAU;if(Math.abs(tour)<1e-5)tour=0;if(!gl)tour=0;mets.forEach(g=>etatDe(g,temps))}
  let tVapeur=0;
  function image(){ // rend l'image si nécessaire ; renvoie vrai si la scène vit encore
    dessiner();const vit=anime(temps);
    if(vit||demande){if(!m.libre()){if(m.epuise)panne();return true}m.vider();fixe(temps);m.calquer(true);envol(temps);m.calquer(false);vapeur(temps);m.rendu();fige=false;demande=vit}
    else if(gl){if(temps-tVapeur<.030&&fige)return true;if(!m.libre()){if(m.epuise)panne();return true}if(!fige){m.figer(()=>{m.vider();fixe(temps)});fige=true}m.vider();m.copier();if(!vapeur(temps)&&!mets.length)return false;tVapeur=temps;m.rendu();return true}
    return vit}
  function avancer(dt){temps+=dt*vitesse;
      for(let i=tours.length-1;i>=0;i--)if(temps>=tours[i].t+tours[i].d)tours.splice(i,1);
      for(let i=mets.length-1;i>=0;i--){const g=mets[i];if(g.sort!==null&&temps>g.sort+.38||g.passage&&g.t0!==null&&temps>g.t0+g.duree+.45){mets.splice(i,1);demande=true}}
      if(glisse.vise!==null){const w=7.5,x=glisse.a-glisse.vise,q=Math.exp(-w*dt),b=glisse.v+w*x;glisse.a=glisse.vise+(x+b*dt)*q;glisse.v=(glisse.v-w*b*dt)*q;if(Math.abs(glisse.a-glisse.vise)<.002&&Math.abs(glisse.v)<.01){glisse.a=0;glisse.v=0;glisse.vise=null;demande=true}}
      if(vitesse>1&&!anime(temps))vitesse=1;api.surImage?.()}
  function boucle(n){raf=0;if(mort)return;const dt=Math.min(.05,Math.max(0,(n-derniere)/1000));derniere=n;if(!document.hidden)avancer(dt);if(image()||gl||anime(temps))lancer()}
  const lancer=()=>{if(!raf&&!mort)raf=requestAnimationFrame(n=>{if(!derniere)derniere=n-16;boucle(n)})};
  const reveiller=()=>{demande=true;if(!raf){derniere=0;lancer()}};
  function panne(){if(mort)return;api.fermer();surPanne?.()}

  /* ── Images à charger pour un mets ── */
  const images=(d,complet)=>{const l=new Map();d.complet.forEach(c=>l.set(c.img));if(d.persil)l.set('persil');if(d.tas&&gl)l.set('riz-lum');if(!complet)for(const E of d.etapes){if(E.img)l.set(E.img);if(E.planche)l.set(E.planche);if(E.type==='nappe'){l.set(E.louche);l.set(E.filet);l.set(E.carte,'carte')}}return l};
  const chargerMets=(cle,complet)=>Promise.all([...images(D.mets[cle],complet||!mouvement)].map(([n,t])=>t==='carte'?m.chargerCarte(n):m.charger(n)));
  const assiettePrete=gl?Promise.all([m.charger('assiette-noire-lum'),m.charger('assiette-noire-grain',{net:true})]):m.charger('assiette-noire');
  assiettePrete.then(reveiller,()=>{});
  function servir(liste,{instant=false,fondu=false,tourner=true}={}){ // liste : [{id,cle,k,x,y,miroir,depuis}], du fond vers l'avant
    instant=instant||!mouvement;const vus=new Set(),attentes=[];liste=liste.map(l=>({...l,a:l.a||0}));for(let i=mets.length-1;i>=0;i--){const g=mets[i];if(g.t0===null&&!g.passage&&!liste.some(l=>l.id===g.id&&l.cle===g.cle))mets.splice(i,1)}
    liste.forEach((l,rang)=>{vus.add(l.id);const vers=[l.k,l.x,l.y,l.a];let g=mets.find(q=>q.id===l.id&&q.sort===null&&q.cle===l.cle&&q.miroir===!!l.miroir);
      if(g){g.rang=rang;if(vers.some((v,i)=>Math.abs(v-g.vers[i])>1e-4)){if(instant)Object.assign(g,{de:vers,vers,tm:-9,dm:1});else{etatDe(g,temps);Object.assign(g,{de:[g.k,g.X,g.Y,g.A||0],vers,tm:temps,dm:.85})}}return}
      const d=D.mets[l.cle];g={id:l.id,cle:l.cle,d,miroir:!!l.miroir,rang,vers,de:vers,tm:-9,dm:1,t0:null,sort:null,entre:null,passage:false,net:instant||fondu,op:1,k:l.k,X:l.x,Y:l.y,A:l.a,sx:l.depuis?.[0]??l.x*.4,sy:l.depuis?.[1]??-1.75,n:++numero};
      g.duree=Math.max(...d.etapes.map(E=>E.t+DUREE[E.type](E)));mets.push(g);const k=g.n;
      const prets=chargerMets(l.cle,g.net).catch(()=>chargerMets(l.cle,true).then(()=>{g.net=true})).then(()=>assiettePrete).then(()=>{if(mort||!mets.includes(g)||g.n!==k)return;
        for(const q of mets)if(q!==g&&q.id===g.id&&q.sort===null&&!q.passage)q.sort=instant||q.t0===null?-9:temps+(fondu?.12:.05);if(fondu&&!instant)g.entre=temps;
        g.t0=g.net?-9:temps+(l.retard||0);if(!instant&&tourner&&gl)for(const [a,b] of fondu?[[0,1.25]]:d.tours||[[0,1.5]])tours.push({t:temps+(l.retard||0)+Math.max(a,0),d:b,n:1});reveiller()},()=>{const i=mets.indexOf(g);if(i>-1)mets.splice(i,1)});attentes.push(prets)});
    mets.forEach(g=>{if(!vus.has(g.id)&&g.sort===null&&!g.passage){if(instant||g.t0===null)g.sort=-9;else g.sort=temps}});
    mets.sort((a,b)=>(a.rang-b.rang)||(a.n-b.n));reveiller();return Promise.all(attentes)}
  const api={mets,genre:m.genre,servir,avancer,image,moteur:m,charger:c=>chargerMets(c).catch(()=>{}),reveiller,surImage:null,
    dimension(u,d){echelle=u;const p=Math.min(d||1,2,Math.sqrt(2.6e6/(CADRE.l*CADRE.h*u*u)));m.dimension(CADRE.l*u,CADRE.h*u,p);m.cadrer(-CADRE.x*u,-CADRE.y*u,u);fige=false;demande=true;if(gl||mets.length)image()},
    plafond(y,f=.24,force=1){if(Math.abs(y-haut)<.002&&api.voile===force)return;haut=y;api.voile=force;m.plafonner([y,f,force]);demande=true;if(!raf)lancer()}, // bas du titre, en unités de la scène
    persil(v){if(v===persil)return;persil=v;tPersil=mouvement?temps:-99;reveiller()},
    tournante:gl&&mouvement, // sans carte graphique, l'assiette ne pivote pas au doigt
    tourner(n=1,duree=1.5,retard=0){if(gl&&mouvement){tours.push({t:temps+retard,d:duree,n});reveiller()}},
    saisir(){glisse.tenu=true;glisse.vise=null;glisse.v=0;reveiller()},glisser(a){glisse.a+=a;demande=true},
    lacher(v){glisse.tenu=false;glisse.v=v;const but=glisse.a+v*.34;glisse.vise=Math.round(but/TAU)*TAU;reveiller()},
    assiette(v){plateau=v;reveiller()},accelerer(v){if(anime(temps))vitesse=v},
    finir(){temps+=0;tours.length=0;vitesse=1;Object.assign(glisse,{a:0,v:0,vise:null,tenu:false});for(let i=mets.length-1;i>=0;i--){const g=mets[i];if(g.sort!==null||g.passage)mets.splice(i,1);else{g.entre=null;g.tm=-9;g.de=g.vers;if(g.t0!==null)g.net=true}}tPersil=Math.min(tPersil,temps-9);reveiller()},
    get occupe(){return anime(temps)||mets.some(g=>g.t0===null)},get temps(){return temps},get tour(){return tour},
    encore(id){ // une portion de plus : la même arrivée se rejoue sur ce qui est déjà servi
      if(!mouvement)return;const p=mets.find(q=>q.id===id&&q.sort===null&&!q.passage)||(id==='riz'&&mets.find(q=>q.id==='plat'&&q.sort===null&&q.d.tas));if(!p||p.t0===null)return;const dans=p.id!==id,cle=dans?'riz':p.cle,d=D.mets[cle],R=dans&&p.d.etapes.find(e=>e.type==='grains'),k=dans?p.vers[0]*R.c[2]/D.mets.riz.etapes[0].c[2]:p.vers[0],vers=dans?[k,p.vers[1]+p.d.tas[0]*p.vers[0],p.vers[2]+p.d.tas[1]*p.vers[0],0]:p.vers;
      const g={id:id+'+',cle,d:{...d,persil:null,vapeur:null,dessus:0},miroir:p.miroir,rang:p.rang+.5,vers,de:vers,tm:-9,dm:1,t0:null,sort:null,entre:null,passage:true,net:false,op:1,k:vers[0],X:vers[1],Y:vers[2],A:vers[3]||0,sx:vers[1]*.4,sy:-1.75,n:++numero};g.duree=Math.max(...d.etapes.map(E=>E.t+DUREE[E.type](E)));mets.push(g);mets.sort((a,b)=>(a.rang-b.rang)||(a.n-b.n));
      chargerMets(cle).then(()=>{if(mort||!mets.includes(g))return;g.t0=temps+.05;if(gl)tours.push({t:temps,d:1.4,n:1});reveiller()},()=>{const i=mets.indexOf(g);if(i>-1)mets.splice(i,1)})},
    ancre(id){let g=mets.find(q=>q.id===id&&q.sort===null&&!q.passage);if(!g&&id==='riz'){g=mets.find(q=>q.id==='plat'&&q.sort===null&&q.d.tas);if(!g)return null;const t=g.d.tas;const [x,y]=tourne(g.X+t[0]*g.k,g.Y+t[1]*g.k,.1,g,true);return {x,y,r:t[3]*g.k}}if(!g)return null;const [x,y]=tourne(g.X,g.Y,.1,g,!!g.d.tas&&g.id==='riz');return {x,y,r:(g.d.r||.5)*g.k}},
    sous(x,y){for(let i=mets.length-1;i>=0;i--){const g=mets[i];if(g.sort!==null||g.passage)continue;if(g.d.tas&&g.id==='plat'){const t=tasDe(g);if(Math.hypot(x-t[0],y-t[1])<t[3])return 'riz'}const r=(g.d.r||.5)*g.k;if(Math.hypot(x-g.X,(y-g.Y)/.78)<r)return g.id}return Math.hypot(x,y/.72)<1.02?'assiette':null},
    fermer(){if(mort)return;mort=true;cancelAnimationFrame(raf);m.fermer()}};
  return api;
}
Object.assign(Cuisine,{ouvrir,composer,CADRE});
})();

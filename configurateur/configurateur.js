/* Configurateur culinaire « Composer mon repas » · Resto Afro Halal, Édition Signature.
   Module indépendant : il lit la carte, la langue et le formulaire déjà présents dans signature.html,
   puis ajoute sa propre fenêtre. signature.css et signature.js restent inchangés.
   Retour à la version précédente : retirer de signature.html les deux balises « configurateur/ ». */
(() => {
'use strict';
if(typeof menu==='undefined'||!window.HTMLDialogElement)return;
const IMG=new URL('img/',document.currentScript.src).href, VERSION='?v=20261228';
const un=(s,r=document)=>r.querySelector(s), tous=(s,r=document)=>Array.from(r.querySelectorAll(s));
const borne=(v,a,b)=>Math.max(a,Math.min(b,v)), mel=(a,b,t)=>a+(b-a)*t;

/* ── À COMPLÉTER PAR LE RESTAURANT ────────────────────────────────────────────
   prix : supplément en centimes, une fois confirmé. Tant qu'il vaut null, le site affiche
   « Tarif à confirmer » et n'ajoute rien au total. Aucun montant n'est inventé. */
const ACCOMPAGNEMENTS=[
  {id:'riz',prix:null,noms:['Riz blanc','White rice'],v:'riz'},
  {id:'alloco',prix:null,noms:['Alloco','Alloco (fried plantain)'],v:'alloco'},
  {id:'bobolo',prix:null,noms:['Bobolo','Bobolo'],v:'bobolo'},
  {id:'chikwangue',prix:null,noms:['Chikwangue','Chikwangue'],v:'chikwangue'}
];
const AU_CHOIX_PAR_PLAT=1; // La carte annonce « Accompagnement au choix » : un par plat, et seulement pour les plats.
const MAX=20;
/* Précisions déjà écrites dans la carte. Le client choisit, sinon la demande indique « à préciser ». */
const PRECISIONS={
  dish3:[['Poulet','Chicken'],['Viande','Meat']],
  dish0:[['Thon','Tuna'],['Poulet','Chicken'],['Viande hachée','Minced meat']],
  soda:[['Coca-Cola','Coca-Cola'],['Fanta','Fanta']]
};
/* Visuels détourés. l : largeur en unités de scène (1 = rayon de l'assiette). ax, ay : point de contact.
   cadre : position du plat dans la photo Signature, pour la transition depuis la carte. */
const VISUELS={
  mafe:{r:.8011,l:1.06,ax:.5,ay:.72,cadre:[.1704,.0807,.6399,.9114]},
  'thiep-poisson':{r:.7211,l:1.10,ax:.49,ay:.66,cadre:[.1674,.0929,.6754,.8601]},
  'thiep-viande':{r:.7844,l:1.07,ax:.5,ay:.69,cadre:[.1778,.0688,.6391,.8915]},
  saka:{r:.7867,l:1.07,ax:.5,ay:.69,cadre:[.1763,.0463,.6473,.9048]},
  poulet:{r:.6333,l:1.16,ax:.5,ay:.62,cadre:[.232,.262,.782,.636]},
  pastels:{r:.7456,l:1.10,ax:.5,ay:.62,cadre:[.1868,.1429,.6064,.8042]},
  riz:{r:.7859,l:.60,ax:.5,ay:.76},alloco:{r:.7438,l:.62,ax:.5,ay:.74},
  bobolo:{r:.6594,l:.66,ax:.5,ay:.62},chikwangue:{r:.6781,l:.66,ax:.5,ay:.63},
  bissap:{r:1.3119,l:.40,ax:.5,ay:.87,haut:1},gingembre:{r:1.3595,l:.40,ax:.5,ay:.88,haut:1},
  soda:{r:1.2808,l:.60,ax:.42,ay:.88,haut:1},energie:{r:2.2767,l:.27,ax:.5,ay:.92,haut:1},
  eau:{r:2.9778,l:.235,ax:.5,ay:.94,haut:1},petillante:{r:2.8586,l:.245,ax:.5,ay:.94,haut:1},
  thiakry:{r:1.2,l:.44,ax:.49,ay:.88,haut:1},hamza:{r:1.1914,l:.43,ax:.5,ay:.88,haut:1}
};
const PLATS={dish1:'mafe',dish2:'thiep-poisson',dish3:'thiep-viande',dish4:'saka',hero:'poulet',dish0:'pastels'};
const AUTRES={dish5:'thiakry',dish6:'hamza',dish7:'bissap',dish8:'gingembre',soda:'soda',drinks:'energie'};
const visuelDe=(cle,noms)=>cle==='water'?(/gaz/i.test(noms[0])?'petillante':'eau'):AUTRES[cle]||null;

/* ── Textes français et anglais ─────────────────────────────────────────────── */
const TEXTES={
  composer:['Composer mon repas','Compose my meal'],fermer:['Fermer le configurateur','Close the meal builder'],
  prec:['Plat précédent','Previous dish'],suiv:['Plat suivant','Next dish'],
  reinit:['Réinitialiser la composition','Reset the composition'],reinitCourt:['Réinitialiser','Reset'],
  annuler:['Annuler','Undo'],vide:['Composition réinitialisée.','Composition reset.'],
  acc:['Accompagnements','Sides'],boi:['Boissons','Drinks'],des:['Desserts','Desserts'],
  ajouter:['Ajouter à mon repas','Add to my meal'],repas:['Mon repas','My meal'],replier:['Replier le détail','Collapse details'],
  total:['Total estimatif','Estimated total'],auChoix:['Au choix','Your choice'],aConfirmer:['Tarif à confirmer','Price to be confirmed'],aConfirmerCourt:['À confirmer','To confirm'],
  retirer:['Retirer','Remove'],moins:['Diminuer la quantité','Decrease quantity'],plus:['Augmenter la quantité','Increase quantity'],
  preparer:['Préparer ma demande','Prepare my request'],preparerLong:['Préparer ma demande à emporter','Prepare my takeaway request'],preparerLiv:['Préparer ma demande de livraison','Prepare my delivery request'],
  precision:['à préciser','to be specified'],
  noteBase:['D’après la carte affichée. Prix et portions à confirmer par le restaurant.','Based on the menu shown. Prices and portions to be confirmed by the restaurant.'],
  noteSup:['Accompagnement supplémentaire non compris dans ce total : tarif à confirmer par le restaurant.','Extra side not included in this total: price to be confirmed by the restaurant.'],
  pret:['Votre demande est prête','Your request is ready'],
  pretTexte:['Elle vous attend dans le formulaire : ajoutez la date et vos coordonnées. Rien n’est encore envoyé. Le restaurant doit confirmer la demande et le tarif.','It is waiting in the form: add the date and your contact details. Nothing has been sent yet. The restaurant must confirm the request and the price.'],
  pretLiv:['Elle vous attend dans le formulaire : ajoutez la date, l’adresse et vos coordonnées. Rien n’est encore envoyé. La livraison et le tarif restent à confirmer par le restaurant.','It is waiting in the form: add the date, the address and your contact details. Nothing has been sent yet. Delivery and price remain to be confirmed by the restaurant.'],
  completer:['Compléter ma demande','Complete my request'],modifier:['Modifier mon repas','Edit my meal'],
  maquette:['Maquette Skyvant, non officielle. Visuels d’illustration.','Skyvant mockup, unofficial. Illustrative visuals.'],maquetteCourt:['Maquette Skyvant, non officielle','Skyvant mockup, unofficial'],
  tourner:['Faites glisser l’assiette pour la tourner','Drag the plate to spin it'],
  bloc:['Repas composé','Composed meal'],blocTotal:['Total estimatif','Estimated total'],blocFin:['à confirmer','to be confirmed'],
  adresse:['Adresse de livraison :','Delivery address:'],
  joint:['Repas composé joint à la demande','Composed meal attached to the request'],
  invite:['Touchez un accompagnement, une boisson ou un dessert : il rejoint votre table.','Tap a side, a drink or a dessert and it joins your table.'],
  devise:['Le feu, les saveurs, le plaisir de partager.','The fire, the flavours, the joy of sharing.']
};
const L=()=>document.documentElement.lang==='en'?1:0;
const tx=c=>TEXTES[c][L()];
const euro=c=>new Intl.NumberFormat(L()?'en-IE':'fr-FR',{style:'currency',currency:'EUR'}).format(c/100);

/* ── Données : la carte du site reste la seule source des noms et des prix ──── */
const plats=tous('#dish-selector img').map(i=>(i.getAttribute('src').match(/sig-photo-(\w+)\./)||[])[1]).filter(c=>PLATS[c]).map(cle=>{
  const cat=menu.findIndex(l=>l.some(p=>p[0]===cle)), a=menu[cat].find(p=>p[0]===cle);
  return {id:cle,cle,prix:a[1],noms:a[2],copie:a[3],v:PLATS[cle],plat:cat===1,photo:'sig-photo-'+cle+'.jpg'};
});
if(!plats.length)return;
const rayon=(liste,prefixe)=>liste.map(([cle,prix,noms,copie],i)=>({id:prefixe+i,cle,prix,noms,copie,v:visuelDe(cle,noms),secours:images[cle]}));
const GROUPES=[
  {id:'acc',articles:ACCOMPAGNEMENTS.map(a=>({...a,cle:a.id,acc:true}))},
  {id:'boi',articles:rayon(menu[3],'b')},
  {id:'des',articles:rayon(menu[2],'d')}
];
const ARTICLES=new Map(GROUPES.flatMap(g=>g.articles.map(a=>[a.id,Object.assign(a,{groupe:g.id})])));
const source=a=>a.v?IMG+a.v+'.webp'+VERSION:a.secours;

/* ── État et calculs ─────────────────────────────────────────────────────────── */
const etat={plat:0,qte:1,lignes:new Map(),precisions:{}};
let onglet=0, transmis=null; // transmis : lignes écrites par le configurateur dans le formulaire
const platActif=()=>plats[etat.plat];
const nombre=()=>etat.qte+Array.from(etat.lignes.values()).reduce((n,q)=>n+q,0);
function repartition(){ // accompagnements « au choix » dans l'ordre d'ajout, puis suppléments
  let reste=platActif().plat?etat.qte*AU_CHOIX_PAR_PLAT:0; const r=new Map();
  etat.lignes.forEach((n,id)=>{const a=ARTICLES.get(id);if(!a.acc)return;const c=Math.min(n,reste);reste-=c;r.set(id,{choix:c,sup:n-c})});
  return r;
}
function calcul(){
  const r=repartition(); let total=platActif().prix*etat.qte, incertain=false;
  etat.lignes.forEach((n,id)=>{
    const a=ARTICLES.get(id);
    if(!a.acc)total+=a.prix*n;
    else if(r.get(id).sup){if(a.prix===null)incertain=true;else total+=a.prix*r.get(id).sup}
  });
  return {total,incertain,r};
}
const precision=a=>{const p=PRECISIONS[a.cle];if(!p)return '';const i=etat.precisions[a.id];return i===undefined?tx('precision'):p[i][L()]};

/* ── Fenêtre ─────────────────────────────────────────────────────────────────── */
const ico=(d,plus='')=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/>'+plus+'</svg>';
const I={croix:'M5 5l14 14M19 5 5 19',retour:'M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5',gauche:'M15 5l-7 7 7 7',droite:'M9 5l7 7-7 7',bas:'M5 9l7 7 7-7',plus:'M12 5v14M5 12h14',moins:'M5 12h14',coche:'M5 12.5l4.6 4.6L19 7.6'};
const D=document.createElement('dialog');
D.id='composeur';D.className='cp';D.setAttribute('aria-labelledby','cp-sur cp-titre');
D.innerHTML=`
<div class="cp-fond"></div><div class="cp-decor" aria-hidden="true"><img class="cp-table" alt=""><div class="cp-plateau"><img alt=""><canvas></canvas></div></div>
<div class="cp-prise"></div><div class="cp-objets" aria-hidden="true"></div>
<div class="cp-boites" aria-hidden="true"><img class="cp-b" data-b="fond" alt=""><div class="cp-couv" data-b="dedans"><span class="cp-mot" data-t="devise"></span></div><div class="cp-couv" data-b="dessus"></div><div class="cp-couv" data-b="pli"></div><img class="cp-b" data-b="avant" alt=""><img class="cp-b" data-b="ferme" alt=""><div class="cp-sceau" data-b="sceau"><svg viewBox="0 0 100 100" fill="none" stroke="#6d4413" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="50" cy="50" r="42" stroke-width="1.6"/><circle cx="50" cy="50" r="37.5" stroke-width=".9"/><path stroke-width="2.6" d="M21 47l9.7-9 9.6 9 9.7-9 9.7 9 9.6-9 9.7 9M21 58l9.7-9 9.6 9 9.7-9 9.7 9 9.6-9 9.7 9"/><path fill="#6d4413" stroke="none" d="M50 18l4 6-4 6-4-6zM50 70l4 6-4 6-4-6z"/></svg></div></div>
<canvas class="cp-or" aria-hidden="true"></canvas><div class="cp-carte" aria-hidden="true"><img alt=""></div>
<header class="cp-tete"><button type="button" class="cp-rd cp-fermer" data-a="fermer">${ico(I.croix)}</button>
<div class="cp-nom cp-nt"><p class="cp-sur" id="cp-sur" data-t="composer"></p><h2 id="cp-titre" tabindex="-1"></h2><div class="cp-pr"><button type="button" class="cp-fl" data-a="prec">${ico(I.gauche)}</button><p class="cp-prix"></p><button type="button" class="cp-fl" data-a="suiv">${ico(I.droite)}</button></div></div>
<button type="button" class="cp-rd" data-a="reinit">${ico(I.retour)}</button></header>
<p class="cp-astuce" aria-hidden="true"><span data-t="tourner"></span></p>
<section class="cp-fiche"><div class="cp-onglets" role="tablist"></div><div class="cp-rail" id="cp-rail" role="tabpanel"></div>
<div class="cp-bas"><button type="button" class="cp-voir" data-a="voir" aria-expanded="false" aria-controls="cp-panneau"><span><span data-t="repas"></span> <i class="cp-nb"></i>${ico(I.bas)}</span><b class="cp-somme"></b></button><button type="button" class="btn cp-go" data-a="preparer"><span data-t="preparer"></span></button></div><p class="cp-mention" data-t="maquetteCourt"></p></section>
<aside class="cp-panneau" id="cp-panneau" aria-labelledby="cp-pt"><div class="cp-ph"><h3 id="cp-pt" data-t="repas"></h3><i class="cp-nb"></i><button type="button" class="cp-rd" data-a="voir">${ico(I.bas)}</button></div><ul class="cp-lignes"></ul><p class="cp-vide" data-t="invite"></p>
<div class="cp-pied"><div class="cp-tot"><span data-t="total"></span><b class="cp-somme"></b></div><p class="cp-note"></p><button type="button" class="btn cp-go" data-a="preparer"><span data-t="preparerLong"></span></button><p class="cp-mini"><button type="button" class="cp-lien" data-a="reinit" data-t="reinitCourt"></button><span data-t="maquette"></span></p></div></aside>
<section class="cp-pret" aria-labelledby="cp-pr" hidden><svg class="cp-coche" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M19 33.5l9 9 18-20"/></svg><h3 id="cp-pr" tabindex="-1" data-t="pret"></h3><p class="cp-resume"></p><p class="cp-ptx" data-t="pretTexte"></p><div class="cp-pb"><button type="button" class="btn" data-a="completer"><span data-t="completer"></span></button><button type="button" class="cp-lien" data-a="modifier" data-t="modifier"></button></div><p class="cp-mention" data-t="maquetteCourt"></p></section>
<div class="cp-avis" hidden><span></span><div class="cp-pc" role="group" hidden></div><button type="button" class="cp-lien" data-a="annuler" data-t="annuler"></button></div>
<p class="cp-sr" role="status"></p>`;
document.body.append(D);
const E={};['fond','decor','table','plateau','prise','objets','boites','or','carte','tete','nom','astuce','fiche','onglets','rail','bas','voir','panneau','lignes','note','pret','resume','avis','sr'].forEach(k=>E[k]=un('.cp-'+k,D));
const calme=matchMedia('(prefers-reduced-motion: reduce)');
const anime=()=>!!window.gsap&&!calme.matches;
const forme=()=>matchMedia('(orientation:landscape) and (min-width:560px) and (max-height:560px)').matches?'paysage':innerWidth>=1000?'bureau':innerWidth>=700?'tablette':'mobile';
const large=()=>['bureau','paysage'].includes(forme());
const cote=()=>['bureau','tablette'].includes(forme()); // panneau de composition toujours visible
const dire=t=>{E.sr.textContent='';requestAnimationFrame(()=>E.sr.textContent=t)};

/* ── Caméra : une seule projection en perspective pour l'assiette, les plats, les ombres et la boîte.
   x vers la droite, y vers le haut, z vers le client ; 46° de plongée, comme sur les photos Signature. ── */
const S46=Math.sin(46*Math.PI/180), C46=Math.cos(46*Math.PI/180), DIST=8;
const cam={u:160,x:0,y:0}; let U0=160, taille={w:0,h:0}, etendue={haut:.98,dx:0};
function projeter(x,y,z){const s=DIST/(DIST-y*S46-z*C46);return {x:cam.x+x*s*cam.u,y:cam.y-(y*C46-z*S46)*s*cam.u,s}}
function depuisEcran(o,g,h,l,z=1.3){ // point de la scène qui place le visuel au pixel près, pour partir d'une photo ou d'une vignette
  const v=o.v,px=g+v.ax*l,py=h+v.ay*l*v.r;let y=0,s=1;
  for(let i=0;i<6;i++){s=DIST/(DIST-y*S46-z*C46);y=((cam.y-py)/(s*cam.u)+z*S46)/C46}
  const x=(px-cam.x)/(s*cam.u);return {x,y:y-sol(o,x,z),z,k:l/(v.l*cam.u*s)};
}
function homographie(l,h,p){ // rectangle l×h vers quadrilatère p, en matrix3d : aucun contexte 3D imbriqué, donc même rendu partout
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=p,a1=x1-x2,a2=x3-x2,sx=x0-x1+x2-x3,b1=y1-y2,b2=y3-y2,sy=y0-y1+y2-y3;
  const d=a1*b2-a2*b1||1e-9,g=(sx*b2-a2*sy)/d,k=(a1*sy-sx*b1)/d;
  return 'matrix3d('+[(x1-x0+g*x1)/l,(y1-y0+g*y1)/l,0,g/l,(x3-x0+k*x3)/h,(y3-y0+k*y3)/h,0,k/h,0,0,1,0,x0,y0,0,1].map(n=>n.toFixed(9)).join(',')+')';
}
function zone(mode){ // espace libre pour la composition, selon l'écran et l'étape
  const r=D.getBoundingClientRect(),w=r.width,h=r.height,t=E.tete.offsetHeight||84,f=forme(),l=large();taille={w,h};
  if(mode==='ouverte')return {x:0,y:h*.02,w,h:h*.95,dx:f==='mobile'?1.19:1.5,haut:f==='mobile'?2.30:2.66,bas:1.08};
  if(mode==='boite'){const p=E.pret;return l?{x:0,y:h*.03,w:w-p.offsetWidth-(f==='bureau'?32:16),h:h*.94,dx:1.36,haut:1.02,bas:1.12}:{x:0,y:f==='mobile'?26:54,w,h:h-p.offsetHeight-(f==='mobile'?44:84),dx:f==='mobile'?([...etat.lignes.keys()].some(i=>ARTICLES.get(i).groupe==='boi')?1.22:1.15):1.4,haut:.94,bas:1.12}}
  const {haut}=etendue, plein=d=>Math.max(d,etendue.dx); // la caméra recule juste assez pour cadrer verres, bouteilles et coupes
  if(f==='bureau')return {x:0,y:t,w:w-E.panneau.offsetWidth-16,h:h-t-E.fiche.offsetHeight,dx:plein(1.3),haut,bas:.90};
  if(f==='paysage'){const enc=Math.max(0,(parseFloat(getComputedStyle(E.tete).paddingLeft)||12)-12);return {x:enc*.8,y:t*.90,w:w-E.fiche.offsetWidth-enc*.8,h:h-t*.90,dx:plein(1.1),haut,bas:.93}} // l'encoche de l'iPhone reste libre
  return {x:0,y:t,w,h:h-t-E.fiche.offsetHeight,dx:plein(f==='mobile'?1.07:1.5),haut,bas:.95};
}
function mesurerEtendue(cible){
  let haut=.98,dx=0;
  cible.forEach((c,id)=>{const v=objets.get(id)?.v;if(!v)return;const s=DIST/(DIST-c.z*C46),l=v.l*c.k*s,X=c.x*s;haut=Math.max(haut,v.ay*l*v.r-c.z*S46*s+.05);dx=Math.max(dx,v.ax*l-X+.04,X+(1-v.ax)*l+.04)});
  etendue={haut,dx};
}
function cadrer(mode){const z=zone(mode),u=Math.min(z.w/(2*z.dx),z.h/(z.haut+z.bas),z.bas*400),reste=Math.max(0,z.h-(z.haut+z.bas)*u);return {u,x:z.x+z.w/2,y:z.y+z.haut*u+reste*.5}}

/* ── Objets de la scène ──────────────────────────────────────────────────────── */
const objets=new Map(); let tour=0;
const plateau={dy:0,k:1,o:1}, boite={y:0,k:1,a:106,f:24,o:0,ferme:0,sceau:0,sk:1,saut:0,clos:0};
function creerObjet(id,a,groupe){
  const v=a.v?VISUELS[a.v]:{r:1,l:.42,ax:.5,ay:.8,haut:1}, el=document.createElement('div'), om=document.createElement('i');
  el.className='cp-obj'+(a.v?'':' cp-photo');om.className='cp-ombre';
  const im=new Image();im.alt='';im.decoding='async';im.draggable=false;im.onload=()=>el.classList.add('ok');im.onerror=()=>el.classList.add('cp-absent');im.src=source(a);if(im.complete&&im.naturalWidth)el.classList.add('ok');
  const nb=document.createElement('b');nb.className='cp-x';el.append(im,nb);el.dataset.id=id;
  if(groupe==='plat'&&a.cle!=='dish0'){const f=document.createElement('span');f.className='cp-vapeur';f.innerHTML='<i></i><i></i><i></i>';el.append(f)}
  el.style.aspectRatio='1 / '+v.r;E.objets.append(om,el);
  const o={id,a,v,el,om,nb,im,groupe,surPlateau:groupe==='plat'||groupe==='acc',p:{x:0,y:0,z:0,k:1,o:1,r:0,sq:0},vol:0,zi:0};
  return o;
}
function detruire(o){o.el.remove();o.om.remove()}
function sol(o,x,z){return o.surPlateau?Math.max(.03,.03+borne((Math.hypot(x,z)-.6)/.12,0,1)*.055):0}
function poser(o){
  const p=o.p;let x=p.x,z=p.z;
  if(o.surPlateau&&!o.vol&&tour){const c=Math.cos(tour),s=Math.sin(tour);x=p.x*c+p.z*s;z=-p.x*s+p.z*c}
  const h=sol(o,x,z), q=projeter(x,p.y+h,z), e=p.k*q.s*cam.u/U0;
  o.el.style.transform=`translate3d(${q.x.toFixed(2)}px,${(q.y+plateau.dy*(o.surPlateau&&!o.vol?1:0)).toFixed(2)}px,0) rotate(${p.r.toFixed(2)}deg) scale(${(e*(1+p.sq*.06)).toFixed(4)},${(e*(1-p.sq*.09)).toFixed(4)}) translate(${-o.v.ax*100}%,${-o.v.ay*100}%)`;
  o.el.style.opacity=p.o;
  const zi=o.vol?400:o.dansBoite?o.dansBoite:20+Math.round((z+2)*22);if(zi!==o.zi){o.zi=zi;o.el.style.zIndex=zi;o.om.style.zIndex=o.dansBoite?(o.dansBoite>175?178:96):''}
  // Ombre portée : la lumière vient d'en haut à gauche. Plus l'objet monte, plus l'ombre s'éloigne, s'élargit et pâlit.
  const H=(o.v.haut?o.v.l*o.v.r*.62:o.v.l*(o.v.ay>.68?.34:.16))*p.k,g=projeter(x+H*.36+p.y*.42,h,z+H*(o.v.haut?.22:.16)+p.y*.24),om=p.k*g.s*cam.u/U0*(1+p.y*.4);
  const la=o.v.haut?.62+H*.62/(o.v.l*p.k):1.03,ha=o.v.haut?.50:.75;
  o.om.style.transform=`translate3d(${g.x.toFixed(2)}px,${(g.y+plateau.dy*(o.surPlateau&&!o.vol?1:0)).toFixed(2)}px,0) rotate(${o.v.haut?24:5}deg) scale(${(om*la).toFixed(4)},${(om*ha).toFixed(4)}) translate(-50%,-50%)`;
  o.om.style.opacity=(borne(1-p.y*.62,0,1)*p.o*(o.sansOmbre?0:1)).toFixed(3);
}
const RENDUS={table:[5.2,3.744,.5,.45139],plateau:[2.36,2.0292,.5,.5],fond:[2.9,2.9,.5,.52],avant:[2.9,2.9,.5,.52],ferme:[2.9,2.9,.5,.52]}; // largeur, hauteur, origine
function poserDecor(){
  const e=cam.u/U0,t=RENDUS.table;
  E.table.style.transform=`translate3d(${cam.x.toFixed(2)}px,${cam.y.toFixed(2)}px,0) scale(${e.toFixed(4)}) translate(${-t[2]*100}%,${-t[3]*100}%)`;
  E.plateau.style.transform=`translate3d(${cam.x.toFixed(2)}px,${(cam.y+plateau.dy).toFixed(2)}px,0) scale(${(e*plateau.k).toFixed(4)}) translate(-50%,-50%)`;
  E.plateau.style.opacity=plateau.o;
}
/* Boîte kraft : le fond et la façade sont deux images ; le couvercle est projeté à chaque instant selon son angle. */
const B={w:.93,d:.73,h:.43,t:.02,D:1.464,lac:13*Math.PI/180,pli:.34};
const pB=(x,y,z)=>{const c=Math.cos(B.lac),s=Math.sin(B.lac),k=boite.k,q=projeter((x*c+z*s)*k,(y+boite.y)*k,(-x*s+z*c)*k);return [q.x,q.y+boite.saut]};
const pieces={};tous('[data-b]',D).forEach(e=>pieces[e.dataset.b]=e);
function poserBoite(){
  const vis=boite.o>.001;E.boites.style.display=vis?'':'none';if(!vis)return;
  const e=cam.u/U0*boite.k;
  for(const n of ['fond','avant','ferme']){const r=RENDUS[n];pieces[n].style.transform=`translate3d(${(cam.x).toFixed(2)}px,${(cam.y-(boite.y*C46)*cam.u+boite.saut).toFixed(2)}px,0) scale(${e.toFixed(4)}) translate(${-r[2]*100}%,${-r[3]*100}%)`}
  const a=boite.a*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),nz=-sa,ny=ca; // normale extérieure du couvercle
  const bord=(d,ep)=>[B.h+d*sa+ep*ny,-B.d+d*ca+ep*nz],coin=(x,d,ep)=>{const [y,z]=bord(d,ep);return pB(x,y,z)};
  const face=(el,ep)=>{el.style.transform=homographie(el.offsetWidth,el.offsetHeight,[coin(-B.w,0,ep),coin(B.w,0,ep),coin(B.w,B.D,ep),coin(-B.w,B.D,ep)])};
  const A=coin(-B.w,0,0),Bq=coin(B.w,0,0),C=coin(B.w,B.D,0),dehors=(Bq[0]-A[0])*(C[1]-A[1])-(Bq[1]-A[1])*(C[0]-A[0])>0; // sens de parcours : face extérieure visible ?
  pieces.dedans.style.transform=homographie(pieces.dedans.offsetWidth,pieces.dedans.offsetHeight,[coin(-B.w,B.D,0),coin(B.w,B.D,0),coin(B.w,0,0),coin(-B.w,0,0)]);face(pieces.dessus,B.t);
  pieces.dedans.style.visibility=dehors?'hidden':'';pieces.dessus.style.visibility=dehors?'':'hidden';
  const ombre=borne(Math.sin(borne((boite.a)/106,0,1)*Math.PI),0,1)*.5;pieces.dedans.style.setProperty('--n',ombre);pieces.dessus.style.setProperty('--n',ombre*.9);
  // À l'ouverture, le couvercle reste derrière les plats en suspension ; à la fermeture, il passe devant.
  const zc=boite.clos?(boite.a>62?88:160):95;pieces.dedans.style.zIndex=pieces.dessus.style.zIndex=zc;
  // Languette avant : prolonge le couvercle puis se glisse derrière la façade.
  const [y0,z0]=bord(B.D,B.t/2),af=a-boite.f*Math.PI/180,y1=y0+B.pli*Math.sin(af),z1=z0+B.pli*Math.cos(af),l=B.w-.05;
  pieces.pli.style.transform=homographie(pieces.pli.offsetWidth,pieces.pli.offsetHeight,[pB(-l,y0,z0),pB(l,y0,z0),pB(l,y1,z1),pB(-l,y1,z1)]);
  pieces.pli.style.zIndex=boite.clos?(boite.a>62?87:148):94;pieces.pli.style.visibility=boite.a<1?'hidden':'';
  const ouvert=1-boite.ferme;pieces.fond.style.opacity=boite.o*(boite.ferme>.98?0:1);pieces.avant.style.opacity=boite.o*(boite.ferme>.98?0:1);
  pieces.dedans.style.opacity=pieces.dessus.style.opacity=pieces.pli.style.opacity=boite.o*(ouvert>.02?1:0);pieces.ferme.style.opacity=boite.o*boite.ferme;
  // Sceau doré : un disque posé sur le couvercle, près du bord avant.
  const m=.135*boite.sk,h=B.h+B.t+.004+(boite.sk-1)*.6,zs=B.d-.19;
  pieces.sceau.style.transform=homographie(pieces.sceau.offsetWidth,pieces.sceau.offsetHeight,[pB(-m,h,zs-m),pB(m,h,zs-m),pB(m,h,zs+m),pB(-m,h,zs+m)]);pieces.sceau.style.opacity=boite.sceau;
}
const toutPoser=()=>{poserDecor();objets.forEach(poser);fantomes.forEach(poser);poserBoite();relief?.dessiner()};
const fantomes=new Set();
function mesurer(){ // tailles de base en pixels réels, puis tout passe par des transformations
  const c=cadrer(modeCadre);U0=c.u;Object.assign(cam,c);D.style.setProperty('--fiche',(large()&&forme()==='paysage'?0:E.fiche.offsetHeight)+'px');
  const dim=(el,r)=>{el.style.width=r[0]*U0+'px';el.style.height=r[1]*U0+'px'};
  dim(E.table,RENDUS.table);dim(E.plateau,RENDUS.plateau);['fond','avant','ferme'].forEach(n=>dim(pieces[n],RENDUS[n]));
  dim(pieces.dedans,[1.86,1.464]);dim(pieces.dessus,[1.86,1.464]);dim(pieces.pli,[1.76,.34]);dim(pieces.sceau,[.36,.36]);
  pieces.dedans.style.fontSize=.20*U0+'px';[...objets.values(),...fantomes].forEach(dimObjet);
  const d=Math.min(devicePixelRatio||1,2);E.or.width=taille.w*d;E.or.height=taille.h*d;
}
function dimObjet(o){o.el.style.width=o.v.l*U0+'px';o.om.style.width=o.om.style.height=o.v.l*U0+'px'}
let modeCadre='composer', relief=null;

/* ── Placement : l'assiette se réorganise à chaque ajout ─────────────────────── */
const PLACES={
  plat:[[0,.03,1.24],[.15,-.13,1.06],[0,-.20,1.0],[.02,-.14,.95],[0,-.06,.88]],
  acc:[[],[[-.50,.42,1.04]],[[-.51,.45,1],[.51,.45,1]],[[-.54,.43,.94],[.54,.43,.94],[-.60,-.40,.88]],[[-.55,.44,.92],[.55,.44,.92],[-.64,-.36,.86],[.64,-.36,.86]]]
};
function arc(n,de,a){return Array.from({length:n},(_,i)=>(n===1?mel(de,a,.32):mel(de,a,i/(n-1)))*Math.PI/180)}
function placer(anim=true,sauf=null){
  const lignes=Array.from(etat.lignes.keys()),acc=lignes.filter(i=>ARTICLES.get(i).acc),boi=lignes.filter(i=>ARTICLES.get(i).groupe==='boi'),des=lignes.filter(i=>ARTICLES.get(i).groupe==='des');
  const cible=new Map(),n=Math.min(acc.length,4),pl=PLACES.plat[n],serre=forme()==='mobile';
  cible.set('plat',{x:pl[0],z:pl[1],k:pl[2]});
  acc.forEach((id,i)=>{const s=PLACES.acc[n][i];if(s)cible.set(id,{x:s[0],z:s[1],k:s[2]})});
  // Boissons à droite, desserts à gauche, en arc derrière l'assiette ; deux rangs dès qu'ils sont nombreux.
  const rx=serre?.90:forme()==='paysage'?1.14:1.30,rz=serre?1.13:1.06,dense=boi.length>3,kb=dense?(serre?.84:.92):serre?.96:1.08;
  const table=(ids,de,a,k)=>arc(ids.length,de,a).forEach((t,i)=>{const e=ids.length>3&&i%2?1.26:1;cible.set(ids[i],{x:rx*(e>1?1.02:1)*Math.cos(t),z:rz*e*Math.sin(t),k})});
  const deux=boi.length===2;table(boi,serre?(dense?-34:deux?-34:-44):-6,serre?(deux?-72:-92):-62,kb); // deux boissons restent côté droit, le titre respire
  table(des,serre?-138:-176,serre?-114:-136,serre?.98:1.1);
  mesurerEtendue(cible);const c=cadrer(modeCadre);
  if(!anim||!anime()){Object.assign(cam,c);toutPoser()}
  else if(Math.abs(c.u-cam.u)>.5||Math.abs(c.x-cam.x)>.5||Math.abs(c.y-cam.y)>.5){gsap.killTweensOf(cam);gsap.to(cam,{...c,duration:.8,ease:'power2.inOut',onUpdate:toutPoser})}
  cible.forEach((c,id)=>{
    const o=objets.get(id);if(!o)return;o.cible=c;if(o===sauf||o.vol)return;
    if(anim&&anime())gsap.to(o.p,{x:c.x,z:c.z,k:c.k,y:0,r:0,o:1,duration:.72,ease:'back.out(1.25)',overwrite:'auto',onUpdate:poser,onUpdateParams:[o]});
    else{Object.assign(o.p,{x:c.x,z:c.z,k:c.k,y:0,r:0,o:1,sq:0});poser(o)}
  });
}
function choc(force=1){ // l'assiette encaisse l'arrivée d'un plat
  if(!anime())return;gsap.killTweensOf(plateau,'dy');
  gsap.timeline({onUpdate:toutPoser}).to(plateau,{dy:3.2*force,duration:.07,ease:'power2.out'}).to(plateau,{dy:0,duration:.5,ease:'elastic.out(1.1,.42)'});
}
function voler(o,depuis,fin){ // de la vignette vers la table : montée ample, chute, rebond amorti
  const c=o.cible,p=o.p,dep=depuisEcran(o,depuis.left,depuis.top,depuis.width),surf=o.surPlateau;
  o.vol=1;let x=c.x,z=c.z;if(surf&&tour){const co=Math.cos(tour),s=Math.sin(tour);x=c.x*co+c.z*s;z=-c.x*s+c.z*co}
  Object.assign(p,dep,{r:0,o:1,sq:0});dimObjet(o);poser(o);
  const h=o.v.haut?.62:.78,maj=()=>poser(o);
  const t=o.fil=gsap.timeline({onUpdate:maj});
  t.to(p,{x,z,duration:.80,ease:'sine.inOut'},0).to(p,{y:h,duration:.50,ease:'power2.out'},0).to(p,{k:c.k*1.13,duration:.46,ease:'power1.inOut'},0).to(p,{r:-8,duration:.17,ease:'sine.out'},0).to(p,{r:3.5,duration:.33,ease:'sine.inOut'},.17)
   .to(p,{y:0,duration:.30,ease:'power2.in'},.50).to(p,{k:c.k,duration:.32,ease:'power1.in'},.48).to(p,{r:0,duration:.28,ease:'sine.in'},.5)
   .add(()=>{o.vol=0;if(surf){p.x=c.x;p.z=c.z}choc(surf?1:.35);poussiere(o,surf?9:6);fin?.();if(o.cible!==c)placer(true)},.80)
   .to(p,{sq:1,duration:.07,ease:'power2.out'},.80).to(p,{sq:0,duration:.55,ease:'elastic.out(1.2,.38)'},.87);
  return t;
}

/* ── Ajouts, retraits, quantités ─────────────────────────────────────────────── */
const vignette=id=>un('.cp-case[data-id="'+id+'"] img',E.rail);
function cadreImage(im,v){const r=im.getBoundingClientRect(),w=Math.min(r.width,r.height/v.r);return {left:r.left+(r.width-w)/2,top:r.top+(r.height-w*v.r)/2,width:w}} // l'image est centrée dans une miniature carrée
function visible(el){if(!el)return false;const r=el.getBoundingClientRect(),d=D.getBoundingClientRect();return r.width>4&&r.right>d.left+4&&r.left<d.right-4&&r.bottom>0&&r.top<d.bottom}
function ajouter(id){
  const a=ARTICLES.get(id),n=etat.lignes.get(id)||0;
  if(n>=MAX)return;
  etat.lignes.set(id,n+1);
  const im=vignette(id),r=visible(im)&&im.complete&&im.naturalWidth?cadreImage(im,a.v?VISUELS[a.v]:{r:1}):null;
  if(!n){
    const o=creerObjet(id,a,a.groupe);if(r)o.el.classList.add('ok');objets.set(id,o);dimObjet(o);placer(true,o);
    if(anime()&&r)voler(o,r);
    else{const c=o.cible;Object.assign(o.p,{x:c.x,z:c.z,k:c.k});poser(o);if(anime()){o.p.o=0;gsap.to(o.p,{o:1,duration:.4,onUpdate:poser,onUpdateParams:[o]})}}
  }else if(anime()&&r){ // même article : un double rejoint l'objet déjà posé
    const o=objets.get(id),f=creerObjet(id,a,a.groupe);f.el.classList.add('ok');f.cible=o.cible;fantomes.add(f);
    voler(f,r,()=>{fantomes.delete(f);detruire(f);if(objets.get(id)===o){gsap.fromTo(o.p,{sq:1},{sq:0,duration:.6,ease:'elastic.out(1.2,.38)',onUpdate:poser,onUpdateParams:[o]});compteur(o,true)}});
  }else compteur(objets.get(id));
  maj(a.noms[L()]+' : '+(n+1)+'. '+tx('total')+' '+euro(calcul().total));if(!n)proposer(id);
}
function retirer(id,tout){
  const a=ARTICLES.get(id),n=etat.lignes.get(id)||0;if(!n)return;
  const reste=tout?0:n-1;
  if(reste)etat.lignes.set(id,reste);else{etat.lignes.delete(id);delete etat.precisions[id]}
  const o=objets.get(id);
  if(o&&!reste){objets.delete(id);partir(o);placer(true)}else if(o)compteur(o,true);
  maj(a.noms[L()]+' : '+reste+'. '+tx('total')+' '+euro(calcul().total));
}
function partir(o,retard=0){
  if(!anime()){detruire(o);return}
  o.fil?.kill();gsap.killTweensOf(o.p);if(o.surPlateau&&tour&&!o.vol){const c=Math.cos(tour),s=Math.sin(tour),{x,z}=o.p;o.p.x=x*c+z*s;o.p.z=-x*s+z*c}
  o.vol=1;fantomes.add(o);
  gsap.to(o.p,{y:'+=.55',k:'*=.72',r:-8,o:0,duration:.46,delay:retard,ease:'power2.in',onUpdate:poser,onUpdateParams:[o],onComplete:()=>{fantomes.delete(o);detruire(o)}});
}
function compteur(o,pop){
  if(!o)return;const n=o.id==='plat'?etat.qte:etat.lignes.get(o.id)||0;o.nb.textContent='×'+n;o.nb.classList.toggle('on',n>1);
  if(pop&&anime()&&n>1)gsap.fromTo(o.nb,{scale:1.5},{scale:1,duration:.5,ease:'back.out(3)'});
}
function qtePlat(d){const n=borne(etat.qte+d,1,MAX);if(n===etat.qte)return;etat.qte=n;const o=objets.get('plat');compteur(o,true);if(anime())gsap.fromTo(o.p,{sq:.8},{sq:0,duration:.6,ease:'elastic.out(1.2,.4)',onUpdate:poser,onUpdateParams:[o]});maj(platActif().noms[L()]+' : '+n+'. '+tx('total')+' '+euro(calcul().total))}
let memoire=null,minuterie;
function reinitialiser(){
  if(!etat.lignes.size&&etat.qte===1&&!Object.keys(etat.precisions).length)return;
  memoire={qte:etat.qte,lignes:new Map(etat.lignes),precisions:{...etat.precisions}};
  let i=0;objets.forEach((o,id)=>{if(id==='plat')return;objets.delete(id);partir(o,i++*.05)});
  etat.lignes.clear();etat.qte=1;etat.precisions={};compteur(objets.get('plat'));tournerVers(0);placer(true);maj(tx('vide'));avis(tx('vide'));
}
function avis(t,choix){ // message bref : annuler une remise à zéro, ou préciser un article sans ouvrir le panneau
  const [s,g,a]=E.avis.children;s.textContent=t;g.hidden=!choix;a.hidden=!!choix;if(choix)g.replaceChildren(...choix);
  E.avis.hidden=false;clearTimeout(minuterie);minuterie=setTimeout(()=>{E.avis.hidden=true;if(!choix)memoire=null},choix?9000:7000);
}
function puces(cle,id){return PRECISIONS[cle].map((c,k)=>{const b=document.createElement('button');b.type='button';b.dataset.a='precision';b.dataset.k=k;b.dataset.pour=id;b.textContent=c[L()];b.setAttribute('aria-pressed',String(etat.precisions[id==='plat'?platActif().id:id]===k));return b})}
function proposer(id){ // sur téléphone, le choix « Coca-Cola ou Fanta », « poulet ou viande » est proposé sur place
  const a=id==='plat'?platActif():ARTICLES.get(id);if(cote()||!PRECISIONS[a.cle]||etat.precisions[a.id]!==undefined||!D.open||modeCadre!=='composer')return;
  avis(a.noms[L()]+(L()?':':' :'),puces(a.cle,id));
}
function annuler(){
  if(!memoire)return;Object.assign(etat,{qte:memoire.qte,lignes:new Map(memoire.lignes),precisions:memoire.precisions});memoire=null;E.avis.hidden=true;
  peupler();maj(tx('repas')+'. '+tx('total')+' '+euro(calcul().total));
}
function peupler(){ // reconstruit la scène à partir de l'état, sans vol
  objets.forEach(detruire);objets.clear();fantomes.forEach(detruire);fantomes.clear();
  const p=creerObjet('plat',platActif(),'plat');objets.set('plat',p);
  etat.lignes.forEach((n,id)=>{const a=ARTICLES.get(id);objets.set(id,creerObjet(id,a,a.groupe))});
  objets.forEach(o=>{dimObjet(o);compteur(o)});placer(false);
}

/* Changer de plat : l'assiette tourne, le plat sort d'un côté pendant que le suivant arrive de l'autre. */
let change=null;
function finirChange(){if(change){const c=change;change=null;c.progress(1)}}
function achever(){if(sequence?.isActive())sequence.progress(1);finirChange()} // termine proprement ce qui est en cours
function changer(d){
  if(D.classList.contains('cp-emballage'))return;achever();
  const ancien=objets.get('plat');etat.plat=(etat.plat+d+plats.length)%plats.length;synchroniser();
  const o=creerObjet('plat',platActif(),'plat');objets.set('plat',o);dimObjet(o);compteur(o);
  if(!anime()){detruire(ancien);placer(false);maj(platActif().noms[L()]);return}
  placer(true,o);const c=o.cible;fantomes.add(ancien);gsap.killTweensOf(ancien.p);
  if(tour){const co=Math.cos(tour),s=Math.sin(tour),{x,z}=ancien.p;ancien.p.x=x*co+z*s;ancien.p.z=-x*s+z*co}ancien.vol=0;ancien.surPlateau=false;ancien.sansOmbre=true;
  const depart={t:0},R=2.1,deb=tour;
  Object.assign(o.p,{x:d*R,z:.5,k:c.k*.8,o:0,r:d*7});o.vol=1;poser(o);
  const t=change=gsap.timeline({onComplete(){if(change===t)change=null}});
  t.to(ancien.p,{x:-d*R,z:-.35,k:'*=.72',o:0,r:-d*7,duration:.58,ease:'power2.in',onUpdate:poser,onUpdateParams:[ancien],onComplete:()=>{fantomes.delete(ancien);detruire(ancien)}},0);
  // Un tour complet du plateau : les accompagnements passent derrière puis reviennent exactement à leur place.
  const vise=(Math.round(deb/(2*Math.PI))-d)*2*Math.PI;
  t.to(depart,{t:1,duration:1.3,ease:'power2.inOut',onUpdate(){tour=mel(deb,vise,depart.t);toutPoser()},onComplete(){tour=0;toutPoser()}},0)
    .to(o.p,{x:c.x,z:c.z,k:c.k,o:1,r:0,duration:.80,ease:'power3.out',onUpdate:poser,onUpdateParams:[o]},.34)
    .fromTo(o.p,{y:.36},{y:0,duration:.80,ease:'bounce.out',immediateRender:false},.34).add(()=>{o.vol=0;poser(o);choc(.8);if(o.cible!==c)placer(true)},1.14);
  nomAnime(d);maj(platActif().noms[L()]+', '+euro(platActif().prix));E.avis.hidden=true;proposer('plat');
}
function nomAnime(d){gsap.fromTo('.cp-nt h2,.cp-prix',{x:d*26,opacity:0},{x:0,opacity:1,duration:.5,stagger:.05,delay:.12,ease:'power3.out',clearProps:'transform,opacity'})}
function synchroniser(){const b=tous('#dish-selector button')[etat.plat];if(b&&b.getAttribute('aria-pressed')!=='true')b.click()} // garde le sélecteur Signature aligné

/* Faire tourner l'assiette : le décor revient tous les 10°, l'arrêt se cale donc sur un multiple de 10°. */
const PAS=Math.PI/18;
function tournerVers(v,duree=.8,ease='power3.out'){if(!anime()){tour=v;toutPoser();return}const e={v:tour};gsap.killTweensOf(tourne);Object.assign(tourne,e);gsap.to(tourne,{v,duration:duree,ease,onUpdate(){tour=tourne.v;toutPoser()}})}
const tourne={v:0};
let prise=null;
E.prise.addEventListener('pointerdown',e=>{if(sequence?.isActive()||change)return;prise={x:e.clientX,y:e.clientY,x0:e.clientX,t:performance.now(),v:0,tour,bouge:false};window.gsap?.killTweensOf(tourne);E.prise.setPointerCapture(e.pointerId)});
E.prise.addEventListener('pointermove',e=>{
  if(!prise)return;const dx=e.clientX-prise.x,n=performance.now();if(!prise.bouge&&Math.abs(e.clientX-prise.x0)<6)return;
  if(!prise.bouge){prise.bouge=true;E.astuce.classList.add('vu')}
  const w=dx/(cam.u*.95);prise.v=mel(prise.v,w/Math.max(8,n-prise.t),.5);prise.t=n;prise.x=e.clientX;tour+=w;toutPoser();
});
['pointerup','pointercancel'].forEach(t=>E.prise.addEventListener(t,e=>{
  if(!prise)return;const p=prise;prise=null;
  if(p.bouge){const v=tour+borne(p.v*320,-2.4,2.4);tournerVers(Math.round(v/PAS)*PAS,1.1)}
  else if(t==='pointerup')toucher(e.clientX,e.clientY);
}));
function toucher(x,y){ // toucher un plat posé : aperçu en grand ou ligne correspondante du panneau
  const c=[...objets.values()].filter(o=>{const r=o.el.getBoundingClientRect();return x>r.left+r.width*.08&&x<r.right-r.width*.08&&y>r.top&&y<r.bottom}).sort((a,b)=>b.zi-a.zi)[0];
  if(!c)return;if(c.id==='plat'){apercu();return}
  if(!cote())ouvrirPanneau(true);const l=un('.cp-lignes [data-id="'+c.id+'"]',D);l?.scrollIntoView({block:'nearest'});l?.classList.add('cp-flash');setTimeout(()=>l?.classList.remove('cp-flash'),900);
}
function apercu(){ // le plat se rapproche, grandeur nature, puis reprend sa place
  const o=objets.get('plat');if(!anime()||o.vol||sequence?.isActive())return;
  const v=o.v,l=Math.min(taille.w*(large()?.5:.96),(taille.h*.66)/v.r),z=zone(),g=z.x+z.w/2-l/2,h=z.y+z.h/2-l*v.r*.5,c={...o.cible};
  let x=c.x,zz=c.z;if(tour){const co=Math.cos(tour),s=Math.sin(tour);x=c.x*co+c.z*s;zz=-c.x*s+c.z*co}
  const p2=depuisEcran(o,g,h,l,1.1);o.vol=1;Object.assign(o.p,{x,z:zz});
  sequence=gsap.timeline({onUpdate:poser,onUpdateParams:[o]}).to(o.p,{...p2,duration:.62,ease:'power3.inOut'}).to(o.p,{k:p2.k*1.04,duration:.9,ease:'sine.inOut'}).to(o.p,{x,y:0,z:zz,k:c.k,duration:.66,ease:'power3.inOut'})
    .add(()=>{o.vol=0;Object.assign(o.p,{x:c.x,z:c.z});poser(o);choc(1)});
}

/* ── Interface : onglets, carrousel, panneau, total ──────────────────────────── */
const prixArticle=a=>{
  if(!a.acc)return euro(a.prix);
  const r=repartition(),pris=[...r.values()].reduce((n,s)=>n+s.choix,0),libre=(platActif().plat?etat.qte*AU_CHOIX_PAR_PLAT:0)-pris,s=r.get(a.id);
  return (s?!s.sup:libre>0)?tx('auChoix'):a.prix===null?tx('aConfirmer'):euro(a.prix);
};
function textes(){
  const liv=purpose.value==='delivery';un('.cp-panneau .cp-go span',D).dataset.t=liv?'preparerLiv':'preparerLong';un('.cp-ptx',D).dataset.t=liv?'pretLiv':'pretTexte';
  tous('[data-t]',D).forEach(e=>e.textContent=tx(e.dataset.t));
  const nom={fermer:'fermer',prec:'prec',suiv:'suiv',reinit:'reinit'};
  Object.entries(nom).forEach(([a,c])=>tous('button[data-a="'+a+'"]:not(.cp-lien)',D).forEach(b=>{b.setAttribute('aria-label',tx(c));b.title=tx(c)}));
  un('.cp-ph button',D).setAttribute('aria-label',tx('replier'));E.fiche.setAttribute('aria-label',tx('ajouter'));
  E.onglets.setAttribute('aria-label',tx('ajouter'));
}
function titre(){const p=platActif();un('#cp-titre',D).textContent=p.noms[L()];un('.cp-prix',D).textContent=euro(p.prix)}
function rendreOnglets(){
  E.onglets.replaceChildren(...GROUPES.map((g,i)=>{
    const b=document.createElement('button');b.type='button';b.role='tab';b.id='cp-o'+i;b.setAttribute('aria-controls','cp-rail');b.setAttribute('aria-selected',String(i===onglet));b.tabIndex=i===onglet?0:-1;
    const n=g.articles.reduce((s,a)=>s+(etat.lignes.get(a.id)||0),0);b.innerHTML='<span></span>'+(n?'<i>'+n+'</i>':'');b.firstChild.textContent=tx(g.id);b.dataset.i=i;return b;
  }));
  E.rail.setAttribute('aria-labelledby','cp-o'+onglet);
}
function rendreRail(entree){
  E.rail.replaceChildren(...GROUPES[onglet].articles.map(a=>{
    const c=document.createElement('div');c.className='cp-case'+(a.v?'':' cp-photo');c.dataset.id=a.id;
    c.innerHTML='<button type="button" class="cp-tuile" data-a="ajouter"><span class="cp-vig"><img alt="" decoding="async" draggable="false"></span><b></b><small></small></button><button type="button" class="cp-ote" data-a="moins">'+ico(I.moins)+'</button><i class="cp-qt"></i>';
    const im=un('img',c);im.onload=()=>c.classList.add('ok');im.onerror=()=>c.classList.add('ok','cp-absent');im.src=source(a);if(im.complete&&im.naturalWidth)c.classList.add('ok');
    return c;
  }));
  majTuiles();E.rail.scrollLeft=0;
  if(entree&&anime())gsap.from(E.rail.children,{x:26*entree,opacity:0,duration:.42,stagger:.045,ease:'power3.out',clearProps:'transform,opacity'});
}
function majTuiles(){
  tous('.cp-case',E.rail).forEach(c=>{
    const a=ARTICLES.get(c.dataset.id),n=etat.lignes.get(a.id)||0,t=un('.cp-tuile',c),avant=+c.dataset.n||0;c.dataset.n=n;
    un('b',c).textContent=a.noms[L()];{const x=prixArticle(a);un('small',c).textContent=x===tx('aConfirmer')?tx('aConfirmerCourt'):x}un('.cp-qt',c).textContent=n;c.classList.toggle('on',n>0);
    t.setAttribute('aria-label',a.noms[L()]+', '+prixArticle(a)+(n?', × '+n:'')+'. '+tx('plus'));un('.cp-ote',c).setAttribute('aria-label',a.noms[L()]+'. '+tx('moins'));un('.cp-ote',c).hidden=!n;
    if(n>avant&&anime())gsap.fromTo(un('.cp-qt',c),{scale:.4},{scale:1,duration:.5,ease:'back.out(2.6)'});
  });
}
function ligne(id){
  const li=document.createElement('li');li.dataset.id=id;
  li.innerHTML='<span class="cp-lv"><img alt=""></span><div class="cp-lt"><b></b><small></small><div class="cp-pc" role="group"></div></div><div class="cp-pas"><button type="button" data-a="moins">'+ico(I.moins)+'</button><output></output><button type="button" data-a="plus">'+ico(I.plus)+'</button></div>'+(id==='plat'?'':'<button type="button" class="cp-lien cp-ret" data-a="retirer"></button>');
  return li;
}
function majLignes(r){
  const ids=['plat',...etat.lignes.keys()];
  tous('li',E.lignes).forEach(li=>{if(!ids.includes(li.dataset.id))li.remove()});
  ids.forEach((id,i)=>{
    let li=un('li[data-id="'+id+'"]',E.lignes);const neuf=!li;if(neuf)li=ligne(id);if(E.lignes.children[i]!==li)E.lignes.insertBefore(li,E.lignes.children[i]||null);
    const a=id==='plat'?platActif():ARTICLES.get(id),n=id==='plat'?etat.qte:etat.lignes.get(id),im=un('img',li),nom=a.noms[L()];
    if(im.getAttribute('src')!==source(a))im.src=source(a);un('.cp-lv',li).classList.toggle('cp-photo',!a.v);
    un('b',li).textContent=nom;un('output',li).textContent=n;
    const s=a.acc?r.get(id):null;
    un('small',li).textContent=!s?euro(a.prix)+(n>1?' × '+n+' = '+euro(a.prix*n):''):!s.sup?tx('auChoix'):(s.choix?s.choix+' '+tx('auChoix').toLowerCase()+' · ':'')+(a.prix===null?(s.choix?s.sup+' ':'')+(s.choix?tx('aConfirmer').toLowerCase():tx('aConfirmer')):euro(a.prix*s.sup));
    li.classList.toggle('cp-inc',!!(s&&s.sup&&a.prix===null));
    const [m,p]=tous('.cp-pas button',li);m.disabled=id==='plat'&&n<=1;p.disabled=n>=MAX;m.setAttribute('aria-label',nom+'. '+tx('moins'));p.setAttribute('aria-label',nom+'. '+tx('plus'));
    const ret=un('.cp-ret',li);if(ret){ret.textContent=tx('retirer');ret.setAttribute('aria-label',tx('retirer')+' '+nom)}
    const pc=un('.cp-pc',li),ch=PRECISIONS[a.cle];pc.hidden=!ch;
    if(ch){pc.setAttribute('aria-label',nom);pc.replaceChildren(...puces(a.cle,id))}
    if(neuf&&anime()&&D.open)gsap.from(li,{opacity:0,y:14,duration:.4,ease:'power3.out',clearProps:'transform,opacity'});
  });
}
const somme={v:0};
function maj(message){
  const {total,incertain,r}=calcul(),n=nombre();
  tous('.cp-nb',D).forEach(e=>e.textContent=n);
  const ecrire=()=>tous('.cp-somme',D).forEach(e=>e.textContent=euro(Math.round(somme.v)));
  if(anime()&&D.open&&somme.v&&somme.v!==total){gsap.killTweensOf(somme);gsap.to(somme,{v:total,duration:.55,ease:'power2.out',onUpdate:ecrire,onComplete:()=>{somme.v=total;ecrire()}});gsap.fromTo(tous('.cp-somme',D),{scale:1.07},{scale:1,duration:.45,ease:'power2.out'})}
  else{somme.v=total;ecrire()}
  E.note.textContent=tx('noteBase')+(incertain?' '+tx('noteSup'):'');E.note.classList.toggle('cp-inc',incertain);
  titre();majLignes(r);majTuiles();rendreOnglets();
  un('.cp-voir',D).setAttribute('aria-label',tx('repas')+', '+n+'. '+tx('total')+' '+euro(total));
  un('.cp-vide',D).hidden=etat.lignes.size>0;
  if(message)dire(message);
}
function ouvrirPanneau(o){
  if(cote()){D.classList.remove('cp-ouvert');E.panneau.inert=E.fiche.inert=false;return}
  D.classList.toggle('cp-ouvert',o);E.panneau.inert=!o;E.fiche.inert=o;tous('[data-a="voir"]',D).forEach(b=>b.setAttribute('aria-expanded',String(o)));
  if(o){if(!E.avis.children[1].hidden)E.avis.hidden=true;un('.cp-ph button',D).focus({preventScroll:true})} // les mêmes choix sont dans le panneau
}
{let y0=null;const h=un('.cp-ph',D),fin=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;E.panneau.style.transition=E.panneau.style.transform='';if(d>70)ouvrirPanneau(false)};
  h.addEventListener('pointerdown',e=>{if(cote()||e.target.closest('button'))return;y0=e.clientY;h.setPointerCapture(e.pointerId)});
  h.addEventListener('pointermove',e=>{if(y0===null)return;const d=Math.max(0,e.clientY-y0),pay=forme()==='paysage';if(pay)return;E.panneau.style.transition='none';E.panneau.style.transform='translateY('+d+'px)'});h.addEventListener('pointerup',fin);h.addEventListener('pointercancel',fin)}
function changerOnglet(i,focus){const s=i>onglet?1:-1;if(i===onglet)return;onglet=i;rendreOnglets();rendreRail(s);if(focus)un('#cp-o'+i,D).focus()}

/* ── Poussière d'or : reprise des grains dorés de l'accueil, en Canvas 2D pour fonctionner sans WebGL ── */
const grains=[];let orActif=0,orT=0,grainImg=null;
function semer(n,f){
  if(!anime())return;
  if(!grainImg){grainImg=document.createElement('canvas');grainImg.width=grainImg.height=32;const g=grainImg.getContext('2d'),d=g.createRadialGradient(16,16,0,16,16,16);d.addColorStop(0,'#fff6da');d.addColorStop(.22,'#ffd98f');d.addColorStop(.55,'#e2a94a55');d.addColorStop(1,'#e2a94a00');g.fillStyle=d;g.fillRect(0,0,32,32)}
  for(let i=0;i<n;i++)grains.push(Object.assign({t:0,d:1,x:0,y:0,vx:0,vy:0,g:60,r:4,f:0},f(i)));
  if(!orActif){orT=performance.now();orActif=requestAnimationFrame(saupoudrer)}
}
function saupoudrer(t){
  const dt=Math.min(.05,(t-orT)/1000)||.016,c=E.or.getContext('2d'),d=E.or.width/taille.w;orT=t;
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,taille.w,taille.h);c.globalCompositeOperation='lighter';
  for(let i=grains.length-1;i>=0;i--){
    const q=grains[i];q.t+=dt;if(q.t<0)continue;if(q.t>=q.d){grains.splice(i,1);continue}
    q.vy+=q.g*dt;q.vx*=1-1.6*dt;q.vy*=1-1.1*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
    const v=q.t/q.d,s=q.r*(1-v*.45);c.globalAlpha=Math.min(1,v*9)*(1-v)*(q.f?.72+.28*Math.sin(q.t*q.f+i):1);c.drawImage(grainImg,q.x-s,q.y-s,s*2,s*2);
  }
  c.globalAlpha=1;orActif=grains.length&&D.open?requestAnimationFrame(saupoudrer):0;if(!orActif)c.clearRect(0,0,taille.w,taille.h);
}
function poussiere(o,n){const q=projeter(o.p.x,sol(o,o.p.x,o.p.z),o.p.z),l=o.v.l*o.p.k*q.s*cam.u*.42;semer(n,i=>{const a=Math.PI*2*(i+Math.random()*.6)/n;return {x:q.x+Math.cos(a)*l,y:q.y+Math.sin(a)*l*.5,vx:Math.cos(a)*(26+Math.random()*34),vy:Math.sin(a)*14-12-Math.random()*16,g:26,d:.55+Math.random()*.4,r:2+Math.random()*2.4}})}
function gerbe(x,y,n){semer(n,()=>{const a=Math.random()*Math.PI*2,v=60+Math.random()*260;return {x:x+Math.cos(a)*8,y:y+Math.sin(a)*4,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.62-110-Math.random()*90,g:120,d:1.1+Math.random()*1.5,r:1.8+Math.random()*4.4,f:7+Math.random()*9,t:-Math.random()*.12}})}

/* ── Relief vivant (Three.js, si WebGL est disponible) ───────────────────────────
   Même tour de potier que l'Atelier 3D : une LatheGeometry. L'émail vient du rendu de référence ;
   les chevrons et losanges du logo sont recalculés en relief, ils tournent et accrochent la lumière.
   Sans WebGL, l'image fixe de l'assiette reste en place. */
const PROFIL=[[0,.03],[.4,.031],[.56,.033],[.615,.038],[.655,.055],[.685,.078],[.715,.09],[.8,.1],[.9,.112],[.965,.121],[.985,.124],[1.004,.118],[1.006,.10],[.985,.088],[.9,.076],[.7,.045],[.6,.004]];
function creerRelief(){
  const T=window.THREE,toile=un('canvas',E.plateau),fixe=un('img',E.plateau);
  if(!T||calme.matches||navigator.connection?.saveData)return null;
  let r,gl;const at={alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:true}; // rendu logiciel refusé : l'image fixe est plus fluide
  try{gl=toile.getContext('webgl2',at)||toile.getContext('webgl',at);if(!gl)return null;r=new T.WebGLRenderer({...at,canvas:toile,context:gl})}catch{return null}
  const scene=new T.Scene(),vue=new T.PerspectiveCamera(2*Math.atan(RENDUS.plateau[1]/2/DIST)*180/Math.PI,RENDUS.plateau[0]/RENDUS.plateau[1],1,20);
  vue.position.set(0,DIST*S46,DIST*C46);vue.lookAt(0,0,0);
  const u={email:{value:null},tour:{value:0},lum:{value:new T.Vector3(-.57,.71,-.43)},px:{value:.01},oeil:{value:vue.position}};
  const mat=new T.ShaderMaterial({uniforms:u,transparent:true,side:T.DoubleSide,
    vertexShader:'varying vec3 p;varying vec3 n;varying vec4 c;void main(){p=position;n=normal;c=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=c;}',
    fragmentShader:`precision highp float;uniform sampler2D email;uniform float tour,px;uniform vec3 lum,oeil;varying vec3 p;varying vec3 n;varying vec4 c;
      const float A=.6593;
      float seg(vec2 q,vec2 a,vec2 b){vec2 v=b-a;return length(q-a-clamp(dot(q-a,v)/dot(v,v),0.,1.)*v);}
      float los(vec2 q,vec2 m,float s){return smoothstep(0.,.35,1.-(abs(q.x-m.x)/s+abs(q.y-m.y)/(s*1.35)));}
      float motif(float ang,float r){
        float v=(r-.735)/.23;if(v<0.||v>1.)return 0.;
        float x=fract(ang/6.2831853*36.)*A,l=max(.030,px);vec2 q=vec2(x,v);float d=9.;
        d=min(d,seg(q,vec2(0.,.40),vec2(A*.5,.57)));d=min(d,seg(q,vec2(A*.5,.57),vec2(A,.40)));
        d=min(d,seg(q,vec2(0.,.55),vec2(A*.5,.72)));d=min(d,seg(q,vec2(A*.5,.72),vec2(A,.55)));
        float h=smoothstep(0.,1.,1.-d/l);
        h=max(h,los(q,vec2(A*.5,.33),.07));h=max(h,los(q,vec2(0.,.80),.07));h=max(h,los(q,vec2(A,.80),.07));
        h=max(h,.8*smoothstep(0.,1.,1.-abs(v-.12)/max(.022,px)));h=max(h,.8*smoothstep(0.,1.,1.-abs(v-.95)/max(.022,px)));return h;}
      void main(){
        vec4 e=texture2D(email,c.xy/c.w*.5+.5);vec3 col=e.rgb;
        float r=length(p.xz),a=atan(p.z,p.x)+tour;vec3 N=normalize(n);if(N.y<0.)N=-N;
        vec3 R=vec3(p.x/r,0.,p.z/r),Q=vec3(-R.z,0.,R.x),V=normalize(oeil-p),l=normalize(lum);
        float h=motif(a,r),k=.004;
        vec3 M=normalize(N-R*(motif(a,r+k)-motif(a,r-k))*.72-Q*(motif(a+k/r,r)-motif(a-k/r,r))*.72);
        float d0=.42+max(dot(N,l),0.),d1=.42+max(dot(M,l),0.);
        col*=mix(1.,d1/d0,.92);
        col=mix(col,col*vec3(.90,.70,.42),h*.55);
        vec3 H=normalize(l+V);col+=e.a*vec3(1.,.90,.70)*(pow(max(dot(M,H),0.),70.)*.55*step(.02,h)+pow(max(dot(N,H),0.),260.)*.20);
        gl_FragColor=vec4(col,e.a);
      }`});
  const forme=new T.Mesh(new T.LatheGeometry(new T.CatmullRomCurve3(PROFIL.map(([x,y])=>new T.Vector3(x,y,0)),false,'catmullrom',.25).getPoints(90).map(q=>new T.Vector2(Math.max(0,q.x),q.y)),150),mat);
  scene.add(forme);
  let pret=false,anim=0,pointe=0,vise=0,dernier=0,mort=false,retard=0;const enCours=[];
  function dessiner(){ // au plus trois images en attente : un processeur graphique lent ne fige jamais la page
    if(!pret||mort)return;
    if(gl.fenceSync){while(enCours.length&&gl.getSyncParameter(enCours[0],gl.SYNC_STATUS)===gl.SIGNALED)gl.deleteSync(enCours.shift());if(enCours.length>2){if(++retard>150)arreter();return}retard=0}
    u.tour.value=tour;r.render(scene,vue);
    if(gl.fenceSync){enCours.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0));gl.flush()}
  }
  function dimension(){const d=Math.min(devicePixelRatio||1,2),w=Math.min(1500,Math.round(RENDUS.plateau[0]*U0*d));r.setPixelRatio(1);r.setSize(w,Math.round(w*RENDUS.plateau[1]/RENDUS.plateau[0]),false);u.px.value=1.35/(w/RENDUS.plateau[0]*.23);dessiner()}
  function vivre(t){ // la lumière respire comme une flamme et suit doucement le pointeur
    anim=D.open&&!mort?requestAnimationFrame(vivre):0;if(document.hidden||t-dernier<30)return;dernier=t;
    pointe+=(vise-pointe)*.08;const b=-2.50+.16*Math.sin(t*.00042)+.05*Math.sin(t*.0019)+pointe;u.lum.value.set(Math.cos(b)*.72,.70+.03*Math.sin(t*.0011),Math.sin(b)*.72);dessiner();
  }
  new T.TextureLoader().load(IMG+'assiette-lisse.webp'+VERSION,t=>{
    if(mort){t.dispose();return}t.premultiplyAlpha=true;t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;u.email.value=t;pret=true;dimension();
    if(!r.getContext().isContextLost()){toile.classList.add('on');setTimeout(()=>{if(!mort)fixe.style.visibility='hidden'},700);if(!anim)anim=requestAnimationFrame(vivre)}
  },undefined,()=>{});
  const perdu=e=>{e.preventDefault();arreter()};toile.addEventListener('webglcontextlost',perdu);
  const suivre=e=>{vise=borne((e.clientX-cam.x)/taille.w,-.6,.6)*.9};if(matchMedia('(pointer:fine)').matches)D.addEventListener('pointermove',suivre);
  function arreter(){if(mort)return;mort=true;cancelAnimationFrame(anim);D.removeEventListener('pointermove',suivre);fixe.style.visibility='';toile.classList.remove('on');u.email.value?.dispose();forme.geometry.dispose();mat.dispose();r.dispose();if(relief===api)relief=null}
  const api={dessiner,dimension,arreter,get actif(){return pret&&!mort}};return api;
}

/* ── Ouverture : la photo de la carte devient le plat, grandeur nature, puis il se pose sur l'assiette ── */
let sequence=null,origine=null,ouvertures=0,charge=false;
function chargerDecor(){
  if(charge)return;charge=true;
  [[E.table,'table'],[un('img',E.plateau),'assiette']].forEach(([im,n])=>{im.onload=()=>im.classList.add('ok');im.src=IMG+n+'.webp'+VERSION});
}
function chargerBoite(){['fond','avant','ferme'].forEach(n=>{if(!pieces[n].src)pieces[n].src=IMG+'boite-'+n+'.webp'+VERSION});D.classList.add('cp-kraft')}
const pretes=(ims,max)=>Promise.race([Promise.all(ims.map(i=>i.complete&&i.naturalWidth?0:new Promise(o=>{i.addEventListener('load',o,{once:true});i.addEventListener('error',o,{once:true})}))),new Promise(o=>setTimeout(o,max))]);
function cadrePhoto(){
  const f=un('#food-stage .film-tilt');if(!f)return null;const r=f.getBoundingClientRect(),h=r.width*9/16,haut=h<=r.height;
  const c=haut?{x:r.left,y:r.top+(r.height-h)/2,w:r.width,h}:{x:r.left+(r.width-r.height*16/9)/2,y:r.top,w:r.height*16/9,h:r.height};
  return r.width?c:null;
}
function ouvrir(depuis){
  if(D.open)return;
  const i=tous('#dish-selector button').findIndex(b=>b.getAttribute('aria-pressed')==='true'),cle=(un('img',tous('#dish-selector button')[i]||document)?.getAttribute('src')?.match(/sig-photo-(\w+)\./)||[])[1],k=plats.findIndex(p=>p.cle===cle);
  if(k>=0)etat.plat=k;
  const cadre=depuis==='formulaire'?null:cadrePhoto();
  origine=document.activeElement;modeCadre='composer';tour=0;Object.assign(plateau,{dy:0,k:1,o:1});Object.assign(boite,{y:0,k:1,a:106,f:24,o:0,ferme:0,sceau:0,sk:1,saut:0,clos:0});
  D.classList.remove('cp-emballage','cp-ouvert');E.pret.hidden=true;E.avis.hidden=true;E.astuce.classList.remove('vu');
  chargerDecor();textes();rendreRail();somme.v=0;maj();D.showModal();ouvrirPanneau(false);un('#cp-titre',D).focus({preventScroll:true});
  mesurer();peupler();toutPoser();ouvertures++;
  if(!anime()){E.carte.style.display='none';lancerRelief();return}
  entree(cadre);
}
function lancerRelief(){if(!relief&&D.open&&anime())relief=creerRelief()}
const remise=un('.cp-tete [data-a="reinit"]',D);
async function entree(cadre){
  const o=objets.get('plat'),c={...o.cible},v=o.v,l=Math.min(taille.w*(large()?.46:.97),taille.h*.60/v.r),
    p2=depuisEcran(o,taille.w/2-l*v.ax,taille.h*.46-l*v.r*.5,l,1.2),p=o.p;
  const autres=[...objets.values()].filter(x=>x!==o);
  o.vol=1;o.sansOmbre=true;autres.forEach(x=>{x.p.o=0;poser(x)});
  gsap.set([E.fiche,E.panneau],{autoAlpha:0});gsap.set([E.fond,E.tete],{opacity:0});gsap.set(E.decor,{opacity:0});
  if(cadre){un('img',E.carte).src=platActif().photo;Object.assign(E.carte.style,{display:'block',left:cadre.x+'px',top:cadre.y+'px',width:cadre.w+'px',height:cadre.h+'px'});gsap.set(E.carte,{clearProps:'transform',opacity:1,borderRadius:2})}else E.carte.style.display='none';
  if(!(o.im.complete&&o.im.naturalWidth)){
    p.o=0;poser(o);gsap.to(E.fond,{opacity:1,duration:.5});gsap.set([E.nom,remise],{autoAlpha:0});gsap.to(E.tete,{opacity:1,duration:.4});E.carte.classList.add('cp-patiente');
    await pretes([o.im],8000);E.carte.classList.remove('cp-patiente');if(!D.open||objets.get('plat')!==o)return;
    gsap.set(E.nom,{clearProps:'all'});gsap.to(remise,{autoAlpha:1,duration:.5,delay:1,clearProps:'all'});
  }
  const t=sequence=gsap.timeline({onUpdate:toutPoser,defaults:{ease:'power3.inOut'}});
  if(cadre){
    const [x,y,w]=v.cadre;Object.assign(p,depuisEcran(o,cadre.x+x*cadre.w,cadre.y+y*cadre.h,w*cadre.w,1.2),{r:0,o:0});
    t.to(E.fond,{opacity:1,duration:.55,ease:'power2.out'},0).to(E.carte,{borderRadius:30,duration:.36,ease:'power2.out'},0)
     .to(p,{o:1,duration:.09,ease:'none'},.05).to(E.carte,{opacity:0,duration:.24,ease:'power1.inOut'},.13)
     .to(p,{x:p2.x,y:p2.y,z:p2.z,k:p2.k,duration:.95},.34);
  }else{
    Object.assign(p,p2,{k:p2.k*.86,o:0,r:0});
    t.to(E.fond,{opacity:1,duration:.4,ease:'power2.out'},0).to(p,{o:1,duration:.35,ease:'power1.out'},.1).to(p,{k:p2.k,duration:.8,ease:'power3.out'},.1);
  }
  const m=cadre?1.34:.80;
  t.to(p,{k:p2.k*1.035,duration:.5,ease:'sine.inOut'},m).to(E.tete,{opacity:1,duration:.5,ease:'power2.out'},m-.35)
   .fromTo('.cp-nt>*',{y:18,opacity:0},{y:0,opacity:1,duration:.6,stagger:.07,ease:'power3.out'},m-.35)
   .to(E.decor,{opacity:1,duration:.75,ease:'power2.out'},m+.05).fromTo(plateau,{k:.86,dy:46,o:0},{k:1,dy:0,o:1,duration:.95,ease:'power3.out'},m+.18)
   .add(()=>{o.sansOmbre=false},m+.42).to(p,{x:c.x,y:0,z:c.z,k:c.k,duration:.78,ease:'power3.inOut'},m+.42)
   .fromTo({v:-1.05},{v:-1.05},{v:0,duration:1.25,ease:'power3.out',onUpdate(){tour=this.targets()[0].v}},m+.18)
   .add(()=>{tour=0;o.vol=0;choc(1.3);poussiere(o,12)},m+1.2).to(p,{sq:1,duration:.07,ease:'power2.out'},m+1.2).to(p,{sq:0,duration:.6,ease:'elastic.out(1.1,.4)'},m+1.27)
   .fromTo(E.fiche,{autoAlpha:0,y:70},{autoAlpha:1,y:0,duration:.75,ease:'expo.out',clearProps:'transform'},m+.62).fromTo(E.rail.children,{y:26,opacity:0},{y:0,opacity:1,duration:.55,stagger:.05,ease:'power3.out',clearProps:'transform,opacity'},m+.74)
   .fromTo(E.panneau,{autoAlpha:0,x:cote()?60:0},{autoAlpha:1,x:0,duration:.75,ease:'expo.out',clearProps:'all'},m+.62).add(lancerRelief,m+1.35);
  autres.forEach((x,i)=>{x.p.y=.4;t.to(x.p,{o:1,y:0,duration:.5,ease:'bounce.out'},m+1.1+i*.07)});
  t.add(()=>{E.carte.style.display='none';E.astuce.classList.add('on');voisins();proposer('plat');setTimeout(()=>E.astuce.classList.add('vu'),5200)});
  if(ouvertures>1)t.timeScale(1.35);
}
const eco=()=>navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'');
function voisins(){if(eco())return;const n=plats.length;[...[1,-1].map(d=>plats[(etat.plat+d+n)%n]),...ARTICLES.values()].forEach(a=>{if(a.v)new Image().src=source(a)});setTimeout(()=>D.open&&chargerBoite(),1200)}
D.addEventListener('pointerdown',()=>{if(sequence?.isActive()&&!D.classList.contains('cp-emballage'))sequence.timeScale(2.6)},{capture:true}); // toucher l'écran abrège l'ouverture

function nettoyer(){
  sequence?.kill();sequence=null;change?.kill();change=null;relief?.arreter();grains.length=0;clearTimeout(minuterie);memoire=null;prise=null;
  [...objets.values(),...fantomes].forEach(o=>{o.fil?.kill();window.gsap?.killTweensOf(o.p);detruire(o)});objets.clear();fantomes.clear();
  const g=window.gsap;if(g){g.killTweensOf([tourne,cam,plateau,boite,D,E.tete,E.fiche,E.panneau,E.fond,E.decor,E.nom,E.pret,remise,E.carte]);g.set([D,E.tete,E.fiche,E.panneau,E.fond,E.decor,E.nom,E.pret,remise,...tous('.cp-nt>*,.cp-pret>*,.cp-rail>*',D)],{clearProps:'all'})}
  enPreparation=false;modeCadre='composer';tour=0;boite.o=0;E.boites.style.display='none';E.carte.style.display='none';E.carte.classList.remove('cp-patiente');E.pret.hidden=E.avis.hidden=true;E.sr.textContent='';E.pret.classList.remove('on');pieces.sceau.classList.remove('eclat');D.classList.remove('cp-emballage','cp-ouvert','cp-fige');
  aligner();const f=origine;origine=null;f?.focus?.({preventScroll:true});
}
function fermer(suite){
  if(!D.open)return;const fin=()=>{D.close();nettoyer();suite?.()};
  if(!anime()){fin();return}
  finirChange();sequence?.kill();const cadre=!suite&&modeCadre==='composer'?cadrePhoto():null,o=objets.get('plat');
  if(cadre&&cadre.y<innerHeight*.9&&cadre.y+cadre.h>40&&o){ // le plat retourne dans sa photo
    const [x,y,w]=o.v.cadre,b=depuisEcran(o,cadre.x+x*cadre.w,cadre.y+y*cadre.h,w*cadre.w,1.2);
    if(tour&&!o.vol){const c=Math.cos(tour),s=Math.sin(tour),{x:px,z:pz}=o.p;o.p.x=px*c+pz*s;o.p.z=-px*s+pz*c}
    o.vol=1;o.sansOmbre=true;un('img',E.carte).src=platActif().photo;Object.assign(E.carte.style,{display:'block',left:cadre.x+'px',top:cadre.y+'px',width:cadre.w+'px',height:cadre.h+'px'});gsap.set(E.carte,{opacity:0,scale:1,borderRadius:18});
    sequence=gsap.timeline({onUpdate:toutPoser,onComplete:fin}).to([E.fiche,E.panneau,E.tete],{autoAlpha:0,duration:.2},0).to(E.decor,{opacity:0,duration:.34},0);
    objets.forEach(q=>{if(q!==o)sequence.to(q.p,{o:0,y:.2,duration:.22},0)});
    sequence.to(o.p,{x:b.x,y:b.y,z:b.z,k:b.k,r:0,duration:.56,ease:'power3.inOut'},.02).to(E.carte,{opacity:1,borderRadius:2,duration:.3,ease:'power1.in'},.34).to(E.fond,{opacity:0,duration:.3},.34).to(D,{opacity:0,duration:.16},.62);
  }else gsap.to(D,{opacity:0,duration:.26,ease:'power1.in',onComplete:fin});
}

/* ── À emporter : l'assemblage dans la boîte kraft, puis la confirmation dorée ─── */
const DANS=[[.04,-.14,.90],[-.52,.26,.86],[.50,.30,.86],[-.56,-.34,.80],[.58,-.32,.80],[.0,.40,.78],[-.28,.02,.74]]; // places dans la boîte
function devant(boissons){ // boissons rangées devant la boîte, de droite à gauche, sans se cacher
  const p=[];let x=1.0,rang=0;boissons.forEach(o=>{const l=o.v.l*(boissons.length>2?.86:.94);if(x-l<-.34){x=.98;rang++}p.push([x-l/2,.98+rang*.42+(1.0-x)*.16]);x-=l*.93});return p;
}
const attente=()=>new Promise(o=>requestAnimationFrame(()=>requestAnimationFrame(o)));
let enPreparation=false;
async function preparer(){
  if(enPreparation||modeCadre!=='composer')return;achever();enPreparation=true;
  transmettre();chargerBoite();ouvrirPanneau(false);E.avis.hidden=true;
  const {total}=calcul(),items=[platActif(),...[...etat.lignes.keys()].map(i=>ARTICLES.get(i))];
  E.resume.innerHTML='<span></span><b></b>';E.resume.firstChild.textContent=items.map((a,i)=>a.noms[L()]+'\u00a0×\u00a0'+(i?etat.lignes.get(a.id):etat.qte)).join('\u00a0· ');E.resume.lastChild.textContent=tx('total')+' : '+euro(total);
  E.pret.hidden=false;D.classList.add('cp-emballage');
  if(!anime()){
    modeCadre='boite';mesurer();objets.forEach(o=>{o.p.o=0});plateau.o=0;Object.assign(boite,{o:1,a:0,f:88,ferme:1,sceau:1,sk:1,saut:0,clos:1});relief?.arreter();toutPoser();D.classList.add('cp-fige');finPret();return;
  }
  gsap.set(E.pret,{autoAlpha:0});await pretes(['fond','avant','ferme'].map(n=>pieces[n]),2500);await attente();
  if(!D.open){enPreparation=false;return}
  modeCadre='ouverte';const c=cadrer('ouverte'),c2=cadrer('boite');
  // Les objets passent en coordonnées de scène, puis l'assiette s'efface.
  fantomes.forEach(f=>{f.fil?.kill();gsap.killTweensOf(f.p);detruire(f)});fantomes.clear();
  objets.forEach(o=>{o.fil?.kill();gsap.killTweensOf(o.p);if(o.surPlateau&&tour&&!o.vol){const co=Math.cos(tour),s=Math.sin(tour),{x,z}=o.p;o.p.x=x*co+z*s;o.p.z=-x*s+z*co}});tour=0;gsap.killTweensOf(tourne);objets.forEach(o=>{o.vol=0;o.p.o=1;o.p.sq=0;compteur(o)});
  const dedans=[...objets.values()].filter(o=>o.groupe!=='boi'),boissons=[...objets.values()].filter(o=>o.groupe==='boi');
  const t=sequence=gsap.timeline({onUpdate:toutPoser,defaults:{ease:'power3.inOut'}});
  t.to([E.fiche,E.panneau],{autoAlpha:0,y:cote()?0:60,duration:.4,ease:'power2.in'},0).to(E.nom,{autoAlpha:0,duration:.3},0).to(un('.cp-tete [data-a="reinit"]',D),{autoAlpha:0,duration:.3},0)
   .to(cam,{u:c.u,x:c.x,y:c.y,duration:.85},.05);
  dedans.forEach((o,i)=>{const a=i/Math.max(1,dedans.length)*Math.PI*2-1.2;t.to(o.p,{y:.74+.10*(i%2),z:o.p.z*.8-.35,x:o.p.x*1.04,k:'*=.92',r:Math.cos(a)*5,duration:.7,ease:'power2.inOut'},.04+i*.035)});
  t.to(plateau,{o:0,k:.84,dy:22,duration:.5,ease:'power2.in'},.16);
  t.add(()=>dedans.forEach((o,i)=>{o.dansBoite=104+i;poser(o)}),.38).set(boite,{o:0,a:18,f:40,saut:taille.h*.5,k:.94,clos:0},.40).to(boite,{o:1,duration:.22,ease:'none'},.42).to(boite,{saut:0,k:1,duration:.72,ease:'back.out(1.15)'},.42).to(boite,{a:106,f:24,duration:.74,ease:'back.out(1.5)'},.66);
  let q=1.12;
  const rangs=devant(boissons),kd=boissons.length>2?.88:.98;boissons.forEach((o,i)=>{const [x,z]=rangs[i];t.add(()=>{o.dansBoite=180+Math.round(z*14)},.72+i*.08).to(o.p,{x,z,duration:.8,ease:'sine.inOut'},.45+i*.08).to(o.p,{y:.42,duration:.4,ease:'power2.out'},.45+i*.08).to(o.p,{y:0,duration:.4,ease:'power2.in'},.85+i*.08).to(o.p,{k:kd,duration:.7},.45).to(o.p,{sq:1,duration:.06},1.25+i*.08).to(o.p,{sq:0,duration:.5,ease:'elastic.out(1.1,.4)'},1.31+i*.08)});
  dedans.forEach((o,i)=>{
    const [x,z,k]=DANS[i]||DANS[0],co=Math.cos(B.lac),s=Math.sin(B.lac),X=x*co+z*s,Z=-x*s+z*co,h=o.v.haut?-.10:.03;
    t.add(()=>{o.dansBoite=104+Math.round((Z+1)*14);o.surPlateau=false},q)
     .to(o.p,{x:X,z:Z,k:k*(o.v.haut?.86:1),duration:.52,ease:'sine.inOut'},q-.16).to(o.p,{y:.98,duration:.26,ease:'power2.out'},q-.16).to(o.p,{y:h,duration:.28,ease:'power2.in'},q+.10).to(o.p,{r:0,duration:.4},q-.05)
     .add(()=>{semer(5,()=>{const w=projeter(X,.1,Z);return {x:w.x+(Math.random()-.5)*60,y:w.y,vx:(Math.random()-.5)*70,vy:-30-Math.random()*40,g:60,d:.7,r:2.4}})},q+.38)
     .to(boite,{saut:5,duration:.06,ease:'power1.out'},q+.38).to(boite,{saut:0,duration:.34,ease:'elastic.out(1.2,.45)'},q+.44).to(o.p,{sq:1,duration:.06},q+.38).to(o.p,{sq:0,duration:.4,ease:'elastic.out(1.1,.4)'},q+.44);
    q+=.24;
  });
  q+=.42;
  t.set(boite,{clos:1},q-.02).to(boite,{f:70,duration:.5,ease:'sine.inOut'},q).to(boite,{a:0,duration:.62,ease:'power2.in'},q+.06).to(boite,{f:88,duration:.2},q+.45)
   .add(()=>dedans.forEach(o=>{o.p.o=0}),q+.68).to(boite,{a:5.5,duration:.09,ease:'power2.out'},q+.68).to(boite,{a:0,duration:.13,ease:'power2.in'},q+.77).to(boite,{saut:4,duration:.07},q+.68).to(boite,{saut:0,duration:.4,ease:'elastic.out(1.2,.4)'},q+.75)
   .to(boite,{ferme:1,duration:.12,ease:'none'},q+.90);
  const fs=q+1.02;
  t.to(cam,{u:c2.u,x:c2.x,y:c2.y,duration:1.15,ease:'power2.inOut',onStart(){modeCadre='boite'}},q+.42);
  t.set(boite,{sk:2.7,sceau:0},fs).to(boite,{sceau:1,duration:.12,ease:'none'},fs).to(boite,{sk:1,duration:.30,ease:'power3.in'},fs)
   .add(()=>{const [x,y]=pB(0,B.h+B.t,B.d-.19);gerbe(x,y,large()?130:96);pieces.sceau.classList.add('eclat')},fs+.30)
   .to(boite,{saut:5,duration:.06},fs+.30).to(boite,{saut:-15,duration:.24,ease:'power2.out'},fs+.36).to(boite,{saut:0,duration:.52,ease:'bounce.out'},fs+.60)
   .fromTo(E.pret,{autoAlpha:0,y:large()?0:80,x:large()?60:0},{autoAlpha:1,y:0,x:0,duration:.8,ease:'expo.out'},fs+.34).fromTo('.cp-coche circle',{strokeDashoffset:183},{strokeDashoffset:0,duration:.8,ease:'power2.inOut'},fs+.42).fromTo('.cp-coche path',{strokeDashoffset:44},{strokeDashoffset:0,duration:.4,ease:'power2.out'},fs+1.08)
   .fromTo('.cp-pret>:not(svg)',{y:16,opacity:0},{y:0,opacity:1,duration:.55,stagger:.07,ease:'power3.out',clearProps:'transform,opacity'},fs+.52).add(finPret,fs+.62);
}
function finPret(){enPreparation=false;E.pret.classList.add('on');un('#cp-pr',D).focus({preventScroll:true});dire(tx('pret')+'. '+E.resume.textContent)}
function reprendre(){ // retour à la composition
  sequence?.kill();sequence=null;enPreparation=false;modeCadre='composer';E.pret.classList.remove('on');pieces.sceau.classList.remove('eclat');
  const fin=()=>{E.pret.hidden=true;D.classList.remove('cp-emballage','cp-fige');Object.assign(boite,{o:0,a:106,f:24,ferme:0,sceau:0,saut:0,clos:0});Object.assign(plateau,{dy:0,k:1,o:1});window.gsap?.set([E.fiche,E.panneau,E.nom,E.pret,un('.cp-tete [data-a="reinit"]',D)],{clearProps:'all'});mesurer();peupler();toutPoser();ouvrirPanneau(false);un('#cp-titre',D).focus({preventScroll:true})};
  if(!anime()){fin();return}
  sequence=gsap.timeline({onUpdate:toutPoser}).to(E.pret,{autoAlpha:0,y:40,duration:.25,ease:'power2.in'}).to(boite,{o:0,k:.9,duration:.3},0).add(()=>{
    fin();gsap.from([E.fiche,E.panneau],{autoAlpha:0,y:40,duration:.5,ease:'expo.out',clearProps:'all'});gsap.fromTo(plateau,{k:.88,o:0},{k:1,o:1,duration:.6,ease:'power3.out',onUpdate:toutPoser});
    let i=0;objets.forEach(o=>gsap.fromTo(o.p,{y:.5,o:0},{y:0,o:1,duration:.55,delay:.12+.05*i++,ease:'bounce.out',onUpdate:poser,onUpdateParams:[o]}));relief?.dimension();
  });
}

/* ── Liaison avec le formulaire existant ─────────────────────────────────────────
   Seules les lignes écrites par le configurateur sont remplacées. Tout ce que le client a saisi est conservé. */
const champ=un('#notes'),automatiques=new Set();
un('#signature-order')?.addEventListener('click',()=>automatiques.add((platDuSelecteur()?.noms[L()]||'')+' × 1')); // ligne ajoutée par le bouton « Préparer ma commande »
function platDuSelecteur(){const b=un('#dish-selector button[aria-pressed="true"] img');const c=(b?.getAttribute('src').match(/sig-photo-(\w+)\./)||[])[1];return plats.find(p=>p.cle===c)}
function lignesDemande(){
  const {total,r}=calcul(),p=platActif(),l=[tx('bloc')+(L()?':':' :')];
  l.push(p.noms[L()]+' × '+etat.qte+(PRECISIONS[p.cle]?' ('+precision(p).toLowerCase()+')':''));
  etat.lignes.forEach((n,id)=>{const a=ARTICLES.get(id),s=a.acc&&r.get(id).sup&&a.prix===null;l.push(a.noms[L()]+' × '+n+(PRECISIONS[a.cle]?' ('+(etat.precisions[id]===undefined?precision(a).toLowerCase():precision(a))+')':'')+(s?' ('+tx('aConfirmer').toLowerCase()+')':''))});
  l.push(tx('blocTotal')+(L()?': ':' : ')+euro(total)+' ('+tx('blocFin')+')');
  return l;
}
function saisieClient(texte,ecrites){ // retire une seule fois chaque ligne que nous avons écrite, garde le reste
  const reste=texte.split('\n');ecrites.forEach(l=>{const i=reste.indexOf(l);if(i>-1)reste.splice(i,1)});
  return reste.join('\n').replace(/\n{3,}/g,'\n\n').replace(/^\s+|\s+$/g,'');
}
const demande=()=>['order','delivery'].includes(purpose.value);
const ecrites=()=>[...(transmis||[]),...[...automatiques].filter(l=>platActif().noms.some(n=>l===n+' × 1'))]; // nos lignes, et le doublon éventuel du bouton « Préparer ma commande »
function ecrire(autres=''){
  const lignes=lignesDemande(),base=saisieClient(champ.value,ecrites()),ajout=autres.split('\n').filter(l=>l.trim()&&!base.split('\n').includes(l)).join('\n');
  const client=[base,ajout].filter(Boolean).join('\n');
  if(purpose.value==='delivery'&&!client.split('\n').some(l=>TEXTES.adresse.some(t=>l.startsWith(t))))lignes.push(tx('adresse')+' '); // une seule fois, même si l'adresse est déjà saisie
  const texte=[lignes.join('\n'),client].filter(Boolean).join('\n\n');
  if(texte.length>600)champ.maxLength=texte.length+300;                  // jamais de coupe dans les notes du client
  champ.value=texte;champ.rows=Math.max(2,Math.min(12,texte.split('\n').length));transmis=lignes;champ.setCustomValidity('');
}
function transmettre(){
  const visibles=saisieClient(champ.value,ecrites());
  if(!demande()){purpose.value='order';purpose.onchange()} // même mécanisme que les liens « Préparer une commande »
  ecrire(visibles);rappel();
}
function aligner(){if(transmis&&demande()&&lignesDemande().some((l,i)=>l!==transmis[i])){ecrire();rappel()}} // repas déjà joint puis modifié : la demande suit
const fiche=document.createElement('p');fiche.className='cp-joint';fiche.hidden=true;fiche.innerHTML='<span></span><button type="button"></button>';champ.closest('label').after(fiche);
un('button',fiche).onclick=()=>ouvrir('formulaire');
function rappel(){fiche.hidden=!transmis||!demande();un('span',fiche).textContent=tx('joint')+' · '+euro(calcul().total);un('button',fiche).textContent=tx('modifier')}
const suivreMotif=()=>{if(transmis&&demande())ecrire();rappel()}; // la composition suit le client entre « à emporter » et « livraison »
purpose.addEventListener('change',suivreMotif);tous('[data-purpose]').forEach(a=>a.addEventListener('click',suivreMotif));
champ.addEventListener('input',()=>{if(transmis&&demande()&&!champ.value.split('\n').includes(transmis[1])&&!champ.value.includes(transmis[0])){transmis=null;rappel()}}); // le client a effacé le repas de ses notes
function completer(){
  origine=null;fermer(()=>{const s=un('#reservation');s.scrollIntoView({behavior:calme.matches?'instant':'smooth',block:'start'});champ.classList.add('cp-recu');setTimeout(()=>champ.classList.remove('cp-recu'),3200);
    const d=un('#date');if(matchMedia('(pointer:fine)').matches)d?.focus({preventScroll:true});else{const h=un('h2',s);h.tabIndex=-1;h.focus({preventScroll:true})}});
}

/* ── Événements ──────────────────────────────────────────────────────────────── */
D.addEventListener('click',e=>{
  const b=e.target.closest('[data-a],[role="tab"]');if(!b||b.disabled)return;if(b.role==='tab'||b.getAttribute('role')==='tab'){changerOnglet(+b.dataset.i,true);return}
  if(enPreparation&&b.dataset.a!=='fermer')return; // la demande est en cours d'emballage
  const id=b.closest('[data-id]')?.dataset.id,li=b.closest('li');
  switch(b.dataset.a){
    case 'fermer':fermer();break;case 'prec':changer(-1);break;case 'suiv':changer(1);break;
    case 'reinit':reinitialiser();break;case 'annuler':annuler();break;case 'voir':{const o=!D.classList.contains('cp-ouvert');ouvrirPanneau(o);if(!o)un('.cp-voir',D).focus({preventScroll:true});break}
    case 'ajouter':ajouter(id);break;case 'plus':id==='plat'?qtePlat(1):ajouter(id);break;
    case 'moins':if(id==='plat'){qtePlat(-1);break}{const seul=(etat.lignes.get(id)||0)===1,v=li&&(li.nextElementSibling||li.previousElementSibling);retirer(id);if(seul&&li)un('button:not(:disabled)',v||E.panneau)?.focus({preventScroll:true});else if(seul)un('.cp-case[data-id="'+id+'"] .cp-tuile',D)?.focus({preventScroll:true})}break;
    case 'retirer':{E.avis.hidden=true;const v=li.nextElementSibling||li.previousElementSibling;retirer(id,true);un('button:not(:disabled)',v)?.focus({preventScroll:true})}break;
    case 'precision':{const q=b.dataset.pour,c=q==='plat'?platActif().id:q,k=+b.dataset.k,ici=E.avis.contains(b);if(etat.precisions[c]===k&&!ici)delete etat.precisions[c];else etat.precisions[c]=k;maj(b.textContent);
      if(ici){b.setAttribute('aria-pressed','true');clearTimeout(minuterie);minuterie=setTimeout(()=>{E.avis.hidden=true},700);un('.cp-voir',D).focus({preventScroll:true})}else un('li[data-id="'+q+'"] .cp-pc button[data-k="'+k+'"]',D)?.focus({preventScroll:true})}break;
    case 'preparer':preparer();break;case 'completer':completer();break;case 'modifier':reprendre();break;
  }
});
E.onglets.addEventListener('keydown',e=>{const n=GROUPES.length,i={ArrowRight:onglet+1,ArrowLeft:onglet-1,Home:0,End:n-1}[e.key];if(i===undefined)return;e.preventDefault();changerOnglet((i+n)%n,true)});
E.rail.addEventListener('keydown',e=>{
  const c=e.target.closest('.cp-case');if(!c)return;const v=e.key==='ArrowRight'?c.nextElementSibling:e.key==='ArrowLeft'?c.previousElementSibling:null;
  if(v){e.preventDefault();un('.cp-tuile',v).focus();v.scrollIntoView({block:'nearest',inline:'nearest'})}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();retirer(c.dataset.id)}
});
D.addEventListener('cancel',e=>{e.preventDefault();if(D.classList.contains('cp-ouvert')){ouvrirPanneau(false);un('.cp-voir',D).focus({preventScroll:true})}else fermer()});
D.addEventListener('close',()=>{if(objets.size&&!D.open)nettoyer()}); // fermeture décidée par le navigateur
let refaire=0;addEventListener('resize',()=>{if(!D.open)return;cancelAnimationFrame(refaire);refaire=requestAnimationFrame(()=>{if(sequence?.isActive())sequence.progress(1);ouvrirPanneau(D.classList.contains('cp-ouvert'));mesurer();if(modeCadre==='composer')placer(false);toutPoser();relief?.dimension()})});
new MutationObserver(()=>{textes();bouton.lastChild.textContent=tx('composer');titre();rendreOnglets();rendreRail();maj();suivreMotif()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

/* ── Bouton dans la collection Signature ─────────────────────────────────────── */
const bouton=document.createElement('button');bouton.type='button';bouton.id='composer-repas';bouton.className='btn cp-entree';bouton.setAttribute('aria-haspopup','dialog');
bouton.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="11" cy="15" rx="9.3" ry="5.4"/><path d="M5.6 14.2c.9-1.5 3-2.4 5.4-2.4s4.5.9 5.4 2.4M18.5 2.6v6.4M15.3 5.8h6.4"/></svg><span></span>';bouton.lastChild.textContent=tx('composer');
bouton.onclick=()=>ouvrir('carte');
const actions=un('.story-actions');actions.prepend(bouton);actions.classList.add('cp-actions');
// Préchargement discret : seulement quand le bouton approche de l'écran, jamais en économie de données.
const precharger=()=>{if(eco())return;const p=platDuSelecteur()||plats[0];[p.v,'assiette','table'].forEach(n=>{new Image().src=IMG+n+'.webp'+VERSION})};
if('IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();('requestIdleCallback'in window?requestIdleCallback:setTimeout)(precharger)}},{rootMargin:'200px'});o.observe(bouton)}
textes();
})();

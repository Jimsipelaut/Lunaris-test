/* Lunaris v11 — wireframe padat ala Orano: terrain kontur + hero kuning detail.
   Canvas 2D proyeksi 3D sendiri (ringan, tanpa library). Drag = putar 360°,
   click-and-hold = kamera zoom masuk, cursor lingkaran besar titik kuning. */
const ox=document.getElementById('ox');
if(ox){
const cv=document.getElementById('oxCanvas'),ctx=cv.getContext('2d');
const intro=document.getElementById('oxIntro'),stage=document.getElementById('oxStage'),
track=document.getElementById('oxTrack'),slides=[...track.children],
count=document.getElementById('oxCount'),menu=document.getElementById('oxMenu'),
cursor=document.getElementById('oxCursor'),arc=cursor.querySelector('.ox-cur-arc'),
holdLbl=document.getElementById('oxHold');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let i=0,entered=false,W=0,H=0,DPR=1;

/* ---------- builder wireframe ---------- */
const Y='#ffd400',P='232,238,255'; // kuning hero, putih pucat lingkungan
function Builder(){this.e=[]}
Builder.prototype.l=function(a,b,c,a0){this.e.push([a,b,c,a0==null?1:a0])};
Builder.prototype.box=function(cx,cy,cz,w,h,d,c,div,a0){
  div=div||1;const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2,z0=cz-d/2,z1=cz+d/2;
  const cn=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
  [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]
    .forEach(e=>this.l(cn[e[0]],cn[e[1]],c,a0));
  for(let k=1;k<div;k++){const t=k/div;
    // subdivisi muka depan/belakang/atas/samping -> mesh padat
    this.l([x0+w*t,y0,z1],[x0+w*t,y1,z1],c,(a0==null?1:a0)*.55);
    this.l([x0+w*t,y0,z0],[x0+w*t,y1,z0],c,(a0==null?1:a0)*.35);
    this.l([x0,y0+h*t,z1],[x1,y0+h*t,z1],c,(a0==null?1:a0)*.55);
    this.l([x0,y1,z0+d*t],[x1,y1,z0+d*t],c,(a0==null?1:a0)*.4);
    this.l([x1,y0,z0+d*t],[x1,y1,z0+d*t],c,(a0==null?1:a0)*.45);
    this.l([x0,y0,z0+d*t],[x0,y1,z0+d*t],c,(a0==null?1:a0)*.45);
  }};
Builder.prototype.cyl=function(cx,cy,cz,r,h,c,seg,axis,a0){
  seg=seg||20;axis=axis||'y';const ring=t=>{const pts=[];
    for(let k=0;k<seg;k++){const a=k/seg*Math.PI*2,co=Math.cos(a)*r,si=Math.sin(a)*r;
      pts.push(axis==='y'?[cx+co,cy+t,cz+si]:axis==='z'?[cx+co,cy+si,cz+t]:[cx+t,cy+co,cz+si])}return pts};
  const A=ring(-h/2),B=ring(h/2),M=ring(0);
  for(let k=0;k<seg;k++){const n=(k+1)%seg;
    this.l(A[k],A[n],c,a0);this.l(B[k],B[n],c,a0);this.l(M[k],M[n],c,(a0==null?1:a0)*.5);
    this.l(A[k],B[k],c,(a0==null?1:a0)*.8);}
  // jari-jari tutup (roda)
  const ca=axis==='y'?[cx,cy-h/2,cz]:axis==='z'?[cx,cy,cz-h/2]:[cx-h/2,cy,cz];
  const cb=axis==='y'?[cx,cy+h/2,cz]:axis==='z'?[cx,cy,cz+h/2]:[cx+h/2,cy,cz];
  for(let k=0;k<seg;k+=2){this.l(ca,A[k],c,(a0==null?1:a0)*.6);this.l(cb,B[k],c,(a0==null?1:a0)*.6)}
};
Builder.prototype.sphere=function(cx,cy,cz,r,c,lat,lon,a0){
  lat=lat||12;lon=lon||24;
  const pt=(la,lo)=>[cx+r*Math.cos(la)*Math.cos(lo),cy+r*Math.sin(la),cz+r*Math.cos(la)*Math.sin(lo)];
  for(let a=0;a<=lat;a++){const la=-Math.PI/2+a/lat*Math.PI;
    for(let b=0;b<lon;b++)this.l(pt(la,b/lon*6.283),pt(la,(b+1)/lon*6.283),c,a0)}
  for(let b=0;b<lon;b++){const lo=b/lon*6.283;
    for(let a=0;a<lat;a++)this.l(pt(-Math.PI/2+a/lat*Math.PI,lo),pt(-Math.PI/2+(a+1)/lat*Math.PI,lo),c,(a0==null?1:a0)*.8)}
};
Builder.prototype.panel=function(cx,cy,cz,w,h,c,cols,rows,a0){ // layar/grid datar menghadap +z
  for(let k=0;k<=cols;k++)this.l([cx-w/2+w*k/cols,cy-h/2,cz],[cx-w/2+w*k/cols,cy+h/2,cz],c,a0);
  for(let k=0;k<=rows;k++)this.l([cx-w/2,cy-h/2+h*k/rows,cz],[cx+w/2,cy-h/2+h*k/rows,cz],c,a0);
};
Builder.prototype.ring=function(cx,cy,cz,r,c,tilt,seg,a0){
  seg=seg||56;let prev=null;
  for(let k=0;k<=seg;k++){const a=k/seg*6.283;
    const p=[cx+Math.cos(a)*r,cy+Math.sin(a)*r*Math.sin(tilt||.35),cz+Math.sin(a)*r*Math.cos(tilt||.35)];
    if(prev)this.l(prev,p,c,a0);prev=p}
};

/* lingkungan bersama: terrain kontur bergelombang + bangunan jauh + grid lantai */
function environment(b,seed){
  const NX=46,NZ=22;
  const hgt=(x,z)=>Math.sin(x*.55+seed)*.34+Math.cos(z*1.15+x*.28)*.26+Math.sin((x+z)*.9+seed*2)*.14;
  const pt=(ix,iz)=>{const x=-8+ix/NX*16,z=-4.6+iz/NZ*7.4;
    return [x,-2.35+hgt(x,z)*(iz/NZ*.75+.25),z]};
  for(let iz=0;iz<=NZ;iz++)for(let ix=0;ix<NX;ix++)
    b.l(pt(ix,iz),pt(ix+1,iz),P,.30+iz/NZ*.42);
  for(let ix=0;ix<=NX;ix+=2)for(let iz=0;iz<NZ;iz++)
    b.l(pt(ix,iz),pt(ix,iz+1),P,.10+iz/NZ*.22);
  // garis kontur organik melintang (seperti screenshot)
  for(let k=0;k<7;k++){let prev=null;
    for(let ix=0;ix<=60;ix++){const x=-8+ix/60*16,z=-3.4+k*.85;
      const p=[x,-2.15+hgt(x,z)+Math.sin(x*1.7+k)*.07,z];
      if(prev)b.l(prev,p,P,.52);prev=p}}
  // bangunan/gudang jauh kiri-kanan
  [[-6.4,-.9,-3.6,1.6,2.9,1.4],[-4.9,-1.4,-4,1.1,1.9,1.1],[5.6,-1.1,-3.8,1.9,2.5,1.5],
   [7,-1.6,-3.2,1,1.5,1],[3.9,-1.7,-4.2,.9,1.3,.9],[-7.4,-1.7,-2.8,.9,1.3,.9]]
   .forEach(a=>b.box(a[0],a[1],a[2],a[3],a[4],a[5],P,4,.30));
  // tiang + kabel
  [[-5.8,-1.2],[6.3,-2]].forEach(([x,z])=>{
    b.l([x,-2.3,z],[x,1.3,z],P,.4);b.l([x-.5,1.05,z],[x+.5,1.05,z],P,.4);
    b.l([x-.5,1.05,z],[x+.5,.75,z],P,.22)});
  // partikel/debu titik garis pendek
  let s=seed*997+13;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let k=0;k<90;k++){const x=-7+rnd()*14,y=-1.8+rnd()*4.4,z=-4+rnd()*6;
    b.l([x,y,z],[x+.05,y,z],P,.35)}
}

/* ---------- 5 hero object (yang kita build), kuning detail ---------- */
function sceneOperate(b){ // rak stok + terminal POS + roda troli
  const X=-1.7;
  // rak gudang 3 tingkat penuh kotak subdivided
  for(let lvl=0;lvl<3;lvl++){const y=-1.55+lvl*1.05;
    b.box(X-1.55,y,-.9,2.5,.09,.95,Y,8,.95);
    for(let k=0;k<4;k++)b.box(X-2.45+k*.62,y+.34,-.9,.52,.58,.8,k%3?Y:P,3,k%3?.95:.5);}
  [-2.78,-.32].forEach(dx=>{b.box(X+dx,-.55,-.48,.09,3.1,.09,Y,6);b.box(X+dx,-.55,-1.32,.09,3.1,.09,Y,6);
    for(let k=0;k<7;k++)b.l([X+dx,-2+k*.5,-.48],[X+dx,-1.75+k*.5,-1.32],Y,.55)});
  // counter + monitor POS detail
  b.box(X+.85,-1.85,.55,2.3,.75,1.15,Y,6,.9);
  b.box(X+.55,-.28,.42,1.55,1.12,.09,Y,2,1);
  b.panel(X+.55,-.28,.475,1.38,.95,Y,7,6,.75);
  b.box(X+.55,-.02,.49,.62,.16,.02,Y,3,1);            // bar total
  for(let r=0;r<4;r++)for(let c=0;c<3;c++)              // tombol angka di layar
    b.box(X+.98+c*.17,-.42-r*.17,.49,.13,.13,.02,Y,1,.9);
  b.l([X+.55,-.84,.42],[X+.55,-1.28,.5],Y,1);b.box(X+.55,-1.34,.52,.7,.08,.5,Y,4);
  // keyboard grid + printer struk + gulungan
  b.box(X+.55,-1.42,1.02,1.25,.07,.48,Y,2,.95);
  for(let r=0;r<4;r++)for(let c=0;c<11;c++)
    b.box(X+.03+c*.105,-1.375,.87+r*.105,.085,.025,.085,Y,1,.8);
  b.box(X+1.62,-1.18,.55,.52,.55,.62,Y,4,1);
  b.cyl(X+1.62,-.82,.55,.17,.4,Y,18,'x',.95);
  b.panel(X+1.62,-.48,.62,.34,.5,Y,3,6,.85);           // struk keluar
  b.box(X+1.62,-1.02,.875,.3,.1,.02,Y,2,1);
  // scanner barcode + troli roda besar berjari-jari (echo roda rover screenshot)
  b.box(X-.55,-1.05,.75,.16,.5,.3,Y,3,1);b.l([X-.55,-.8,.75],[X-.2,-.55,1.1],Y,.7);
  b.cyl(X-.9,-1.95,1.15,.52,.14,Y,28,'z',1);b.cyl(X+1.15,-1.95,1.15,.52,.14,Y,28,'z',1);
  b.cyl(X+.12,-2.12,1.15,.34,.12,P,22,'z',.65);
  b.l([X-.9,-1.95,1.15],[X+1.15,-1.95,1.15],Y,.8);
}
function scenePresensi(b){ // HP presensi QR + gerbang turnstile + badge
  const X=-1.7;
  b.box(X,-.15,0,1.65,3.3,.16,Y,2,1);
  b.panel(X,-.15,.09,1.45,3.05,Y,6,14,.5);
  b.cyl(X,1.32,.1,.07,.03,Y,16,'z',1);                 // kamera
  // QR modules padat
  let s=42;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let r=0;r<11;r++)for(let c=0;c<11;c++){
    const finder=(r<3&&c<3)||(r<3&&c>7)||(r>7&&c<3);
    if(finder||rnd()>.52)b.box(X-.55+c*.11,.78-r*.11,.11,.09,.09,.02,Y,1,.95)}
  b.box(X,-.62,.11,1.1,.3,.02,Y,4,1);                  // nama/status
  b.box(X,-1.08,.11,.8,.18,.02,Y,3,.9);
  b.l([X-1.05,.35,.35],[X+1.05,.35,.35],Y,1);          // garis scan
  b.l([X-1.05,.42,.35],[X+1.05,.42,.35],Y,.45);
  // turnstile dua tiang + palang
  [-2.9,.5].forEach(dx=>{b.box(X+dx,-1.25,-.7,.34,2.2,.9,P,4,.55);
    b.cyl(X+dx,-.28,-.7,.13,.1,Y,16,'y',.95)});
  for(let k=0;k<3;k++){const a=k/3*6.283;
    b.l([X+2.2,-.55,-.7],[X+2.2+Math.cos(a)*.02,-.55+Math.sin(a)*.85,-.7+Math.cos(a)*.85],Y,.95)}
  b.cyl(X+2.2,-.55,-.7,.16,.3,Y,18,'x',1);
  // badge karyawan melayang
  b.box(X+1.95,.95,.5,.85,1.25,.05,Y,3,.95);
  b.cyl(X+1.95,1.22,.54,.2,.03,Y,20,'z',1);
  b.panel(X+1.95,.62,.54,.6,.45,Y,4,4,.8);
  b.ring(X+1.95,1.72,.5,.16,Y,.2,24,.9);
}
function sceneAnalyze(b){ // dashboard + bar 3D + garis tren
  const X=-1.7;
  b.box(X,.55,-.8,3.6,2.1,.1,Y,2,.95);
  b.panel(X,.55,-.74,3.35,1.85,Y,10,6,.45);
  const hs=[.7,1.15,.9,1.5,1.95];
  hs.forEach((h,k)=>{b.box(X-1.35+k*.68,-1.95+h/2,.45,.48,h,.48,Y,3,1);
    b.box(X-1.35+k*.68,-1.95+h+.14,.45,.2,.1,.2,Y,1,.95)});
  let prev=null;for(let k=0;k<=40;k++){const t=k/40;
    const p=[X-1.6+t*3.2,-.9+t*1.9+Math.sin(t*9)*.22,.75];
    if(prev)b.l(prev,p,Y,1);prev=p}
  hs.forEach((h,k)=>b.sphere(X-1.35+k*.68,-1.95+h+.42,.75,.09,Y,6,12,.95));
  // donat chart kiri atas + legenda
  b.ring(X-1.15,1.05,-.68,.42,Y,.12,36,1);b.ring(X-1.15,1.05,-.68,.27,Y,.12,32,.8);
  for(let k=0;k<4;k++)b.box(X-.35,1.32-k*.34,-.68,1.15,.13,.02,k?P:Y,3,k?.55:1);
  // sumbu + grid lantai grafik
  b.l([X-1.85,-1.95,.45],[X+1.85,-1.95,.45],Y,1);
  b.l([X-1.85,-1.95,.45],[X-1.85,1.2,.45],Y,.8);
  for(let k=0;k<6;k++)b.l([X-1.85,-1.95+k*.55,.45],[X+1.85,-1.95+k*.55,.45],P,.28);
}
function sceneBuild(b){ // browser + HP + server rack + orbit
  const X=-1.7;
  b.box(X-.35,.15,-.5,3.3,2.5,.1,Y,2,.95);
  b.panel(X-.35,.0,-.44,3.05,1.95,Y,9,7,.45);
  b.l([X-2,1.08,-.44],[X+1.3,1.08,-.44],Y,1);
  [-1.78,-1.52,-1.26].forEach(dx=>b.cyl(X+dx,1.24,-.43,.07,.03,Y,14,'z',1));
  b.box(X-.95,.62,-.42,1.7,.34,.02,Y,4,1);             // headline
  for(let r=0;r<3;r++)b.box(X-.95,.18-r*.3,-.42,1.45-r*.25,.13,.02,P,3,.6);
  b.box(X-1.35,-.78,-.42,.85,.3,.02,Y,2,1);            // tombol
  b.box(X+.72,-.15,-.42,.95,1.25,.02,Y,4,.85);         // gambar hero
  b.sphere(X+.72,.05,-.4,.3,Y,8,16,.8);
  // HP di depan kanan
  b.box(X+1.75,-.75,.65,1.0,2.0,.13,Y,2,1);
  b.panel(X+1.75,-.75,.73,.84,1.8,Y,4,9,.55);
  b.box(X+1.75,-.15,.75,.6,.42,.02,Y,2,.95);
  b.box(X+1.75,-1.25,.75,.55,.2,.02,Y,2,.95);
  // server rack kiri
  b.box(X-2.55,-1.05,-.2,.75,2.3,.8,P,3,.6);
  for(let k=0;k<6;k++){b.box(X-2.55,-1.95+k*.36,.22,.62,.26,.03,k%2?Y:P,3,k%2?.95:.55);
    b.cyl(X-2.32,-1.95+k*.36,.25,.035,.02,Y,10,'z',1)}
  b.ring(X-.2,-.1,.1,2.55,Y,.42,64,.55);
  b.sphere(X+2.15,1.15,.55,.14,Y,8,14,1);
  b.sphere(X-2.6,-1.5,.7,.1,Y,8,14,.9);
}
function sceneLunaris(b){ // bulan wireframe padat + cincin + satelit
  const X=-1.7;
  b.sphere(X,.05,0,1.55,Y,16,32,1);
  b.sphere(X+.62,.42,.95,.34,Y,10,18,.85);             // kawah
  b.sphere(X-.75,-.5,1.18,.24,Y,8,14,.8);
  b.sphere(X-.25,.85,1.25,.17,Y,8,12,.75);
  b.ring(X,-.15,0,2.5,Y,.38,72,.9);
  b.ring(X,-.15,0,2.85,Y,.38,72,.45);
  // satelit di cincin
  const sx=X+2.28,sy=.72,sz=.9;
  b.box(sx,sy,sz,.42,.42,.42,Y,3,1);
  b.panel(sx-.62,sy,sz,.72,.34,Y,5,2,.9);b.panel(sx+.62,sy,sz,.72,.34,Y,5,2,.9);
  b.l([sx,sy+.21,sz],[sx,sy+.55,sz],Y,1);b.cyl(sx,sy+.62,sz,.09,.04,Y,14,'y',1);
  // bintang salib
  [[-4.3,1.9,-1.5],[1.3,2.1,-2],[-3.6,-1.3,.8],[.9,-1.9,1.2]].forEach(p=>{
    b.l([p[0]-.22,p[1],p[2]],[p[0]+.22,p[1],p[2]],Y,.95);
    b.l([p[0],p[1]-.22,p[2]],[p[0],p[1]+.22,p[2]],Y,.95)});
}
/* Perf: scene dibangun malas (scene 1 langsung, sisanya saat idle) dan
   disimpan flat Float32Array [x1,y1,z1,x2,y2,z2,alpha,isYellow] dengan
   alpha kuning sudah dikali 1.25 dan x sudah digeser +1.7 (pusat hero),
   supaya loop render tanpa alokasi array per titik. */
const SCENE_FN=[sceneOperate,scenePresensi,sceneAnalyze,sceneBuild,sceneLunaris];
const SCENES=new Array(SCENE_FN.length);
function buildScene(k){
  if(SCENES[k])return SCENES[k];
  const b=new Builder();environment(b,k+1);SCENE_FN[k](b);
  const e=b.e,flat=new Float32Array(e.length*8);
  for(let n=0;n<e.length;n++){const a=e[n][0],bb=e[n][1],isY=e[n][2]===Y?1:0,o=n*8;
    flat[o]=a[0]+1.7;flat[o+1]=a[1];flat[o+2]=a[2];
    flat[o+3]=bb[0]+1.7;flat[o+4]=bb[1];flat[o+5]=bb[2];
    flat[o+6]=e[n][3]*(isY?1.25:1);flat[o+7]=isY}
  return SCENES[k]=flat;
}
buildScene(0);
const idle=window.requestIdleCallback||((f)=>setTimeout(f,300));
idle(()=>{for(let k=1;k<SCENE_FN.length;k++)buildScene(k)},{timeout:1500});

/* ---------- state kamera / interaksi ---------- */
let yaw=-.32,pitch=.16,tYaw=yaw,tPitch=pitch,vYaw=0,vPitch=0;
let zoom=1,tZoom=1,glitchT=0,hoverX=0,hoverY=0,tHoverX=0,tHoverY=0;
let drag=null,holdTimer=null,holding=false,holdStart=0,moved=0,raf=0,visible=true;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

document.querySelectorAll('[data-glitch]').forEach(el=>{
  const t=el.textContent;el.setAttribute('aria-label',t);
  el.innerHTML=t.split('').map((c,n)=>`<span style="--n:${n}">${c}</span>`).join('')});
function glitchText(el){if(!el)return;el.classList.remove('glitching');void el.offsetWidth;
  el.classList.add('glitching');setTimeout(()=>el.classList.remove('glitching'),700)}
function go(n){
  const ni=clamp(n,0,slides.length-1);if(ni===i&&entered)return;
  i=ni;glitchT=1;buildScene(i);
  track.style.transform=`translateX(${-i*100}%)`;
  slides.forEach((el,k)=>el.classList.toggle('on',k===i));
  count.querySelector('b').textContent='0'+(i+1);
  count.querySelector('span').textContent=i+1<slides.length?'0'+(i+2):'00';
  count.classList.remove('roll');void count.offsetWidth;count.classList.add('roll');
  document.getElementById('oxPrev').style.opacity=i===0?.25:1;
  document.getElementById('oxNext').style.opacity=i===slides.length-1?.25:1;
  glitchText(slides[i].querySelector('.ox-verb'));wake();
}
function enter(){if(entered)return;entered=true;
  intro.classList.add('out');glitchText(intro.querySelector('.ox-big'));glitchT=1;
  setTimeout(()=>{intro.hidden=true;stage.hidden=false;count.hidden=false;
    requestAnimationFrame(()=>{stage.classList.add('in');slides[0].classList.add('on');
      glitchText(slides[0].querySelector('.ox-verb'));wake()})},620);wake()}
document.getElementById('oxEnter').onclick=enter;
document.getElementById('oxPrev').onclick=()=>go(i-1);
document.getElementById('oxNext').onclick=()=>go(i+1);
document.getElementById('oxMenuBtn').onclick=()=>{menu.hidden=!menu.hidden;
  ox.classList.toggle('menu-open',!menu.hidden)};
menu.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{
  menu.hidden=true;ox.classList.remove('menu-open');
  const was=entered;enter();setTimeout(()=>go(+b.dataset.go),was?60:760)});
addEventListener('keydown',e=>{if(!entered)return;
  if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)});
let wheelLock=false;
ox.addEventListener('wheel',e=>{if(!entered||wheelLock||Math.abs(e.deltaY)<24)return;
  wheelLock=true;go(i+(e.deltaY>0?1:-1));setTimeout(()=>wheelLock=false,800)},{passive:true});

/* pointer: drag putar 360°, tahan diam = zoom kamera masuk */
function setCursor(e,r){r=r||ox.getBoundingClientRect();
  cursor.style.transform=`translate(${e.clientX-r.left}px,${e.clientY-r.top}px) translate(-50%,-50%)`;
  cursor.classList.add('show')}
ox.addEventListener('pointermove',e=>{
  const r=ox.getBoundingClientRect();
  setCursor(e,r);
  tHoverX=(e.clientX-r.left)/r.width-.5;tHoverY=(e.clientY-r.top)/r.height-.5;
  if(drag&&e.pointerId===drag.id){
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
    moved+=Math.abs(dx)+Math.abs(dy);
    if(moved>7){clearTimeout(holdTimer);if(holding)endHold()}
    tYaw+=dx*.0085;                       // 360° tanpa batas
    tPitch=clamp(tPitch+dy*.005,-.85,.95);
    vYaw=dx*.0085;vPitch=dy*.005;wake();
  }else wake();
});
ox.addEventListener('pointerdown',e=>{
  if(e.target.closest('button,a,nav'))return;
  setCursor(e);drag={id:e.pointerId,x:e.clientX,y:e.clientY};moved=0;vYaw=vPitch=0;
  ox.classList.add('grabbing');
  try{ox.setPointerCapture(e.pointerId)}catch(err){}
  clearTimeout(holdTimer);
  holdTimer=setTimeout(()=>{if(drag&&moved<=7){holding=true;holdStart=performance.now();
    tZoom=2.05;ox.classList.add('zooming');cursor.classList.add('hold');
    holdLbl.textContent='ZOOM — LEPAS UNTUK KEMBALI';wake()}},200);
  wake();
});
function endHold(){holding=false;tZoom=1;ox.classList.remove('zooming');
  cursor.classList.remove('hold');arc.style.strokeDashoffset=289;
  holdLbl.textContent='CLICK AND HOLD';wake()}
function endPointer(e){
  clearTimeout(holdTimer);
  if(holding)endHold();
  if(drag&&e.pointerId===drag.id)drag=null;
  ox.classList.remove('grabbing');wake();
}
ox.addEventListener('pointerup',endPointer);
ox.addEventListener('pointercancel',endPointer);
ox.addEventListener('pointerleave',()=>{cursor.classList.remove('show')});
ox.addEventListener('dblclick',e=>{if(e.target.closest('button,a'))return;
  tYaw=-.32;tPitch=.16;vYaw=vPitch=0;wake()});

/* ---------- render ---------- */
function resize(){const r=ox.getBoundingClientRect();
  /* cap DPR 1.25 + budget ~3,2 Mpx: layar 2560x1440 turun ke DPR 1
     (3,7 Mpx) dari 5,8 Mpx; laptop/HP umum tidak berubah */
  DPR=Math.max(1,Math.min(devicePixelRatio||1,1.25,
    Math.sqrt(3.2e6/Math.max(1,r.width*r.height))));
  W=r.width;H=r.height;
  cv.width=W*DPR;cv.height=H*DPR;wake()}
let resizeQueued=false;
addEventListener('resize',()=>{if(resizeQueued)return;resizeQueued=true;
  requestAnimationFrame(()=>{resizeQueued=false;resize()})});
new IntersectionObserver(en=>{visible=en[0].isIntersecting;wake()}).observe(ox);
document.addEventListener('visibilitychange',wake);

/* bucket alpha tetap (21 level x kuning/pucat), dipakai ulang tiap frame;
   strokeStyle dihitung sekali. tint glitch memakai 21 bucket pertama. */
const buckets=Array.from({length:42},()=>[]);
const styleTable=rgb=>Array.from({length:21},(_,k)=>`rgba(${rgb},${k/20})`);
const STY={y:styleTable('255,212,0'),p:styleTable(P),
  red:styleTable('255,0,76'),cyan:styleTable('0,229,255')};
function drawScene(flat,time,oxOff,oyOff,tint,alphaMul,shear){
  const cyaw=Math.cos(yaw),syaw=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const mobile=W<760;
  const scale=Math.min(W,H)*(mobile?.20:.215)*zoom;
  const cx=W*(mobile?.5:.30)+(zoom-1)*W*.06+oxOff;
  const cyy=H*(mobile?.40:.54)+oyOff;
  const hx=hoverX*18,hy=hoverY*12,fBase=scale*7.4,bandH=H/9;
  for(let k=0;k<42;k++)buckets[k].length=0;
  const used=[];
  for(let o=0;o<flat.length;o+=8){
    let x=flat[o],y=flat[o+1],z=flat[o+2];
    let x1=x*cyaw+z*syaw,z1=-x*syaw+z*cyaw;
    let y1=y*cp-z1*sp,d=10.5-(y*sp+z1*cp);
    if(d<2.2)continue;
    let f=fBase/d;let ax=cx+x1*f+hx,ay=cyy-y1*f+hy;
    x=flat[o+3];y=flat[o+4];z=flat[o+5];
    x1=x*cyaw+z*syaw;z1=-x*syaw+z*cyaw;
    y1=y*cp-z1*sp;const d2=10.5-(y*sp+z1*cp);
    if(d2<2.2)continue;
    f=fBase/d2;let bx=cx+x1*f+hx,by=cyy-y1*f+hy;
    if((ax<-60&&bx<-60)||(ax>W+60&&bx>W+60)||
       (ay<-60&&by<-60)||(ay>H+60&&by>H+60))continue; // di luar layar
    const depth=clamp(1-(d+d2)/28,.12,1);
    const ai=Math.round(clamp(flat[o+6]*depth,0,1)*alphaMul*20);
    if(ai<=0)continue;
    if(shear){ // irisan glitch: geser x per pita-y, dalam pass yang sama
      ax+=Math.sin(Math.floor(clamp(ay,0,H-1)/bandH)*7.3+time*40)*36*shear;
      bx+=Math.sin(Math.floor(clamp(by,0,H-1)/bandH)*7.3+time*40)*36*shear;
    }
    const bi=tint?ai:(flat[o+7]?21+ai:ai);
    const arr=buckets[bi];
    if(!arr.length)used.push(bi);
    arr.push(ax,ay,bx,by);
  }
  ctx.lineWidth=Math.max(1,DPR*.8);
  for(const bi of used){
    const arr=buckets[bi];
    ctx.strokeStyle=tint?STY[tint][bi]:(bi>=21?STY.y[bi-21]:STY.p[bi]);
    ctx.beginPath();
    for(let k=0;k<arr.length;k+=4){ctx.moveTo(arr[k],arr[k+1]);ctx.lineTo(arr[k+2],arr[k+3])}
    ctx.stroke();
  }
}
let lastDraw=0;
function frame(now){
  raf=0;
  if(!visible||document.hidden)return;
  /* Perf: interaksi/transisi/glitch = rAF penuh; diam (hanya idle sway)
     dibatasi ~24fps. Sebelumnya loop 60fps jalan terus walau diam. */
  const busy=drag||holding||glitchT>.02||
    Math.abs(tYaw-yaw)>.002||Math.abs(tPitch-pitch)>.002||
    Math.abs(tZoom-zoom)>.002||Math.abs(tHoverX-hoverX)>.004||
    Math.abs(tHoverY-hoverY)>.004||Math.abs(vYaw)>.0004||Math.abs(vPitch)>.0004;
  if(!reduced&&!busy&&now-lastDraw<41){raf=requestAnimationFrame(frame);return}
  const dt=lastDraw?Math.min(50,now-lastDraw):16.7;lastDraw=now;
  const t=now/1000;
  if(!drag&&!reduced){tYaw+=vYaw;tPitch=clamp(tPitch+vPitch,-.85,.95);
    vYaw*=.94;vPitch*=.94;
    if(Math.abs(vYaw)<.0004)tYaw+=Math.sin(t*.35)*.00045*(dt/16.7); // idle sway
  }
  yaw+=(tYaw-yaw)*.14;pitch+=(tPitch-pitch)*.14;
  zoom+=(tZoom-zoom)*.075;
  hoverX+=(tHoverX-hoverX)*.06;hoverY+=(tHoverY-hoverY)*.06;
  if(holding){const p=clamp((now-holdStart)/900,0,1);
    arc.style.strokeDashoffset=289*(1-p)}
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.clearRect(0,0,W,H);
  const edges=buildScene(i);
  if(glitchT>0.02&&!reduced){
    const g=glitchT;
    /* streak chromatic + irisan horizontal dalam 3 pass
       (sebelumnya 11 pass: 2 chromatic + 9 pita clip) */
    drawScene(edges,t,-14*g,2*g,'red',.55*g+.2,0);
    drawScene(edges,t,14*g,-2*g,'cyan',.55*g+.2,0);
    drawScene(edges,t,0,0,null,1,g);
    glitchT*=Math.pow(.86,dt/16.7);
  }else{
    drawScene(edges,t,0,0,null,1,0);
  }
  if(!reduced)raf=requestAnimationFrame(frame);
}
function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
resize();wake();
if(location.hash.startsWith('#enter')||location.hash.startsWith('#hold')){
  entered=true;intro.hidden=true;stage.hidden=false;count.hidden=false;
  stage.classList.add('in');slides[0].classList.add('on');
  const m=location.hash.match(/\d/);if(m)go(+m[0]-1);
  if(location.hash.startsWith('#hold')){holding=true;holdStart=performance.now()-800;
    tZoom=2.05;zoom=2.05;ox.classList.add('zooming');cursor.classList.add('show','hold');
    cursor.style.transform=`translate(${W*.3}px,${H*.52}px) translate(-50%,-50%)`}
  glitchT=0;wake();
}
}

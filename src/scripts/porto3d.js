import{mount,cube,box,ring,bars,star,cluster,octa,paint,C}from'./lite3d.js';
// Objek solid berisi: wajah terisi (faces) + detail modul per project.
const F={o:'rgba(194,65,12,.88)',c:'rgba(91,122,140,.85)',v:'rgba(138,122,92,.85)',
 w:'rgba(214,208,194,.95)',d:'rgba(38,34,28,.94)',g:'rgba(94,122,90,.85)'};
const B=(w,h,d,fill,at,extra={})=>paint(box(w,h,d),C.w,1,{fill,at,...extra});
const O=(s,fill,at,extra={})=>paint(octa(s),C.w,1,{fill,at,...extra});
const qrTiles=()=>{const out=[],n=7;let s=13;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const corner=(x<2&&y<2)||(x>n-3&&y<2)||(x<2&&y>n-3);
  if(corner||rnd()>.42)out.push(B(.11,.11,.05+((x*y)%3)*.03,corner?F.o:(x+y)%3?F.c:F.w,
   [(x-(n-1)/2)*.27,(y-(n-1)/2)*.27,0]))}return out};
const SCENES={
 // gudang: rak 3 tingkat berisi balok stok + terminal POS + cincin
 sagara:()=>[B(1.5,.07,.7,F.d,[0,-.78,0]),B(1.5,.07,.7,F.d,[0,-.28,0]),B(1.5,.07,.7,F.d,[0,.22,0]),
  B(.07,1.15,.7,F.d,[-.72,-.28,0]),B(.07,1.15,.7,F.d,[.72,-.28,0]),
  B(.34,.4,.5,F.o,[-.45,-.53,0]),B(.3,.4,.5,F.c,[-.05,-.53,.05]),B(.34,.4,.5,F.v,[.38,-.53,0]),
  B(.3,.4,.5,F.w,[-.48,-.03,0]),B(.36,.4,.5,F.o,[-.02,-.03,-.04]),B(.28,.4,.5,F.g,[.42,-.03,.04]),
  B(.36,.42,.5,F.c,[-.4,.47,0]),B(.3,.42,.5,F.v,[.02,.47,.05]),B(.34,.42,.5,F.o,[.45,.47,0]),
  B(.5,.34,.06,F.w,[1.05,-.55,.35]),B(.42,.26,.03,F.c,[1.05,-.55,.4]),
  paint(ring(1.45,48,.4),C.o,1.6,{spin:.35})],
 // panel QR solid berisi ubin + garis scan + cincin
 qr:()=>[B(1.08,1.08,.09,F.d,[0,0,-.08]),...qrTiles(),
  B(1.15,.05,.05,F.o,[0,.28,.16]),paint(ring(1.42,48,.85),C.v,1.4,{spin:-.3})],
 // batang cohort solid + platform + titik tren
 cohort:()=>[B(1.7,.07,.8,F.d,[0,-.82,0]),
  ...bars([.3,.52,.78,1.05]).map((b,i)=>paint(b,C.w,1,{fill:[F.v,F.c,F.o,F.g][i]})),
  O(.13,F.o,[-.72,.02,.3]),O(.13,F.c,[-.24,.28,.3]),O(.13,F.g,[.24,.55,.3]),O(.16,F.o,[.72,.85,.3]),
  paint(ring(1.45,48,.32),C.w,1.1,{spin:.25})],
 // skema bintang: inti + node solid
 star:()=>[paint(star(9),C.c,1.5,{dotR:4.5}),O(.4,F.o,[0,0,0],{spin:.6}),
  ...Array.from({length:9},(_,i)=>{const a=i/9*Math.PI*2;
   return O(.14,[F.c,F.v,F.g][i%3],[Math.cos(a)*1.05,Math.sin(a)*.8,Math.sin(a*2)*.35])}),
  paint(ring(1.42,48,.65),C.v,1.3,{spin:-.25})],
 // HP solid + widget melayang
 phone:()=>[B(.52,1.02,.1,F.d,[0,0,0]),B(.44,.9,.04,F.c,[0,0,.07]),
  B(.34,.16,.03,F.w,[0,.28,.1]),B(.34,.16,.03,F.o,[0,.02,.1]),B(.34,.16,.03,F.v,[0,-.24,.1]),
  B(.3,.3,.3,F.o,[.92,-.5,.3],{spin:.7}),O(.24,F.v,[-.92,.55,.2],{spin:-.6}),
  B(.22,.22,.22,F.g,[-.85,-.62,.25],{spin:.5}),paint(ring(1.35,48,.7),C.c,1.2,{spin:.3})],
 // klaster ML: titik besar + inti + satelit
 cluster:()=>[paint(cluster(40),C.v,1.2,{dotR:4}),O(.46,F.o,[0,0,0],{spin:.5}),
  O(.2,F.c,[.95,.5,.2]),O(.18,F.g,[-.95,-.45,.25]),O(.16,F.v,[-.8,.6,-.1]),
  paint(ring(1.42,48,.5),C.c,1.3,{spin:.3})],
};
export function initPorto3D(){
 document.querySelectorAll('[data-porto3d]').forEach(card=>{
  const stage=card.querySelector('.porto-stage')||card;
  mount(stage,SCENES[card.dataset.porto3d]||SCENES.cluster,
   {drag:true,dragEl:card,scale:.46,cy:.48,idle:true});
 });
}

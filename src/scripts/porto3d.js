import{mount,cube,box,ring,bars,star,cluster,qrGrid,octa,paint,C}from'./lite3d.js';
const SCENES={
 sagara:()=>[paint(box(.85,.32,.85),C.o,1.4,{at:[0,.45,0]}),paint(box(.7,.32,.7),C.w,1.1,{at:[0,0,0]}),
   paint(box(.55,.32,.55),C.v,1.1,{at:[0,-.45,0]}),paint(ring(1.25,44,.45),C.c,1,{spin:.4})],
 qr:()=>[paint(qrGrid(),C.c,1.1),paint(box(1.02,1.02,.06),C.o,1.4),paint(ring(1.3,44,.9),C.v,.9,{spin:-.3})],
 cohort:()=>[...bars([.25,.45,.7,1]).map((b,i)=>paint(b,[C.v,C.c,C.o,C.o][i],1.3)),
   paint(ring(1.35,44,.35),C.w,.8,{spin:.25})],
 star:()=>[paint(star(9),C.c,1.1),paint(octa(.34),C.o,1.5,{spin:.6}),paint(ring(1.3,44,.7),C.v,.9,{spin:-.25})],
 phone:()=>[paint(box(.48,.95,.09),C.w,1.4),paint(box(.38,.78,.02),C.c,1,{at:[0,0,.07]}),
   paint(cube(.22),C.o,1.2,{at:[.85,-.5,.3],spin:.7}),paint(octa(.2),C.v,1.2,{at:[-.85,.55,.2],spin:-.6})],
 cluster:()=>[paint(cluster(34),C.v,1),paint(octa(.4),C.o,1.4,{spin:.5}),paint(ring(1.3,44,.55),C.c,.9,{spin:.3})],
};
export function initPorto3D(){
 document.querySelectorAll('[data-porto3d]').forEach(card=>{
  const stage=card.querySelector('.porto-stage')||card;
  mount(stage,SCENES[card.dataset.porto3d]||SCENES.cluster,{drag:true,dragEl:card,scale:.36});
 });
}

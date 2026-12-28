import{mount,octa,cube,ring,cluster,paint,C}from'./lite3d.js';
export function initHero3D(){
 mount(document.querySelector('[data-hero3d]'),()=>[
  paint(octa(.72),C.o,1.6),
  paint(octa(.42),C.w,1,{spin:.5}),
  paint(cube(.95),C.v,1,{spin:-.18}),
  paint(ring(1.35,48,.5),C.o,1.1,{spin:.25}),
  paint(ring(1.55,48,1.15),C.c,.9,{spin:-.16}),
  paint(cluster(46),C.c,.7),
 ],{mouse:true,scale:.30});
}

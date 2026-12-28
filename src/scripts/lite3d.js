// Lite3D — mesin wireframe 3D canvas 2D, tanpa library.
// Satu rAF bersama untuk semua canvas yang terlihat, DPR maks 1.25, 30fps.
const scenes=new Set();let raf=0,last=0;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// loop hanya hidup bila ada scene aktif+terlihat; 30fps cukup untuk gerak lambat
function loop(t){raf=0;let any=false;
 scenes.forEach(s=>{if(s.visible&&s.active){any=true;if(t-last>=33)s.draw(t/1000)}});
 if(any){if(t-last>=33)last=t;raf=requestAnimationFrame(loop)}}
function wake(){if(!raf&&!reduced())raf=requestAnimationFrame(loop)}
export function mount(host,build,opts={}){
 if(!host||host.dataset.ready)return;host.dataset.ready='1';
 const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
 cv.style.cssText='display:block;width:100%;height:100%';host.appendChild(cv);
 const ctx=cv.getContext('2d');const st={rx:-.42,ry:.6,vx:0,vy:.004,mx:0,my:0,hover:0,drag:false};
 const shapes=build();let W=0,H=0;
 const resize=()=>{const r=host.getBoundingClientRect(),d=1;
  W=Math.max(50,r.width);H=Math.max(50,r.height);cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)};
 resize();new ResizeObserver(resize).observe(host);
 const scene={visible:false,active:!opts.idle,draw(t){
  if(!st.drag){st.vy+=(.004-st.vy)*.02;st.ry+=st.vy+(st.hover?.012:0);st.rx+= (opts.mouse?st.my*.35:-.42-st.rx)*.04;if(opts.mouse)st.ry+=st.mx*.002}
  ctx.clearRect(0,0,W,H);
  const cx=W*(opts.cx??.5),cy=H*(opts.cy??.5),S=Math.min(W,H)*(opts.scale||.34),f=4.2;
  const cosY=Math.cos(st.ry),sinY=Math.sin(st.ry),cosX=Math.cos(st.rx),sinX=Math.sin(st.rx);
  const proj=p=>{let[x,y,z]=p;let x1=x*cosY-z*sinY,z1=x*sinY+z*cosY,y1=y*cosX-z1*sinX,z2=y*sinX+z1*cosX;
   const k=f/(f+z2);return[cx+x1*S*k,cy+y1*S*k,k,z2]};
  const items=[];
  shapes.forEach(sh=>{
   const pts=sh.pts.map(p=>{const q=sh.spin?[p[0]*Math.cos(t*sh.spin)-p[2]*Math.sin(t*sh.spin),p[1],p[0]*Math.sin(t*sh.spin)+p[2]*Math.cos(t*sh.spin)]:p;
    return proj([q[0]+(sh.at?.[0]||0),q[1]+(sh.at?.[1]||0)+Math.sin(t*1.2+(sh.phase||0))*.03,q[2]+(sh.at?.[2]||0)])});
   (sh.faces||[]).forEach(fc=>items.push({face:fc.map(i=>pts[i]),c:sh.fill||sh.color,z:fc.reduce((a,i)=>a+pts[i][3],0)/fc.length}));
   sh.edges.forEach(e=>items.push({a:pts[e[0]],b:pts[e[1]],c:sh.color,w:sh.w||1.2,z:(pts[e[0]][3]+pts[e[1]][3])/2}));
   if(sh.dots)pts.forEach(p=>items.push({dot:p,c:sh.color,r:sh.dotR,z:p[3]}));
  });
  items.sort((a,b)=>b.z-a.z);
  ctx.lineCap='round';
  items.forEach(it=>{const a=Math.max(.12,Math.min(1,1.15-it.z*.28));
   if(it.face){ctx.globalAlpha=Math.max(.18,Math.min(.82,.95-it.z*.32));ctx.fillStyle=it.c;ctx.beginPath();
    it.face.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fill();
    ctx.globalAlpha*=.5;ctx.strokeStyle='rgba(23,21,18,.35)';ctx.lineWidth=.7;ctx.stroke();return}
   if(it.dot){ctx.globalAlpha=a;ctx.fillStyle=it.c;ctx.beginPath();ctx.arc(it.dot[0],it.dot[1],(it.r||2.1)*it.dot[2],0,7);ctx.fill();return}
   ctx.globalAlpha=a;ctx.strokeStyle=it.c;ctx.lineWidth=it.w;ctx.beginPath();ctx.moveTo(it.a[0],it.a[1]);ctx.lineTo(it.b[0],it.b[1]);ctx.stroke()});
  ctx.globalAlpha=1;
 }};
 scenes.add(scene);
 new IntersectionObserver(es=>{scene.visible=es[0].isIntersecting;
  if(scene.visible){scene.draw(1.2);wake()}},{threshold:.05}).observe(host);
 if(opts.mouse)addEventListener('pointermove',e=>{st.mx=e.clientX/innerWidth-.5;st.my=e.clientY/innerHeight-.5},{passive:true});
 if(opts.drag){let px=0,py=0,moved=0;const el=opts.dragEl||host;
  el.addEventListener('pointerenter',()=>{st.hover=1;scene.active=true;wake()});el.addEventListener('pointerleave',()=>{st.hover=0;st.drag=false;if(opts.idle){scene.active=false;scene.draw(performance.now()/1000)}});
  el.addEventListener('pointerdown',e=>{st.drag=true;scene.active=true;wake();moved=0;px=e.clientX;py=e.clientY});
  addEventListener('pointermove',e=>{if(!st.drag)return;const dx=e.clientX-px,dy=e.clientY-py;moved+=Math.abs(dx)+Math.abs(dy);
   st.vy=dx*.0012;st.ry+=dx*.012;st.rx=Math.max(-1.2,Math.min(1.2,st.rx+dy*.01));px=e.clientX;py=e.clientY},{passive:true});
  addEventListener('pointerup',()=>{if(st.drag&&moved>8)el.dataset.dragged='1',setTimeout(()=>delete el.dataset.dragged,50);st.drag=false});
  el.addEventListener('click',e=>{if(el.dataset.dragged){e.preventDefault();e.stopPropagation()}},true);
 }
 if(reduced())scene.draw(1.2);
 return scene;
}
// --- pembangun bentuk ---
export const cube=(s=1)=>{const p=[];for(const x of[-s,s])for(const y of[-s,s])for(const z of[-s,s])p.push([x,y,z]);
 const e=[];p.forEach((a,i)=>p.forEach((b,j)=>{if(j>i&&a.filter((v,k)=>v!==b[k]).length===1)e.push([i,j])}));return{pts:p,edges:e,faces:[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]}};
export const octa=(s=1)=>({pts:[[s,0,0],[-s,0,0],[0,s,0],[0,-s,0],[0,0,s],[0,0,-s]],
 edges:[[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]],faces:[[0,2,4],[0,5,2],[0,3,5],[0,4,3],[1,4,2],[1,2,5],[1,5,3],[1,3,4]]});
export const ring=(r=1,n=42,tilt=0)=>{const p=[],e=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;
  p.push([Math.cos(a)*r,Math.sin(a)*r*Math.sin(tilt),Math.sin(a)*r*Math.cos(tilt)]);e.push([i,(i+1)%n])}return{pts:p,edges:e}};
export const box=(w,h,d)=>{const c=cube(1);c.pts=c.pts.map(p=>[p[0]*w,p[1]*h,p[2]*d]);return c};
export const bars=hs=>{const out=[];hs.forEach((h,i)=>{const b=box(.16,h,.16);b.at=[(i-(hs.length-1)/2)*.48,h-.55,0];out.push(b)});return out};
export const star=n=>{const p=[[0,0,0]],e=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;
  p.push([Math.cos(a)*1.05,Math.sin(a)*.8,Math.sin(a*2)*.35]);e.push([0,i+1])}return{pts:p,edges:e,dots:true}};
export const cluster=n=>{const p=[],e=[];let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let i=0;i<n;i++)p.push([(rnd()-.5)*2.1,(rnd()-.5)*1.5,(rnd()-.5)*1.4]);
 p.forEach((a,i)=>{let best=-1,bd=9;p.forEach((b,j)=>{if(i!==j){const d=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;if(d<bd){bd=d;best=j}}});if(best>i)e.push([i,best])});
 return{pts:p,edges:e,dots:true}};
export const qrGrid=()=>{const p=[],e=[],n=6;for(let y=0;y<n;y++)for(let x=0;x<n;x++){p.push([(x-(n-1)/2)*.34,(y-(n-1)/2)*.34,0]);
  if(x<n-1&&(x*y+x+y)%3)e.push([y*n+x,y*n+x+1]);if(y<n-1&&(x+y)%2)e.push([y*n+x,(y+1)*n+x])}return{pts:p,edges:e,dots:true}};
const C={o:'#c2410c',c:'#5b7a8c',v:'#8a7a5c',w:'rgba(23,21,18,.75)'};
export const paint=(sh,color,w=1.2,extra={})=>Object.assign(sh,{color,w},extra);
export {C};

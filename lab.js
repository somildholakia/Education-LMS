"use strict";
(() => {
 const layers=[
  {name:"Structure",colors:["#bdd0ff","#7892f5","#5774e5"],note:"Start with headings, landmarks and a reading order. The document should still make sense before you apply its visual design."},
  {name:"Controls",colors:["#9ca9ff","#666fe4","#454dba"],note:"Use real buttons, links and form labels. They give people a predictable way to navigate and operate the page by touch or keyboard."},
  {name:"Feedback",colors:["#d1c5ff","#a59aeb","#8072cf"],note:"Show where focus is and confirm what changed. Keep error messages next to the relevant control and give clear instructions for fixing them."}
 ];
 const faces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
 function projection(x,y,z,angle){
  const yaw=angle*Math.PI/180,pitch=.5;
  const u=x*Math.cos(yaw)+z*Math.sin(yaw),v=z*Math.cos(yaw)-x*Math.sin(yaw);
  return [320+u*2.1,192-y*2.1*Math.cos(pitch)+v*2.1*Math.sin(pitch),v*Math.cos(pitch)+y*Math.sin(pitch)];
 }
 function geometry(angle,spread,selected){
  const drawn=[];
  layers.forEach((layer,index)=>{
   const x=90-index*8,z=62-index*5,y=(index-1)*(spread?43:20),h=9;
   const corners=[[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z],[-x,y+h,-z],[x,y+h,-z],[x,y+h,z],[-x,y+h,z]].map(point=>projection(...point,angle));
   faces.forEach((face,i)=>{
    const points=face.map(v=>corners[v]);
    drawn.push({z:points.reduce((sum,p)=>sum+p[2]/4,0),face:'<polygon points="'+points.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ")+'" fill="'+layer.colors[i===1?0:i%2?1:2]+'" opacity="'+(index===selected?1:.63)+'" stroke="#273b85" stroke-width="1.15"/>'});
   });
   for(let j=0;j<3;j++){
    const zline=-15+j*14;
    const a=projection(-x*.56,y+h+.2,zline,angle),b=projection(x*(j===2?.18:.57),y+h+.2,zline,angle);
    drawn.push({z:(a[2]+b[2])/2+.12,face:'<path d="M '+a[0]+' '+a[1]+' L '+b[0]+' '+b[1]+'" fill="none" stroke="#273b85" stroke-width="2" opacity=".50" stroke-linecap="round"/>'});
   }
  });
  return '<ellipse cx="320" cy="277" rx="209" ry="54" fill="#273b85" opacity=".07"/>'+drawn.sort((a,b)=>a.z-b.z).map(p=>p.face).join("");
 }
 function render(){
  return '<a class="more" href="#studio">Back to Study studio</a>'+title("3D accessibility lab","Rotate a layered interface and explore the three building blocks of an accessible page.")+
   '<section class="lab-layout section" aria-label="Interactive accessibility model"><div class="lab-view"><svg id="lab-visual" role="img" aria-label="A rotatable three-dimensional model of the structure, controls and feedback layers" viewBox="0 0 640 390">'+geometry(32,true,0)+'</svg><p>Drag the model sideways, or use the angle controls.</p></div>'+
   '<div class="lab-panel"><h2>Explore the layers</h2><div class="lab-layers" aria-label="Choose a layer">'+layers.map((l,i)=>'<button type="button" class="button light" data-lab-layer="'+i+'" aria-pressed="'+(i===0)+'">'+l.name+'</button>').join("")+'</div><p id="lab-detail" role="status">'+layers[0].note+'</p><label class="field">Model rotation<input type="range" id="lab-turn" min="-180" max="180" value="32"></label>'+
   '<div class="lab-actions"><button type="button" class="button light" data-lab-shift="-45">Turn left</button><button type="button" class="button light" data-lab-shift="45">Turn right</button><button type="button" class="button light" id="lab-spread" aria-pressed="true">Separate layers</button><button type="button" class="button light" id="lab-reset">Reset view</button></div></div></section>';
 }
 function inline(){
   return '<section class="inline-lab" aria-label="Interactive accessibility model"><div class="inline-lab-head"><div><span class="lab-kicker"><i aria-hidden="true"></i> INTERACTIVE LEARNING LAB</span><h2>Accessible by design</h2></div><a href="#lab" aria-label="Open the full accessibility lab">Open lab <span aria-hidden="true">↗</span></a></div>'+
   '<div class="inline-canvas"><span class="inline-axis" aria-hidden="true">01 / EXPLODED VIEW</span><svg id="lab-visual" role="img" aria-label="A rotatable three-dimensional model of the structure, controls and feedback layers" viewBox="0 0 640 390">'+geometry(32,true,0)+'</svg><span class="inline-drag">Drag to rotate</span></div>'+
   '<div class="inline-lab-foot"><div class="lab-layers" aria-label="Choose a layer">'+layers.map((l,i)=>'<button type="button" class="button light" data-lab-layer="'+i+'" aria-pressed="'+(i===0)+'">'+l.name+'</button>').join("")+'</div><div class="inline-turns"><button type="button" class="button light" data-lab-shift="-45" aria-label="Turn left">↶</button><button type="button" class="button light" data-lab-shift="45" aria-label="Turn right">↷</button></div></div>'+
   '<p id="lab-detail" class="inline-lab-detail" role="status">'+layers[0].note+'</p></section>';
 }
 function mount(){
  const svg=$("#lab-visual"),range=$("#lab-turn"),spreadButton=$("#lab-spread"),detail=$("#lab-detail");if(!svg)return;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let angle=32,spread=true,selected=0,frame=0,movement=0,drag=null;
  const norm=a=>((a+180)%360+360)%360-180;
  const draw=()=>{if(!svg.isConnected)return;svg.innerHTML=geometry(angle,spread,selected);if(range)range.value=String(Math.round(norm(angle)));};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw();});};
  function set(next,animate=false){
   cancelAnimationFrame(movement);
   const start=angle,delta=next-start;
   if(!animate||motion.matches){angle=next;schedule();return;}
   const time=performance.now();
   const tick=now=>{
    if(!svg.isConnected)return;
    const progress=Math.min((now-time)/220,1);angle=start+delta*(1-Math.pow(1-progress,3));draw();
    if(progress<1)movement=requestAnimationFrame(tick);
   };
   movement=requestAnimationFrame(tick);
  }
  range?.addEventListener("input",()=>set(Number(range.value)));
  document.querySelectorAll("[data-lab-shift]").forEach(b=>b.addEventListener("click",()=>set(angle+Number(b.dataset.labShift),true)));
  const buttons=[...document.querySelectorAll("[data-lab-layer]")];
  function choose(index){selected=index;buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));detail.textContent=layers[index].note;schedule();}
  buttons.forEach((b,i)=>b.addEventListener("click",()=>choose(i)));
  spreadButton?.addEventListener("click",()=>{spread=!spread;spreadButton.setAttribute("aria-pressed",String(spread));schedule();});
  $("#lab-reset")?.addEventListener("click",()=>{spread=true;spreadButton.setAttribute("aria-pressed","true");choose(0);set(angle+norm(32-angle),true);});
  svg.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,horizontal:false};});
  svg.addEventListener("pointermove",e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.horizontal){if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}if(Math.abs(dx)<5)return;drag.horizontal=true;try{svg.setPointerCapture(e.pointerId);}catch{}}
   set(drag.angle+dx*.55);
  });
  for(const event of ["pointerup","pointercancel","lostpointercapture"])svg.addEventListener(event,()=>{drag=null;});
 }
 globalThis.fieldnoteLab={render,inline,mount};
})();

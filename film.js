const mod=(a,n)=>(a%n+n)%n;
export function film(stage,items,state,select,open,reduced){
 const unique=items.length;
 if(unique>1 && unique<7)items=Array.from({length:Math.ceil(7/unique)*unique},(_,i)=>items[i%unique]);
 const nodes=items.map(g=>{const a=document.createElement("a");a.href="#game/"+g.id;a.className="frame";a.dataset.id=g.id;a.innerHTML='<div class="picture"><img draggable="false" alt="'+g.title+'" src="'+g.coverImage+'"><b>'+g.title+'</b></div>';stage.append(a);return a});
 let speed=0,edge=0,drag=null,moved=false,last=performance.now(),raf,active=-1,hover=null,target=null,width=0,step=0;
 function size(){width=stage.clientWidth;step=nodes[0].offsetWidth*.93}size();const ro=new ResizeObserver(size);ro.observe(stage);
 function paint(){const n=items.length;nodes.forEach((a,i)=>{const d=mod(i-state.pos+n/2,n)-n/2,k=Math.abs(d);a.hidden=k*step>width*.65+step;a.tabIndex=k<.51?0:-1;if(a.hidden)return;
 a.style.transform='translate(-50%,-50%) translate('+d*step+'px,'+Math.min(k*k*6,46)+'px) perspective(1100px) rotateY('+Math.max(-19,Math.min(19,-d*9))+'deg) scale('+(1-Math.min(.14,k*.045)+(a===hover?.025:0))+')';a.style.filter='brightness('+(a===hover?1.1:1-Math.min(.46,k*.19))+')';a.style.zIndex=String(10-Math.round(k));});
 const i=hover?nodes.indexOf(hover):mod(Math.round(state.pos),n);if(i!==active){active=i;select(items[i],i%unique,unique)}}
 function tick(t){const dt=Math.min(48,t-last)/1000;last=t;if(unique===1){state.pos=0;paint()}else if(!document.hidden){if(target!==null){state.pos+=(target-state.pos)*(reduced?1:1-Math.exp(-13*dt));if(Math.abs(target-state.pos)<.003){state.pos=target;target=null}}else if(!drag){speed+=((edge+(state.auto&&!reduced?.105:0))-speed)*(1-Math.exp(-6*dt));state.pos+=speed*dt}paint()}raf=requestAnimationFrame(tick)}paint();raf=requestAnimationFrame(tick);
 function halt(){state.auto=false;target=null}
 function shift(n){halt();hover=null;edge=speed=0;target=Math.round(state.pos)+n}
 stage.onpointermove=e=>{if(drag){const dx=e.clientX-drag.x;if(Math.abs(dx)>5)moved=true;if(moved){stage.setPointerCapture(e.pointerId);state.pos=drag.p-dx/step;speed=(drag.last-e.clientX)/step*25;drag.last=e.clientX}return}if(e.pointerType!=="mouse")return;halt();const x=e.clientX/width*2-1;edge=reduced?0:Math.sign(x)*Math.max(0,Math.abs(x)-.25)*1.6;hover=e.target.closest(".frame");if(hover){const r=hover.getBoundingClientRect();hover.style.setProperty("--mx",(e.clientX-r.left)/r.width*100+"%");hover.style.setProperty("--my",(e.clientY-r.top)/r.height*100+"%")}};
 stage.onpointerleave=()=>{edge=0;hover=null};stage.onpointerdown=e=>{halt();edge=speed=0;moved=false;drag={x:e.clientX,last:e.clientX,p:state.pos}};stage.onpointerup=stage.onpointercancel=()=>{drag=null};stage.ondragstart=e=>e.preventDefault();
 stage.onwheel=e=>{e.preventDefault();halt();hover=null;edge=0;state.pos+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)/step*.58};stage.onclick=e=>{e.preventDefault();const a=e.target.closest(".frame");if(a&&!moved){state.auto=false;open(a.dataset.id,a)}moved=false};stage.onkeydown=e=>{if(e.key.startsWith("Arrow")){e.preventDefault();shift(e.key==="ArrowLeft"?-1:1)}};
 return {shift,stop(){cancelAnimationFrame(raf);ro.disconnect()}};
}

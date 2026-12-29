// A unified, demand-driven photo/DOM motion clock.
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let live=false, lastY=scrollY, velocity=0, inFlight=false;
function frame(){live=false;const y=scrollY, h=innerHeight;velocity=(y-lastY)*.45+velocity*.55;lastY=y;document.documentElement.style.setProperty('--scroll-progress',String(y/Math.max(1,document.documentElement.scrollHeight-h)));document.querySelectorAll('[data-scroll]').forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<0||r.top>h)return;const p=Math.max(0,Math.min(1,(h-r.top)/(h+r.height)));el.style.setProperty('--p',p);el.style.setProperty('--lean',Math.max(-7,Math.min(7,velocity))+'deg')});updateJourney();const hero=document.querySelector('.cinematic-hero');if(hero){const r=hero.getBoundingClientRect();hero.style.setProperty('--burst',String(Math.max(0,Math.min(1,(-r.top)/Math.max(1,r.height*.75)))))}if(Math.abs(velocity)>.1)requestMotion()}
function requestMotion(){if(!live&&!reduced){live=true;requestAnimationFrame(frame)}}
addEventListener('scroll',requestMotion,{passive:true});addEventListener('resize',requestMotion,{passive:true});
const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}}),{threshold:.08});
function bindMotion(root=document){root.querySelectorAll('[data-reveal]').forEach(el=>observer.observe(el));root.querySelectorAll('[data-tilt]').forEach(el=>{if(reduced||el.dataset.bound)return;el.dataset.bound='1';el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*8)+'deg');el.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*8)+'deg')});el.addEventListener('pointerleave',()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')})});
root.querySelectorAll('[data-drag]').forEach(el=>{if(el.dataset.dragBound)return;el.dataset.dragBound='1';const arc=()=>{const mid=el.getBoundingClientRect().left+el.clientWidth/2;el.querySelectorAll('.product-card').forEach(c=>{const r=c.getBoundingClientRect();c.style.setProperty('--arc',Math.max(-1,Math.min(1,(r.left+r.width/2-mid)/(el.clientWidth/2))))})};arc();el.addEventListener('scroll',arc,{passive:true});let active=false,start=0,left=0,moved=false;el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;active=true;start=e.clientX;left=el.scrollLeft;moved=false});el.addEventListener('pointermove',e=>{if(!active)return;if(Math.abs(e.clientX-start)>7){moved=true;el.classList.add('dragging');el.scrollLeft=left-(e.clientX-start)}});window.addEventListener('pointerup',()=>{active=false;el.classList.remove('dragging')});el.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);el.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();el.scrollBy({left:e.key==='ArrowRight'?330:-330,behavior:'smooth'})}})});requestMotion()}
function flyPhoto(source,target){if(reduced||!source||!target)return;inFlight=true;const a=source.getBoundingClientRect(), b=target.getBoundingClientRect();const img=source.cloneNode();Object.assign(img.style,{position:'fixed',top:a.top+'px',left:a.left+'px',width:a.width+'px',height:a.height+'px',zIndex:1000,objectFit:'cover',borderRadius:'12px',pointerEvents:'none',opacity:'1',display:'block',transform:'none'});document.body.append(img);target.style.opacity='0';const anim=img.animate([{transform:'none'},{transform:'translate('+ (b.left-a.left)+'px,'+(b.top-a.top)+'px) scale('+(b.width/a.width)+','+(b.height/a.height)+')',borderRadius:'0'}],{duration:720,easing:'cubic-bezier(.19,1,.22,1)',fill:'forwards'});img.style.transformOrigin='top left';anim.finished.catch(()=>{}).then(()=>{img.remove();target.style.opacity='1';inFlight=false;requestMotion()})}

// Motion state is shared across routes. Source and dock are measured on each visible frame.
let journey=null;
const clamp=(x)=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
function updateJourney(){
 const source=document.querySelector('.hero-photo img'),stage=document.querySelector('[data-product-journey]'),sticky=stage?.querySelector('.cinema-sticky'),dock=stage?.querySelector('.story-dock');
 if(!stage||!sticky||!dock){if(journey){journey.remove();journey=null}return}
 const h=innerHeight,r=stage.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height-h));
 const story=1-smooth((p-.24)/.13),tunnel=smooth((p-.24)/.13)*(1-smooth((p-.56)/.15)),orbit=smooth((p-.56)/.15),enter=smooth((h*.79-r.top)/(h*.79));
 for(const [name,value] of Object.entries({'--phase':p,'--story-alpha':story,'--tunnel-alpha':tunnel,'--orbit-alpha':orbit,'--flip':smooth((p+.13)*6)*enter,'--tunnel-depth':smooth((p-.25)/.4)}))sticky.style.setProperty(name,String(value));
 sticky.querySelector('.cinema-count').textContent=(p<.32?'01':p<.65?'02':'03')+' / 03';
 if(!source)return;
 const a=source.getBoundingClientRect(),b=dock.getBoundingClientRect(),active=!inFlight&&r.top<h*.79&&r.bottom>h*.06;
 if(!active){if(journey){journey.remove();journey=null}source.style.removeProperty('visibility');return}
 if(!journey){journey=source.cloneNode();journey.className='journey-photo';journey.setAttribute('aria-hidden','true');journey.removeAttribute('loading');document.body.append(journey)}
 const t=enter, mix=(x,y)=>x+(y-x)*t;
 const turn=Math.sin(smooth((p-.07)/.24)*Math.PI*2)*28; const tunnelZoom=1+Math.sin(Math.PI*clamp((p-.3)/.35))*.5;
 const centerShift=innerWidth>760?-(b.left+b.width/2-innerWidth/2)*tunnel:0;
 const scale=1+(tunnelZoom-1)*tunnel;
 source.style.visibility='hidden';
 Object.assign(journey.style,{left:mix(a.left,b.left+centerShift)+'px',top:mix(a.top,b.top)+'px',width:mix(a.width,b.width)+'px',height:mix(a.height,b.height)+'px',transform:'perspective(1200px) rotateY('+turn+'deg) rotateZ('+((Math.sin(p*Math.PI*2)*4)*t)+'deg) scale('+scale+')',opacity:String(smooth(r.bottom/(h*.3)))});
}

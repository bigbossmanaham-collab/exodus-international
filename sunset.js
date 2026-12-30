/* Route-scoped dusk-to-night choreography. Native scrub is always available;
   GSAP ScrollTrigger enhances it when the CDN can be reached. */
(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let state=null,gsapLoad=null,sky=null;
 function stars(root,count,seed=77){const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};for(let i=0;i<count;i++){const s=document.createElement('i');s.className='sunset-star';s.style.left=(rand()*100).toFixed(2)+'%';s.style.top=(rand()*78).toFixed(2)+'%';s.style.setProperty('--star-size',(.8+rand()*1.9).toFixed(1)+'px');s.style.setProperty('--star-glow',(.3+rand()*.65).toFixed(2));root.append(s)}}
 function initSky(){if(sky)return sky;sky=document.createElement('div');sky.className='sunset-sky';sky.setAttribute('aria-hidden','true');sky.innerHTML='<div class="sunset-wash"></div><div class="sunset-night"></div><div class="sunset-sun"></div><div class="sunset-stars"></div>';stars(sky.querySelector('.sunset-stars'),66);document.body.prepend(sky);return sky}
 function script(src){return new Promise(resolve=>{const el=document.createElement('script');el.src=src;el.async=true;el.onload=()=>resolve(true);el.onerror=()=>resolve(false);document.head.append(el);setTimeout(()=>resolve(false),3500)})}
 async function loadGSAP(){if(window.gsap&&window.ScrollTrigger)return true;if(!gsapLoad)gsapLoad=(async()=>{if(!await script('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js'))return false;if(!await script('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js'))return false;if(window.gsap&&window.ScrollTrigger){window.gsap.registerPlugin(window.ScrollTrigger);return true}return false})();return gsapLoad}
 function mount(root,key){
  if(state){state.dispose();state=null}
  const s=initSky(),hero=root.querySelector('.hero,.division-hero,.cinematic-hero'),visual=hero?.querySelector('.hero-visual,.hero-photo'),mainHero=key==='home'&&hero?.classList.contains('hero');
  let wrap=null,headline=mainHero?hero.querySelector('h1'):null,headPhase=-1,raf=0,trigger=null,dead=false,last=-1;
  // Pin only the homepage hero, never a form, book, checkout, or order-history route.
  if(mainHero&&!reduced){wrap=document.createElement('div');wrap.className='sunset-story';hero.before(wrap);wrap.append(hero);hero.classList.add('sunset-sticky-hero')}
  if(visual){const layer=document.createElement('div');layer.className='sunset-photo-sky';layer.setAttribute('aria-hidden','true');layer.innerHTML='<div class="sunset-photo-day"></div><div class="sunset-photo-dusk"></div><div class="sunset-photo-night"></div><div class="sunset-horizon-sun"></div><div class="sunset-photo-stars"></div>';stars(layer.querySelector('.sunset-photo-stars'),37,721);visual.append(layer);visual.classList.add('sunset-visual')}
  function update(){raf=0;if(dead)return;const nav=document.querySelector('.header')?.getBoundingClientRect().height||75,h=innerHeight,top=window.scrollY,available=Math.max(1,document.documentElement.scrollHeight-h);let p=clamp(top/available);if(wrap)wrap.style.setProperty('--sunset-header',nav+'px');
   if(wrap){const rr=wrap.getBoundingClientRect(),travel=Math.max(1,rr.height-(h-nav));p=clamp((nav-rr.top)/travel)}
   else if(hero){const r=hero.getBoundingClientRect();p=Math.max(p,clamp((nav-r.top)/Math.max(1,r.height*.76)))}
   if(reduced)p=0.4;
   if(Math.abs(p-last)<.001)return;last=p;
   const dusk=smooth(p/.57),night=smooth((p-.47)/.53),day=1-smooth(p/.48);
   const vals={'--sky-day':day,'--sky-dusk':dusk*(1-night*.88),'--sky-night':night,'--star-alpha':smooth((p-.58)/.42),'--sun-y':(p*64)+'%','--sun-opacity':1-smooth((p-.55)/.35),'--photo-brightness':(1.13-.55*night-.09*dusk).toFixed(3),'--photo-saturation':(1.02+.18*dusk-.4*night).toFixed(3),'--sky-progress':p};
   for(const [k,v] of Object.entries(vals))document.documentElement.style.setProperty(k,String(v));
   s.dataset.phase=p<.3?'daylight':p<.66?'sunset':'night';
   if(headline){const phase=p<.34?0:p<.73?1:2;if(phase!==headPhase){headPhase=phase;headline.innerHTML=['Trade without <em>borders.</em>','Across every <em>market.</em>','One global <em>connection.</em>'][phase];headline.classList.remove('sunset-headline-change');if(!reduced){void headline.offsetWidth;headline.classList.add('sunset-headline-change')}}}
  }
  function request(){if(!raf)raf=requestAnimationFrame(update)}
  window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request,{passive:true});update();
  if(!reduced)loadGSAP().then(ok=>{if(!ok||dead)return;trigger=window.ScrollTrigger.create({trigger:wrap||root,start:'top top',end:wrap?'bottom bottom':'bottom bottom',scrub:1,onUpdate:request,onRefresh:request});trigger.refresh();root.dataset.sunsetDriver='ScrollTrigger'}).catch(()=>{});
  root.dataset.sunsetDriver='native';
  state={dispose(){dead=true;cancelAnimationFrame(raf);window.removeEventListener('scroll',request);window.removeEventListener('resize',request);trigger?.kill();root.removeAttribute('data-sunset-driver');}};
 }
 window.ExodusSunset={mount};
})();

/* A real segmented 3D page curl, with a self-contained renderer fallback. */
(()=>{
const N=48, clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const VERT='attribute vec3 aPosition;attribute vec2 aST;attribute float aAngle;varying vec2 st;varying float angle;void main(){st=aST;angle=aAngle;gl_Position=vec4(aPosition,1.0);}';
const FRAG='precision mediump float;varying vec2 st;varying float angle;uniform sampler2D frontTex;uniform sampler2D backTex;uniform float shade;uniform float moving;void main(){vec4 c;if(gl_FrontFacing)c=texture2D(frontTex,vec2(.5+.5*st.x,st.y));else c=texture2D(backTex,vec2(.5-.5*st.x,st.y));if(c.a<.5)discard;float gutter=.17*exp(-st.x*24.0);float light=1.0-gutter-shade*(.25+.75*(1.0-st.x))-moving*.14*(1.0-abs(cos(angle)));c.rgb*=max(.48,light);c.rgb+=moving*.07*pow(abs(sin(angle)),7.0);gl_FragColor=c;}';
const indices=new Uint16Array(N*6),st=new Float32Array((N+1)*4);
for(let i=0;i<=N;i++){let j=i*4;st.set([i/N,0,i/N,1],j);if(i<N){let a=i*2;indices.set([a,a+2,a+1,a+1,a+2,a+3],i*6)}}
function strip(aspect,size,ratio,angleAt,z,tiltX=0,tiltY=0,offset=0){
 const verts=new Float32Array((N+1)*6),angles=new Float32Array((N+1)*2),h=1,halfW=aspect/2;
 let x=0,depth=z;const delta=halfW/N,cam=8.5;
 for(let i=0;i<=N;i++){
  const s=i/N,a=angleAt(s);if(i>0){let mid=angleAt((i-.5)/N);x+=Math.cos(mid)*delta;depth+=Math.sin(mid)*delta}
  for(let k=0;k<2;k++){let yy=(k-.5)*h,xx=x*Math.cos(tiltY)+depth*Math.sin(tiltY),zz=depth*Math.cos(tiltY)-x*Math.sin(tiltY);const y=yy*Math.cos(tiltX)-zz*Math.sin(tiltX),z2=zz*Math.cos(tiltX)+yy*Math.sin(tiltX),pers=cam/(cam-z2);let j=(i*2+k)*3;verts[j]=(xx+offset)*size*pers/ratio;verts[j+1]=y*size*pers;verts[j+2]=-.2*z2;angles[i*2+k]=a;}
 }
 return {verts,angles};
}
// Allow a larger spread at rest without cropping a sheet during its curl.
function fitScale(aspect,ratio){return Math.min(1.9,1.94*ratio/aspect)}
function containPages(pages){let extent=1;for(const p of pages){const v=p.geom.verts;for(let j=0;j<v.length;j+=3)extent=Math.max(extent,Math.abs(v[j])/.985,Math.abs(v[j+1])/.985)}if(extent>1)for(const p of pages){const v=p.geom.verts;for(let j=0;j<v.length;j+=3){v[j]/=extent;v[j+1]/=extent}}return pages}
function nativeRenderer(canvas,textures){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)throw Error('WebGL unavailable');
 function shader(kind,src){let s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const pr=gl.createProgram(),vs=shader(gl.VERTEX_SHADER,VERT),fs=shader(gl.FRAGMENT_SHADER,FRAG);gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('Shader link failed');gl.useProgram(pr);
 const bPos=gl.createBuffer(),bST=gl.createBuffer(),bAngle=gl.createBuffer(),bIndex=gl.createBuffer();
 function attr(name,size,b,data,usage){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,usage);let l=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,0,0)}
 attr('aST',2,bST,st,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bIndex);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 let maps=[];
 function upload(ts){maps.forEach(t=>gl.deleteTexture(t));maps=ts.map(source=>{let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);return tex})}
 upload(textures);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 const uniform=n=>gl.getUniformLocation(pr,n),uFront=uniform('frontTex'),uBack=uniform('backTex'),uShade=uniform('shade'),uMove=uniform('moving');
 return {type:'WebGL',upload,resize(w,h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)},draw(pages){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);for(const p of pages){attr('aPosition',3,bPos,p.geom.verts,gl.DYNAMIC_DRAW);attr('aAngle',1,bAngle,p.geom.angles,gl.DYNAMIC_DRAW);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,maps[p.front]);gl.uniform1i(uFront,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,maps[p.back]);gl.uniform1i(uBack,1);gl.uniform1f(uShade,p.shade||0);gl.uniform1f(uMove,p.moving?1:0);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)}},dispose(){maps.forEach(t=>gl.deleteTexture(t));[bPos,bST,bAngle,bIndex].forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(pr);gl.deleteShader(vs);gl.deleteShader(fs)}};
}
function threeRenderer(canvas,textures,T){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.outputColorSpace=T.LinearSRGBColorSpace;renderer.setClearColor(0,0);const scene=new T.Scene(),camera=new T.Camera();let maps=[];
 function upload(ts){maps.forEach(t=>t.dispose());maps=ts.map(c=>new T.CanvasTexture(c));}
 upload(textures);
 const meshes=Array.from({length:3},()=>{const g=new T.BufferGeometry();g.setIndex(new T.BufferAttribute(indices,1));g.setAttribute('aST',new T.BufferAttribute(st,2));g.setAttribute('position',new T.BufferAttribute(new Float32Array((N+1)*6),3));g.setAttribute('aAngle',new T.BufferAttribute(new Float32Array((N+1)*2),1));const m=new T.ShaderMaterial({vertexShader:VERT.replace('attribute vec3 aPosition;','').replace('vec4(aPosition,','vec4(position,'),fragmentShader:FRAG,side:T.DoubleSide,uniforms:{frontTex:{value:maps[0]},backTex:{value:maps[0]},shade:{value:0},moving:{value:0}}});const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;scene.add(mesh);return mesh});
 return {type:'Three.js',upload,resize(w,h){renderer.setSize(w,h,false)},draw(pages){meshes.forEach((m,i)=>{const p=pages[i];m.visible=Boolean(p);if(!p)return;let a=m.geometry.attributes;a.position.array.set(p.geom.verts);a.position.needsUpdate=true;a.aAngle.array.set(p.geom.angles);a.aAngle.needsUpdate=true;const u=m.material.uniforms;u.frontTex.value=maps[p.front];u.backTex.value=maps[p.back];u.shade.value=p.shade||0;u.moving.value=p.moving?1:0});renderer.render(scene,camera)},dispose(){maps.forEach(m=>m.dispose());meshes.forEach(m=>{m.geometry.dispose();m.material.dispose()});renderer.dispose()}};
}
function canvasRenderer(canvas,textures){
 const c=canvas.getContext('2d');let ts=textures;return {type:'Canvas',upload(t){ts=t},resize(w,h){canvas.width=w;canvas.height=h},draw(pages){const W=canvas.width,H=canvas.height;c.clearRect(0,0,W,H);for(const p of pages){const q=p.geom.verts,ang=p.geom.angles;for(let k=0;k<N;k++){const a=k*6,b=(k+1)*6,x0=(q[a]+1)*W/2,x1=(q[b]+1)*W/2,top=H*(1-(q[a+4]+q[b+4])/2)/2,bot=H*(1-(q[a+1]+q[b+1])/2)/2,front=Math.cos((ang[k*2]+ang[(k+1)*2])/2)>0,im=ts[front?p.front:p.back],sourceW=im.width/2/N,sourceX=front?im.width/2+k*sourceW:im.width/2-(k+1)*sourceW;c.drawImage(im,sourceX,0,sourceW+.5,im.height,Math.min(x0,x1),top,Math.max(1,Math.abs(x1-x0)+.7),Math.max(1,bot-top));if(p.shade){c.fillStyle='rgba(0,0,0,'+p.shade*.35+')';c.fillRect(Math.min(x0,x1),top,Math.abs(x1-x0)+.7,bot-top)}}}},dispose(){}};
}
let active=null;
function mount(root){
 if(active){active.dispose();active=null}
 const container=root?.querySelector('.atlas-reader');if(!container)return;
 const originalTopic=tradeTopics.find(t=>t.id===container.dataset.topic);if(!originalTopic)return;let topic=window.ExodusAtlasLocale?.topic(originalTopic)||originalTopic;
 const draw=window.ExodusBookDraw, theme=draw.THEMES[topic.id], total=topic.body.length+1,stage=container.querySelector('.atlas-stage'),host=container.querySelector('.atlas-canvas-host'),counter=container.querySelector('.atlas-counter'),prev=container.querySelector('.atlas-prev'),next=container.querySelector('.atlas-next'),dots=[...container.querySelectorAll('.atlas-dot')],hint=container.querySelector('.atlas-hint'),links=container.querySelector('.atlas-sources'),caption=container.querySelector('.atlas-status'),transcript=container.querySelector('.atlas-transcript');
 container.style.setProperty('--atlas-accent',theme.color);
 let canvas,engine=null,tex=[],aspect=1.6,index=0,target=0,turn=null,down=null,hold=0,frame=0,resizeTimer=0,disposed=false,w=1,h=1,size=1,ratio=1,px=0,py=0,tx=0,ty=0,bump=0,hover=0,seen=false,sourceOpen=false;
 const makeCanvas=()=>{let c=document.createElement('canvas');c.className='atlas-canvas';c.setAttribute('aria-hidden','true');host.replaceChildren(c);return c};
 function paint(){tex=Array.from({length:total},(_,i)=>draw.drawSpread(document.createElement('canvas'),topic,i,aspect));if(engine)engine.upload(tex)}
 function chooseAspect(){return Math.round(Math.max(1.05,Math.min(1.75,.95*innerWidth/Math.max(1,innerHeight)))*20)/20}
 function fit(){const r=host.getBoundingClientRect();if(r.width<2||r.height<2)return;w=r.width;h=r.height;ratio=w/h;size=fitScale(aspect,ratio);const d=Math.min(2,devicePixelRatio||1);engine?.resize(Math.round(w*d),Math.round(h*d));render()}
 function resize(){fit();clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{const a=chooseAspect();if(a!==aspect&&!disposed){aspect=a;paint();fit()}},220)}
 function setup(T){if(disposed||engine)return;aspect=chooseAspect();paint();canvas=makeCanvas();try{engine=T?threeRenderer(canvas,tex,T):nativeRenderer(canvas,tex)}catch{canvas=makeCanvas();try{engine=nativeRenderer(canvas,tex)}catch{canvas=makeCanvas();engine=canvasRenderer(canvas,tex)}}container.dataset.renderer=engine.type;fit();stage.classList.add('ready');sync()}
 function updateText(){prev.disabled=index===0&&!turn;next.disabled=index===total-1&&!turn;counter.textContent=String(index+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');dots.forEach((d,i)=>{d.classList.toggle('active',i===index);d.setAttribute('aria-current',i===index?'page':'false')});links.hidden=index!==total-1;caption.textContent=index===total-1?'Sources & further reading':originalTopic.body[index][0];caption.setAttribute('aria-live','polite');if(seen)hint.classList.add('dismissed');if(transcript){let q=transcript.querySelector('.atlas-transcript-current');if(q)q.textContent=index<topic.body.length?originalTopic.body[index][0]+' — '+originalTopic.body[index][1]:'Sources and further reading are listed below.'}}
 function sync(){updateText();render()}
 function render(){
  if(!engine||disposed)return;const t=turn?turn.t:0,dir=turn?.dir||1,to=turn?index+dir:index,angle=.07,phase=dir>0?t:1-t,shadow=.42*Math.sin(Math.PI*t),pages=[];
  const rotX=reduced?0:py*.028,rotY=reduced?0:px*.045,off=bump*.025;
  const mesh=(a,z)=>strip(aspect,size,ratio,a,z,rotX,rotY,off);
  let left=dir>0?index:to,right=dir>0?to:index;
  if(!turn){left=right=index}
  pages.push({geom:mesh(s=>Math.PI-angle+(!turn&&hover<0?-.12*Math.pow(s,2)*Math.abs(hover):0),0),front:left,back:left,shade:turn&&phase>.5?shadow:0});
  pages.push({geom:mesh(s=>angle+(!turn&&hover>0?.12*Math.pow(s,2)*hover:0),0),front:right,back:right,shade:turn&&phase<.5?shadow:0});
  if(turn){
   const p=dir>0?t:1-t,base=angle+p*(Math.PI-angle*2),bend=.55*Math.sin(Math.PI*t)*dir;
   pages.push({geom:mesh(s=>Math.max(angle,Math.min(Math.PI-angle,base-bend*Math.pow(s,1.4))),.016),front:dir>0?index:to,back:dir>0?to:index,shade:0,moving:true});
  }
  engine.draw(containPages(pages));
 }
 function tick(now){frame=0;if(disposed)return;let dirty=false;
  if(turn&&turn.anim){const a=turn.anim,z=clamp((now-a.start)/a.duration),k=ease(z);turn.t=a.from+(a.to-a.from)*k;dirty=true;if(z===1){const complete=a.to===1,dir=turn.dir;turn=null;if(complete){index+=dir;seen=true}updateText();if(complete&&index!==target)start(index<target?1:-1,true);else target=index}}
  if(!reduced){let ox=px,oy=py;px+=(tx-px)*.14;py+=(ty-py)*.14;if(Math.abs(px-ox)+Math.abs(py-oy)>.001)dirty=true;if(Math.abs(bump)>.002){bump*=.82;dirty=true}}
  if(dirty)render();if(turn?.anim||Math.abs(tx-px)+Math.abs(ty-py)>.003||Math.abs(bump)>.003)wake();
 }
 function wake(){if(!frame)frame=requestAnimationFrame(tick)}
 function animate(to,velocity=0){if(!turn)return;const distance=Math.abs(to-turn.t),duration=(reduced?.5:1)*Math.max(170,Math.min(1150,1000*distance/(1+Math.abs(velocity)*.5)));turn.anim={from:turn.t,to,start:performance.now(),duration};wake()}
 function start(dir,auto){if(disposed||turn)return false;if(index+dir<0||index+dir>=total){bump=dir;wake();return false}turn={dir,t:0,anim:null};hover=0;if(auto)animate(1);render();return true}
 function go(n){target=Math.max(0,Math.min(total-1,n));if(turn)return;if(index===target)return;start(target>index?1:-1,true)}
 function step(d){if(turn)return;target=index+d;if(!start(d,true))target=index}
 prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));dots.forEach((el,i)=>el.addEventListener('click',()=>go(i)));
 function sourceHit(e){
  if(index!==total-1||turn)return false;const r=host.getBoundingClientRect(),bookW=size*h*aspect/2,bookH=size*h/2,xx=(e.clientX-(r.left+r.width/2-bookW/2))/bookW,yy=(e.clientY-(r.top+r.height/2-bookH/2))/bookH;
  const i=(tex[index]?._sourceRegions||[]).findIndex(b=>xx>=b.x&&xx<=b.x+b.w&&yy>=b.y&&yy<=b.y+b.h);if(i>=0){window.open(topic.sources[i][1],'_blank','noopener,noreferrer');return true}return false;
 }
 host.addEventListener('pointerdown',e=>{if(e.button!==0||turn)return;down={x:e.clientX,y:e.clientY,lastX:e.clientX,lastT:performance.now(),velocity:0,drag:false,id:e.pointerId};host.focus({preventScroll:true});host.setPointerCapture(e.pointerId)});
 host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=.5-(e.clientY-r.top)/r.height;wake();if(!down){hover=reduced?0:Math.abs(tx)>.38?tx>0?1:-1:0;render();return}const dx=e.clientX-down.x,dy=e.clientY-down.y;if(!down.drag&&Math.abs(dx)>6&&Math.abs(dx)>Math.abs(dy)){const dir=dx<0?1:-1;target=index+dir;if(start(dir,false))down.drag=true}
  if(down.drag&&turn){const now=performance.now(),span=Math.max(100,size*h*aspect/2);down.velocity=.65*down.velocity+.35*(e.clientX-down.lastX)/Math.max(8,now-down.lastT);down.lastX=e.clientX;down.lastT=now;turn.t=clamp((-dx*turn.dir)/span);render()}
 });
 function release(e,cancel=false){if(!down)return;const d=down;down=null;try{host.releasePointerCapture(e.pointerId)}catch{}if(d.drag&&turn){const velocity=-d.velocity*turn.dir,project=turn.t+velocity*150/Math.max(100,size*h*aspect/2);animate(!cancel&&project>.5?1:0,velocity);return}if(cancel||Math.abs(e.clientX-d.x)>6||Math.abs(e.clientY-d.y)>10)return;if(sourceHit(e))return;const r=host.getBoundingClientRect();step(e.clientX>r.left+r.width/2?1:-1)}
 host.addEventListener('pointerup',e=>release(e));host.addEventListener('pointercancel',e=>release(e,true));host.addEventListener('pointerleave',()=>{tx=ty=hover=0;wake();render()});
 host.addEventListener('wheel',e=>{const direction=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)>0?1:-1;if(index+direction<0||index+direction>=total)return;e.preventDefault();const now=performance.now();if(now-hold<1300)return;hold=now;step(direction)},{passive:false});
 function key(e){if(e.target.closest('a,button,input,textarea,select')&&e.target!==host)return;const map={ArrowRight:1,PageDown:1,' ':1,ArrowLeft:-1,PageUp:-1};if(e.key in map){e.preventDefault();step(map[e.key])}else if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:total-1)}}
 host.addEventListener('keydown',key);window.addEventListener('resize',resize,{passive:true});const ro=new ResizeObserver(resize);ro.observe(host);
 // CDN is an enhancement; the self-contained 48-strip WebGL renderer needs no third party.
 const loadThree=import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').catch(()=>null);
 const fonts=Promise.race([document.fonts?.ready||Promise.resolve(),new Promise(r=>setTimeout(r,650))]);
 Promise.all([fonts,Promise.race([loadThree,new Promise(r=>setTimeout(()=>r(null),650))])]).then(([,T])=>setup(T)).catch(()=>setup(null));
 if(document.fonts)document.fonts.ready.then(()=>{if(!disposed&&engine){paint();fit()}}).catch(()=>{});
 function relocalize(){if(disposed)return;topic=window.ExodusAtlasLocale?.topic(originalTopic)||originalTopic;if(engine){paint();sync()}}
 window.addEventListener('exodus:language',relocalize);
 function dispose(){window.removeEventListener('exodus:language',relocalize);disposed=true;cancelAnimationFrame(frame);clearTimeout(resizeTimer);ro.disconnect();window.removeEventListener('resize',resize);engine?.dispose();host.replaceChildren()}
 active={dispose};return active;
}
window.ExodusTradeBook={mount,strip,fitScale,containPages};
})();

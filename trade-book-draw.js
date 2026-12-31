/* Original, procedural editorial illustrations. No stock artwork or numerical market claims. */
const THEMES={
 markets:{color:'#a8ccad',dark:'#173f38',accent:'#d8a958',words:['CODE','COMPARE','DATES'],icons:['barcode','chart','calendar']},
 demand:{color:'#e6c28d',dark:'#4d3926',accent:'#af7047',words:['FOOD','CARE','SPORT'],icons:['grain','medical','sport']},
 logistics:{color:'#9ec7d5',dark:'#203d4a',accent:'#cb8850',words:['CARGO','ROUTE','TERMS'],icons:['cargo','ship','document']},
 'import-export':{color:'#d6c2ad',dark:'#3e3a35',accent:'#ad885b',words:['PAPERS','CLEAR','VERIFY'],icons:['document','gate','check']},
 countries:{color:'#beccd0',dark:'#29443f',accent:'#dda75f',words:['MARKET','PARTNER','PLAN'],icons:['globe','handshake','route']}
};
const INK='#183830',PAPER='#f5eedf';
const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const wrap=(ctx,txt,w)=>{const words=String(txt).split(/\s+/),out=[];let ln='';for(const word of words){const next=ln?ln+' '+word:word;if(ln&&ctx.measureText(next).width>w){out.push(ln);ln=word}else ln=next}if(ln)out.push(ln);return out};
function path(ctx,points,fill,stroke,lw=3){ctx.beginPath();for(let i=0;i<points.length;i++)ctx[i?'lineTo':'moveTo'](...points[i]);if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function circle(ctx,x,y,r,fill,stroke,lw=3){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function rect(ctx,x,y,w,h,fill,stroke,lw=3,r=0){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function line(ctx,pts,col,w=3){path(ctx,pts,null,col,w)}
function arrow(ctx,x1,y1,x2,y2,col,w=3){line(ctx,[[x1,y1],[x2,y2]],col,w);let a=Math.atan2(y2-y1,x2-x1);path(ctx,[[x2,y2],[x2-13*Math.cos(a-.5),y2-13*Math.sin(a-.5)],[x2-13*Math.cos(a+.5),y2-13*Math.sin(a+.5)]],col)}
function illustration(ctx,type,x,y,w,h,theme){
 ctx.save();ctx.translate(x,y);ctx.scale(w/360,h/300);let D=theme.dark,A=theme.accent,L=PAPER,G=theme.color;
 // Shared map grid, not a chart or real data.
 ctx.globalAlpha=.18;for(let i=20;i<360;i+=40)line(ctx,[[i,8],[i,285]],D,1);for(let j=20;j<300;j+=40)line(ctx,[[10,j],[350,j]],D,1);ctx.globalAlpha=1;
 circle(ctx,180,150,111,L,D,2);ctx.lineCap='round';ctx.lineJoin='round';
 switch(type){
 case 'barcode':rect(ctx,90,66,180,165,G,D,3,12);rect(ctx,112,91,136,86,L,D,2,5);for(let i=0;i<19;i++){let q=112+i*7;rect(ctx,q+5,108,2+(i%4===0?3:0),51,D)}rect(ctx,133,190,96,15,A);circle(ctx,252,206,25,A,D,3);line(ctx,[[241,206],[249,214],[266,196]],D,4);break;
 case 'chart':line(ctx,[[92,67],[92,218],[273,218]],D,4);for(let i=0;i<4;i++){rect(ctx,112+i*36,218-[56,95,74,128][i],22,[56,95,74,128][i],i===3?A:G,D,2,3)}line(ctx,[[123,145],[158,110],[195,130],[230,82]],D,4);circle(ctx,230,82,6,A,D,2);break;
 case 'calendar':rect(ctx,92,68,176,155,G,D,3,12);rect(ctx,92,68,176,35,D,null,0,9);for(let i=0;i<4;i++)for(let j=0;j<3;j++)rect(ctx,112+i*39,119+j*29,23,18,i===2&&j===1?A:L,D,1.5,3);circle(ctx,254,204,29,A,D,3);line(ctx,[[254,185],[254,204],[265,211]],D,3);break;
 case 'grain':path(ctx,[[94,136],[270,136],[247,214],[115,214]],A,D,3);ctx.beginPath();ctx.ellipse(182,136,88,25,0,0,Math.PI*2);ctx.fillStyle=L;ctx.fill();ctx.strokeStyle=D;ctx.stroke();for(let i=0;i<24;i++){let xx=112+(i*23%137),yy=125+(i*13%24);ctx.save();ctx.translate(xx,yy);ctx.rotate(i*.9);ctx.fillStyle=i%4===0?A:G;ctx.fillRect(-7,-2,14,4);ctx.restore()}line(ctx,[[255,130],[275,81]],D,4);for(let i=0;i<4;i++)path(ctx,[[259+i*4,117-i*10],[244+i*4,99-i*10],[270+i*4,105-i*10]],G,D,1.2);break;
 case 'medical':rect(ctx,91,81,178,143,G,D,3,12);rect(ctx,150,54,60,30,L,D,3,8);rect(ctx,150,110,60,82,L,D,2,5);rect(ctx,171,121,18,60,A);rect(ctx,159,143,42,18,A);line(ctx,[[111,81],[111,222]],D,2);line(ctx,[[249,81],[249,222]],D,2);break;
 case 'sport':circle(ctx,157,151,68,G,D,3);circle(ctx,157,151,20,A,D,2);for(let i=0;i<5;i++){let a=i*Math.PI*2/5;line(ctx,[[157+20*Math.cos(a),151+20*Math.sin(a)],[157+67*Math.cos(a+.35),151+67*Math.sin(a+.35)]],D,3)}rect(ctx,228,70,25,145,A,D,3,8);ctx.save();ctx.translate(239,78);ctx.rotate(.25);rect(ctx,-22,-18,44,58,L,D,3,12);ctx.restore();break;
 case 'cargo':for(let i=0;i<2;i++)for(let j=0;j<2;j++){let X=83+i*95,Y=86+j*66;rect(ctx,X,Y,88,58,(i+j)%2?G:A,D,3,4);line(ctx,[[X+13,Y+8],[X+13,Y+50]],D,2);line(ctx,[[X+70,Y+8],[X+70,Y+50]],D,2)}line(ctx,[[70,224],[287,224]],D,4);break;
 case 'ship':path(ctx,[[68,177],[290,177],[255,220],[115,220]],D,D,3);for(let i=0;i<4;i++)rect(ctx,100+i*40,136,36,37,i%2?A:G,D,2,3);rect(ctx,230,100,39,36,L,D,2,4);rect(ctx,239,111,25,11,D);line(ctx,[[249,99],[249,64]],D,3);path(ctx,[[249,66],[278,77],[249,89]],A,D,2);for(let j=0;j<3;j++)line(ctx,[[78+j*17,236+j*6],[273-j*17,236+j*6]],D,2);break;
 case 'document':rect(ctx,128,56,142,177,G,D,3,12);rect(ctx,86,76,142,177,L,D,3,12);rect(ctx,107,100,55,12,A);for(let j=0;j<5;j++)line(ctx,[[109,131+j*18],[200-j*4,131+j*18]],D,3);circle(ctx,219,218,35,A,D,3);line(ctx,[[201,217],[215,230],[239,200]],D,4);break;
 case 'gate':rect(ctx,89,93,182,135,G,D,3,6);rect(ctx,113,134,134,94,L,D,2,2);for(let j=0;j<4;j++)line(ctx,[[117,150+j*20],[244,150+j*20]],D,2);rect(ctx,128,64,104,30,A,D,2,4);line(ctx,[[70,238],[291,238]],D,4);rect(ctx,144,165,70,45,A,D,2,4);break;
 case 'check':circle(ctx,168,138,72,G,D,4);circle(ctx,168,138,52,L,D,2);line(ctx,[[146,141],[166,160],[196,119]],A,9);line(ctx,[[220,189],[268,237]],D,17);line(ctx,[[221,190],[267,236]],A,8);break;
 case 'globe':circle(ctx,180,149,77,G,D,3);ctx.beginPath();ctx.ellipse(180,149,38,77,0,0,Math.PI*2);ctx.strokeStyle=D;ctx.lineWidth=2;ctx.stroke();line(ctx,[[103,149],[257,149]],D,2);for(let i of [-1,1]){ctx.beginPath();ctx.ellipse(180,149+i*30,68,14,0,0,Math.PI*2);ctx.stroke()}circle(ctx,222,112,8,A,D,2);circle(ctx,143,172,8,A,D,2);break;
 case 'handshake':path(ctx,[[53,137],[114,97],[151,121],[129,177],[98,191]],G,D,3);path(ctx,[[306,137],[245,97],[207,120],[229,178],[260,191]],A,D,3);path(ctx,[[130,125],[163,108],[195,116],[229,161],[198,202],[164,194],[118,165]],L,D,3);line(ctx,[[158,116],[141,145],[160,154],[181,138],[219,177]],D,3);line(ctx,[[164,174],[187,192]],D,2);break;
 case 'route':circle(ctx,108,185,15,A,D,3);circle(ctx,247,93,15,A,D,3);ctx.setLineDash([7,8]);ctx.beginPath();ctx.moveTo(108,171);ctx.bezierCurveTo(125,71,229,221,247,106);ctx.strokeStyle=D;ctx.lineWidth=4;ctx.stroke();ctx.setLineDash([]);path(ctx,[[153,117],[206,103],[177,155],[170,131]],G,D,2);break;
 case 'sources':rect(ctx,89,73,180,157,L,D,3,8);line(ctx,[[180,80],[180,222]],D,3);for(let j=0;j<4;j++){line(ctx,[[110,110+j*23],[160,110+j*23]],D,3);line(ctx,[[200,110+j*23],[251,110+j*23]],D,3)}circle(ctx,249,211,29,A,D,3);arrow(ctx,234,212,260,212,D,4);break;
 }
 ctx.restore();
}
function bigWord(ctx,word,x,y,w,theme,W){let size=Math.min(W*.13,155);ctx.font='700 '+size+'px Fraunces, Georgia, serif';while(ctx.measureText(word).width>w&&size>22){size-=2;ctx.font='700 '+size+'px Fraunces, Georgia, serif'}ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=theme.dark;for(let i=6;i>=1;i--)ctx.fillText(word,x+i*.55,y+i*.85);ctx.fillStyle=PAPER;ctx.fillText(word,x,y);ctx.textAlign='left';}
function drawSpread(canvas,topic,index,aspect){
 const L=topic.locale||{};const H=1200,W=Math.round(H*aspect),half=W/2,T=THEMES[topic.id]||THEMES.markets;canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');canvas._sourceRegions=[];const ref=index===topic.body.length,part=topic.body[index],pad=W*.055;const R=rng(index+topic.id.length*1234);
 c.fillStyle=T.color;c.fillRect(0,0,W,H);const gr=c.createRadialGradient(W*.25,H*.25,10,W*.25,H*.25,W*.7);gr.addColorStop(0,'#ffffff66');gr.addColorStop(1,'#00000017');c.fillStyle=gr;c.fillRect(0,0,half,H);c.fillStyle=PAPER;c.fillRect(half,0,half,H);
 c.fillStyle=T.dark+'20';c.fillRect(0,H*.82,half,H*.18);
 for(let i=0;i<2500;i++){c.fillStyle=i%3===0?'#00000012':'#ffffff22';c.fillRect(R()*W,R()*H,1+R()*2,1+R()*2)}
 c.fillStyle=T.dark;c.font='600 '+Math.round(W*.016)+'px Inter, Arial';c.fillText('EXODUS  /  TRADE ATLAS',pad,H*.075);
 c.font='500 '+Math.round(W*.034)+'px Caveat, cursive';c.fillText(ref?(L.further||'Explore further'):(L.field||'FIELD NOTES')+' · '+String(index+1).padStart(2,'0'),pad,H*.155);
 bigWord(c,ref?(L.sources||'SOURCES'):(L.words?.[topic.id]?.[index]||T.words[index]),half/2,H*.32,half-pad*1.25,T,W);
 illustration(c,ref?'sources':T.icons[index],pad*.8,H*.37,half-pad*1.6,H*.39,T);
 c.font='500 '+Math.round(W*.018)+'px Inter, Arial';c.fillStyle=T.dark;const cap=ref?(L.original||'Original source references'):(L.illustrative||'Illustrative concept · not market data');for(const [j,l] of wrap(c,cap,half-pad*2).entries())c.fillText(l,pad,H*.873+j*W*.026);
 const rx=half+pad, rw=half-pad*2;
 c.fillStyle='#b38242';c.font='600 '+Math.round(W*.017)+'px Inter, Arial';c.fillText(ref?(L.read||'READ THE SOURCES'):(L.key||'KEY POINT')+' '+String(index+1).padStart(2,'0')+' / '+String(topic.body.length).padStart(2,'0'),rx,H*.093);
 let header=ref?(L.research||'Keep researching.'):part[0],size=Math.min(W*.055,92);
 c.font='600 '+size+'px Fraunces, Georgia, serif';let hs=wrap(c,header,rw);while(hs.length>3&&size>W*.041){size-=2;c.font='600 '+size+'px Fraunces, Georgia, serif';hs=wrap(c,header,rw)}
 c.fillStyle=INK;let yy=H*.197;hs.forEach(l=>{c.fillText(l,rx,yy);yy+=size*1.13});yy+=H*.047;
 c.strokeStyle='#b8a477';c.lineWidth=2;c.beginPath();c.moveTo(rx,yy);c.lineTo(rx+rw,yy);c.stroke();yy+=H*.072;
 let font=Math.min(W*.039,60),body=ref?(L.check||'Check current requirements and trade statistics before committing to a shipment.'):part[1];
 c.font='400 '+font+'px Inter, Arial';let ls=wrap(c,body,rw);while(yy+ls.length*font*1.36>H*(ref?.52:.86)&&font>W*(ref?.024:.029)){font-=1;c.font='400 '+font+'px Inter, Arial';ls=wrap(c,body,rw)}
 c.fillStyle='#30473e';for(const l of ls){c.fillText(l,rx,yy);yy+=font*1.36}
 if(ref){c.font='600 '+Math.round(W*.022)+'px Inter, Arial';let sy=Math.max(yy+H*.02,H*.60);sy=Math.min(sy,H*(.92-topic.sources.length*.107));for(let j=0;j<topic.sources.length;j++){canvas._sourceRegions.push({x:rx/W,y:sy/H,w:rw/W,h:.088});let label=topic.sources[j][0];let ss=wrap(c,label,rw-W*.04);rect(c,rx,sy,rw,H*.088,'#e5dac4','#bfad84',2,12);c.fillStyle=INK;c.font='600 '+Math.round(W*.020)+'px Inter, Arial';ss.slice(0,2).forEach((l,k)=>c.fillText(l,rx+W*.018,sy+H*.034+k*W*.023));c.fillText('↗',rx+rw-W*.027,sy+H*.065);sy+=H*.107}}
 else {c.fillStyle='#b38242';c.font='500 '+Math.round(W*.018)+'px Inter, Arial';c.fillText(L.next||'NEXT POINT  →',rx,H*.92)}
 c.fillStyle=T.dark;c.font='500 '+Math.round(W*.014)+'px Inter, Arial';c.fillText(String(index*2+1).padStart(2,'0'),pad,H*.958);c.textAlign='right';c.fillText(String(index*2+2).padStart(2,'0'),W-pad,H*.958);c.textAlign='left';
 c.globalCompositeOperation='destination-in';c.beginPath();c.roundRect(0,0,half,H,[H*.035,0,0,H*.035]);c.roundRect(half,0,half,H,[0,H*.035,H*.035,0]);c.fill();c.globalCompositeOperation='source-over';return canvas;
}
window.ExodusBookDraw={THEMES,drawSpread,illustration};

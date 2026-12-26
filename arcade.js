'use strict';
// Standalone canvas games share a fixed-step clock, a responsive stage and input handling.
const Arcade=(()=>{
const W=800,H=450, TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const icons={rift:'Rift Run',ember:'Moss & Ember',sky:'Sky Circuit'};

function open({id,g,host,icon,sound,best,record,art,pause}){
 const isSky=id==='sky',isEmber=id==='ember';
 const help=isSky?'Drag to steer or use WASD / arrows. Fly through the gold rings.':isEmber?'A / D or ← → to move. W, ↑ or Space to jump. Light all the lanterns.':'A / D, arrows or drag to move. Catch green sparks and dodge pink shards.';
 host.innerHTML='<div class="arcwrap"><div class="gameBar"><span id="points"></span><span id="status"></span><span id="best"></span></div>'+
 '<div class="stage"><canvas width="800" height="450" role="img" aria-label="'+g.name+' playfield" tabindex="0"></canvas><div class="overlay"><h2></h2><p></p><button class="btn prime"></button></div></div><p class="tips">'+help+'</p>'+
 (isSky?'':'<div class="touch"><button data-key="left" aria-label="Move left">'+icon('left')+'</button><button data-key="right" aria-label="Move right">'+icon('right')+'</button>'+(isEmber?'<button data-key="jump">Jump</button>':'')+'</div>')+'</div>';
 const canvas=host.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false});
 const overlay=host.querySelector('.overlay'),button=overlay.querySelector('button'),stat=host.querySelector('#status'),points=host.querySelector('#points'),high=host.querySelector('#best');
 const listeners=new AbortController(),on=(el,type,fn)=>el.addEventListener(type,fn,{signal:listeners.signal});
 const keys=new Set(),held=new Map();let target=null,buffer=0,frame,last=0,acc=0,t=0,phase='ready',score=0,pb=best,quest=false;
 let state,particles=[],notes=[],mode;
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fill()};
 const disc=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
 const glow=(x,y,r,col)=>{const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'#00000000');rect(x-r,y-r,2*r,2*r,gr)};
 const label=(text,x,y,col='#fff',size=16)=>{c.save();c.font='bold '+size+'px DM, sans-serif';c.fillStyle=col;c.shadowColor='#020609';c.shadowBlur=5;c.textAlign='center';c.fillText(text,x,y);c.restore()};
 const note=(text,color='#d7ff91',x=400,y=85)=>notes.push({text,color,x,y,life:1.1});
 const burst=(x,y,color,n=15)=>{for(let i=0;i<n;i++){let a=i*TAU/n,v=38+Math.random()*125;particles.push({x,y,vx:Math.sin(a)*v,vy:Math.cos(a)*v,life:.25+Math.random()*.33,color})}};
 function updateBar(){
  points.textContent='Score '+String(score).padStart(3,0);high.textContent='Best '+String(Math.max(score,pb)).padStart(3,0)
 }
 function add(n){
  score+=n;updateBar();if(record(id,score)){quest=true;note('Daily challenge complete!', '#faffb0',400,133)}
 }
 function show(title,desc,cta){
  overlay.hidden=false;overlay.querySelector('h2').textContent=title;overlay.querySelector('p').textContent=desc;
  button.innerHTML=icon('play')+cta;button.focus({preventScroll:true});
  pause.disabled=phase!=='paused';pause.innerHTML=icon('play');pause.ariaLabel='Resume game'
 }
 function clearKeys(){keys.clear();held.clear();target=null;buffer=0;host.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))}
 function end(title){
  if(phase!=='playing')return;
  phase='over';clearKeys();sound(290,90,.29);show(title,'Score '+score+(score>pb?' · New personal best':'')+(quest?' · Daily challenge complete':''),'Play again')
 }
 function start(){
  if(phase==='playing')return;
  if(phase!=='paused'){pb=Math.max(pb,score);quest=false;score=0;t=0;particles=[];notes=[];mode.init();updateBar()}
  phase='playing';overlay.hidden=true;pause.disabled=false;pause.ariaLabel='Pause game';pause.innerHTML=icon('pause');canvas.focus({preventScroll:true});
  last=performance.now();acc=0;sound();cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
 }
 function stop(){
  if(phase!=='playing')return;
  cancelAnimationFrame(frame);phase='paused';clearKeys();show('Paused','Your run is on hold.','Resume')
 }
 function tick(now){
  if(phase!=='playing')return;
  acc+=clamp((now-last)/1000,0,.1);last=now;
  while(acc>=1/120&&phase==='playing'){
   const dt=1/120;t+=dt;mode.step(dt);acc-=dt;buffer=Math.max(0,buffer-dt);
   particles=particles.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=110*dt;return (p.life-=dt)>0});
   notes=notes.filter(n=>{n.y-=25*dt;return (n.life-=dt)>0});
  }
  mode.draw();
  particles.forEach(p=>rect(p.x,p.y,4,4,p.color));
  notes.forEach(n=>label(n.text,n.x,n.y,n.color,19));
  if(phase==='playing')frame=requestAnimationFrame(tick)
 }
 function axis(a,b){return Number(keys.has(b)||[...held.values()].includes(b))-Number(keys.has(a)||[...held.values()].includes(a))}
 function aim(e){
  let b=canvas.getBoundingClientRect();target={x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}
 }
 on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);if(!isEmber)aim(e);else buffer=.16});
 on(canvas,'pointermove',e=>{if(!isEmber&&canvas.hasPointerCapture(e.pointerId))aim(e)});
 for(const b of host.querySelectorAll('[data-key]')){
  on(b,'pointerdown',e=>{if(phase!=='playing')return;e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.key);b.classList.add('down');target=null;if(b.dataset.key==='jump')buffer=.16});
  on(b,'lostpointercapture',e=>{held.delete(e.pointerId);b.classList.remove('down')})
 }
 const keyMap={a:'left',d:'right',w:'up',s:'down',arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',' ':'jump'};
 on(document,'keydown',e=>{
  const k=e.key.toLowerCase();
  if(k==='p'&&!e.repeat){if(phase==='playing')stop();else if(phase==='paused')start();return}
  if(!keyMap[k]||phase!=='playing'||e.altKey||e.ctrlKey||e.metaKey)return;
  if(k===' '&&e.target.tagName==='BUTTON')return;
  e.preventDefault();target=null;keys.add(keyMap[k]);if(!e.repeat&&['jump','up'].includes(keyMap[k]))buffer=.16
 });
 on(document,'keyup',e=>keys.delete(keyMap[e.key.toLowerCase()]));
 on(document,'visibilitychange',()=>{if(document.hidden)stop()});on(window,'blur',stop);
 on(button,'click',start);on(pause,'click',()=>{if(phase==='paused')start();else stop()});

 // Pixel scenery, drawn once per run. Distant hills use stepped silhouettes.
 const back=document.createElement('canvas');back.width=W;back.height=H;
 function scenery(kind){
  let a=back.getContext('2d'),gr=a.createLinearGradient(0,0,0,450);
  let warm=kind==='ember',sky=kind==='sky';
  const palette=sky?['#1261ab','#63caff','#ffd6ab','#377da2','#0c365e']:warm?['#401a55','#f46544','#ffba5f','#5c1b3a','#1d1027']:['#071435','#134868','#28af98','#0e4d5b','#071e32'];
  gr.addColorStop(0,palette[0]);gr.addColorStop(.48,palette[1]);gr.addColorStop(.75,palette[2]);gr.addColorStop(1,palette[3]);a.fillStyle=gr;a.fillRect(0,0,W,H);
  let X=warm?305:sky?578:400,Y=sky?107:166;
  for(let j=6;j>0;j--){a.fillStyle=j===1?'#fff8c5':'#ffe69214';a.beginPath();a.arc(X,Y,34+j*12,0,TAU);a.fill()}
  for(let j=0;j<4;j++){
   a.fillStyle=sky?['#80bce6','#4985be','#2f6c99','#123e64'][j]:[palette[3]+'66',palette[3]+'b3',palette[3],palette[4]][j];
   for(let x=0;x<W;x+=4){
    let y=Math.floor((sky?223:245)+j*51+Math.sin(x*.015+j*21)*29+Math.sin(x*.033+j*6)*14+Math.sin(x*1.4)*5-Math.abs(x-400)*.29);
    a.fillRect(x,y,4,H-y);
    if(sky&&j<2){a.fillStyle='#f1f8ffbb';a.fillRect(x,y,4,Math.max(0,65+j*29-y*.3+Math.sin(x*.1)*11));a.fillStyle=['#80bce6','#4985be'][j]}
    if(!sky&&j>0&&x%20===0){
     let h=(30+Math.sin(x*.27)*24)*j*.8;
     for(let l=0;l<7;l++)a.fillRect(x-l*2,y-h+h*l/7,4+l*4,h/6+3)
    }
   }
  }
  if(!sky){
   for(let i=0;i<12;i++){
    a.fillStyle=palette[4]+(i%2?'cf':'50');let x=(i*237)%800;
    for(let j=0;j<15;j++)a.fillRect(x+Math.round(Math.sin(j*.21+i)*9),j*28,9+i%5*3,29);
    for(let k=0;k<9;k++)a.fillRect(x-80+k*16,Math.sin(k+i)*31-20,30,60+i%4*9)
   }
  }
 }
 function forest(){
  c.drawImage(back,0,0);
  for(let i=0;i<65;i++){
   let x=(i*209+Math.sin(t+i)*26+800)%800,y=(i*131+600-t*15%500)%500;
   rect(x,y,2+(i%2),2+(i%2),isEmber?'#ffcf6e9e':'#a3ffda79')
  }
 }
 function hero(x,y,face,moving,air=false){
  const bob=air?0:Math.round(Math.sin(t*10)*1.4),walk=air?3:moving?Math.round(Math.sin(t*23)*4):0;
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1);
  rect(-9,-8+Math.min(0,walk),7,8,'#09111d');rect(2,-8+Math.min(0,-walk),7,8,'#09111d');
  c.translate(0,bob);
  rect(-10,-25,20,17,'#11232a');rect(-12,-18,25,9,'#476b3b');rect(-7,-21,13,14,'#679143');
  rect(-11,-39,22,16,'#141d28');rect(-8,-42,16,6,'#1b2633');rect(-14,-37,8,7,'#132633');
  if(isEmber){rect(-12,-41,21,7,'#75ab48');rect(-13,-38,6,16,'#507239');rect(-9,-44,13,4,'#94bf58')}
  rect(-1,-33,3,5,'#fcffca');rect(7,-33,3,5,'#fcffca');
  rect(-12,-25,23,5,'#ff9340');for(let i=0;i<5;i++)rect(-14-i*4,-26+Math.sin(t*9+i*.63)*2,5,4,'#ff7b23');
  if(isEmber){glow(16,-18,30,'#ffbc38aa');rect(13,-21,7,10,'#ffb124');rect(15,-20,4,7,'#fffd95')}
  c.restore()
 }
 function platform(x,y,w){
  rect(x,y,w,29,'#101525');rect(x,y+3,w,7,isEmber?'#895127':'#316570');rect(x,y,w,4,isEmber?'#ffd165':'#70f7cf');
  for(let a=2;a<w-7;a+=12){rect(x+a,y+8,8,6+(a%9),'#293036');rect(x+a,y+24,7,Math.sin(a)*6+7,'#111526')}
 }
 const rift={
  init(){
   scenery('rift');state={x:400,v:0,dir:1,items:[],lives:3,shield:false,inv:0,spawn:.36,count:0,combo:0};
   stat.textContent='3 lives'
  },
  step(dt){
   const s=state;s.inv=Math.max(0,s.inv-dt);let a=axis('left','right');
   if(target)a=clamp((target.x-s.x)/24,-1,1);
   s.v+=(a*455-s.v)*Math.min(1,dt*20);
   if(Math.abs(s.v)>10)s.dir=Math.sign(s.v);
   s.x=clamp(s.x+s.v*dt,16,784);
   if((s.spawn-=dt)<0){
    s.spawn=Math.max(.23,.56-t*.0048);
    let n=s.count++,type=n%17===13?'shield':n%3===0||n===1?'green':'pink';
    let x=n===0?400:50+Math.random()*700;
    s.items.push({x,y:-24,vy:158+Math.min(t*3.5,224)+Math.random()*50,type})
   }
   s.items=s.items.filter(o=>{
    o.y+=o.vy*dt;
    if(o.y>427){if(o.type==='green')s.combo=0;return false}
    if(Math.abs(o.x-s.x)>(o.type==='pink'?18:29)||o.y<353||o.y>410)return true;
    if(o.type==='green'){
     let gain=10*Math.min(4,1+Math.floor(++s.combo/5));add(gain);burst(o.x,o.y,'#80ff78');sound(640,1100);note('+'+gain,'#b8ff93',s.x,330)
    }else if(o.type==='shield'){
     s.shield=true;burst(o.x,o.y,'#75dfff');sound(550,1010);note('Shield','#94deff',s.x,330)
    }else if(!s.inv){
     if(s.shield)s.shield=false;else s.lives--;s.combo=0;s.inv=1.35;
     burst(s.x,390,'#ff4679');sound(240,64,.17);if(!s.lives)end('Rift closed')
    }
    return false
   });
   stat.textContent='♥ '+s.lives+'   ×'+Math.min(4,1+Math.floor(s.combo/5))+(s.shield?' ◆':'')
  },
  draw(){
   let s=state;forest();
   c.save();c.globalAlpha=.34;glow(400,249,185,'#3af9e6');
   c.lineWidth=6;c.strokeStyle='#78ffbb';c.beginPath();c.arc(400,265,119,0,TAU);c.stroke();c.restore();
   platform(0,402,W);
   for(let o of s.items){
    let col=o.type==='green'?'#84ff4e':o.type==='pink'?'#ff2a76':'#50dfff';
    glow(o.x,o.y,29,col+'aa');
    c.save();c.translate(o.x,o.y);
    if(o.type==='shield'){disc(0,0,13,col);disc(0,0,9,'#0b446e');rect(-1,-6,3,12,'#fff');rect(-6,-1,12,3,'#fff')}
    else if(o.type==='green'){c.rotate(t*2);rect(-9,-9,18,18,col);rect(-5,-5,10,10,'#eeffbd')}
    else{poly([[-12,-13],[12,-13],[0,16]],col);poly([[0,10],[0,-9],[8,-9]],'#ffbacf')}
    c.restore()
   }
   if(s.shield){c.strokeStyle='#8dedff';c.lineWidth=2;c.beginPath();c.arc(s.x,380,30,0,TAU);c.stroke()}
   if(!s.inv||Math.floor(t*15)%2)hero(s.x,402,s.dir,Math.abs(s.v)>20)
  }
 };


 // [left, top, width, has lantern] One-way platforms also allow climbing back up.
 const routes=[
  [[0,394,151],[181,330,126,1],[357,266,124,1],[525,328,106,1],[663,256,137]],
  [[0,393,125],[177,314,120,1],[340,242,130],[180,167,100,1],[508,177,109,1],[675,252,125]],
  [[0,390,111],[146,326,97,1],[307,245,102],[127,170,114,1],[282,96,90],[465,163,102,1],[540,331,100,1],[676,244,124]]
 ];
 function level(index,lives=3){
  let ground=routes[index].map(([x,y,w,lamp])=>({x,y,w,lamp,lit:false}));
  state={ground,index,lives,x:50,y:ground[0].y,vx:0,vy:0,dir:1,heat:100,coyote:.1,standing:true,safe:0,remaining:ground.filter(o=>o.lamp).length,wait:0};
  note('Crossing '+(index+1)+' / 3','#fff2af',400,63)
 }
 const ember={
  init(){scenery('ember');level(0);stat.textContent='1 / 3 · ♥ 3'},
  step(dt){
   let s=state;
   if(s.wait>0){if((s.wait-=dt)<=0)level(s.index+1,s.lives);return}
   let a=axis('left','right');if(a)s.dir=Math.sign(a);
   s.vx+=(a*284-s.vx)*Math.min(1,dt*(s.standing?28:17));
   if(buffer>0&&s.coyote>0){s.vy=-525;buffer=0;s.coyote=0;s.standing=false;sound(270,565)}
   s.x=clamp(s.x+s.vx*dt,11,789);
   let prev=s.y;s.vy+=1180*dt;s.y+=s.vy*dt;s.coyote-=dt;s.standing=false;
   for(let [i,p] of s.ground.entries()){
    if(s.vy<0||prev>p.y+.01||s.y<p.y||s.x<p.x-8||s.x>p.x+p.w+8)continue;
    s.y=p.y;s.vy=0;s.standing=true;s.coyote=.105;
    if(p.lamp&&Math.abs(p.x+p.w/2-s.x)<26){
     s.heat=100;s.safe=i;
     if(!p.lit){p.lit=true;s.remaining--;burst(s.x,s.y-21,'#ffcf51');sound(410,913,.25);add(100);note(s.remaining?'+100':'Gate open!', '#ffdd8c',s.x,s.y-58)}
    }
    if(i===s.ground.length-1&&s.x>731&&!s.remaining){
     add(100+Math.round(s.heat));s.wait=.78;burst(s.x,s.y-40,'#f4ff62',28);sound(450,1450,.29);
     if(s.index===2)end('Forest restored');else note('Crossing clear!');break
    }
   }
   s.heat-=dt*3;
   if(!s.wait&&(s.y>500||s.heat<=0)){
    if(--s.lives<=0){end('Ember faded');return}
    const p=s.ground[s.safe];s.x=p.x+p.w/2;s.y=p.y;s.vy=s.vx=0;s.heat=100;note('Back to the lantern','#ffdda1');sound(230,115)
   }
   stat.textContent=(s.index+1)+'/3 · ♥ '+s.lives+' · '+s.remaining+' left'
  },
  draw(){
   let s=state;forest();
   rect(0,0,W,32,'#160f1b99');label('HEAT',40,21,'#ffdc8c',13);rect(72,12,125,8,'#492633');rect(72,12,s.heat*1.25,8,s.heat<23?'#f94c3a':'#ffbf48');
   for(let p of s.ground){
    platform(p.x,p.y,p.w);
    if(!p.lamp)continue;
    let x=p.x+p.w/2,y=p.y;
    rect(x-2,y-28,4,28,'#452733');rect(x-11,y-40,22,23,'#401e29');rect(x-8,y-37,16,16,p.lit?'#ffbf23':'#565267');
    rect(x-11,y-42,22,4,'#e69956');rect(x-6,y-46,12,4,'#683434');
    if(p.lit){glow(x,y-29,59,'#ff9419cc');rect(x-4,y-34,8,12,'#fffac2')}
    else{rect(x-2,y-33,4,10,'#fffce7');poly([[x-6,y-60],[x+6,y-60],[x,y-53+Math.sin(t*4)*3]],'#ffed8d')}
   }
   let last=s.ground.at(-1),y=last.y,color=s.remaining?'#ee6777':'#c6ff66';
   rect(721,y-65,46,65,'#1b1726');rect(725,y-61,38,61,color);rect(729,y-58,30,58,'#292031');
   if(!s.remaining)glow(744,y-28,63,'#e3ff69b8');label(s.remaining?'Locked':'Exit',744,y-78,color);
   hero(s.x,s.y,s.dir,Math.abs(s.vx)>20,!s.standing)
  }
 };

 function ring(n){
  return {x:400+Math.sin(n*1.57)*203+Math.sin(n*2.33)*52,y:229+Math.sin(n*1.01)*97,index:n}
 }
 const sky={
  init(){
   scenery('sky');state={x:400,y:253,bank:0,v:0,lives:3,pass:0,dist:0,flash:0,streak:0};stat.textContent='3 chances'
  },
  step(dt){
   let s=state,dx=axis('left','right'),dy=axis('up','down');
   if(target){dx=clamp((target.x-s.x)/25,-1,1);dy=clamp((target.y-s.y)/25,-1,1)}
   s.v+=(dx*400-s.v)*dt*12;s.x=clamp(s.x+s.v*dt,41,759);
   s.y=clamp(s.y+dy*310*dt,38,412);s.bank+=(dx*.62-s.bank)*dt*6;
   s.dist+=dt/Math.max(1.05,2.35-s.pass*.05);s.flash=Math.max(0,s.flash-dt);
   if(s.dist>=1){
    let r=ring(s.pass++);s.dist-=1;let d=Math.hypot(r.x-s.x,r.y-s.y);
    if(d<=79){
     s.streak++;add(100);sound(513,926,.2);burst(s.x,s.y,'#fee576',24);note('+'+100,'#fff6a5',s.x,Math.max(66,s.y-60))
    }else{
     s.streak=0;s.lives--;s.flash=.35;note('Missed ring','#ffb3ac');sound(270,68,.19);if(s.lives===0)end('Flight over')
    }
   }
   stat.textContent='♥ '+s.lives+' · '+s.streak+' in a row'
  },
  draw(){
   const s=state;c.drawImage(back,0,0);
   for(let i=0;i<50;i++){
    let z=((t*.58+i*.3462)%1),a=i*2.41;
    c.strokeStyle='#fffffe59';c.lineWidth=z*3;c.beginPath();
    c.moveTo(400+Math.cos(a)*(50+400*z),213+Math.sin(a)*(80+300*z));
    c.lineTo(400+Math.cos(a)*(50+430*z),213+Math.sin(a)*(80+319*z));c.stroke()
   }
   for(let j=2;j>=0;j--){
    let o=ring(s.pass+j),f=1/(1+(1-s.dist+j)*1.6),x=o.x,y=o.y,r=84*f;
    c.save();c.globalAlpha=j?.46/j:1;c.lineWidth=9*f+3;c.strokeStyle=j?'#e3f6ff':'#864513';c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
    c.strokeStyle=j?'#4582ac':'#ffdf44';c.lineWidth=7*f+1;c.stroke();c.strokeStyle='#fff';c.lineWidth=1.8;c.stroke();
    if(!j){
     c.setLineDash([20*f,8*f]);c.lineWidth=3;c.strokeStyle='#fff487';c.beginPath();c.arc(x,y,r+9*f,0,TAU);c.stroke();
     disc(x,y,4,'#fff26a');label(Math.ceil((1-s.dist)*100)+' m',x,Math.max(22,y-r-13),'#fff')
    }
    c.restore()
   }
   c.save();c.translate(s.x,s.y);c.rotate(s.bank);glow(0,12,71,'#1572eaa8');
   for(let i of [-1,1]){
    c.save();c.scale(i,1);
    poly([[5,-5],[54,17],[56,23],[6,13]],'#142c4a');
    poly([[5,-8],[55,16],[56,20],[6,10]],'#f5f9fe');
    poly([[34,5],[44,11],[46,18],[36,16]],'#ff5726');
    poly([[3,0],[17,-17],[16,20],[3,24]],'#153459');
    poly([[4,0],[12,-10],[11,17],[4,19]],'#4883bb');
    rect(4,15,7,13,'#203246');poly([[4,27],[11,27],[8,46+Math.sin(t*55)*4]],'#ff8f00');rect(5,28,5,6,'#fff8a5');c.restore()
   }
   poly([[0,-36],[-9,-6],[-5,23],[5,23],[9,-6]],'#e9f2fc');poly([[0,-26],[-5,-8],[0,1],[5,-8]],'#185392');
   rect(-3,7,6,18,'#ff6b24');c.restore();
   if(s.flash)rect(0,0,W,H,'#f8202638')
  }
 };
 mode={sky,rift,ember}[id];mode.init();updateBar();mode.draw();
 show(icons[id],isSky?'Fly through the gold rings. Three misses end the flight.':isEmber?'Light every lantern to unlock the gate.':'Catch sparks. Dodge shards. Keep the combo alive.','Start '+(isSky?'flight':'run'));
 return {playing:()=>phase==='playing',pause:stop,destroy(){phase='closed';listeners.abort();cancelAnimationFrame(frame);clearKeys()}}
}
return {open}
})();


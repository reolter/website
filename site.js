'use strict';
const $ = s=>document.querySelector(s), $$ = s=>[...document.querySelectorAll(s)];
const icons = {
 mute:'M11 4 5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6', sound:'M11 4 5 9H2v6h3l6 5z M15 8q4 4 0 8m3-11q7 7 0 14',
 menu:'M3 6h18M3 12h12M3 18h18',user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2q0-5 8-5t8 5v2',
 pad:'M8 5h8q4 0 5 5l1 6q0 6-6-1H8q-6 7-6 1l1-6Q4 5 8 5ZM6 10h4m-2-2v4m7-1h.2m2.5-2h.2',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',up:'M5 12l7-8 7 8m-7-8v16',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 heart:'M12 21 4 13C-3 6 6 0 12 7c6-7 15-1 8 6z',shuffle:'M3 6h3q2 0 4 3m4 6q2 3 4 3h3m-3-3 3 3-3 3M3 18h3c4 0 7-12 11-12h4m-3-3 3 3-3 3',
 play:'M6 4 20 12 6 20Z',pause:'M6 5h3v14H6zM15 5h3v14h-3z',close:'M5 5l14 14M19 5 5 19',
 pin:'M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',car:'M4 10l3-6h10l3 6 2 2v6H2v-6zM4 10h16M5 14h3m8 0h3M5 19v2m14-2v2',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',cup:'M7 3h10v6q0 5-5 5T7 9zM7 5H3q0 6 4 6m10-6h4q0 6-4 6m-5 3v6m-5 1h10',
 bolt:'M13 2 4 14h7l-1 8 10-13h-8z',camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 ig:'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17.2 6.8h.3',
 external:'M5 19 19 5M6 5h13v13',chat:'M21 11a9 8 0 0 1-9 8l-4-1-6 3 2-6a9 8 0 1 1 17-4Z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',copy:'M8 8h12v13H8zM4 16H3V3h12v1',
 snap:'M12 3Q6 3 6 10l-3 1 3 2q-1 4-5 5l5 1q6 4 12 0l5-1q-4-1-5-5l3-2-3-1q0-7-6-7Z',
 tg:'M2 11 22 3l-4 18-8-6 7-7-9 6zM10 15v4l3-2',jet:'M12 2Q10 3 10 9L2 14v2l8-2v4l-3 3h10l-3-3v-4l8 2v-2l-8-5q0-6-2-7Z',
 gem:'M3 9l4-6h10l4 6-9 12zM3 9h18M9 9l3 12 3-12-3-6z',fire:'M12 22c-8 0-10-9-5-13q0 3 2 3 4-5 2-10 7 4 6 10l2-3q5 13-7 13Z'
};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'}
$$('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
const games={
 velocity:{name:'Velocity City',category:'Open world',art:'coast',symbol:'car',info:'Take a delivery job, tune your car, evade a pursuit or switch to one of 15 aircraft in Coastline Stories. Build 13 includes fighters, a passenger jet and a stunt biplane.',keys:'Use WASD or the arrows to drive. P opens the hangar. Press Esc to pause or open settings. Mobile controls are built in.'},
 rift:{name:'Rift Run',category:'Survival',art:'rift',symbol:'gem',info:'A rift has split the ruins beneath the forest sanctuary. Catch green sparks, chain your catches and dodge pink shards in this playable chapter of Riftbound.',keys:'Move with A and D, the arrows or a finger. Five catches in a row raise your multiplier. Blue shields block a hit.'},
 ember:{name:'Moss & Ember',category:'Platformer',art:'ember',symbol:'fire',info:'Carry the last ember through three forest crossings. Light every lantern to open each gate before the cold drains your flame.',keys:'Move with A and D or arrows. Jump with W, ↑ or Space. Touch a lantern to refill heat. Use the on-screen controls on mobile.'},
 sky:{name:'Sky Circuit',category:'Flight',art:'sky',symbol:'jet',info:'Fly through the golden rings above the snow peaks. Look for a smaller ring in the distance to plan your next turn. Three misses end the flight.',keys:'Drag anywhere on the flight window, or steer with WASD or arrows. Aim the centre of the jet at each ring.'}
};
const ids=Object.keys(games), minis=ids.slice(1), player=$('#player'), quick=$('#quick'), view=$('#view');
let persistent=true, data={saved:[],scores:{},sound:false};
try{Object.assign(data,JSON.parse(localStorage.getItem('sehran-arcade-1')||'{}'))}catch{persistent=false}
function store(){try{localStorage.setItem('sehran-arcade-1',JSON.stringify(data))}catch{persistent=false}$('#storage').textContent=persistent?'This browser':'This session'}
let toastTimer,ac;
function toast(s){clearTimeout(toastTimer);let t=$('#toast');t.textContent=s;t.classList.add('show');toastTimer=setTimeout(()=>t.classList.remove('show'),2200)}
function sound(freq=550,end=800,len=.095){
 if(!data.sound)return;
 try{ac ||=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,t+len);
 g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(ac.destination);o.start();o.stop(t+len+.02)}catch{}
}
function syncSound(){$$('.sound').forEach(b=>{b.setAttribute('aria-pressed',data.sound);b.innerHTML=icon(data.sound?'sound':'mute');b.title=data.sound?'Mute arcade sounds':'Enable arcade sounds'})}
syncSound();
$$('.sound').forEach(b=>b.onclick=()=>{data.sound=!data.sound;syncSound();store();sound()});
let world=0, layer=0;
function cycle(direction){
 const worlds=['rift','ember','sky','velocity'];world=(world+direction+4)%4;
 const id=worlds[world],g=games[id],layers=$$('.vista');layers[layer].style.opacity=0;layer=1-layer;
 layers[layer].className='vista '+(id==='rift'?'portal':g.art);layers[layer].style.opacity=1;
 $('#home').dataset.world=id;
 $('#worldNo').textContent='World 0'+(world+1)+' / 04';$('#worldName').textContent='Play '+g.name;
 $('#worldPlay').dataset.play=id;$('.portalZone').dataset.play=id;$('.portalZone').ariaLabel='Enter the world of '+g.name;
 sound(280,430);
}
$$('[data-cycle]').forEach(b=>b.onclick=()=>cycle(Number(b.dataset.cycle)));
const hero=$('#home'),mote=$('#motes'),pen=mote.getContext('2d');
let pointer=[-100,-100],visible=true,loop=0;
const dust=Array.from({length:62},()=>[Math.random(),Math.random(),Math.random()*6.28,1+Math.random()*2.1]);
function resize(){mote.width=hero.offsetWidth;mote.height=hero.offsetHeight}
resize();window.addEventListener('resize',resize);
hero.addEventListener('pointermove',e=>{let r=mote.getBoundingClientRect();pointer=[e.clientX-r.x,e.clientY-r.y]});
hero.onpointerleave=()=>pointer=[-100,-100];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function spark(t){
 loop=0;if(!visible||reduce.matches||player.open||document.hidden)return;
 let w=mote.width,h=mote.height;pen.clearRect(0,0,w,h);pen.fillStyle=pen.shadowColor=['#dcff70','#ffca67','#a5edff','#ff8251'][world];pen.shadowBlur=7;
 for(let [u,v,a,z] of dust){let x=w*u+24*Math.sin(t*.00044+a),y=(v*h+h-t*z*.009%h)%h;
 let near=Math.max(0,1-Math.hypot(x-pointer[0],y-pointer[1])/125);pen.globalAlpha=.42+.33*Math.sin(t*.002+a);pen.fillRect(x+near*18,y-near*14,z+near*4,z+near*4)}
 loop=requestAnimationFrame(spark);
}
function restart(){if(!loop)loop=requestAnimationFrame(spark)}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;restart()}).observe(hero);
document.addEventListener('visibilitychange',restart);reduce.addEventListener('change',restart);
function navUpdate(){
 const n=$$('nav a'),s=window.scrollY,limit=document.documentElement.scrollHeight-innerHeight;
 let found=n.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.35).pop()||n[0];if(s>=limit-3)found=n.at(-1);
 n.forEach(a=>a.classList.toggle('active',a===found));$('#progress').style.width=100*s/Math.max(1,limit)+'%';
}
addEventListener('scroll',navUpdate,{passive:true});addEventListener('resize',navUpdate);
let filter='all';
function shelf(){
 $('#shelf').innerHTML=ids.map(id=>{
 const g=games[id],f=data.saved.includes(id);
 return '<article class="card" data-id="'+id+'"><button class="cardArt" aria-label="About '+g.name+'" data-about="'+id+'"><span class="sprite '+g.art+'"></span>'+(id==='velocity'?'<span class="stamp">Build 13</span>':'')+'</button><button class="square save" aria-label="Save '+g.name+'" aria-pressed="'+f+'" data-save="'+id+'">'+icon('heart')+'</button><div class="cardInfo"><div><span class="cardCat">'+g.category+'</span><h3><button data-about="'+id+'">'+g.name+'</button></h3></div><button class="square" aria-label="Play '+g.name+'" data-play="'+id+'">'+icon('play')+'</button></div></article>'
 }).join('');applyFilter(filter)
}
function applyFilter(f){filter=f;
 $$('.filters button[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===f));
 $$('.card').forEach(c=>{const id=c.dataset.id;c.hidden=f==='fav'?!data.saved.includes(id):f==='arcade'&&id==='velocity'});
 $('#empty').hidden=!!$('.card:not([hidden])')
}
shelf();
$$('[data-filter]').forEach(b=>b.onclick=()=>applyFilter(b.dataset.filter));
$('#random').onclick=()=>{const pool=$$('.card:not([hidden])').map(c=>c.dataset.id);let list=pool.length?pool:ids;launch(list[Math.floor(Math.random()*list.length)])};
function openView(title,html,photo=false){$('#viewTitle').textContent=title;$('#viewBody').innerHTML=html;view.classList.toggle('photo',photo);if(!view.open)view.showModal()}
function describe(id){const g=games[id];openView(g.name,'<div class="cover"><div class="sprite '+g.art+'"></div></div><div class="details"><div class="eyebrow">'+g.category+(id==='rift'?' / Riftbound':'')+'</div><p>'+g.info+'</p><p>'+g.keys+'</p><button class="btn prime" data-play="'+id+'">'+icon('play')+'Play '+g.name+'</button></div>')}
const bio=[['Ichgam','My village in Budgam, Kashmir.'],['Srinagar','The city I call home in Kashmir, India.'],['Delhi Public School Budgam','Where I study.']];
const tabs=$$('[role=tab]');
tabs.forEach((b,i)=>{
 b.tabIndex=i?-1:0;b.onclick=()=>{tabs.forEach(x=>{x.setAttribute('aria-selected',x===b);x.tabIndex=x===b?0:-1});$('#biotext').setAttribute('aria-labelledby',b.id);$('#biotext h3').textContent=bio[i][0];$('#biotext p').textContent=bio[i][1]};
 b.onkeydown=e=>{const next={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key];if(next!==undefined){e.preventDefault();tabs[next].focus();tabs[next].click()}}
});
$('#timeOfDay').onclick=e=>{let on=$('.lake').classList.toggle('night');e.currentTarget.setAttribute('aria-pressed',on);$('#timeOfDay span').textContent=on?'Back to dusk':'Night mode'};
const images=[
 ['september.jpg','September 6, 2026','Sehran in a red top beside a curtain.'],
 ['may.jpg','May 27, 2026','Sehran in white in front of green foliage.'],
 ['final.png','Coastal boulevard','A red sports car at sunset.'],
 ['fighter.png','On the runway','Twin engine fighter at the airport.'],
 ['dark.png','After dark','The waterfront illuminated at night.'],
 ['altitude.png','Above the city','Jet flying high over the skyline.']
];
let photoIndex=null;
function photo(n){
 const i=photoIndex=(n+images.length)%images.length,[file,title,alt]=images[i];
 const link=i<2?'<a target="_blank" rel="noopener" href="'+$$('#posts a')[i].href+'">Instagram ↗</a>':'<span>Velocity City</span>';
 openView(title,'<div class="light"><img src="assets/'+file+'" alt="'+alt+'"><button class="square" data-photo="'+(i-1)+'" aria-label="Previous photo">'+icon('left')+'</button><button class="square" data-photo="'+(i+1)+'" aria-label="Next photo">'+icon('right')+'</button></div><div class="lightInfo"><span>0'+(i+1)+' / 06 &nbsp; '+alt+'</span>'+link+'</div>',true);
}
$('#gallery').innerHTML=images.map(([file,title,alt],i)=>'<button aria-label="Enlarge '+title+'" data-photo="'+i+'" class="galleryPic art '+(i<2?'portrait':'')+'"><img loading="lazy" src="assets/'+file+'" alt="'+alt+'"><span class="tag">'+icon('expand')+'</span></button>').join('');
const features=[
 ['Driving & weather','Take the boulevard at sunset, then switch to rain. Leave more room to brake on wet roads and ease off the throttle through corners.',2],
 ['Speed trap','Pause in Free roam and select Start speed trap. Drive straight along Palm Avenue and cross the gold marker. Your best speed is saved in this browser.',4],
 ['Aircraft hangar','Press P to compare 15 aircraft. For a first flight, choose the Meridian Trainer. Hold W and ↑ on the runway to take off.',3],
 ['Player settings','Open Settings to change steering response, speed units or graphics quality. Press H during free roam for a clean photo view.',4],
 ['Flight controls','Press X for altitude hold in stable flight, C to change view and N to switch aircraft. Press P to return to your car.',5]
];
$('#features').innerHTML=features.map(([title,desc],i)=>'<div class="feature"><button aria-controls="feature'+i+'" aria-expanded="false"><span>0'+(i+1)+'</span>'+title+'<i>'+icon('right')+'</i></button><p id="feature'+i+'" hidden>'+desc+'</p></div>').join('');
const fe=$$('.feature button');
fe.forEach((b,i)=>b.onclick=()=>{
 const index=features[i][2];let shot=$('#labShot img');shot.src='assets/'+images[index][0];shot.alt=images[index][2];$('#labShot').dataset.photo=index;
 fe.forEach(z=>{z.setAttribute('aria-expanded',b===z);z.nextElementSibling.hidden=b!==z})
});fe[0].click();
const contacts=[['Instagram','@sehranhydr','www.instagram.com/sehranhydr','See photos','ig'],['Snapchat','@sehran_hyderr','www.snapchat.com/add/sehran_hyderr','Add me','snap'],['Discord','Personal profile','discord.com/users/1170644382593060899','Open profile','chat'],['Telegram','Business & inquiries','t.me/sehranhydr','Message me','tg']];
$('#socials').innerHTML=contacts.map(([title,label,url,action,symbol],i)=>'<article class="social" '+(i===3?'id="business"':'')+'><div class="row">'+icon(symbol)+'<h3>'+title+'</h3></div><p>'+label+'</p><div class="row spread"><a target="_blank" rel="noopener" href="https://'+url+'">'+action+' '+icon('external')+'</a>'+(i===2?'':'<button class="square" data-copy="'+(i===3?'@sehranhydr':label)+'" aria-label="Copy '+title+' username">'+icon('copy')+'</button>')+'</div></article>').join('');
async function copy(s){try{await navigator.clipboard.writeText(s);toast('Copied '+s)}catch{openView('Copy username','<div class="details"><p>Select and copy the username below.</p><input readonly value="'+s+'"></div>');$('#view input').select()}}


// Daily runs are indexed by the local calendar date so daylight saving changes don't skip days.
const day=()=>{const now=new Date();return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)};
const quests={rift:[90,'Score 90 points in one run.'],ember:[300,'Light three lanterns in one run.'],sky:[500,'Fly through five rings in one run.']};
let lastDay=-1;
function board(){
 const date=lastDay=day(),id=minis[date%3],g=games[id],done=data.lastWin===date;
 $('#questImg').className='sprite '+g.art;$('#goal').textContent=quests[id][1];$('#questName').textContent=g.name;
 $('#questStatus').textContent=done?'✓ Challenge complete':'Today’s mission';
 $('#goQuest').innerHTML=icon('play')+(done?'Play again':'Start challenge');$('#goQuest').dataset.play=id;
 $('#scores').innerHTML=minis.map(k=>'<button data-play="'+k+'" class="score">'+icon(games[k].symbol)+games[k].name+'<strong>'+String(data.scores[k]||0).padStart(3,'0')+'</strong>'+icon('play')+'</button>').join('');
 $('#reactionScore').textContent=data.reaction?data.reaction+' ms':'—';$('#storage').textContent=persistent?'This browser':'This session'
}
function clock(){
 if(lastDay!==day())board();const d=new Date(),midnight=new Date(d);midnight.setHours(24,0,0,0);
 let m=Math.ceil((midnight-d)/60000);$('#reset').textContent='Resets in '+Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m';
}
clock();setInterval(clock,15000);
function record(id,score){
 let flag=data.lastWin!==day()&&minis[day()%3]===id&&score>=quests[id][0];
 if(flag)data.lastWin=day();
 if(score>(data.scores[id]||0)||flag){data.scores[id]=Math.max(data.scores[id]||0,score);store();board()}
 return flag;
}
let reactionTimer;
function reactionTest(){
 openView('Reaction test','<button class="testPad">Start test<small>Tap as soon as the light turns green.</small></button>');
 const pad=$('.testPad');let time;
 pad.onclick=()=>{
  if(pad.dataset.state==='go'){
   const ms=Math.max(1,Math.round(performance.now()-time)),win=ms<(data.reaction||Infinity);
   if(win){data.reaction=ms;store();board()}
   pad.dataset.state='end';pad.innerHTML=ms+' ms<small>'+(win?'Personal best! ':'')+'Tap to try again.</small>';sound();
  }else if(pad.dataset.state==='wait'){
   clearTimeout(reactionTimer);pad.dataset.state='end';pad.innerHTML='Too soon!<small>Tap to retry.</small>';
  }else{
   pad.dataset.state='wait';pad.innerHTML='Wait…<small>Watch for green.</small>';
   reactionTimer=setTimeout(()=>{pad.dataset.state='go';pad.textContent='Tap now!';time=performance.now()},1300+Math.random()*3000)
  }
 };pad.focus();
}
$('#reaction').onclick=reactionTest;
view.onclose=()=>{photoIndex=null;clearTimeout(reactionTimer);$('#viewBody').replaceChildren()};
const commands=[['Lobby','#home'],['Game library','#projects'],['Player bio','#bio'],['Inside Velocity City','#lab'],['Arcade • Daily challenge','#arcade'],['Photo gallery','#photos'],['Contact & socials','#connect'],['Business inquiries • Telegram','#business'],...ids.map(k=>['Play '+games[k].name,k]),['Reaction test','reaction']];
let cursor=0,options=[];
function search(){
 let q=$('#query').value.trim().toLowerCase();options=commands.filter(([title])=>title.toLowerCase().includes(q));cursor=0;
 $('#results').innerHTML=options.map(([title,action],i)=>'<button data-cmd="'+i+'" class="'+(!i?'hot':'')+'"><small>'+(action.startsWith('#')?String(commands.findIndex(v=>v[1]===action)).padStart(2,0):'▶')+'</small>'+title+'</button>').join('')||'<p>No results. Try “play” or “photos”.</p>';
 $('#results').scrollTop=0
}
function command(i){
 const action=options[i]?.[1];if(!action)return;quick.close();
 if(action.startsWith('#')){location.hash=action;$(action).scrollIntoView()}
 else if(action==='reaction')reactionTest();else launch(action)
}
$('#query').oninput=search;$('#menu').onclick=()=>{$('#query').value='';search();quick.showModal();$('#query').focus()};
$('#query').onkeydown=e=>{
 if(e.key==='Enter'){e.preventDefault();command(cursor)}
 if(['ArrowDown','ArrowUp'].includes(e.key)&&options.length){
  e.preventDefault();cursor=(cursor+(e.key==='ArrowUp'?-1:1)+options.length)%options.length;
  $$('#results button').forEach((b,i)=>b.classList.toggle('hot',i===cursor));$('#results .hot').scrollIntoView({block:'nearest'})
 }
};
let run=null;
function launch(id){
 if(player.open)return;
 if(view.open)view.close();if(quick.open)quick.close();sound(390,780);
 const v=id==='velocity';$('#gameTitle').textContent=games[id].name;
 player.classList.toggle('wide',v);$('#pause').hidden=v;$('#player .sound').hidden=v;
 $('#full').hidden=!document.fullscreenEnabled;
 player.showModal();let host=$('#playArea');
 if(v){
  const frame=document.createElement('iframe');frame.title='Velocity City 13';frame.allowFullscreen=true;frame.src='velocity-city.html';host.replaceChildren(frame);frame.onload=()=>frame.focus();return
 }
 run=Arcade.open({id,g:games[id],host,icon,sound,best:data.scores[id]||0,record,art:atlas,pause:$('#pause')});
}
player.addEventListener('cancel',e=>{if(run?.playing()){e.preventDefault();run.pause()}});
player.onclose=()=>{
 if(document.fullscreenElement===player)document.exitFullscreen().catch(()=>{});
 run?.destroy();run=null;$('#playArea').replaceChildren();restart()
};
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await player.requestFullscreen()}catch{$('#full').hidden=true}};
$$('dialog').forEach(dlg=>dlg.onclick=e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()}});
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;let a=b.dataset;
 if(a.close!==undefined)b.closest('dialog').close();
 else if(a.cmd!==undefined)command(+a.cmd);else if(a.play)launch(a.play);
 else if(a.about)describe(a.about);else if(a.photo!==undefined)photo(+a.photo);
 else if(a.copy)copy(a.copy);
 else if(a.save){
  let id=a.save,f=data.saved.includes(id);data.saved=f?data.saved.filter(s=>s!==id):data.saved.concat(id);
  b.setAttribute('aria-pressed',!f);applyFilter(filter);store();toast(f?'Removed from saved':'Saved '+games[id].name);sound()
 }
});
document.addEventListener('keydown',e=>{
 if(player.open||quick.open||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
 if(view.open){
  if(photoIndex!==null&&['ArrowLeft','ArrowRight'].includes(e.key))photo(photoIndex+(e.key==='ArrowRight'?1:-1));return
 }
 if(e.key.toLowerCase()==='k'||e.key==='/'){e.preventDefault();$('#menu').click()}
});
let atlas=new Image();atlas.src='assets/worlds.png';
navUpdate();

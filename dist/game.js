'use strict';
(()=>{
const $=id=>document.getElementById(id);
const world=World($('ocean')), {c,poly,disk,project}=world;
const {sin,cos,PI,min,max,abs}=Math, tau=2*PI;
const breeze=wind();
$('sound').onclick=()=>{$('sound').textContent=breeze.toggle()?'Sound off':'Sound on'};
function photo(){
 if($('still').open)return;
 if(mode==='play')display('pause');
 $('save').download='Sunspool-'+(mode==='title'?'Islands':'Flight-'+min(24,s.next+1))+'.jpg';
 $('save').href=$('picture').src=$('ocean').toDataURL('image/jpeg',.96);
 $('still').showModal();
}
$('close').onclick=()=>$('still').close();
$('photo').onclick=photo;
let reticle=null, demo=false, elapsed=0, frames=0;
let s=Flight.start(),mode='title',last=0,clock=0,feedback=0,best=0;
let keys=new Set(),drag=null,target=null,focus=false,trail=[],burst=[],roll=0;
try{best=Number(localStorage.getItem('sunspool1')||0)}catch{}
function display(state){
 mode=state;
 $('tools').classList.toggle('flying',mode==='play');
 $('demo').hidden=state==='pause';
 $('pause').textContent=demo?'×':'Ⅱ';
 $('pause').setAttribute('aria-label',demo?'Exit demo':'Pause');
 $('screen').hidden=state==='play'; $('hud').hidden=state!=='play';
 if(state==='play')return;
 keys.clear();focus=false;drag=target=null;
 $('best').textContent=best?'BEST  '+best.toLocaleString():'';
 if(state==='title'){
   $('title').textContent='Sunspool';$('label').textContent='A PAPER FLIGHT';
   $('launch').textContent='TAKE FLIGHT';
   $('desc').textContent='Fly through 24 rings. Four misses end the flight.';
   return;
 }
 const pause=state==='pause';
 $('title').textContent=pause?'Paused':state==='won'?'Landfall':'Unraveled';
 $('desc').textContent=pause?'Keep the white diamond inside the gold ring.':s.hits+' rings  ·  '+s.perfect+' perfect  ·  '+s.peak+' best streak  ·  '+s.skims+' skims';
 $('label').textContent=(demo?'DEMO  ·  ':'')+s.score.toLocaleString()+' POINTS';
 $('launch').textContent=pause?'RESUME':'FLY AGAIN';
}
function launch(show=false){
 if(mode==='play')return;
 if(mode!=='pause'){demo=show;elapsed=frames=0;s=Flight.start();$('call').textContent='';roll=0;feedback=0;burst=[];trail=[]}
 breeze.rush(180,1600,.63);display('play');last=performance.now();
}
function pause(){
 if(demo&&mode==='play'){demo=false;s=Flight.start();trail=[];display('title');return}
 if(mode==='play')display('pause');else if(mode==='pause')launch()}
$('launch').onclick=()=>launch();$('demo').onclick=()=>launch(true);$('pause').onclick=pause;
addEventListener('blur',()=>{if(mode==='play')display('pause')});
addEventListener('keydown',e=>{
 if(e.repeat||$('still').open)return;
 if(e.code==='Enter'&&mode==='pause'){e.preventDefault();launch();return}
 if(e.code==='KeyC')photo();
 if(e.code==='Escape'||e.code==='KeyP')pause();
 if(e.code==='Enter'&&mode!=='play'&&e.target.tagName!=='BUTTON'){e.preventDefault();launch()}
 if(e.code==='Space')e.preventDefault();
 keys.add(e.code);if(e.code.startsWith('Arrow')||/^Key[WASD]$/.test(e.code))target=null;
});
addEventListener('keyup',e=>keys.delete(e.code));
$('focus').onpointerdown=e=>{focus=true;e.target.setPointerCapture(e.pointerId)};
$('focus').onlostpointercapture=()=>focus=false;
$('ocean').onpointerdown=e=>{
 if(mode!=='play')return;
 e.target.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:s.x,b:s.y,id:e.pointerId};
};
$('ocean').onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const k=max(20/innerWidth,15/innerHeight);
 const x=drag.a+(e.clientX-drag.x)*k,y=drag.b-(e.clientY-drag.y)*k;
 target={x:Flight.clamp(x,-7.8,7.8),y:Flight.clamp(y,1.25,9.75)};
 drag.a+=target.x-x;drag.b+=target.y-y;
};
$('ocean').onlostpointercapture=()=>{drag=target=null};
function gate(e){
 feedback=1;
 if(e.hit)breeze.rush(e.perfect?2800:1500,300,.48);else breeze.rush(420,65,.58,.36);
 $('call').textContent=e.hit?(e.skim?'SEA SKIM':e.perfect?'PERFECT':'THREAD')+'  +'+e.points:'MISSED';
 $('call').style.color=e.hit?'#fff6af':'#ffd0b5';
 burst=Array.from({length:55},(_,i)=>({a:tau*i/55,v:Math.random()+.4,life:Math.random()*.46+.38,hit:e.hit}));
}
function tick(dt){
 if(mode==='title'){
   s.t+=dt;s.z=10+6*sin(clock*.38);s.y=5.5+.5*cos(clock*.83);s.x=1.5*sin(.66*clock);roll=.19*sin(clock*1.22)-.14;
 }else if(mode==='play'){
   const down=(a,b)=>Number(keys.has(a)||keys.has(b));
   const charged=s.charged;
   Flight.step(s,demo?Flight.pilot(s):{x:down('ArrowRight','KeyD')-down('ArrowLeft','KeyA'),y:down('ArrowUp','KeyW')-down('ArrowDown','KeyS'),target,slow:focus||keys.has('Space')},dt,gate);
   if(!charged&&s.charged)breeze.rush(550,4900,.6);
   const ring=Flight.rings[s.next];
   $('current').textContent=s.charged?'Pull up through the ring for +350':ring?.current&&ring.z-s.z>14?'Dive into the blue current for a bonus':'';
   roll+=(-s.vx*.044-roll)*(1-Math.exp(-9*dt));
   $('points').textContent=s.score.toLocaleString();
   $('life').textContent='◆'.repeat(s.life)+'◇'.repeat(4-s.life);
   $('route').textContent='RING '+min(24,s.next+1)+' / 24';
   $('progress').style.width=(s.z/876*100)+'%';
   $('charge').style.width=(100*s.focus)+'%';
   $('aim').textContent=demo?'DEMO  ·  '+Math.round(frames/max(.01,elapsed))+' FPS':s.next<2?'Aim the diamond into the ring':s.combo+' STREAK  ·  ×'+min(5,s.combo+1);
   feedback=max(0,feedback-dt*1.24);
   $('call').style.opacity=min(1,feedback*3);
   if(s.status!=='flying'){
     if(!demo){best=max(best,s.score);try{localStorage.setItem('sunspool1',String(best))}catch{}}
     display(s.status);
   }
 }else return;
 trail.unshift({x:s.x,y:s.y,z:s.z,roll,pitch:mode==='title'?.11:.105+s.vy*.012,t:clock});
 while(trail.length>1&&clock-trail.at(-1).t>.68)trail.pop();
}
function hoops(){
 for(let j=min(23,s.next+3);j>=s.next;j--){
   const g=Flight.rings[j],p=Flight.center(g,s.t);
   const [x,y,k]=project(p.x,p.y,g.z), r=g.radius*k, near=j===s.next;
   const [a,b]=project(s.x,s.y,g.z);
   const aligned=Math.hypot(a-x,b-y)<r;
   c.globalAlpha=near?1:.45;
   const arc=(radius,col,w,from=0,to=tau)=>{
     c.beginPath();c.arc(x,y,radius,from,to);c.strokeStyle=col;c.lineWidth=w;c.stroke();
   };
   const edge=max(3,r*.082);
   arc(r,'#ae481e',edge*1.45);arc(r,'#ffb328',edge);
   arc(r+edge*.24,'#fffbb9',edge*.34);
   if(!near)continue;
   arc(r,'#ffe77442',edge*3);
   for(let i=0;i<12;i++){
     const u=tau*i/12+s.t*.6;
     arc(r*1.13,'#fffcd5',max(1,r*.016),u,u+.29);
     const v=(l,o)=>[x+r*l*cos(u+o),y+r*l*sin(u+o)];
     poly([v(1.07,0),v(1.15,-.038),v(i%3?1.2:1.34,0),v(1.15,.038)],'#ffcb43');
   }
   c.setLineDash([4,6]);arc(r*.4,'#fffac8da',2);c.setLineDash([]);
   const d=8;
   const marker=[[a,b-d],[a+d,b],[a,b+d],[a-d,b],[a,b-d]];
   reticle=()=>{poly(marker,'#143552',5);poly(marker,aligned?'#9affda':'white',3)};
   if(!aligned)poly([[a,b],[x+(a-x)*r/Math.hypot(a-x,b-y),y+(b-y)*r/Math.hypot(a-x,b-y)]],'#fff9ddba',1.5);
 }
 c.globalAlpha=1;
}
function silk(hero){
 for(let side of [-1,1]){
   const points=[];
   for(const p of trail){
     const age=clock-p.t, z=hero?s.z-1.1-age*9:p.z-1.1;
     if(z<s.z-(hero?6.1:8.7))break;
     const fold=.12-1.1*p.pitch;
     const x=p.x+side*1.89*cos(p.roll)-fold*sin(p.roll)+age*.49*sin(13*age+clock*5);
     const y=p.y+side*1.89*sin(p.roll)+fold*cos(p.roll)+age*.36*sin(age*16+clock*4);
     points.push(project(x,y,z));
   }
   if(s.y<2.15){
     for(let i=1;i<23;i++){
       const d=(i*.72+clock*24)%6;
       const [a,b,k]=project(s.x+side*(1.1+d*.4+.31*sin(i*6.7)),.1+.74*abs(sin(d*2+i)),s.z-d);
       disk(a,b,min(6,k*.026),'#dcffffac');
     }
   }
   if(points.length>1){
     poly(points,'#ffe39545',9);poly(points,s.slow||s.charged?'#9afffc':'#fff6c0',2.5);
   }
 }
}
function currents(){
 const g=Flight.rings[s.next];
 if(!g?.current)return;
 for(let i=0;i<8;i++){
   const z=g.z-22+i;
   if(z<s.z-6)continue;
   const layer=(x,t)=>project(x,.16+.085*sin(t*3+clock*4),z+t);
   const quad=[layer(-9,0),layer(9,0),layer(9,1),layer(-9,1)];
   poly(quad,s.charged?'#f5ffd188':'#00aeffa0');
   for(let j=-8;j<=8;j+=2){
     if(i%2)continue;
     poly([layer(j-.73,0),layer(j,1),layer(j+.73,0)],'#b4feff',3);
     const [a,b]=project(j,.5+sin(j+clock*3+i)*.47,z);
     disk(a,b,2,'#dcffff');
   }
 }
}
function paint(dt){
 const hero=mode==='title';
 world.draw(s,hero?clock:s.t,hero);
 reticle=null;
 if(!hero){currents();hoops()}
 silk(hero);
 world.wing(s,roll,hero?.11:.105+s.vy*.012);
 if(reticle)reticle();
 if(mode!=='play')return;
 for(const q of burst){
   q.life-=dt;if(q.life<=0)continue;
   const len=(1-q.life)*innerHeight*q.v*.85,x=innerWidth*.5+len*cos(q.a),y=innerHeight*.55+len*sin(q.a);
   poly([[x,y],[x+16*cos(q.a),y+16*sin(q.a)]],q.hit?'#ffeb93':'#ff6431',4);
 }
 if(s.slow){
   const g=c.createRadialGradient(innerWidth/2,innerHeight/2,0,innerWidth/2,innerHeight/2,Math.hypot(innerWidth,innerHeight)*.54);
   g.addColorStop(.36,'#33ffff00');g.addColorStop(1,'#26f6ff94');c.fillStyle=g;c.fillRect(0,0,innerWidth,innerHeight);
 }
}
function frame(now){
 const raw=max(0,(now-last)/1000),dt=min(.075,raw);last=now;
 if(mode==='play'&&raw>0){frames++;elapsed+=raw}
 if(mode==='title'||mode==='play')clock+=dt;
 tick(dt);paint(dt);requestAnimationFrame(frame);
}
display('title');requestAnimationFrame(frame);
})();

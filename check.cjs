const F=require('./dist/flight.js');
const assert=require('node:assert/strict');
for(const fps of [10,30,60,120]) {
 const s=F.start(),log=[];
 for(let i=0;i<fps*60 && s.status==='flying';i++){
   const target=F.center(F.rings[s.next],s.t);
   F.step(s,{target},1/fps,e=>log.push(e.gate.id));
 }
 assert.equal(s.status,'won');assert.equal(s.hits,24);
 assert.deepEqual(log,F.rings.map(g=>g.id));assert.equal(s.perfect,24);
 console.log(fps,s.status,s.score,s.perfect,s.time.toFixed(2));
}
const s=F.start();
F.step(s,{},100); assert.equal(s.status,'lost');assert.equal(s.life,0);
const old=JSON.stringify(s);F.step(s,{x:1},2); assert.equal(JSON.stringify(s),old);
const a=F.start(); F.step(a,{slow:true,x:1},1);
assert.ok(a.focus<.72 && a.z<10 && a.x===7.8);
F.step(a,{slow:true,x:1},3.2);assert.equal(a.focus,0);assert.equal(a.slow,false);
console.log('Loss, stopped state, bounds and focus depletion passed.');
// A low pass restores Focus immediately. Points require the follow-up gate.
for(const hit of [true,false]){
 const s=F.start(),g=F.rings[3];
 Object.assign(s,{z:g.z-23,next:3,x:g.x,y:1.4,focus:0});
 F.step(s,{},.31);
 assert(s.charged);assert.equal(s.focus,.46);
 F.step(s,{target:hit?g:{x:-7,y:9}},.75);
 assert.equal(s.next,4);assert.equal(s.skims,Number(hit));assert.equal(s.charged,false);
 assert.equal(s.score,hit?500:0);
}
console.log('Skim refill, bonus, reset and missed follow-up passed.');
for(const fps of [14,30,60,120]){
 const game=F.start();
 for(let i=0;i<fps*65 && game.status==='flying';i++)F.step(game,F.pilot(game),1/fps);
 console.log('Demo',fps,game.status,game.score,game.hits,game.perfect,game.skims);
 assert.equal(game.status,'won');assert.equal(game.hits,24);assert.equal(game.skims,6);
}

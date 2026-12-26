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

/* Sunspool. Distances are in wing lengths. +Z is forward, +Y is up.
   The renderer only observes this simulation. A frame can span multiple
   gates, so crossings are evaluated at the exact plane of every hoop. */
'use strict';
const Flight = (() => {
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const rings = Array.from({length:24}, (_,i) => {
    const act = Math.floor(i/8);
    const phase = i * .91 + .008*i*i;
    return Object.freeze({
      id:i, z:48+36*i, x: (3.9+.065*i)*Math.sin(phase),
      y: 5.5 + (1.95+.045*i)*Math.sin(1.19*i),
      current:[3,7,10,14,18,22].includes(i), radius:2.38-.18*act, act, sway:act===2 ? .72 : act===1 ? .38 : 0
    });
  });
  const center = (g,t) => ({x:g.x+g.sway*Math.sin(t*1.52+g.id), y:g.y});
  const speed = i => [22,27,32][Math.min(2,Math.floor(i/8))];
  function start() {
    return {x:0,y:5.5,z:0, vx:0,vy:0,t:0, time:0, focus:1, slow:false,
      charged:false, skims:0, life:4, score:0, combo:0, peak:0, hits:0, perfect:0, next:0, status:'flying'};
  }
  function step(s,control,seconds,onGate=()=>{}) {
    while (seconds>1e-8 && s.status==='flying') {
      const g = rings[s.next];
      s.slow=!!control.slow && s.focus>1e-6;
      const k = s.slow ? .42 : 1;
      const dz = speed(s.next)*k;
      const real = Math.min(seconds,1/120,(g.z-s.z)/dz);
      seconds -= real;
      const dt=real*k;
      s.t+=dt; s.time+=real;
      if(s.slow) s.focus=Math.max(0,s.focus-real*.29);
      const dx=control.target ? (control.target.x-s.x)*7 : (control.x||0)*10;
      const dy=control.target ? (control.target.y-s.y)*7 : (control.y||0)*8.8;
      s.vx+=(clamp(dx,-12,12)-s.vx)*(1-Math.exp(-19*real));
      s.vy+=(clamp(dy,-10,10)-s.vy)*(1-Math.exp(-19*real));
      s.x=clamp(s.x+s.vx*real,-7.8,7.8);
      s.y=clamp(s.y+s.vy*real,1.25,9.75);
      s.z+=dz*real;
      // A current runs across the course halfway between select rings.
      // A single pickup per interval is possible, even in slow motion.
      const gap=g.z-s.z;
      if(g.current && !s.charged && gap<=22 && gap>=14 && s.y<=2.1){
        s.charged=true;
        s.focus=Math.min(1,s.focus+.46);
      }
      if(s.z<g.z-1e-7) continue;
      const p=center(g,s.t), distance=Math.hypot(p.x-s.x,p.y-s.y);
      const hit=distance<=g.radius, perfect=distance<=g.radius*.4;
      let points=0;
      if(hit) {
        s.hits++; s.combo++; s.peak=Math.max(s.combo,s.peak);
        if(perfect) s.perfect++;
        points=(perfect?150:100)*Math.min(5,s.combo);
        if(s.charged){points+=350;s.skims++}
        s.score+=points;
        s.focus=Math.min(1,s.focus+(perfect?.28:.12));
      } else {
        s.combo=0; s.life--;
      }
      s.next++;
      if(!s.life) s.status='lost';
      else if(s.next===rings.length) s.status='won';
      onGate({skim:s.charged&&hit,gate:g,hit,perfect,points,distance,center:p});
      s.charged=false;
    }
    return s;
  }
  // The demonstration feeds the same target input as a drag gesture.
  function pilot(s) {
    const g=rings[s.next], d=g.z-s.z;
    const target=center(g,s.t+d/speed(s.next));
    if(g.current&&!s.charged&&d>14)target.y=1.25;
    const slow=g.current && d<29 && (s.charged ? d>8 : d>14);
    return {target,slow};
  }
  return {rings,center,speed,start,step,clamp,pilot};
})();
if(typeof module!=='undefined') module.exports=Flight;

// Test projected coordinates without requiring a GPU or a browser.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const Flight=require('./dist/flight.js');
const test={Flight,devicePixelRatio:1,addEventListener(){}};
vm.runInNewContext(fs.readFileSync('./dist/world.js','utf8'),test);
let count=0;
function check(...args){count++;assert(args.every(Number.isFinite))}
const gradient=()=>({addColorStop(){}});
const ctx={moveTo:check,lineTo:check,fillRect:check,ellipse:check,setTransform:check,
 createLinearGradient:gradient,createRadialGradient:gradient,beginPath(){},closePath(){},fill(){},stroke(){}};
for(const [width,height] of [[1440,900],[390,844]]){
 test.innerWidth=width; test.innerHeight=height;
 const world=test.World({getContext:()=>ctx});
 for(const g of Flight.rings){
  world.draw(g,g.id);world.wing(g,.2,.05);
 }
}
console.log('Validated',count,'drawing calls.');

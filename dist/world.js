// Sunspool • A small software 3D rasterizer for folded-paper landscapes.
// All positions are in course coordinates. Static meshes are built once.
'use strict';
function World(canvas) {
 const c=canvas.getContext('2d',{alpha:false});
 const {sin,cos,PI,abs,max,min,pow}=Math, tau=2*PI, clamp=Flight.clamp;
 let seed=1994;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let W,H,F,Y,X,CX,CY,CZ,T;
 function resize(){
   W=innerWidth;H=innerHeight;
   const d=min(2,devicePixelRatio||1,Math.sqrt(2300000/(W*H)));
   canvas.width=W*d;canvas.height=H*d;c.setTransform(d,0,0,d,0,0);
 }
 resize();addEventListener('resize',resize);
 function project(x,y,z){
   const k=F/(z-CZ);
   return [X+(x-CX)*k,Y+(CY-y)*k,k];
 }
 function poly(pts,color,line=0){
   c.beginPath(); c.moveTo(pts[0][0],pts[0][1]);
   for(let i=1;i<pts.length;i++) c.lineTo(pts[i][0],pts[i][1]);
   if(line){c.strokeStyle=color;c.lineWidth=line;c.stroke()}
   else {c.closePath();c.fillStyle=color;c.fill()}
 }
 function disk(x,y,r,col,ry=r){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fill();
 }
 function grad(y1,y2,...colors){
   let g=c.createLinearGradient(0,y1,0,y2);
   colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
 }
 const mountains=[],clouds=[],waves=[],islands=[];
 for(let j=0;j<3;j++){
   let ridge=[];
   for(let i=-100;i<=100;i++){
     let x=i*.045;
     let h=.03+(2-j)*.025+(.05+.11*abs(sin(x*2.8+j*31)))*random()*.42+.085*abs(sin(x*6+j))+.07*cos(3*x+j);
     ridge.push([x,h*min(1,abs(x-.24)*1.7+.18)]);
   }
   mountains.push(ridge);
 }
 for(let i=0;i<39;i++){
   let a=random()*4, b=random()*.34, r=.006+random()*.034, lobes=[];
   for(let j=0;j<9;j++) lobes.push([(random()-.5)*r*8,r*(.22+random()*.8)]);
   clouds.push({a,b,r,lobes});
 }
 for(let i=0;i<1820;i++)waves.push([(random()-.5)*105,random()*100,random(),random()]);
 function sky(s){
   const dusk=clamp((s.z-255)/560,0,1);
   const sx=X+H*(.255-.43*dusk)-CX*.011*H, sy=Y-(.137-.104*dusk)*H, r=.092*H;
   const blend=(day,night)=>{
     const rgb=[16,8,0].map(shift=>((day>>shift)&255)*(1-dusk)+((night>>shift)&255)*dusk);
     return 'rgb('+rgb.join(',')+')';
   };
   c.fillStyle=grad(0,Y,blend(0x237ead,0x21285b),blend(0x6ecadc,0xac609e),blend(0xffe3b0,0xff9978),'#ffb287');c.fillRect(0,0,W,Y+2);
   const glow=c.createRadialGradient(sx,sy,0,sx,sy,.52*H);
   glow.addColorStop(0,'#fffcb9');glow.addColorStop(.36,'#ffdf9499');glow.addColorStop(1,'#ffca8100');
   c.fillStyle=glow;c.fillRect(0,0,W,Y);
   for(let q of clouds){
     const x=X+H*((q.a+.008*T+4)%4-2-CX*.005), y=Y-H*(.06+q.b);
     if(x<-.25*H||x>W+.25*H)continue;
     for(let [dx,rr] of q.lobes) disk(x+H*dx,y-rr*H*.42,rr*H*1.9,'#fff3d598',rr*H*.65);
     disk(x,y,q.r*H*5,'#fff6db9e',q.r*H*.23);
   }
   disk(sx,sy,1.14*r,'#fff3ab55');disk(sx,sy,r,'#fffddd');
   mountains.forEach((ridge,j)=>{
     const line=ridge.map(([x,h])=>[X+H*(x-.012*CX),Y-H*h]);
     poly([...line,[4*W,Y+2],[-4*W,Y+2]],['#db9c93','#b78187','#756784'][j]);
   });
   c.fillStyle=grad(Y,H,'#ffce90',blend(0x52caca,0x7569ac),blend(0x178ca3,0x304981),blend(0x115572,0x212656));c.fillRect(0,Y,W,H);
   for(let [x,z,n,v] of waves){
     const d=3+(z+1000-CZ)%100;
     let [a,b,k]=project(x,.11*sin(1.4*T+x*.59+z*.66),d+CZ);
     if(a<-100||a>W+100||b>H+5)continue;
     const gold=abs(a-sx)<H*(.028+n*.135)+.13*(b-Y);
     c.fillStyle=gold?(v>.43?'#fffbd4':'#ffcd7eb5'):v>.7?'#cbffeb82':'#155f833b';
     const len=(.18+v*1.21)*(gold?1.32:1)*k;
     c.fillRect(a-len*.5,b,len,max(.8,k*.037*(1+.7*sin(T*3+z))));
   }
 }
 // Sections are irregular rings of vertices, triangulated into cliff faces.
 function island(x,z,r,h,beacon){
   let mesh=[],n=10,points=[];
   const face=(v,col)=>mesh.push({v,col,z:v.reduce((a,p)=>a+p[2],0)/v.length});
   for(let i=0;i<n;i++){let a=i*tau/n, m=.84+random()*.28;points.push([sin(a)*m,cos(a)*m,random()]);}
   const layer=(y,w,j)=>points.map(([u,v,t])=>[x+r*u*w,y+h*j*(t-.5),z+r*v*w]);
   const join=(a,b,colors)=>{
     for(let i=0;i<n;i++){
       let j=(i+1)%n,idx=clamp(Math.floor((.5+.35*sin(i*tau/n)*-Math.sign(x)+random()*.21)*colors.length),0,colors.length-1);
       face([a[i],a[j],b[i]],colors[idx]);face([b[i],a[j],b[j]],colors[max(0,idx-1)]);
     }
   };
   let low=layer(-.3,1,0), mid=layer(h*.42,.85,.29), high=layer(h,.69,.12),cap=layer(h+.55,.6,.07);
   join(low,mid,['#203d59','#294967','#365979','#526079','#a47472']);
   join(mid,high,['#293555','#384361','#575172','#915f68','#d68d73']);
   join(high,cap,['#126064','#248277','#6cb477','#d4cf72','#fdd883']);
   for(let i=0;i<n;i++)face([cap[i],cap[(i+1)%n],[x,h+.55,z]],'#71ac68');
   function spire(px,py,pz,w,height,a,b){
     let p=[px,py+height,pz],u=[px-w,py,pz],v=[px,py,pz-w],t=[px+w,py,pz];
     face([p,u,v],a);face([p,v,t],b);
   }
   for(let i=0;i<r*1.6;i++){
     const a=i*2.4,w=r*(.18+random()*.37),px=x+w*sin(a),pz=z+w*cos(a),hh=1+random()*3.5;
     for(let j=0;j<3;j++)spire(px,h+.3+hh*j*.23,pz,hh*(.24-.048*j),hh*.65,'#114658',j===2?'#47a375':'#217768');
   }
   if(beacon){
     let base=h+.45;
     for(let j=0;j<6;j++){
       let y=base+j*1.3,w=1.32-j*.1;
       const a=j===2||j===4;
       for(let i=0;i<8;i++){
         const p=(l,b)=>[x+(w-b*.1)*sin(l*PI/4),y+b*1.3,z+(w-b*.1)*cos(l*PI/4)];
         face([p(i,0),p(i+1,0),p(i+1,1),p(i,1)],j===5?'#ffdf70':i<4?a?'#d3433a':'#fff0cc':a?'#942c48':'#b59397');
       }
     }
     spire(x,base+7.8,z,1.55,2,'#953349','#fa6341');
   }
   mesh.sort((a,b)=>b.z-a.z);
   islands.push({x,z,r,h,mesh,beacon});
 }
 for(let i=0;i<70;i++){
   const side=i%2?1:-1, r=5+random()*8;
   island((10+r+random()*8)*side,16+15*i,r,3+random()*11,i%5===1);
 }
 function coast(){
   for(let i=islands.length-1;i>=0;i--){
     const {x,z,r,h,mesh,beacon}=islands[i],d=z-CZ;
     if(d<1||d>191)continue;
     let [a,b,k]=project(x,0,z);
     if(abs(a-X)>(W*.55+r*k*2))continue;
     c.globalAlpha=clamp(1-(d-38)/153,0,1);
     for(let j=3;j>=0;j--){
       let ps=[];
       for(let n=0;n<22;n++){
         const t=tau*n/22,l=r*(1.03+.09*j+.035*sin(t*5+T));
         ps.push(project(x+l*cos(t),.02,z+l*sin(t)));
       }
       if(d>r+3)poly(ps,['#174865','#cdfbe0','#29bfba','#92f8dd99'][j]);
     }
     for(const tri of mesh){
       const v=tri.v.map(p=>project(...p));
       if(v.some(p=>p[2]<=0))continue;
       poly(v,tri.col);c.strokeStyle=tri.col;c.lineWidth=.55;if(d<80)c.stroke();
     }
     if(beacon){
       const [u,v]=project(x,h+7.5,z);
       disk(u,v,k*1.7,'#ffce7944');disk(u,v,k*.58,'#fff6b8');
     }
   }
   c.globalAlpha=1;
 }
 // Folding wing with asymmetric roll, swept corners and a central keel.
 function wing(s,roll,pitch,scale=1){
   const local=(x,y,z)=>{
     let u=x*scale,v=(y+z*pitch)*scale;
     return project(s.x+u*cos(roll)-v*sin(roll),s.y+u*sin(roll)+v*cos(roll),s.z+z*scale);
   };
   const p=local(0,.08,1.95),tail=local(0,-.52,-.87),top=local(0,.06,-.62);
   for(let side of [-1,1]){
     let l=(x,y,z)=>local(side*x,y,z),corner=l(1.89,.12,-1.1),fold=l(.28,-.02,-.5),tip=l(1.36,.08,-.91);
     poly([p,corner,fold],side<0?'#fff9d7':'#ffe1ac');
     poly([p,tip,corner],side<0?'#ff5c36':'#e63425');
     poly([p,l(1.23,.067,-.86),l(1.13,.058,-.82)],'#ff8540');
     poly([p,fold,tail],side<0?'#b32839':'#752243');
     poly([p,top,fold],side<0?'#ff7540':'#ea3d28');
     poly([p,top,tail],'#e73326');
   }
 }
 function draw(s,t,hero=false){
   T=t;F=min(H*.91,W*.73);Y=.41*H;X=W*.5;
   CX=s.x; CY=s.y+1.85; CZ=s.z-(hero?6.4:9.2);
   sky(s);coast();
   // A flock sweeps over the channel. Opposed triangles fold at the wrist.
   for(let i=0;i<9;i++){
     const depth=17+(i*3.9+1050-s.z*.79)%56;
     const x=8*sin(T*.38+i*.13)+i*.41-1.6, y=11+1.4*cos(i*.9+T*.4);
     for(let side of [-1,1]){
       const p=(u,h,w)=>project(x+side*u,y+h,CZ+depth+w);
       const flap=.34*sin(T*3.5+i*1.8);
       poly([p(0,0,0),p(.42,.17+flap*.43,0),p(.95,flap,-.12),p(.46,.07+flap*.43,-.18),p(0,-.06,-.3)],side===1?'#fff8d4':'#e8d4ac');
     }
   }
 }
 return {draw,wing,project,poly,disk,c};
}

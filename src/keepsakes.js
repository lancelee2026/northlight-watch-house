import * as T from 'three'
import {M,mat,architecture,mesh,box,lathe,cylinder,grid,line,tube,v,texture,random} from './studio.js'
const woolMap=texture('wool',[3.1,3.6]),woolNormal=texture('wool-n',[3.1,3.6],false)
const ivy=[0,1,2].map(i=>mat(0xcad4b5,{map:texture('ivy'+i),side:T.DoubleSide,alphaTest:.46,roughness:.77}))
export function trails(x,y,z,height,side=0){
 for(let i=0;i<10;i++){
  const angle=i*2.399+side,L=height*(.47+.51*Math.abs(Math.cos(i*1.6+.2))),w=L*(.22+.07*random())
  const reach=.16+.10*random(),bend=.055*Math.sin(i+side),baseX=x+Math.sin(angle)*.074,baseZ=z+Math.cos(angle)*.074
  const g=grid(8,20,(u,t)=>{
   const s=1-t,r=1-Math.exp(-s*8),width=(u-.5)*w
   return [baseX+(reach*Math.sin(angle)+bend*Math.sin(s*6))*r+width*Math.cos(angle+.34),y+.053*Math.sin(s*6)-s*L,baseZ+reach*Math.cos(angle)*r+width*Math.sin(angle+.34)+.024*Math.cos(u*Math.PI*2+s*3)]
  });const o=mesh(g,ivy[i%3]);o.castShadow=true
 }
}
export function cutter(x,y,z){
 const g=new T.Group();architecture.add(g);g.position.set(x,y,z);g.rotation.y=.25
 const hull=mat(0x354e50,{roughness:.45}),boot=mat(0x994a34),ivory=mat(0xe8d5aa)
 box(0,.017,0,.66,.034,.18,M.darkwood,.015,g)
 for(const X of [-.19,.18]){cylinder(X,.065,0,.019,.026,.068,M.brass,20,g);line(v(X,.092,-.055),v(X,.092,.055),.009,M.brass,g)}
 const hullPoint=(u,t,sign)=>{
  const q=u*2-1,b=Math.sin(Math.PI*u)**.82
  return [q*(.358+.084*t),.078+.147*t+.047*q*q+.016*q,.105*b*(.09+.91*Math.sin(t*1.52))*sign]
 }
 for(const s of [-1,1]){
  for(const [a,b,m] of [[0,.40,boot],[.40,.89,hull],[.89,.945,ivory],[.945,1,M.darkwood]]){const mm=m.clone();mm.side=T.DoubleSide;mesh(grid(48,8,(u,t)=>hullPoint(u,a+(b-a)*t,s)),mm,0,0,0,g)}
 }
 mesh(grid(50,8,(u,t)=>{const pt=hullPoint(u,1,1);pt[2]*=t*2-1;return pt}),M.wood,0,0,0,g).material.side=T.DoubleSide
 box(-.09,.256,0,.158,.046,.09,M.wood,.009,g);box(-.09,.281,0,.179,.012,.106,ivory,.004,g)
 const mast=v(.045,.935,0),foot=v(.044,.237,0),boom=v(-.346,.310,.026),gaff=v(-.241,.777,.014),throat=v(.041,.662,0),bow=v(.52,.298,0)
 line(foot,mast,.0075,M.wood,g);line(v(.042,.331,0),boom,.0063,M.wood,g);line(throat,gaff,.0064,M.wood,g);line(v(.25,.251,0),bow,.0074,M.wood,g)
 const sail=M.linen.clone();sail.side=T.DoubleSide;sail.color.setHex(0xd5bb91)
 function panel(a,b,c,d){
  const point=(u,t)=>{const p=a.clone().lerp(b,u).lerp(c.clone().lerp(d,u),t);p.z+=.049*Math.sin(u*Math.PI)*Math.sin(Math.PI*t*.91);return p.toArray()}
  mesh(grid(22,20,point),sail,0,0,0,g)
  for(const s of [0,1]){tube(Array.from({length:13},(_,i)=>v(...point(s,i/12))),.0018,M.paper,g);tube(Array.from({length:13},(_,i)=>v(...point(i/12,s))),.0018,M.paper,g)}
  for(let u=.19;u<.96;u+=.19)tube(Array.from({length:9},(_,i)=>v(...point(u,i/8)).add(v(0,0,.0023))),.00072,M.paper,g)
 }
 panel(v(.028,.351,.003),v(-.321,.330,.029),throat.clone().add(v(-.015,-.012,0)),gaff.clone().add(v(.009,-.019,0)))
 panel(v(.094,.365,-.004),v(.451,.325,-.01),v(.063,.839,0),v(.066,.832,0))
 for(const q of [bow,v(-.36,.25,.061),v(.055,.23,.102),v(.055,.23,-.102)])line(mast,q,.0016,M.paper,g)
 line(mast,gaff,.0014,M.paper,g);line(gaff,boom,.0015,M.paper,g)
 const pennant=mat(0xa64230,{side:T.DoubleSide});mesh(grid(10,4,(u,t)=>[mast.x-.128*u,mast.y-.006-.046*t*(1-u),.012*Math.sin(5*u)]),pennant,0,0,0,g)
}
export function linenThrow(sofa){
 // Drape the wool over the occupied arm of the actual sofa, using its projected surface.
 sofa.updateWorldMatrix(true,true)
 const resolution=164,range=3.5,heights=new Float32Array(resolution*resolution),toGrid=f=>(f/range+.5)*(resolution-1)
 const local=new T.Matrix4().copy(sofa.matrixWorld).invert(),a=v(),b=v(),c=v()
 sofa.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,pos=g.attributes.position,ix=g.index,m=new T.Matrix4().multiplyMatrices(local,o.matrixWorld)
  for(let i=0;i<(ix?ix.count:pos.count);i+=3){
   a.fromBufferAttribute(pos,ix?ix.getX(i):i).applyMatrix4(m);b.fromBufferAttribute(pos,ix?ix.getX(i+1):i+1).applyMatrix4(m);c.fromBufferAttribute(pos,ix?ix.getX(i+2):i+2).applyMatrix4(m)
   const x0=toGrid(a.x),z0=toGrid(a.z),x1=toGrid(b.x),z1=toGrid(b.z),x2=toGrid(c.x),z2=toGrid(c.z)
   const det=(z1-z2)*(x0-x2)+(x2-x1)*(z0-z2);if(Math.abs(det)<.0001)continue
   for(let j=Math.max(0,Math.ceil(Math.min(z0,z1,z2)));j<=Math.min(resolution-1,Math.max(z0,z1,z2));j++)for(let k=Math.max(0,Math.ceil(Math.min(x0,x1,x2)));k<=Math.min(resolution-1,Math.max(x0,x1,x2));k++){
    const u=((z1-z2)*(k-x2)+(x2-x1)*(j-z2))/det,vv=((z2-z0)*(k-x2)+(x0-x2)*(j-z2))/det
    if(u>=0&&vv>=0&&u+vv<=1)heights[j*resolution+k]=Math.max(heights[j*resolution+k],u*a.y+vv*b.y+(1-u-vv)*c.y)
   }
  }
 })
 const point=(u,t)=>{
  const X=-.70-1.00*t+.072*Math.sin(u*6+t*2)+.062*(u-.5),Z=.18+(u-.5)*.87+.077*Math.sin(t*4)-.025*t
  const fx=toGrid(X),fz=toGrid(Z),ix=Math.floor(fx),iz=Math.floor(fz)
  let H=.035
  for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
   const idx=iz+j,k=ix+i;if(idx<0||k<0||idx>=resolution||k>=resolution)continue
   H=Math.max(H,heights[idx*resolution+k]-Math.hypot(k-fx,idx-fz)*.043)
  }
  return [X,H+.022+.025*(1+Math.sin(u*34+t*4+.55*Math.sin(t*7)))*(.63+.37*Math.cos(t*5)),Z]
 }
 const wool=mat(0xc48057,{map:woolMap,normalMap:woolNormal,normalScale:new T.Vector2(.58,.58),side:T.DoubleSide,roughness:.96})
 const g=new T.Group();g.position.copy(sofa.position);g.rotation.copy(sofa.rotation);architecture.add(g)
 mesh(grid(74,92,point),wool,0,0,0,g)
 for(let i=0;i<82;i++){const p=v(...point(i/81,1));line(p,p.clone().add(v(-.035-.022*random(),-.010,.007*Math.sin(i))),.0026,M.clay,g)}
}

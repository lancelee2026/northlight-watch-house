import * as T from 'three'
import {M,mat,box,cylinder,lathe,mesh,model,architecture,face,line,tube,grid,canvasTexture,texture,random,v} from './studio.js'
export function rug(){
 const group=new T.Group();group.position.set(-.08,.015,-.76);group.rotation.y=-.058;architecture.add(group)
 const fabric=mat(0xf0ddc4,{map:texture('oushak'),normalMap:texture('linen-n',[15,10],false),normalScale:new T.Vector2(.45,.45),roughness:.98,side:T.DoubleSide})
 const w=4.18,h=2.69
 const pos=(u,t)=>[(u-.5)*w,.006+.008*Math.sin(t*17+u*5)*(Math.abs(u-.5)*2)**8+(Math.sin(u*40)+1)*.002,(.5-t)*h+.005*Math.sin(u*32)]
 mesh(grid(78,52,pos),fabric,0,0,0,group)
 const thread=mat(0xc3b498)
 for(const s of [0,1])for(let i=0;i<170;i++){
   const [x,y,z]=pos(s,i/170),len=.027+.027*random()
   line(v(x,y,z),v(x+(s?1:-1)*len,.006,z+(random()-.5)*.019),.0028,thread,group)
 }
}
function pageTexture(){
 return canvasTexture(512,696,(c,w,h)=>{
  c.fillStyle='#e5d6b6';c.fillRect(0,0,w,h);c.fillStyle='#504838'
  c.textAlign='center';c.font='italic 19px Georgia';c.fillText('Notes from the Western Sound',w/2,74)
  c.font='29px Georgia';c.fillText('The Atlantic Puffin',w/2,132);c.strokeStyle='#887b61';c.beginPath();c.moveTo(133,149);c.lineTo(379,149);c.stroke()
  c.textAlign='left';c.font='17px Georgia'
  const lines=['At first light the birds returned to the cliff.','From the west window I could see them','gather in the long grass above the sound.','Their wings were dark against the spindrift.','','The sea was still rising. By the time the','lantern went out the wind had turned,','and the first white flowers had opened','in the shelter of the old stone wall.']
  lines.forEach((l,i)=>c.fillText(l,54,211+i*29))
  c.font='italic 23px Georgia';c.fillText('Cape Northlight,  17 May',80,563);c.font='16px Georgia';c.fillText('—  42  —',w/2-30,649)
 })
}
export function fieldGuide(x,y,z,angle=.18){
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;architecture.add(g)
 const left=mat(0xffffff,{map:pageTexture(),side:T.DoubleSide}),right=mat(0xdccfb3,{map:texture('puffins'),side:T.DoubleSide})
 const leaf=(u,t)=>[(u-.5)*.465,.019+.021*Math.sin(Math.PI*(u*2%1))-.012*Math.exp(-Math.abs(u-.5)*35),(.5-t)*.326]
 for(const [s,m] of [[0,left],[1,right]]){
   const cover=box((s-.5)*.237,.009,0,.241,.015,.34,M.rail,.003,g);cover.rotation.z=(s?-1:1)*.021
   for(let j=0;j<5;j++){
    const pg=mesh(grid(14,3,(u,t)=>{const a=leaf((s+u)/2,t);a[1]+=(j-4)*.002;a[0]*=1+(4-j)*.0008;return a}),j===4?m:M.paper,0,0,0,g);pg.castShadow=j===4
   }
 }
}
const green=mat(0x637444,{side:T.DoubleSide})
const petalMats=[0xffeed0,0xf6e0b9,0xf4c48b].map(c=>mat(c,{side:T.DoubleSide,roughness:.83}))
export function flowers(x,y,z,scale=1){
 const g=new T.Group();architecture.add(g);g.position.set(x,y,z);g.scale.setScalar(scale)
 const glaze=mat(0x546d6b,{roughness:.285,metalness:.10})
 lathe(0,0,0,[[.03,0],[.070,.005],[.091,.043],[.099,.109],[.090,.173],[.065,.204],[.050,.224],[.052,.247],[.062,.254],[.060,.264],[.046,.266],[.041,.25],[.045,.217]],glaze,g)
 tube([v(.065,.211,0),v(.135,.227,0),v(.155,.170,0),v(.142,.117,0),v(.092,.108,0)],.013,glaze,g)
 for(let i=0;i<19;i++){
  const a=i*2.40+random()*.4,rad=.068+random()*.12,H=.35+random()*.21
  const tip=v(Math.cos(a)*rad,H,Math.sin(a)*rad),base=v(.015*Math.cos(a),.246,.015*Math.sin(a)),bend=v(tip.x*.65,H*.80,tip.z*.62)
  tube([base,bend,tip],.0022,green,g)
  const nrm=v(.38*Math.cos(a),.63+random()*.38,.55*Math.sin(a)+.21).normalize(),side=v(1,0,0).cross(nrm).normalize(),front=nrm.clone().cross(side).normalize()
  const radius=.022+random()*.014
  if(i%4===0){
   for(let j=0;j<6;j++){
    const phi=j*2.4+i,p=tip.clone().add(v(.024*Math.cos(phi),.016*random(),.024*Math.sin(phi)));line(tip,p,.0013,green,g);mesh(new T.IcosahedronGeometry(.006,1),petalMats[1],p.x,p.y,p.z,g)
   }
  }else{
   for(let j=0;j<10;j++){
    const phi=j/10*Math.PI*2+i,l=radius*(.81+random()*.25)
    const along=side.clone().multiplyScalar(Math.cos(phi)).addScaledVector(front,Math.sin(phi)),across=nrm.clone().cross(along)
    mesh(grid(3,6,(u,t)=>tip.clone().addScaledVector(along,t*l).addScaledVector(across,(u-.5)*.014*Math.sin(Math.PI*t)**.62).addScaledVector(nrm,.007*Math.sin(t*Math.PI)-.006*t).toArray()),petalMats[i%3===0?2:i%2],0,0,0,g)
   }
   mesh(new T.IcosahedronGeometry(.0062,1),M.honey,tip.x,tip.y,tip.z,g)
  }
  for(let j=0;j<3;j++){
   const t=.26+j*.15,o=base.clone().lerp(tip,t),aa=a+1.9*j
   mesh(grid(3,6,(u,t)=>[o.x+.044*t*Math.cos(aa)-.009*(u*2-1)*Math.sin(t*Math.PI)*Math.sin(aa),o.y+.045*t-.008*t*t,o.z+.044*t*Math.sin(aa)+.009*(u*2-1)*Math.sin(t*Math.PI)*Math.cos(aa)]),green,0,0,0,g)
  }
 }
}
export function candle(x,y,z){
 lathe(x,y,z,[[.035,0],[.065,.005],[.064,.018],[.046,.026],[.041,.091],[.054,.099],[.054,.108],[.026,.111]],M.brass)
 cylinder(x,y+.159,z,.025,.028,.105,mat(0xe8ce9d))
 const f=mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0xffdb88,toneMapped:false}),x,y+.23,z);f.scale.set(.009,.022,.009);f.castShadow=false
}

export function vintageTable(x,z){
 const g=new T.Group();architecture.add(g);g.position.set(x,0,z);g.rotation.y=-.13
 const honey=M.wood.clone();honey.color.setHex(0xf5d5a9)
 for(let i=0;i<4;i++)box(0,.505,(i-1.5)*.202,1.57,.056,.201,honey,.009,g)
 for(const side of [-1,1])box(0,.427,side*.328,1.39,.13,.054,M.wood,.008,g)
 for(const X of [-.658,.658]){
   box(X,.423,0,.054,.13,.66,M.wood,.008,g)
   for(const Z of [-.312,.312]){
    lathe(X,.017,Z,[[.036,0],[.045,.011],[.040,.024],[.029,.042],[.031,.068],[.040,.085],[.038,.107],[.027,.123],[.027,.219],[.040,.253],[.042,.269],[.029,.282],[.042,.302],[.045,.326],[.045,.392]],honey,g,24)
   }
 }
 for(let i=0;i<5;i++)box(0,.144,(i-2)*.132,1.35,.034,.112,M.wood,.005,g)
 for(const Z of [-.315,.315])box(0,.128,Z,1.39,.069,.047,M.wood,.008,g)
 box(0,.427,.362,.71,.09,.026,honey,.008,g)
 for(const X of [-.125,.125]){const q=cylinder(X,.431,.384,.016,.019,.016,M.brass,18,g);q.rotation.x=Math.PI/2}
 tube([v(-.126,.432,.389),v(-.10,.408,.42),v(.10,.408,.42),v(.126,.432,.389)],.008,M.brass,g)
 model('wicker_basket_01',x+.22,.165,z+.03,.66,'x',-.11)
 model('folded-wool-throw',x-.40,.165,z-.03,.49,'x',.105)
}

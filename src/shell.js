import * as T from 'three'
import {architecture,M,mat,box,mesh,face,line,tube,texture,v,random} from './studio.js'
export const CX=.37, R=2.63, SILL=.62, SPRING=2.48, RISE=.94, FRONT=-3.48, WIDTH=4.38
const topAt=x=>SPRING+RISE*Math.sqrt(Math.max(0,1-((x-CX)/R)**2))
function extruded(points,depth,m,x,y,z,p=architecture){
  const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath()
  return mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:48}),m,x,y,z,p)
}
export function archProfile(cx,rad,spring,rise,steps=80){
  return Array.from({length:steps+1},(_,i)=>{const a=i/steps*Math.PI;return [cx+rad*Math.cos(a),spring+rise*Math.sin(a)]})
}
export function archBand(cx,z,rad,spring,rise,width,depth,m){
  return extruded([...archProfile(cx,rad+width,spring,rise+width),...archProfile(cx,rad,spring,rise).reverse()],depth,m,0,0,z)
}
export function archWall(cx,z,rad,spring,rise,sill,left,right,top,depth,m){
  box((left+cx-rad)/2,top/2,z+depth/2,cx-rad-left,top,depth,m)
  box((right+cx+rad)/2,top/2,z+depth/2,right-cx-rad,top,depth,m)
  if(sill)box(cx,sill/2,z+depth/2,2*rad,sill,depth,m)
  extruded([[cx-rad,top],[cx+rad,top],...archProfile(cx,rad,spring,rise)],depth,m,0,0,z)
}
function sideWindow(){
  const win=new T.Group();architecture.add(win);win.position.set(-WIDTH,0,1.08);win.rotation.y=Math.PI/2
  const w=2.26,base=.94,h=1.59,end=3.80
  box(0,base/2,-.11,w,base,.25,M.plaster,0,win)
  box(0,(base+h+end)/2,-.11,w,end-base-h,.25,M.plaster,0,win)
  for(const sign of [-1,1])box(sign*(w/2-.03),base+h/2,-.03,.09,h,.15,M.rail,.012,win)
  for(const h2 of [base,base+1.15,base+h])box(0,h2,-.01,w,.066,.15,M.rail,.009,win)
  box(0,base+h/2,-.025,.066,h,.14,M.rail,.008,win)
  box(0,base-.025,.035,w+.15,.105,.42,M.wood,.022,win)
  for(const [za,zb] of [[-3.7,1.08-w/2],[1.08+w/2,3.85]])box(-WIDTH,(end)/2,(za+zb)/2,.27,end,zb-za,M.plaster)
}
export function buildShell(){
  box(0,-.11,0,8.99,.22,7.85,M.floor)
  archWall(CX,FRONT-.28,R,SPRING,RISE,SILL,-WIDTH-.15,WIDTH+.15,4.95,.32,M.plaster)
  // A thick timber reveal and a slim sash fitted into the masonry opening.
  archBand(CX,FRONT-.20,R-.066,SPRING,RISE-.062,.068,.38,M.wood)
  archBand(CX,FRONT+.152,R-.008,SPRING,RISE-.007,.11,.06,M.wood)
  archBand(CX,FRONT+.19,R+.083,SPRING,RISE+.087,.029,.055,M.darkwood)
  archBand(CX,FRONT-.19,R-.112,SPRING,RISE-.106,.058,.09,M.rail)
  for(const sign of [-1,1]){
    box(CX+sign*(R-.035),(SILL+SPRING)/2,FRONT-.01,.075,SPRING-SILL,.39,M.wood,.009)
    box(CX+sign*(R+.046),(SILL+SPRING)/2,FRONT+.18,.11,SPRING-SILL,.065,M.wood,.009)
  }
  for(const v0 of [-.70,-.24,.245,.71]){
    const x=CX+R*v0,h=topAt(x)-SILL;box(x,SILL+h/2,FRONT-.155,.047,h,.105,M.rail,.009)
    box(x,SILL+h/2,FRONT-.092,.022,h,.024,M.wood,.004)
  }
  box(CX,SPRING-.18,FRONT-.135,R*2,.048,.102,M.rail,.008)
  box(CX,SILL,FRONT-.10,R*2,.086,.26,M.wood,.014)
  sideWindow()
  box(WIDTH,1.92,.04,.26,3.84,7.70,M.plaster)
  box(0,2.48,3.85,8.95,4.96,.26,M.plaster)
  // Steep plank ceiling with old exposed common rafters.
  const eave=3.51,ridge=4.75,angle=Math.atan2(ridge-eave,WIDTH),span=Math.hypot(WIDTH,ridge-eave)
  for(const s of [-1,1]){
    const plane=box(s*WIDTH/2,(eave+ridge)/2+.10,.02,span+.15,.18,7.86,M.wood);plane.rotation.z=-s*angle
    for(let i=0;i<19;i++){
      const x=s*WIDTH*(i+.5)/19,y=ridge-(ridge-eave)*Math.abs(x/WIDTH)
      const seam=box(x,y+.005,.02,.009,.012,7.7,M.darkwood);seam.rotation.z=-s*angle
    }
    for(const z of [-3.14,-1.62,-.09,1.48,3.02]){
      const beam=box(s*WIDTH/2,(eave+ridge)/2-.038,z,span+.05,.16,.14,M.darkwood,.015);beam.rotation.z=-s*angle
    }
    box(s*(WIDTH-.035),3.47,0,.15,.18,7.7,M.darkwood,.013)
  }
  box(0,4.61,0,.23,.24,7.72,M.darkwood,.022)
  for(const s of [-1,1])box(s*(WIDTH-.085),.105,.06,.092,.21,7.58,M.darkwood,.012)
  box(0,.105,3.69,8.62,.21,.10,M.darkwood,.012)
  const panel=M.rail.clone();panel.color.setHex(0xacc0aa);panel.roughness=.84
  // Tongue-and-groove boards wrap the side and entry walls up to the sill rail.
  for(const side of [-1,1]){
    for(let i=0;i<35;i++){const z=-3.59+i*.217;box(side*(WIDTH-.139),.434,z,.050,.865,.212,panel,.005)}
    box(side*(WIDTH-.145),.879,.065,.087,.064,7.67,M.wood,.011)
  }
  for(let i=0;i<41;i++){const x=-4.20+i*.211;if(x>.45&&x<1.77)continue;box(x,.434,3.693,.207,.865,.045,panel,.006)}
  for(const [a,b] of [[-4.30,.50],[1.75,4.30]])box((a+b)/2,.88,3.674,b-a,.07,.08,M.wood,.009)
  // A railway-style brass casement handle on the centre-right light.
  const x=CX+.245*R
  box(x,1.47,FRONT-.056,.044,.13,.018,M.brass,.006)
  line(v(x,1.48,FRONT-.052),v(x+.07,1.46,FRONT-.005),.012,M.brass)
}

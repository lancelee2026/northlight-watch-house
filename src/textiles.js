import * as T from 'three'
import profiles from './curtain-profile.json'
import {M,texture,mat,mesh,grid,box,tube,line,canvasTexture,v,architecture,random} from './studio.js'
import {FRONT,CX,R} from './shell.js'
export const woven = mat(0xffeada,{map:canvasTexture(768,768,(c,w,h)=>{
  c.fillStyle='#b89b7f';c.fillRect(0,0,w,h)
  const bands=[[0,18,'#596b65'],[22,4,'#363f39'],[32,5,'#8b5844'],[43,20,'#9d6047'],[70,4,'#61544a'],[90,7,'#dfcaaa']]
  for(let k=0;k<3;k++)for(const [x,s,col] of bands){c.fillStyle=col;c.fillRect((k*256+x),0,s,h)}
  for(let i=0;i<1000;i++){c.strokeStyle=i%3===0?'rgba(255,247,230,.13)':'rgba(38,33,27,.09)';c.lineWidth=1;c.beginPath();c.moveTo(0,i);c.lineTo(w,i+Math.sin(i*.12)*2);c.stroke()}
  for(let x=0;x<w;x+=3){c.fillStyle=x%2?'#ffffff12':'#0000000f';c.fillRect(x,0,1,h)}
}),normalMap:texture('linen-n',[5,5],false),normalScale:new T.Vector2(.5,.5),roughness:1,side:T.DoubleSide})
const welts=mat(0xa99c80), seamGreen=mat(0x708073)
export function cushion(x,y,z,w,h,d,material,tilt=0,yaw=0,roll=0){
  const group=new T.Group();group.position.set(x,y,z);group.rotation.set(tilt,yaw,roll,'YXZ');architecture.add(group)
  const cloth=material.clone();cloth.side=T.DoubleSide
  const coord=(u,t,side)=>{
    const A=2*u-1,B=2*t-1
    const breadth=Math.sqrt(1-.24*B*B),height=Math.sqrt(1-.215*A*A)
    const volume=Math.pow(Math.max(0,(1-A*A)*(1-B*B)),.51)
    const wr=.006*(Math.sin(B*32+5*A)+.5*Math.sin(B*54-7*A))*Math.abs(A)**6
    return [A*w*.5*breadth,B*h*.5*height+.012*Math.sin(3*A)*Math.abs(B),side*(.006+d*.5*volume+wr)]
  }
  for(const side of [-1,1])mesh(grid(48,38,(u,t)=>coord(u,t,side)),cloth,0,0,0,group)
  const pts=[]
  for(let i=0;i<30;i++)pts.push(v(...coord(i/30,0,1)))
  for(let i=0;i<30;i++)pts.push(v(...coord(1,i/30,1)))
  for(let i=0;i<30;i++)pts.push(v(...coord(1-i/30,1,1)))
  for(let i=0;i<=30;i++)pts.push(v(...coord(0,1-i/30,1)))
  tube(pts,.0046,welts,group)
  return group
}
function drape(){
  // Distance measured along the blanket, from the back of the bench over its front edge.
  const path=new T.CatmullRomCurve3([v(0,.65,-3.25),v(0,.658,-3.06),v(0,.654,-2.77),v(0,.659,-2.58),v(0,.632,-2.46),v(0,.50,-2.43),v(0,.32,-2.41),v(0,.16,-2.34),v(0,.132,-2.24)])
  const end=(u,t)=>{
    const p=path.getPointAt(t),wave=.5*Math.sin(u*22+.7*Math.sin(t*6))+.5*Math.sin(u*38-t*3)
    const edge=Math.max(0,(t-.52)/.48)
    return [1.49+(u-.5)*.80+.09*Math.sin(t*3.4)+.09*t,p.y-.069+.018*wave*(1-edge)+.027*Math.sin(u*8)*edge,p.z+.083*edge+.031*wave*(.4+edge)+.05*(u-.5)]
  }
  mesh(grid(65,62,end),woven)
  for(let i=0;i<70;i++){const a=v(...end(i/69,1));tube([a,a.clone().add(v(.003,-.022,.011)),a.clone().add(v(.009*Math.sin(i),-.039,.034+random()*.018))],.0026,welts)}
}
function curtain(sign) {
  const k=sign>0?1:0,profile=profiles[k],outer=CX+sign*(R+.09)
  const cloth=mat(0xe2cfb0,{map:texture('curtain'+k),side:T.DoubleSide,roughness:.94})
  const geom=grid(64,80,(u,t)=>{
    const row=Math.round((1-t)*80),col=Math.round((sign>0?1-u:u)*64),[l,r]=profile.outline[row],brightness=profile.depth[row*65+col]/255
    const q=sign>0?1-u:u
    const x=l+(r-l)*q,w=k?.69:.44
    return [outer-sign*(k?1-x:x)*w,.68+2.40*t+.013*Math.sin(u*17)*(1-t)**12,FRONT+.22+.15*(brightness-.55)+.051*Math.cos(u*11)*Math.sin(t*Math.PI)+.022*Math.sin(8*t)]
  })
  const uv=geom.attributes.uv;if(sign>0)for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
  mesh(geom,cloth)
  for(let i=0;i<8;i++){const x=outer-sign*(i+.4)/8*(k?.69:.44);const ring=mesh(new T.TorusGeometry(.027,.0038,7,17),M.brass,x,3.095,FRONT+.246);ring.rotation.y=Math.PI/2}

}
export function buildSeat(){
  box(CX,.606,FRONT+.025,5.43,.12,.56,M.wood,.028)
  const x=.94,z=-2.90
  box(x,.070,z,2.72,.105,.79,M.darkwood,.020)
  box(x,.265,z-.32,2.66,.32,.08,M.darkwood,.01)
  for(const a of [-1.29,0,1.29])box(x+a,.268,z,.080,.36,.76,M.wood,.010)
  box(x,.422,z,2.70,.079,.80,M.wood,.017)
  box(x,.504,z,2.65,.154,.82,M.teal,.067)
  cushion(.03,.80,-3.10,.61,.55,.25,M.check,-.25,.11,.15)
  cushion(.42,.74,-3.04,.51,.45,.22,M.clay,-.32,-.28,-.19)
  cushion(1.98,.78,-3.07,.55,.56,.24,M.honey,-.25,-.32,.13)
  drape()
  for(const s of [-1,1]){curtain(s);line(v(CX+s*(R+.15),3.10,FRONT+.28),v(CX+s*(R-.67),3.10,FRONT+.28),.018,M.brass)}
}

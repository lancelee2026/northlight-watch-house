import * as T from 'three'
import {M,mat,box,cylinder,lathe,mesh,model,architecture,face,line,tube,grid,canvasTexture,texture,random,v} from './studio.js'
import {cutter,trails,linenThrow} from './keepsakes.js'
import {rug,fieldGuide,flowers,candle,vintageTable} from './stilllife.js'
import {archBand,archWall,WIDTH} from './shell.js'
export const HEARTH=-3.28
export const lights=[], flames=[]
let sofa
export function dressSofa(){if(sofa)linenThrow(sofa)}
const baseShadow=canvasTexture(256,256,(c,w,h)=>{
 const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(28,18,13,.65)');g.addColorStop(.55,'rgba(26,19,16,.40)');g.addColorStop(.82,'rgba(23,18,16,.12)');g.addColorStop(1,'rgba(21,16,12,0)');c.fillStyle=g;c.fillRect(0,0,w,h)
})
function contact(x,z,w,d,y=.012){
 const o=face(x,y,z,w,d,new T.MeshBasicMaterial({map:baseShadow,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),architecture)
 o.rotation.x=-Math.PI/2;o.castShadow=false;o.renderOrder=1
}
function barometer(x,y,z){
 const back=cylinder(x,y,z,.228,.232,.064,M.darkwood,80);back.rotation.x=Math.PI/2
 const ring=lathe(x,y,z+.026,[[.18,.005],[.194,.031],[.209,.044],[.221,.032],[.223,.01]],M.brass);ring.rotation.x=Math.PI/2
 const dial=canvasTexture(512,512,(c,w)=>{
  const h=w;c.fillStyle='#d9c89c';c.fillRect(0,0,w,h);c.translate(w/2,h/2)
  c.strokeStyle='#322c24';for(let i=0;i<=100;i++){const a=(-218+i*2.56)*Math.PI/180;c.save();c.rotate(a);c.lineWidth=i%5?1.4:3;c.beginPath();c.moveTo(191,0);c.lineTo(i%5?202:211,0);c.stroke();c.restore()}
  c.textAlign='center';c.fillStyle='#3c3127';c.font='19px Georgia';c.fillText('CHANGE',0,-118);c.font='15px Georgia';c.fillText('RAIN',-118,-57);c.fillText('FAIR',117,-57);c.font='italic 22px Georgia';c.fillText('Northlight',0,81);c.font='13px Georgia';c.fillText('ANEROID BAROMETER',0,108)
  c.rotate(-.78);c.fillStyle='#262923';c.beginPath();c.moveTo(-8,24);c.lineTo(0,-171);c.lineTo(8,24);c.fill();c.beginPath();c.arc(0,0,12,0,7);c.fill()
 })
 const disc=mesh(new T.CircleGeometry(.194,72),mat(0xffffff,{map:dial,roughness:.46}),x,y,z+.058)
}
function fireplace(){
 const cx=HEARTH,z=-2.62,w=1.78,front=z+.105
 const body=mat(0x425c50,{roughness:.52})
 box(cx,.11,z-.19,w+.15,.20,1.16,M.darkwood,.038)
 box(cx,.215,z-.19,w+.22,.096,1.19,M.enamel,.026)
 archWall(cx,z-.47,.55,.78,.29,.25,cx-w/2,cx+w/2,1.53,.56,body)
 // Hand-set glazed tiles individually reflect the room.
 const glazes=[0x527165,0x516c5e,0x627767,0x637f71,0x58786e].map(c=>mat(c,{roughness:.27,metalness:.15}))
 for(let j=0;j<7;j++)for(let i=0;i<8;i++){
  const x=cx+(i-3.5)*.216,y=.352+j*.174
  const dx=Math.max(0,Math.abs(x-cx)-.107)
  if(dx<.617&&y-.083<.78+.345*Math.sqrt(1-(dx/.617)**2))continue
  box(x,y,front,.210,.167,.035,glazes[Math.floor(random()*glazes.length)],.012)
 }
 const ornate=mat(0xd8ddc7,{map:texture('relief'),roughness:.30,metalness:.09})
 for(const side of [-1,1])for(let j=0;j<6;j++)face(cx+side*.755,.346+j*.173,front+.024,.204,.165,ornate)
 const delft=mat(0xffffff,{map:texture('delft'),roughness:.32})
 for(let i=0;i<8;i++)face(cx+(i-3.5)*.216,1.408,front+.025,.211,.189,delft)
 archBand(cx,front-.025,.55,.78,.29,.068,.075,M.enamel)
 for(const s of [-1,1])box(cx+s*.584,.512,front+.014,.068,.53,.07,M.enamel,.012)
 for(const sign of [-1,1])box(cx+sign*.541,.52,z-.197,.027,.54,.55,M.soot)
 archBand(cx,z-.472,.529,.78,.268,.033,.554,M.soot)
 box(cx,.71,z-.50,1.12,.91,.10,M.soot)
 box(cx,.267,z-.20,1.11,.06,.58,M.soot)
 const bricks=[0x48332a,0x382e28,0x574036,0x5c3d2f].map(c=>mat(c))
 for(let row=0;row<9;row++)for(let col=0;col<6;col++){
  const x=cx-.52+col*.207+(row%2)*.092
  if(x>cx+.51)continue
  box(x,.31+row*.101,z-.43,.201,.096,.045,bricks[Math.floor(random()*4)],.008)
 }
 box(cx,1.56,z-.16,w+.14,.12,.84,M.darkwood,.029)
 box(cx,1.638,z-.15,w+.23,.052,.90,M.wood,.021)
 const hood=mesh(grid(28,20,(u,t)=>[(u-.5)*(1.63-.90*Math.min(t*1.75,1)),1.657+t*2.52,-2.86-.38*Math.min(t*1.75,1)+.045*Math.sin(u*Math.PI)]),M.plaster)
 const hoodSide=mat(0xd3c4b0,{map:texture('fieldstone',[1.22,1.65]),bumpMap:texture('fieldstone',[1.22,1.65],false),bumpScale:.013,side:T.DoubleSide,roughness:.94});hood.material=hoodSide
 for(const s of [-1,1])mesh(grid(6,20,(u,t)=>[cx+s*(1.63-.90*Math.min(t*1.75,1))*.5,1.657+t*2.52,-2.86-.38*Math.min(t*1.75,1)-u*.75]),hoodSide)
 hood.position.x=cx
 barometer(cx,2.29,-2.952)
 model('mantel_clock_01',cx-.51,1.665,-2.79,.37,'x',.04)
 model('antique_ceramic_vase_01',cx+.50,1.665,-2.76,.28,'y',.4)
 candle(cx+.20,1.663,-2.66);candle(cx+.31,1.663,-2.74)
 const fireTex=texture('embers')
 const fire=new T.ShaderMaterial({uniforms:{t:{value:0},map:{value:fireTex}},transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 uv0;uniform float t;uniform sampler2D map;void main(){vec2 p=uv0;float a=smoothstep(.14,.83,p.y);p.x+=a*(.016*sin(p.y*14.-t*3.5)+.009*sin(p.x*19.+t*4.2));p.y+=a*.025*sin(p.x*22.-t*3.);vec3 c=texture2D(map,p).rgb;float l=max(c.r,max(c.g,c.b));float alpha=smoothstep(.004,.045,l);c*=1.65+.09*sin(t*7.+p.x*5.);
 gl_FragColor=vec4(c,alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
 const f=face(cx,.625,z-.11,1.14,.88,fire);f.castShadow=false;flames.push(fire)
 
 line(v(cx-.53,.36,front+.02),v(cx+.53,.36,front+.02),.016,M.iron)
 for(const sign of [-1,1]){line(v(cx+sign*.39,.28,front+.04),v(cx+sign*.39,.46,front+.04),.017,M.brass)}
}
export function standingLamp(x,y,z,scale=1){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);architecture.add(g)
 lathe(0,0,0,[[.012,0],[.176,0],[.177,.024],[.145,.046],[.092,.060],[.066,.084],[.045,.119],[.038,.143],[.028,.16],[.024,.36],[.042,.377],[.047,.40],[.033,.42],[.033,.48]],M.brass,g)
 const shade=mat(0xe5c898,{side:T.DoubleSide,roughness:.94,emissive:0xffbd71,emissiveIntensity:.50})
 if(x<0){
  const porcelain=mat(0x6b8075,{roughness:.26,metalness:.06})
  lathe(0,.057,0,[[.058,0],[.091,.018],[.121,.062],[.132,.135],[.122,.209],[.080,.269],[.048,.30],[.053,.317]],porcelain,g)
 }
 const h=.34,base=.32,top=x<0?.137:.156
 const geom=grid(192,10,(u,t)=>{const a=u*2*Math.PI,r=base+(top-base)*t+(x<0?-.040*Math.sin(t*Math.PI):0)+.008*Math.cos(a*48);return [r*Math.cos(a),.44+t*h,r*Math.sin(a)]})
 mesh(geom,shade,0,0,0,g).castShadow=false
 for(const [Y,rad] of [[.44,base],[.44+h,top]]){
  const rim=mesh(new T.TorusGeometry(rad,.008,8,96),M.darkwood,0,Y,0,g);rim.rotation.x=Math.PI/2
 }
 lights.push({p:[x,y+.39*scale,z+.025],day:.80,night:6.2,color:0xffc185,range:x>0?6.13:5.32})
}
function shelf(){
 const x=3.70,z=-3.09,w=1.11
 box(x,1.56,z-.18,w,3.08,.055,M.darkwood,.015)
 for(const sign of [-1,1])box(x+sign*w/2,1.55,z,.077,3.10,.47,M.wood,.017)
 const heights=[.14,.61,1.04,1.49,1.97,2.46,3.04]
 for(const y of heights)box(x,y,z,w+.07,.054,.49,M.wood,.013)
 box(x,3.12,z,w+.22,.105,.57,M.darkwood,.020)
 model('book_encyclopedia_set_01',x,.64,z+.025,.89,'x',0)
 model('book_encyclopedia_set_01',x+.105,1.52,z+.025,.83,'x',0)
 model('wicker_basket_01',x,.168,z,.79,'x',-.03)
 model('blue-enamel-coffee-pot',x-.24,1.071,z+.01,.30)
 pile(x+.19,1.075,z+.035,3,.41)
 model('dried-flowers-in-jug',x-.24,2.00,z,.38)
 pile(x+.19,2.00,z+.03,4,.47)
 model('potted-houseplant',x-.12,2.49,z+.01,.44)
 vines(x+.32,3.17,z+.12,.85)
}
const jackets=[0x8c543e,0x3b514f,0x867b55,0x5c5050,0x795b40].map(c=>mat(c))
function pile(x,y,z,n,w){
 for(let i=0;i<n;i++){
  const a=new T.Group();a.position.set(x,y+i*.046+.020,z);a.rotation.y=(random()-.5)*.24;architecture.add(a)
  box(0,0,0,w,.035,w*.70,M.paper,.004,a)
  for(const s of [-1,1])box(0,s*.019,0,w+.012,.006,w*.72,jackets[i%5],.002,a)
  box(-w*.50,0,0,.017,.044,w*.71,jackets[i%5],.006,a)
 }
}
function vines(x,y,z,length){
 lathe(x,y,z,[[.095,0],[.13,.17],[.146,.177],[.146,.203],[.138,.21]],mat(0x916849))
 trails(x,y+.20,z,length)
}
function frame(x,y,z,w,h,tex,yaw=0){
 const a=new T.Group();a.position.set(x,y,z);a.rotation.y=yaw;architecture.add(a)
 box(0,0,0,w+.105,h+.105,.055,M.darkwood,.012,a)
 box(0,0,.028,w+.042,h+.042,.020,M.brass,.006,a)
 face(0,0,.042,w,h,mat(0xffffff,{map:tex,roughness:.88}),a)
}
function chart(){
 return canvasTexture(1024,760,(c,w,h)=>{
  c.fillStyle='#e2d3ae';c.fillRect(0,0,w,h);c.strokeStyle='#897e65';c.strokeRect(26,23,w-52,h-46);c.strokeRect(32,29,w-64,h-58)
  c.save();c.beginPath();c.rect(35,31,w-70,h-62);c.clip()
  const coast=(x,k)=>390+145*Math.sin(x*.005+k*.005)+75*Math.sin(x*.012+k*.028)+33*Math.sin(x*.037)+10*Math.sin(x*.075)+k
  for(let j=0;j<25;j++){const k=(j-12)*12;c.beginPath();c.strokeStyle=j===12?'#727362':'rgba(78,110,108,.35)';for(let x=0;x<w;x+=3){const y=coast(x,k);x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
  for(let x=50;x<w;x+=64)for(let y=50;y<h;y+=63){c.fillStyle='#767665';c.font='italic 11px Georgia';if(y<coast(x,-70))c.fillText(String(4+Math.floor(random()*68)),x+random()*19,y+random()*12)}
  c.strokeStyle='rgba(83,79,60,.18)';for(let x=89;x<w;x+=119){c.beginPath();c.moveTo(x,25);c.lineTo(x,h);c.stroke()}
  for(let y=95;y<h;y+=112){c.beginPath();c.moveTo(25,y);c.lineTo(w,y);c.stroke()}
  c.fillStyle='#494939';c.font='30px Georgia';c.fillText('THE WESTERN SOUND',76,87);c.font='italic 16px Georgia';c.fillText('A survey of Northlight Bay and its approaches',77,114)
  c.translate(790,555);c.strokeStyle='#68624f';c.beginPath();c.arc(0,0,58,0,7);c.stroke();for(let i=0;i<16;i++){c.rotate(Math.PI/8);c.fillStyle=i%2?'#a18e69':'#515749';c.beginPath();c.moveTo(-4,0);c.lineTo(0,i%4?38:67);c.lineTo(5,0);c.fill()}
  c.restore()
 })
}
function rearWall(){
 // Small chart desk and timber entry door complete the reverse view.
 const yaw=Math.PI, z=3.62
 frame(-1.9,1.96,z,1.55,1.14,chart(),yaw)
 box(-1.94,.80,3.23,2.22,.105,.84,M.wood,.025)
 for(const x of [-2.88,-1.00])for(const z of [2.93,3.52])box(x,.38,z,.09,.76,.09,M.darkwood,.015)
 box(-1.94,.671,3.19,1.98,.16,.63,M.wood,.014)
 model('seadogs_compass',-1.62,.86,3.06,.16,'x',.12)
 model('open-book',-2.17,.86,3.23,.49,'x',2.96)
 model('blue-enamel-coffee-pot',-2.67,.86,3.32,.29)
 model('Rockingchair_01',-1.85,.01,2.32,.91,'y',Math.PI+.27)
 const x=1.11
 box(x,1.10,3.665,1.13,2.20,.08,M.rail,.012)
 for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   box(x+(i-.5)*.49,.41+j*.69,3.607,.429,.54,.037,M.darkwood,.015)
   box(x+(i-.5)*.49,.41+j*.69,3.58,.36,.47,.025,M.rail,.012)
 }
 for(const sign of [-1,1])box(x+sign*.626,1.10,3.61,.12,2.20,.155,M.wood,.016)
 box(x,2.25,3.61,1.37,.14,.155,M.wood,.015)
 line(v(x-.40,.98,3.55),v(x-.40,.98,3.49),.028,M.brass);line(v(x-.4,.98,3.49),v(x-.28,.98,3.48),.020,M.brass)
 model('potted-aspidistra',3.39,.04,2.93,1.03)
}
export function buildFurnishings(){
 fireplace();shelf();rearWall()
 const tableX=-.10,tableZ=-.83
 sofa=model('corner-sofa',-2.72,.02,-.08,2.85,'x',1.35,{material(o){if(o.material.name==='sofa_fabric'){o.material.color.setRGB(1.38,1.24,1.01);o.material.aoMapIntensity=.70}}})
 rug()
 vintageTable(tableX,tableZ)
 contact(tableX,tableZ,1.62,.85,.037)
 const tableY=.535
 fieldGuide(tableX-.30,tableY,tableZ+.028,-.29)
 model('cappuccino-cup-and-saucer',tableX+.33,tableY,tableZ+.16,.222,'x',1.48)
 flowers(tableX+.25,tableY,tableZ-.18,.91)
 candle(tableX-.050,tableY,tableZ-.15)
 lights.push({p:[tableX-.050,tableY+.245,tableZ-.15],day:.06,night:.43,color:0xffbc73,range:1.70})
 const chairX=2.41,chairZ=.13
 model('armchair',chairX,.023,chairZ,.91,'y',-1.52)
 contact(chairX,chairZ,1.10,1.16,.039)
 model('wicker_basket_01',1.60,.135,-2.90,1.06,'x',.02)
 model('folded-wool-throw',.41,.133,-2.88,.68,'x',-.12)
 model('potted-aspidistra',-1.80,.670,-3.40,.58,'y',-.2)
 cutter(-.91,.671,-3.36)
 model('vintage_oil_lamp',-.18,.666,-3.39,.31,'y',.18)
 // A turned pedestal table and pleated reading light flank the window berth.
 const lx=2.97,lz=-2.10
 lathe(lx,.01,lz,[[.18,0],[.286,.018],[.29,.044],[.24,.068],[.125,.12],[.088,.16],[.075,.22],[.065,.51],[.11,.55],[.109,.59],[.28,.61],[.315,.634],[.318,.666],[.30,.684]],M.wood)
 standingLamp(lx,.698,lz,1.13)
 model('potted-houseplant',-2.33,.245,-2.89,.64,'y',.3)
 const ax=-3.80,az=-1.77
 lathe(ax,.012,az,[[.19,0],[.22,.028],[.12,.071],[.075,.115],[.049,.47],[.10,.514],[.245,.55],[.29,.571],[.29,.607]],M.wood)
 standingLamp(ax,.623,az,1.17)
 frame(4.228,2.17,-1.77,.84,1.22,texture('puffins'),-Math.PI/2)
 frame(4.227,1.62,.12,.98,.71,chart(),-Math.PI/2)
 // Herb boxes and a spreading trailing plant on the side wall.
 box(-4.02,2.58,-1.32,.52,.080,1.87,M.wood,.02)
 frame(-4.213,1.90,-1.50,1.04,.75,texture('northeaster'),Math.PI/2)
 vines(-3.91,2.63,-.66,.94)
 model('ceramic_vase_02',-3.96,2.63,-1.83,.235)
 model('book_encyclopedia_set_01',-3.98,2.626,-1.30,.41,'x',Math.PI/2)
 model('potted-aspidistra',-3.67,.015,2.51,.87)
 contact(-3.67,2.51,.78,.70)
}

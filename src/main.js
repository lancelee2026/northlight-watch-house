import * as T from 'three'
import {film} from './film.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import {scene,manager,initializeModels,modelsReady,batchArchitecture,v} from './studio.js'
import {buildShell} from './shell.js'
import {buildSeat} from './textiles.js'
import {buildFurnishings,dressSofa,lights,flames,HEARTH} from './furnish.js'
import {exportReceivers,applyBake,lightingBlend} from './lighting-bake.js'
import {coast,weatherFrame} from './coast.js'

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search)
const canvas=$('view'),camera=new T.PerspectiveCamera(54,1,.043,230)
camera.rotation.order='YXZ'
let renderer
const fail=e=>{document.body.classList.add('error');$('status').textContent='场景加载失败 · '+(e?.message||e);console.error(e)}
const shots={
 hearth:[[1.28,1.62,2.33],[-.86,1.28,-2.40],55],
 aisle:[[-2.10,1.51,2.61],[.42,1.48,-2.72],57],
 berth:[[1.53,1.16,.93],[-.70,1.42,-3.24],58],
 library:[[3.32,1.49,1.64],[-1.46,1.34,-2.45],56],
 window:[[-1.25,1.36,-1.48],[.36,1.59,-5.53],58],
 desk:[[.11,1.57,-1.78],[-.79,1.36,3.49],59]
}
let night=params.get('weather')==='day'?0:1,goal=night,t=3,frameId=0,ready=false
const allLights=[]
function illumination(){
 RectAreaLightUniformsLib.init()
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 const pm=pmrem.fromScene(room,.04);scene.environment=pm.texture;room.dispose();pmrem.dispose()
 const hemi=new T.HemisphereLight(0xffead5,0x988064,1);scene.add(hemi)
 allLights.push([hemi,.18,.055])
 const sun=new T.DirectionalLight(0xffddb0,2.8);sun.position.set(-3.15,5.80,-11);sun.target.position.set(.45,0,.12)
 sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);Object.assign(sun.shadow.camera,{left:-6,right:6,top:5.7,bottom:-5.7,near:.1,far:30});sun.shadow.bias=-.00028;sun.shadow.normalBias=.022;sun.shadow.radius=2.5
 scene.add(sun,sun.target);allLights.push([sun,4.05,.085])
 const area=(p,aim,w,h,col,d,n)=>{
  const a=new T.RectAreaLight(col,1,w,h);a.position.set(...p);a.lookAt(...aim);scene.add(a);allLights.push([a,d,n])
 }
 area([.28,2.0,-3.42],[.28,1.20,1.3],5.2,2.45,0xbdd6e4,1.85,.52)
 area([-4.18,1.86,1.15],[.54,1.32,.11],2.15,1.54,0xffe2b6,2.0,.12)
 area([.03,3.56,.35],[.25,.4,-1.34],3.6,2.2,0xffdfb9,.34,.10)
 area([-2.60,1.01,-1.80],[.8,1.34,1.34],1.2,.9,0xffa665,.06,.27)
 area([2.55,1.42,-1.77],[-1.22,1.2,.05],.85,.98,0xffbe86,.09,.63)
 const pt=(p,col,day,wet,range,cast=false)=>{
  const l=new T.PointLight(col,day,range,2);l.position.set(...p);l.castShadow=cast
  if(cast){l.shadow.mapSize.set(512,512);l.shadow.camera.near=.10;l.shadow.camera.far=range;l.shadow.bias=-.0011;l.shadow.normalBias=.012}
  scene.add(l);allLights.push([l,day,wet]);return l
 }
 for(const l of lights)pt(l.p,l.color,l.day,l.night,l.range,false)
 const flame=pt([HEARTH,.66,-2.42],0xff9b4a,1.9,5.4,5.81,false)
 pt([HEARTH,1.07,-1.92],0xffb774,.22,2.6,4.6)
 pt([-.90,2.28,2.90],0xffcc93,1.3,3.6,5.8)
 return {flame,sun}
}
function setShot(id){
 const [pos,aim,fov]=shots[id]||shots.hearth;camera.position.set(...pos);camera.lookAt(...aim);camera.fov=fov;resize()
}
function resize(){if(!renderer)return;const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
function setWeather(w,instant=false){goal=(w==='night'||w===1)?1:0;if(instant)night=goal
 $('fair').setAttribute('aria-pressed',String(!goal));$('storm').setAttribute('aria-pressed',String(!!goal))}
const keys=new Set();let drag=null,stickX=0,stickY=0,stick=null
const clearUI=on=>document.body.classList.toggle('clear',on)
function setupControls(){
 const help=$('help');if(matchMedia('(pointer:coarse)').matches)help.textContent='拖动环顾 · 摇杆行走'
 $('fair').onclick=()=>setWeather(0);$('storm').onclick=()=>setWeather(1);$('home').onclick=()=>setShot('hearth')
 canvas.addEventListener('pointerdown',e=>{canvas.focus();drag=e.pointerId;canvas.setPointerCapture(e.pointerId)})
 canvas.addEventListener('pointermove',e=>{if(drag!==e.pointerId)return;camera.rotation.y-=e.movementX*.0031;camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*.0031,-1.32,1.32)})
 canvas.addEventListener('lostpointercapture',()=>drag=null)
 const key=e=>e.code
 window.addEventListener('keydown',e=>{
  const k=key(e);if(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(k)){e.preventDefault();keys.add(k)}
  if(e.repeat)return
  if(k==='KeyH')clearUI(!document.body.classList.contains('clear'))
  if(k==='KeyV')setWeather(1-goal)
  if(k==='Home'){e.preventDefault();setShot('hearth')}
 })
 window.addEventListener('keyup',e=>keys.delete(key(e)));window.addEventListener('blur',()=>{keys.clear();drag=null;stickX=stickY=0})
 const pad=$('touch'),thumb=$('thumb')
 function padMove(e){const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/30,y=(e.clientY-r.top-r.height/2)/30,m=Math.max(1,Math.hypot(x,y));stickX=x/m;stickY=y/m;thumb.style.transform='translate('+stickX*23+'px,'+stickY*23+'px)'}
 pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);padMove(e)};pad.onpointermove=e=>{if(stick===e.pointerId)padMove(e)};pad.onlostpointercapture=()=>{stick=null;stickX=stickY=0;thumb.style.transform=''}
}
function walk(dt){
 let dx=+(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft'))+stickX
 let dz=+(keys.has('KeyS')||keys.has('ArrowDown'))-(keys.has('KeyW')||keys.has('ArrowUp'))+stickY
 if(!dx&&!dz)return
 const mag=Math.max(1,Math.hypot(dx,dz)),speed=1.42*dt/mag,yaw=camera.rotation.y
 const x=camera.position.x,z=camera.position.z
 const nx=T.MathUtils.clamp(x+(dx*Math.cos(yaw)+dz*Math.sin(yaw))*speed,-4.04,4.03),nz=T.MathUtils.clamp(z+(-dx*Math.sin(yaw)+dz*Math.cos(yaw))*speed,-3.07,3.43)
 const allow=(x,z)=>!(x>-.65&&x<2.52&&z<-2.21)&&!(x<-2.24&&z<-1.82)&&!(x>3.01&&z<-2.47)&&!(x<-0.73&&x>-3.18&&z>2.59)&&(Math.abs(x+.10)>.98||Math.abs(z+.83)>.58)&&(Math.abs(x+2.72)>1.12||Math.abs(z+.08)>1.59)&&Math.hypot(x-2.41,z-.13)>.66&&Math.hypot(x-2.97,z+2.10)>.43
 if(allow(nx,z))camera.position.x=nx;if(allow(camera.position.x,nz))camera.position.z=nz
}
let lighting,draw,previous=0
function run(ms){
 const dt=previous?Math.min(.1,(ms-previous)*.001):0;previous=ms;t+=dt
 night=T.MathUtils.damp(night,goal,2.2,dt);if(Math.abs(night-goal)<.001)night=goal
 walk(dt)
 const moment=(t+2.9)%23.4,flash=night*(Math.exp(-Math.pow((moment-2.3)/.15,2))*.74+Math.exp(-Math.pow((moment-2.71)/.22,2))*.34)
 for(const [l,d,n] of allLights)l.intensity=T.MathUtils.lerp(d,n,night)
 lighting.sun.intensity+=flash*.65;lighting.sun.color.setHex(0xffdfb1).lerp(new T.Color(0xb5cfe5),night)
 lighting.flame.intensity*=1+.038*Math.sin(4.7*t)+.016*Math.sin(t*10.2)
 scene.environmentIntensity=T.MathUtils.lerp(.15,.042,night)
 renderer.toneMappingExposure=T.MathUtils.lerp(1.02,1.05,night)
 for(const f of flames)f.uniforms.t.value=t
 lightingBlend(night);weatherFrame(t,night,flash)
 draw(scene,camera,night);frameId++;requestAnimationFrame(run)
}
async function start(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:false})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 draw=film(renderer);initializeModels(renderer);resize();window.addEventListener('resize',resize)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(new Error('图形上下文已暂停，请刷新页面'))})
 const finished=new Promise((resolve,reject)=>{manager.onLoad=resolve;manager.onError=url=>reject(new Error(url))})
 manager.onProgress=(_u,n,total)=>{$('status').textContent='正在打开北岬守望屋　'+Math.floor(100*n/total)+'%'}
 buildShell();buildSeat();buildFurnishings();coast();lighting=illumination()
 setShot(params.get('shot')||'hearth');setWeather(night,true);setupControls();clearUI(params.has('clean'))
 await Promise.all([modelsReady(),finished]);dressSofa();batchArchitecture();if(!params.has('draft')&&!params.has('export'))await applyBake();await renderer.compileAsync(scene,camera)
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 window.cabin={get ready(){return ready},get frames(){return frameId},get position(){return camera.position.toArray()},get rotation(){return camera.rotation.toArray()},get gpu(){const gl=renderer.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info');return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):''},shot:setShot,weather:setWeather,
 view(pos,aim,fov){camera.position.set(...pos);camera.lookAt(...aim);if(fov!==undefined){camera.fov=fov;camera.updateProjectionMatrix()}},
 clean:clearUI,stats:()=>({...renderer.info.render}),get weatherValue(){return night}}
 if(params.has('export'))window.exportCabin=exportReceivers
 requestAnimationFrame(ms=>{run(ms);ready=true;document.body.classList.add('loaded')})
}
start().catch(fail)

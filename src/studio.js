import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

export const scene = new T.Scene()
export const architecture = new T.Group()
scene.add(architecture)
export const manager = new T.LoadingManager()
export const assetURL = url => globalThis.northlightAsset?.(url) || url
manager.setURLModifier(assetURL)
const textures = new T.TextureLoader(manager)
export const mat = (color, props={}) => new T.MeshStandardMaterial({color,roughness:.78,...props})
export function texture(name,repeat=[1,1],color=true) {
  const t=textures.load('./art/'+name+'.webp')
  t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=8
  return t
}
function surface(name,tint,repeat,normal,roughness) {
  return mat(tint,{map:texture(name+'-c',repeat),normalMap:texture(name+'-n',repeat,false),normalScale:new T.Vector2(normal,normal),roughness})
}
export const M={
  plaster:surface('plaster',0xffebd1,[.46,.46],.11,.96), wood:surface('timber',0xe9c199,[.52,1.26],.34,.6),
  darkwood:surface('timber',0xb9a086,[.5,1.3],.39,.68), rail:surface('timber',0x313f37,[1,.7],.28,.58),
  floor:surface('floor',0xd9bda4,[.37,.42],.31,.65), linen:surface('linen',0xf1debb,[3,3],.55,1),
  teal:surface('linen',0x748178,[3,3],.48,.94), clay:surface('linen',0xb7704e,[3,3],.48,.97),
  honey:surface('linen',0xc6a266,[3,3],.48,.96), check:surface('floral',0xffe9d4,[3,3],.38,.95),
  brass:mat(0xb49658,{metalness:.76,roughness:.36}),iron:mat(0x282824,{metalness:.57,roughness:.56}),
  enamel:mat(0x345c54,{roughness:.29,metalness:.12}),paper:mat(0xc8bba0), soot:mat(0x352b28), ebony:mat(0x42352e)
}
export function mesh(g,m,x=0,y=0,z=0,parent=architecture) {
  const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;parent.add(a);return a
}
const boxCache=new Map()
export function box(x,y,z,w,h,d,m,r=0,p=architecture) {
  const key=[w,h,d,r].join('/')
  if(!boxCache.has(key)){
    const g=r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.42,h*.42,d*.42)):new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w/.18)),Math.max(1,Math.ceil(h/.18)),Math.max(1,Math.ceil(d/.18)))
    // Consistent metre-scale grain on beams, planks, trim and wall surfaces.
    if(!r || w+h+d>2){
      const pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv
      for(let i=0;i<pos.count;i++){
        const X=pos.getX(i),Y=pos.getY(i),Z=pos.getZ(i)
        if(Math.abs(n.getY(i))>.6)uv.setXY(i,X+.51,Z+.32)
        else if(Math.abs(n.getZ(i))>.6)uv.setXY(i,w>=h?X:Y,w>=h?Y:X)
        else uv.setXY(i,d>=h?Z:Y,d>=h?Y:Z)
      }
    }
    boxCache.set(key,g)
  }
  return mesh(boxCache.get(key),m,x,y,z,p)
}
export function cylinder(x,y,z,top,base,h,m,s=36,p=architecture) {
  return mesh(new T.CylinderGeometry(top,base,h,s),m,x,y,z,p)
}
export function lathe(x,y,z,profile,m,p=architecture,steps=64) {
  return mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),steps),m,x,y,z,p)
}
export const v=(x,y,z)=>new T.Vector3(x,y,z)
export function line(a,b,r,m,p=architecture) {
  const diff=b.clone().sub(a),center=a.clone().add(b).multiplyScalar(.5)
  const obj=cylinder(center.x,center.y,center.z,r,r,diff.length(),m,10,p)
  obj.quaternion.setFromUnitVectors(v(0,1,0),diff.normalize());return obj
}
export function tube(points,r,m,p=architecture) {
  return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(14,points.length*3),r,8,false),m,0,0,0,p)
}
export function face(x,y,z,w,h,m,p=architecture) {return mesh(new T.PlaneGeometry(w,h),m,x,y,z,p)}
export function grid(uCount,vCount,evaluate) {
  const pts=[],uv=[],idx=[]
  for(let j=0;j<=vCount;j++)for(let i=0;i<=uCount;i++){
    const u=i/uCount,v=j/vCount;pts.push(...evaluate(u,v));uv.push(u,v)
    if(i<uCount&&j<vCount){const a=j*(uCount+1)+i,b=a+1,c=a+uCount+1,d=c+1;idx.push(a,b,c,b,d,c)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
}
export function canvasTexture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
const pending=[]
let loader
export function initializeModels(renderer){
  const ktx=new KTX2Loader(manager).setTranscoderPath('./basis/').detectSupport(renderer).setWorkerLimit(2)
  loader=new GLTFLoader(manager).setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder)
}
const originals=new Map()
export function model(name,x,y,z,size,axis='y',yaw=0,options={}){
  const anchor=new T.Group();anchor.position.set(x,y,z);anchor.rotation.y=yaw;(options.parent||scene).add(anchor)
  if(!originals.has(name))originals.set(name,loader.loadAsync('./models/'+name+'.glb').then(g=>g.scene))
  pending.push(originals.get(name).then(source=>{
    const obj=source.clone(true),bounds=new T.Box3().setFromObject(obj),extent=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),s=size/extent[axis]
    obj.scale.multiplyScalar(s)
    obj.position.set(-center.x*s,-bounds.min.y*s,-center.z*s)
    obj.traverse(a=>{if(a.isMesh){a.castShadow=options.shadow!==false;a.receiveShadow=true
      if(options.material)options.material(a)
      if(a.material.map)a.material.map.anisotropy=8
    }})
    anchor.add(obj);if(options.stretch)anchor.scale.set(...options.stretch)
    anchor.userData.dimensions=extent.multiplyScalar(s).toArray()
  }))
  return anchor
}
export async function modelsReady(){await Promise.all(pending)}
let seed=13119
export function random(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
export function batchArchitecture(){
  architecture.updateMatrixWorld(true)
  const groups=new Map()
  architecture.traverse(o=>{
    if(!o.isMesh || Array.isArray(o.material))return
    const key=o.material.uuid+'/'+o.castShadow+'/'+o.receiveShadow
    if(!groups.has(key))groups.set(key,{m:o.material,g:[],cast:o.castShadow,receive:o.receiveShadow})
    const src=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    for(const k of Object.keys(src.attributes))if(!['position','normal','uv'].includes(k))src.deleteAttribute(k)
    src.applyMatrix4(o.matrixWorld);groups.get(key).g.push(src)
  })
  architecture.clear()
  for(const {m,g,cast,receive} of groups.values()){
    const obj=mesh(mergeGeometries(g),m);obj.castShadow=cast;obj.receiveShadow=receive;g.forEach(a=>a.dispose())
  }
}

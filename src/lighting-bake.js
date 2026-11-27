import * as T from 'three'
import {scene,assetURL} from './studio.js'
const NIGHT={value:0}
export function lightingBlend(n){NIGHT.value=n}
function surfaces(){
 const surfaces=[];scene.updateMatrixWorld(true)
 scene.traverse(o=>{
  if(!o.isMesh||!o.material?.isMeshStandardMaterial||o.material.transparent||o.material.alphaTest>.08||!o.geometry.attributes.normal)return
  const p=new T.Vector3();o.getWorldPosition(p)
  if(Math.abs(p.x)>6||Math.abs(p.z)>6||p.y<-.8)return
  surfaces.push(o)
 })
 return surfaces
}
// Export exactly the world-space receiver geometry used at runtime. The bake is view independent.
export function exportReceivers(){
 const items=surfaces(),chunks=[],uint=n=>new Uint32Array([n]),p=new T.Vector3(),n=new T.Vector3()
 chunks.push(uint(items.length))
 for(const o of items){
  const g=o.geometry,pos=g.attributes.position,nor=g.attributes.normal,idx=g.index
  const verts=new Float32Array(pos.count*6),indices=new Uint32Array(idx?idx.count:pos.count),normalMatrix=new T.Matrix3().getNormalMatrix(o.matrixWorld)
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);n.fromBufferAttribute(nor,i).applyMatrix3(normalMatrix).normalize()
   verts.set([p.x,p.y,p.z,n.x,n.y,n.z],i*6)
  }
  for(let i=0;i<indices.length;i++)indices[i]=idx?idx.getX(i):i
  const col=o.material.color
  const factor=o.material.map?(o.material.name.includes('sofa')?.43:.49):.76
  chunks.push(uint(pos.count),uint(indices.length),new Float32Array([col.r,col.g,col.b].map(k=>Math.max(.035,Math.min(.77,k*factor)))),verts,indices)
 }
 return new Blob(chunks)
}
export async function applyBake(){
 const items=surfaces(),res=await fetch(assetURL('./art/room-light.bin'))
 if(!res.ok)throw new Error('缺少场景光照文件')
 const data=new Uint8Array(await res.arrayBuffer()),view=new DataView(data.buffer)
 let offset=0
 const read=()=>{const n=view.getUint32(offset,true);offset+=4;return n}
 if(read()!==items.length)throw Error('家具版本与光照文件不一致')
 const patched=new Set()
 for(const o of items){
  const count=read()
  if(count!==o.geometry.attributes.position.count)throw Error('光照网格版本不一致')
  const bytes=data.subarray(offset,offset+count*4);offset+=count*4
  const day=data.subarray(offset,offset+count*3);offset+=count*3
  const wet=data.subarray(offset,offset+count*3);offset+=count*3
  const geometry=o.geometry.clone();o.geometry=geometry;geometry.setAttribute('lightTransfer',new T.BufferAttribute(bytes,4,true))
  geometry.setAttribute('dayBounce',new T.BufferAttribute(day,3,true));geometry.setAttribute('wetBounce',new T.BufferAttribute(wet,3,true))
  const m=o.material
  if(patched.has(m))continue;patched.add(m)
  m.onBeforeCompile=shader=>{
    shader.uniforms.cabinNight=NIGHT
    shader.vertexShader='uniform float cabinNight;attribute vec4 lightTransfer;attribute vec3 dayBounce;attribute vec3 wetBounce;varying vec4 transfer;varying vec3 roomIrradiance;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransfer=lightTransfer;roomIrradiance=3.2*mix(dayBounce*dayBounce,wetBounce*wetBounce,cabinNight);')
    shader.fragmentShader='varying vec4 transfer;varying vec3 roomIrradiance;uniform float cabinNight;\n'+shader.fragmentShader
    const lights=T.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );',`getPointLightInfo( pointLight, geometryPosition, directLight );
     if(abs(pointLight.distance-5.81)<.002)directLight.color*=mix(.035,1.,transfer.z);
     if(abs(pointLight.distance-6.13)<.002)directLight.color*=mix(.035,1.,transfer.w);`)
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',lights).replace('#include <aomap_fragment>',`#include <aomap_fragment>
     float cavity=mix(.10,1.,pow(transfer.x,1.36));
     reflectedLight.indirectDiffuse*=cavity*mix(.50+transfer.y*.95,.87,cabinNight);
     reflectedLight.indirectDiffuse+=diffuseColor.rgb*roomIrradiance;
     reflectedLight.indirectSpecular*=mix(.14,1.,transfer.x);
     reflectedLight.directDiffuse*=mix(.22,1.,pow(transfer.x,.78));
     reflectedLight.directSpecular*=mix(.42,1.,transfer.x);`)
  }
  m.customProgramCacheKey=()=>'northlight-transfer-v2';m.needsUpdate=true
 }
}

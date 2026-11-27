import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import {scene,texture,model,random} from './studio.js'
import {CX,R,SPRING,RISE,FRONT,SILL,archProfile} from './shell.js'
const env={fair:{value:texture('offshore-day')},storm:{value:texture('offshore-night')},night:{value:0},time:{value:0},flash:{value:0}}
const panorama=`
uniform sampler2D fair;uniform sampler2D storm;uniform float time,night,flash;
vec2 plateUV(vec3 d){
 float u=atan(d.x,-d.z)/2.20+.681;
 if(u<0.)u=.35-abs(mod(-u,.70)-.35);
 if(u>1.)u=1.-(.13-abs(mod(u-1.,.26)-.13));
 float v=.489+atan(d.y,length(d.xz))/.79;
 return vec2(clamp(u,.001,.999),clamp(v,.004,.996));
}
vec3 seaView(vec3 d){
 vec2 uv=plateUV(d);
 float sea=(1.-smoothstep(.425,.493,uv.y))*(1.-(1.-smoothstep(.022,.10,abs(uv.x-.715)))*(1.-smoothstep(.012,.055,abs(uv.y-.52))))*smoothstep(.04,.31,uv.y);
 float rip=sin(uv.x*83.+uv.y*64.-time*1.05)+.48*sin(uv.x*133.-uv.y*118.+time*1.4);
 uv.x+=sea*rip*.00084*(1.+night);uv.y+=sea*.0015*sin(uv.x*111.+uv.y*128.-time*1.25);
 vec3 day=texture2D(fair,uv).rgb;
 vec3 wet=texture2D(storm,uv).rgb;
 return mix(day*1.62,wet*(.83+flash*.87),night);
}`
const vert='varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}'
let glass,lines
export function coast(){
 const sky=new T.Mesh(new T.SphereGeometry(175,64,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:env,vertexShader:vert,fragmentShader:`varying vec3 world;${panorama}
 void main(){gl_FragColor=vec4(seaView(normalize(world-vec3(0.,1.45,0.))),1.);
 #include <colorspace_fragment>
 }`}))
 sky.frustumCulled=false;sky.renderOrder=-5;scene.add(sky)
 const g=new T.PlaneGeometry(105,76,160,100);g.rotateX(-Math.PI/2);g.translate(0,-3.75,-40)
 const water=new T.Mesh(g,new T.ShaderMaterial({uniforms:env,transparent:true,depthWrite:false,vertexShader:`
 uniform float time,night; varying vec3 world;varying float swell;
 void main(){world=position;vec2 p=world.xz;float a=sin(p.y*1.06+p.x*.17+time*1.1)+.37*sin(p.y*1.47-p.x*.4+time*1.51)+.17*sin(p.y*3.1+time*1.85);
 swell=a;world.y+=(.07+night*.19)*a;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:`varying vec3 world;varying float swell;${panorama}
 void main(){vec3 d=normalize(world-vec3(0.,1.48,0.));vec2 uv=plateUV(d);float dist=length(world.xz);
 float fade=(1.-smoothstep(17.,38.,dist))*(1.-smoothstep(.50,.86,uv.x));
 vec3 c=seaView(d);float cap=smoothstep(.5,1.42,swell);
 float fleck=sin(world.x*11.+world.z*2.2)+sin(world.z*9.7-time*1.55)+.7*sin(world.x*17.45-world.z*13.);
 c=mix(c, mix(vec3(.28,.49,.52),vec3(.22,.36,.44),night),cap*.30+.11*smoothstep(.5,1.8,fleck));
 gl_FragColor=vec4(c,fade*.74);
 #include <colorspace_fragment>
 }`}))
 water.renderOrder=-2;scene.add(water)
 for(const [x,z,y,s,r] of [[-5.1,-32.1,-4.41,6.1,.43],[-1.95,-31.3,-4.10,3.21,-.92],[-7.14,-33.2,-4.0,2.43,2.2],[-6.4,-11,-4.20,4.1,.8],[-8.5,-12.2,-4.05,2.9,-.79],[8,-14,-4.50,5.7,.9],[5.1,-16,-4.2,3.1,2.8],[-10,.72,-3.62,5.3,1.65]]){
  model('shore-granite',x,y,z,s,'x',r,{shadow:false,stretch:[1,z<-28?1.17:.74,1]})
 }
 // One planar reflection serves the complete main window. Ripple normals are in pane metres.
 const shape=new T.Shape();shape.moveTo(CX-R,SILL);shape.lineTo(CX+R,SILL);for(const [x,y] of archProfile(CX,R,SPRING,RISE))shape.lineTo(x,y);shape.closePath()
 const shader={uniforms:{...Reflector.ReflectorShader.uniforms,night:{value:0},time:{value:0}},vertexShader:`uniform mat4 textureMatrix;varying vec4 proj;varying vec2 pane;void main(){proj=textureMatrix*vec4(position,1.);pane=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec4 proj;varying vec2 pane;uniform sampler2D tDiffuse;uniform float night,time;
 float hash(vec2 id){return fract(sin(dot(id,vec2(12.371,53.095)))*4375.873);}
 vec3 beads(vec2 p,float size,float fall){p*=size;p.y+=time*fall;vec2 id=floor(p);float h=hash(id);vec2 f=fract(p)-.5;f.x+=(h-.5)*.68;f.y+=(hash(id+3.)-.5)*.68;
 vec2 q=f/vec2(.10,.122+.08*h);float r=length(q);float be=(1.-smoothstep(.62,1.,r))*smoothstep(.30,.75,h);
 return vec3(q*be,be);}
 void main(){vec3 b=beads(pane,24.,.005)+beads(pane+11.3,46.,.01)*.65;
 vec2 p=pane;p.y+=time*.13;float k=floor(p.x*8.);p.x+=.003*sin(p.y*14.+k)+.002*sin(p.y*28.);
 float track=(1.-smoothstep(.001,.010,abs(fract(p.x*8.+hash(vec2(k,4.)))-.49)))*smoothstep(-.04,.4,sin(p.y*2.1+k*12.));
 vec2 uv=proj.xy/proj.w+night*(b.xy*.003+track*.001);
 vec3 ref=texture2D(tDiffuse,uv).rgb;
 float a=.028+.09*night+night*(.27*b.z+.09*track);
 ref+=night*(max(0.,b.y)*.53+track*.18)*vec3(.50,.63,.66);
 gl_FragColor=vec4(ref,clamp(a,.02,.66));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}
 glass=new Reflector(new T.ShapeGeometry(shape),{textureWidth:640,textureHeight:384,multisample:0,clipBias:.002,shader})
 glass.position.z=FRONT-.176;glass.renderOrder=3;glass.material.transparent=true;glass.material.depthWrite=false
 const update=glass.onBeforeRender
 let last=-1,signature=''
 glass.onBeforeRender=function(r,s,c,...rest){
  const sig=c.matrixWorld.elements.map(n=>n.toFixed(3)).join(',')+env.night.value.toFixed(2)
  if((sig!==signature&&env.time.value-last>.14)||env.time.value-last>1.5){update.call(this,r,s,c,...rest);signature=sig;last=env.time.value}
 }
 scene.add(glass)
 const rainGeo=new T.BufferGeometry(),coords=[],ids=[]
 for(let i=0;i<2700;i++){
   const x=(random()-.5)*32,y=random()*11,z=-3.85-random()*18,l=.09+random()*.14
   coords.push(x,y,z,x-.032,y+l,z+.014);ids.push(y,y)
 }
 rainGeo.setAttribute('position',new T.Float32BufferAttribute(coords,3));rainGeo.setAttribute('height0',new T.Float32BufferAttribute(ids,1))
 lines=new T.LineSegments(rainGeo,new T.ShaderMaterial({uniforms:env,transparent:true,depthWrite:false,vertexShader:`attribute float height0;uniform float time;varying float fade;void main(){vec3 p=position;float h=mod(height0-time*5.,11.);p.y=h-3.+(position.y-height0);p.x+=.16*(height0-h);fade=1.-smoothstep(4.,20.,abs(p.z));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform float night;varying float fade;void main(){gl_FragColor=vec4(.52,.67,.73,night*fade*.19);}`}))
 lines.renderOrder=1;scene.add(lines)
}
export function weatherFrame(t,night,flash){
 env.time.value=t;env.night.value=night;env.flash.value=flash
 glass.material.uniforms.time.value=t;glass.material.uniforms.night.value=night;lines.visible=night>.015
}

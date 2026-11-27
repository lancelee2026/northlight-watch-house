import * as T from 'three'
// Resolve an HDR scene buffer with a small, wide halation around practical lights.
export function film(renderer){
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:0,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true})
 target.texture.generateMipmaps=true
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const material=new T.ShaderMaterial({uniforms:{frame:{value:target.texture},night:{value:0}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 uv0;uniform sampler2D frame;uniform float night;
 void main(){vec3 c=texture2D(frame,uv0).rgb;
 vec3 close=textureLod(frame,uv0,3.6).rgb,wide=textureLod(frame,uv0,5.65).rgb;
 c+=max(vec3(0.),close-vec3(.76))*.085+max(vec3(0.),wide-vec3(.49))*.056;
 float edge=dot((uv0-.5)*vec2(1.18,1.0),(uv0-.5)*vec2(1.18,1.0));
 c*=1.-edge*mix(.32,.46,night);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 gl_FragColor.rgb+=grain*.0036;
 }`})
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),material);plane.frustumCulled=false;scene.add(plane)
 const size=new T.Vector2()
 return (world,view,night)=>{renderer.getDrawingBufferSize(size);if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y)
  material.uniforms.night.value=night;renderer.setRenderTarget(target);renderer.render(world,view);renderer.setRenderTarget(null);renderer.render(scene,camera)
 }
}

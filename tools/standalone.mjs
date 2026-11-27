import {readdir,readFile,writeFile,mkdir} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
const mime={webp:'image/webp',js:'text/javascript',wasm:'application/wasm',bin:'application/octet-stream',glb:'model/gltf-binary'}
const manifest={}
for(const folder of ['art','basis','models']){
 for(const file of (await readdir('dist/'+folder)).sort()){
  const path=folder+'/'+file,raw=await readFile('dist/'+path),gz=gzipSync(raw,{level:6})
  const pack=gz.length<raw.length*.88
  manifest[path]=[mime[file.split('.').pop()],pack?1:0,(pack?gz:raw).toString('base64')]
 }
}
// A blob module has an opaque URL. Point the loader's fallback URLs at the embedded transcoders too.
const bundle=(await readFile('dist/cabin.js','utf8')).replace(
 /new URL\("\.\.\/libs\/basis\/(basis_transcoder\.(?:wasm|js))",import\.meta\.url\)\.toString\(\)/g,
 (_match,file)=>'globalThis.northlightAsset("./basis/'+file+'")'
)
const licenses={}
for(const file of await readdir('dist/credits'))licenses[file]=await readFile('dist/credits/'+file,'utf8')
const loader=`<script type="application/json" id="credits">${JSON.stringify(licenses).replaceAll('<','\\u003c')}</script>
<script type="module">
const files=${JSON.stringify(manifest)},urls=new Map()
function blob(base64,type){const str=atob(base64),bytes=new Uint8Array(str.length);for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);return new Blob([bytes],{type})}
try{
 await Promise.all(Object.entries(files).map(async ([path,[type,compressed,data]])=>{
  let file=blob(data,type)
  if(compressed)file=new Blob([await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()],{type})
  urls.set(path,URL.createObjectURL(file));delete files[path]
 }))
 globalThis.northlightAsset=url=>urls.get(url.replace(/^\\.\\//,''))||url
 const js=await new Response(blob('${gzipSync(bundle).toString('base64')}','application/gzip').stream().pipeThrough(new DecompressionStream('gzip'))).text()
 await import(URL.createObjectURL(new Blob([js],{type:'text/javascript'})))
}catch(error){document.getElementById('status').textContent='请用支持 WebGL 2 的新版浏览器打开 · '+error.message;console.error(error)}
</script>`
const html=(await readFile('dist/index.html','utf8')).replace('<script type="module" src="./cabin.js"></script>',()=>loader)
await mkdir('delivery',{recursive:true});await writeFile('delivery/北岬守望屋.html',html)
console.log(Math.round(Buffer.byteLength(html)/1048576)+' MiB portable scene')

import {createServer} from 'node:http'
import {createReadStream,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,extname,sep} from 'node:path'
const root=fileURLToPath(new URL('../dist/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.wasm':'application/wasm','.glb':'model/gltf-binary','.webp':'image/webp','.json':'application/json'}
const port=Number(process.env.PORT||4177)
createServer((req,res)=>{
  try {
    const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const path=resolve(root,'.'+(name==='/'?'/index.html':name))
    if (!path.startsWith(resolve(root)+sep) || !statSync(path).isFile()) throw Error()
    res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream'})
    createReadStream(path).pipe(res)
  } catch {res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))

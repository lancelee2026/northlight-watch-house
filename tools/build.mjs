import { build } from 'esbuild'
import { mkdir, cp, copyFile } from 'node:fs/promises'
await mkdir('dist', {recursive:true})
await Promise.all([cp('public','dist',{recursive:true}),copyFile('index.html','dist/index.html')])
await build({entryPoints:['src/main.js'],outfile:'dist/cabin.js',bundle:true,minify:true,format:'esm',target:'es2022',legalComments:'eof'})

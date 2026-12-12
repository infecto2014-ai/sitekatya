import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {fileURLToPath,pathToFileURL} from 'node:url'

// Only read the imported JS modules. No need to traverse parent directories for tsconfig.
export async function bundle(output){
 const entry=pathToFileURL('src/models.js').href
 const result=await build({
  entryPoints:[entry],bundle:true,minify:true,format:'iife',write:false,
  plugins:[{name:'modules',setup(b){
   b.onResolve({filter:/.*/},({path,importer})=>({
    namespace:'modules',path:path.startsWith('.')?new URL(path,importer).href:import.meta.resolve(path)
   }))
   b.onLoad({filter:/.*/,namespace:'modules'},async({path})=>({contents:await readFile(fileURLToPath(path),'utf8'),loader:'js'}))
  }}]
 })
 output('models.js',result.outputFiles[0].contents)
}

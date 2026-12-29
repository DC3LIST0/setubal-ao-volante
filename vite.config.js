import {defineConfig} from 'vite'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const H={};if(process.env.SITE)for(const d of['data','snd','carros','chars'])for(const f of fs.readdirSync('public/'+d))if(/\.bin$|^(map|aereo|longe)/.test(f))H[d+'/'+f]=createHash('sha1').update(fs.readFileSync(`public/${d}/${f}`)).digest('hex').slice(0,8)
// so em desenvolvimento: guarda imagens geradas pelo proprio jogo (retratos)
const guardar={name:'guardar',apply:'serve',configureServer(s){s.middlewares.use('/__guardar',(q,r)=>{const n=new URL(q.url,'http://x').searchParams.get('n')||'';if(!/^[\w]+\.jpg$/.test(n)||q.method!=='POST'){r.statusCode=400;return r.end()}const c=[];q.on('data',d=>c.push(d));q.on('end',()=>{fs.writeFileSync('public/chars/'+n,Buffer.concat(c));r.end('ok')})})}}
export default defineConfig({base:'./',define:{__H__:JSON.stringify(H)},plugins:[guardar],server:{port:5199,strictPort:true,hmr:false},worker:{format:'es'},build:{target:'es2022',chunkSizeWarningLimit:3000}})

// Local test fixture: deliberately fail an icon download to exercise service-worker installation recovery.
import http from 'node:http';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../dist/',import.meta.url));let fail=true;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(fail&&url.pathname==='/icon-512.png'){res.writeHead(503,{'Cache-Control':'no-store'});res.end('Intentional QA download interruption');return;}
 try{const target=path.resolve(root,decodeURIComponent(url.pathname)==='/'?'index.html':decodeURIComponent(url.pathname).slice(1));if(!target.startsWith(root)){res.writeHead(403);res.end();return;}const data=await readFile(target);res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);}catch{res.writeHead(404);res.end();}
});
process.stdin.on('data',data=>{if(data.toString().trim()==='repair'){fail=false;console.log('QA server now serves every resource.');}});
server.listen(4182,'127.0.0.1',()=>console.log('QA fixture: http://127.0.0.1:4182/ (icon intentionally unavailable; send repair on stdin)'));

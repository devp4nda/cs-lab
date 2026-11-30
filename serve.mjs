import http from 'node:http';
import {access,readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';

const defaultRoot=path.join(path.dirname(fileURLToPath(import.meta.url)),'dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};

export function openDefaultBrowser(url){
  const command=process.platform==='win32'?'rundll32.exe':process.platform==='darwin'?'open':'xdg-open';
  const args=process.platform==='win32'?['url.dll,FileProtocolHandler',url]:[url];
  return new Promise((resolve,reject)=>execFile(command,args,{windowsHide:true},error=>error?reject(error):resolve()));
}

function getJson(port,pathname){
  return new Promise(resolve=>{
    const request=http.get({hostname:'127.0.0.1',port,path:pathname,timeout:1500},res=>{
      let body='';
      res.on('data',chunk=>{body+=chunk;if(body.length>8192)request.destroy();});
      res.on('end',()=>{try{resolve(res.statusCode===200?JSON.parse(body):null);}catch{resolve(null);}});
      res.on('error',()=>resolve(null));
    });
    request.on('timeout',()=>request.destroy());request.on('error',()=>resolve(null));
  });
}

async function isExistingLab(port){
  const health=await getJson(port,'/__cs_lab_health');
  if(health?.app==='cs-lab')return true;
  // The first release predates the health endpoint. Recognize its manifest as well.
  const manifest=await getJson(port,'/manifest.webmanifest');
  return manifest?.name==='C/S Lab'&&manifest?.start_url==='/';
}

export async function startPreview({port=4180,root=defaultRoot,open=false,openBrowser=openDefaultBrowser,log=console.log}={}){
  if(!Number.isInteger(port)||port<0||port>65535)throw new Error('The local port must be a number between 1 and 65535.');
  try{await access(path.join(root,'index.html'));}catch{throw new Error('The app files are missing. Extract the complete production ZIP and keep the dist folder beside Start-CS-Lab.cmd and serve.mjs.');}
  const server=http.createServer(async(req,res)=>{
    try{
      const url=new URL(req.url,'http://localhost');
      if(url.pathname==='/__cs_lab_health'){
        res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
        res.end(JSON.stringify({app:'cs-lab',version:1}));return;
      }
      const name=decodeURIComponent(url.pathname)==='/'?'index.html':decodeURIComponent(url.pathname).slice(1);
      const target=path.resolve(root,name);
      if(!target.startsWith(path.resolve(root)+path.sep)){res.writeHead(403);res.end('Forbidden');return;}
      const data=await readFile(target);
      res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':name.startsWith('assets/')?'public, max-age=31536000, immutable':'no-store','X-Content-Type-Options':'nosniff'});res.end(data);
    }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}
  });
  let reused=false;
  try{
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',()=>{server.removeListener('error',reject);resolve();});});
  }catch(error){
    if(error.code!=='EADDRINUSE')throw error;
    if(!await isExistingLab(port))throw new Error(`Port ${port} is being used by another application. Close that application or set CSLAB_PORT to another port, then run the launcher again.`);
    reused=true;
  }
  const actualPort=reused?port:server.address().port;
  const url=`http://127.0.0.1:${actualPort}/`;
  log(reused?`C/S Lab is already running: ${url}`:`C/S Lab is ready: ${url}`);
  if(open){
    try{await openBrowser(url);log('C/S Lab opened in your default browser.');}
    catch{log(`The browser could not open automatically. Open this address manually: ${url}`);}
  }
  if(!reused)log('Keep this window open while using the local preview. Press Ctrl+C to stop the server.');
  return {server:reused?null:server,reused,url};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(Number(process.versions.node.split('.')[0])<18){console.error('C/S Lab local preview requires Node.js 18 or newer.');process.exitCode=1;}
  else startPreview({port:Number(process.env.CSLAB_PORT||process.env.OBJECTLAB_PORT||4180),open:process.argv.includes('--open')&&process.env.CSLAB_NO_BROWSER!=='1'}).catch(error=>{console.error(`C/S Lab could not start.\n${error.message}`);process.exitCode=1;});
}

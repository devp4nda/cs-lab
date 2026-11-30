import {test} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {startPreview} from '../serve.mjs';
const quiet=()=>{};
const close=server=>new Promise(resolve=>{server.closeAllConnections();server.close(resolve);});

test('opens the browser only after the app is ready, serves the manifest, and binds to loopback',async()=>{
  let opened=false;
  const app=await startPreview({port:0,open:true,log:quiet,openBrowser:async url=>{const response=await fetch(url);assert.equal(response.status,200);assert.match(await response.text(),/C\/S Lab/);opened=true;}});
  try{assert.equal(opened,true);assert.equal(app.server.address().address,'127.0.0.1');const manifest=await fetch(new URL('manifest.webmanifest',app.url));assert.match(manifest.headers.get('content-type'),/manifest\+json/);assert.equal((await manifest.json()).name,'C/S Lab');}finally{await close(app.server);}
});
test('a second launch reuses C/S Lab and opens its existing URL',async()=>{
  const first=await startPreview({port:0,log:quiet});let opened;
  try{const second=await startPreview({port:first.server.address().port,open:true,log:quiet,openBrowser:async url=>{opened=url;}});assert.equal(second.reused,true);assert.equal(second.server,null);assert.equal(opened,first.url);}finally{await close(first.server);}
});
test('recognizes the original C/S Lab server by its manifest',async()=>{
  const old=http.createServer((req,res)=>{if(req.url==='/manifest.webmanifest'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({name:'C/S Lab',start_url:'/'}));}else{res.writeHead(404);res.end();}});
  await new Promise(resolve=>old.listen(0,'127.0.0.1',resolve));
  try{const result=await startPreview({port:old.address().port,log:quiet});assert.equal(result.reused,true);}finally{await close(old);}
});
test('reports a conflicting application without opening the wrong site',async()=>{
  const other=http.createServer((req,res)=>{res.writeHead(200);res.end('Another application');});await new Promise(resolve=>other.listen(0,'127.0.0.1',resolve));let opened=false;
  try{await assert.rejects(startPreview({port:other.address().port,open:true,log:quiet,openBrowser:async()=>{opened=true;}}),/another application/);assert.equal(opened,false);}finally{await close(other);}
});
test('explains missing extracted files and preserves a usable server if the browser cannot launch',async()=>{
  await assert.rejects(startPreview({root:new URL('./not-a-release/',import.meta.url).pathname,port:0,log:quiet}),/Extract the complete/);
  const messages=[];const app=await startPreview({port:0,open:true,log:message=>messages.push(message),openBrowser:async()=>{throw new Error('No default browser');}});
  try{assert(messages.some(m=>m.includes('Open this address manually')));assert.equal((await fetch(app.url)).status,200);}finally{await close(app.server);}
});

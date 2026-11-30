declare const __APP_BUILD__:string;
export const buildId=__APP_BUILD__;
export interface OfflineState {kind:'starting'|'downloading'|'checking'|'ready'|'missing'|'error'|'unsupported'|'different';message:string;total?:number}
export interface Verification {build:string;total:number;missing:string[];error?:boolean}
export function interpretVerification(result:Verification):OfflineState {
 if(result.error)return {kind:'error',message:'Offline files could not be checked. Try checking again.'};
 if(result.build!==buildId)return {kind:'different',message:'A different app version is active. Reload when convenient to verify its offline files.'};
 if(!result.total||!Array.isArray(result.missing))return {kind:'error',message:'Offline verification did not complete.'};
 if(result.missing.length)return {kind:'missing',message:`Offline download incomplete: ${result.missing.length} resource(s) missing. Reconnect and repair the download.`,total:result.total};
 return {kind:'ready',message:'Weeks 1–3 ready for offline use',total:result.total};
}
let registration:ServiceWorkerRegistration|undefined;
let updateRequested=false;
let notify:(status:OfflineState)=>void=()=>{};
export async function verifyOffline(){
 const worker=navigator.serviceWorker?.controller||registration?.active;
 if(!worker){notify({kind:'downloading',message:'Downloading app and lesson resources. Keep this tab open.'});return;}
 notify({kind:'checking',message:'Checking saved lesson resources on this device…'});
 try{
   const result=await new Promise<Verification>((resolve,reject)=>{
     const channel=new MessageChannel();
     const timer=setTimeout(()=>{channel.port1.close();reject(new Error('Verification timed out.'));},10000);
     channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data);};
     worker.postMessage({type:'VERIFY_OFFLINE'},[channel.port2]);
   });
   notify(interpretVerification(result));
 }catch{notify({kind:'error',message:'Offline verification was interrupted. Try checking again.'});}
}
export async function checkForUpdate(){
 if(!registration)throw new Error('Offline setup is not available yet.');
 await registration.update();
 await verifyOffline();
}
export async function repairOffline(){
 if(!navigator.onLine)throw new Error('Reconnect to repair the offline download. Existing available materials can still be used.');
 // Remove only this app’s service worker and its Workbox precache. Progress stays in IndexedDB.
 if(registration)await registration.unregister();
 for(const key of await caches.keys())if(key.includes('workbox-precache')&&key.endsWith(new URL('/',location.href).href))await caches.delete(key);
 location.reload();
}
export function applyUpdate(){
 if(registration?.waiting){updateRequested=true;registration.waiting.postMessage({type:'SKIP_WAITING'});}
 else location.reload();
}
export function startOffline(onStatus:typeof notify,onUpdate:(available:boolean)=>void){
 notify=onStatus;let disposed=false;
 const controllerChanged=()=>{
   if(updateRequested)location.reload();else void verifyOffline();
 };
 if(!('serviceWorker' in navigator)||!window.isSecureContext){onStatus({kind:'unsupported',message:'Offline installation requires HTTPS or localhost in a supported browser. Lessons remain available while connected.'});return ()=>{};}
 if(import.meta.env.DEV){onStatus({kind:'unsupported',message:'Development preview: offline installation is enabled in the production build.'});return ()=>{};}
 navigator.serviceWorker.addEventListener('controllerchange',controllerChanged);
 void navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(reg=>{
   if(disposed)return;
   registration=reg;onUpdate(Boolean(reg.waiting));
   const track=(worker:ServiceWorker|null)=>{
     if(!worker)return;
     if(!reg.active)onStatus({kind:'downloading',message:'Downloading app and lesson resources. Keep this tab open.'});
     worker.addEventListener('statechange',()=>{
       if(disposed)return;
       if(worker.state==='installed'&&reg.active)onUpdate(Boolean(reg.waiting));
       if(worker.state==='activated')void verifyOffline();
       if(worker.state==='redundant'&&!reg.active)onStatus({kind:'error',message:'The offline download did not complete. Reconnect and retry setup.'});
     });
   };
   reg.addEventListener('updatefound',()=>track(reg.installing));track(reg.installing);
   if(reg.active)void verifyOffline();
 }).catch(()=>{if(!disposed)onStatus({kind:'error',message:'Offline setup could not start. Check your connection and browser settings, then retry.'});});
 return ()=>{disposed=true;navigator.serviceWorker.removeEventListener('controllerchange',controllerChanged);};
}

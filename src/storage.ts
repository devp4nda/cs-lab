import {entries,entryIds,lessonIds,lessons} from './content';
export interface Attempt {lessonId:string;answer:number;correct:boolean;at:string}
export interface Progress {
 app:'cs-lab';schemaVersion:1;reviewed:string[];bookmarks:string[];attempts:Attempt[];
 preferences:{scale:number;reducedMotion:boolean;focus:boolean};lastLesson:string;migratedPrototype:boolean;updatedAt:string;
}
export function freshProgress(reducedMotion=false):Progress{return {app:'cs-lab',schemaVersion:1,reviewed:[],bookmarks:[],attempts:[],preferences:{scale:100,reducedMotion,focus:false},lastLesson:'objects',migratedPrototype:false,updatedAt:new Date().toISOString()};}
const record=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
export function validateProgress(value:unknown):Progress {
 if(!record(value)||value.app!=='cs-lab'||value.schemaVersion!==1)throw new Error('Choose a C/S Lab progress backup (version 1).');
 const ids=(v:unknown)=>{if(!Array.isArray(v)||v.length>lessons.length||v.some(id=>typeof id!=='string'||!lessonIds.has(id)))throw new Error('The backup contains an unknown lesson.');return [...new Set(v)] as string[];};
 const reviewed=ids(value.reviewed),bookmarks=ids(value.bookmarks);
 const p=value.preferences;
 if(!record(p)||![100,115,130,150].includes(p.scale as number)||typeof p.reducedMotion!=='boolean'||typeof p.focus!=='boolean')throw new Error('The backup preferences are invalid.');
 if(typeof value.lastLesson!=='string'||!entryIds.has(value.lastLesson)||!Array.isArray(value.attempts)||value.attempts.length>2000)throw new Error('The backup progress is invalid.');
 const attempts=value.attempts.map((a:unknown):Attempt=>{
   if(!record(a)||typeof a.lessonId!=='string'||!lessonIds.has(a.lessonId)||typeof a.answer!=='number'||!Number.isInteger(a.answer)||typeof a.at!=='string'||!Number.isFinite(Date.parse(a.at)))throw new Error('The backup contains an invalid practice attempt.');
   const lesson=lessons.find(l=>l.id===a.lessonId)!;
   if(a.answer<0||a.answer>=lesson.answers.length)throw new Error('The backup contains an invalid answer.');
   return {lessonId:a.lessonId,answer:a.answer,correct:a.answer===lesson.correct,at:a.at};
 });
 return {app:'cs-lab',schemaVersion:1,reviewed,bookmarks,attempts,preferences:{scale:p.scale as number,reducedMotion:p.reducedMotion,focus:p.focus},lastLesson:value.lastLesson,migratedPrototype:true,updatedAt:new Date().toISOString()};
}
export function importBackup(text:string){if(text.length>2*1024*1024)throw new Error('This backup is too large. Choose a C/S Lab progress export.');let parsed;try{parsed=JSON.parse(text);}catch{throw new Error('The selected file is not valid JSON.');}return validateProgress(parsed);}
let connection:Promise<IDBDatabase>|undefined;
function database(){
 if(!connection)connection=new Promise<IDBDatabase>((resolve,reject)=>{
   if(!globalThis.indexedDB){reject(new Error('Local storage is unavailable.'));return;}
   const request=indexedDB.open('cs-lab',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('settings');
   request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();connection=undefined;};resolve(db);};
   request.onerror=()=>reject(request.error);
   request.onblocked=()=>reject(new Error('Close other C/S Lab tabs and try again.'));
 });
 return connection;
}
export async function readProgress():Promise<Progress|null>{
 const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction('settings','readonly'),r=tx.objectStore('settings').get('progress');r.onsuccess=()=>{try{resolve(r.result?validateProgress(r.result):null);}catch(error){reject(error);}};r.onerror=()=>reject(r.error);});
}
let writes=Promise.resolve();
export function saveProgress(progress:Progress):Promise<void>{
 const snapshot=structuredClone(progress);
 const write=async()=>{const db=await database();await new Promise<void>((resolve,reject)=>{const tx=db.transaction('settings','readwrite');tx.objectStore('settings').put(snapshot,'progress');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Saving was interrupted.'));});};
 writes=writes.catch(()=>{}).then(write);return writes;
}
export function migrateLegacy(progress:Progress,legacy:string|null):Progress {
 if(progress.migratedPrototype)return progress;
 let old:unknown=[];try{old=JSON.parse(legacy||'[]');}catch{/* Ignore malformed legacy records. */}
 return {...progress,reviewed:[...new Set([...progress.reviewed,...(Array.isArray(old)?old.filter((id):id is string=>typeof id==='string'&&lessonIds.has(id)):[])])],migratedPrototype:true};
}
export function resolveEntry(hash:string,lastLesson:string){return entries.find(e=>e.id===hash.replace(/^#/,''))||entries.find(e=>e.id===lastLesson)||entries.find(e=>e.id==='objects')!;}

import {useEffect,useRef,useState} from 'react';
import {entries,lessons} from './content';
import {Modal,Navigation,LessonView,OutlineView} from './components';
import {freshProgress,readProgress,saveProgress,migrateLegacy,importBackup,resolveEntry,type Progress} from './storage';
import {startOffline,verifyOffline,checkForUpdate,repairOffline,applyUpdate,buildId,type OfflineState} from './pwa';
interface InstallPrompt extends Event {prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>}
type Dialog='help'|'device'|'reset'|'import'|null;
export default function App(){
 const systemMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const [progress,setProgress]=useState(()=>freshProgress(systemMotion)),data=useRef(progress);
 const [loaded,setLoaded]=useState(false),[storage,setStorage]=useState<'loading'|'saved'|'saving'|'memory'>('loading');
 const [entry,setEntry]=useState(()=>resolveEntry(location.hash,'objects'));
 const [menu,setMenu]=useState(false),[collapsed,setCollapsed]=useState(false),[dialog,setDialog]=useState<Dialog>(null);
 const [narrow,setNarrow]=useState(()=>matchMedia('(max-width: 760px)').matches);
 const [offline,setOffline]=useState<OfflineState>({kind:'starting',message:'Preparing offline setup…'}),[update,setUpdate]=useState(false);
 const [online,setOnline]=useState(navigator.onLine),[install,setInstall]=useState<InstallPrompt|null>(null);
 const [notice,setNotice]=useState(''),[incoming,setIncoming]=useState<Progress|null>(null),[backupError,setBackupError]=useState('');
 const fileInput=useRef<HTMLInputElement>(null),saveCount=useRef(0),lastSave=useRef<Promise<void>>(Promise.resolve());
 function persist(next:Progress){
   data.current=next;setProgress(next);setStorage('saving');const sequence=++saveCount.current;
   lastSave.current=saveProgress(next).then(()=>{if(sequence===saveCount.current)setStorage('saved');}).catch(()=>{if(sequence===saveCount.current)setStorage('memory');});
 }
 function change(updater:(p:Progress)=>Progress){persist({...updater(data.current),updatedAt:new Date().toISOString()});}
 useEffect(()=>{
   let alive=true;
   void (async()=>{
     let saved:Progress|null=null,failed=false;try{saved=await readProgress();}catch{failed=true;}
     let legacy:string|null=null;try{legacy=localStorage.getItem('objectlab-reviewed');}catch{/* Device storage may be blocked. */}
     const next=migrateLegacy(saved||freshProgress(systemMotion),legacy);
     if(!alive)return;
     data.current=next;setProgress(next);setEntry(resolveEntry(location.hash,next.lastLesson));setLoaded(true);
     if(failed)setStorage('memory');else persist(next);
   })();
   return ()=>{alive=false;};
 },[]);
 useEffect(()=>startOffline(setOffline,setUpdate),[]);
 useEffect(()=>{const query=matchMedia('(max-width: 760px)'),changed=()=>setNarrow(query.matches);query.addEventListener('change',changed);return ()=>query.removeEventListener('change',changed);},[]);
 useEffect(()=>{
   const network=()=>setOnline(navigator.onLine),prompt=(e:Event)=>{e.preventDefault();setInstall(e as InstallPrompt);},installed=()=>{setInstall(null);setNotice('C/S Lab installed. Check offline readiness before disconnecting.');};
   window.addEventListener('online',network);window.addEventListener('offline',network);window.addEventListener('beforeinstallprompt',prompt);window.addEventListener('appinstalled',installed);
   return ()=>{window.removeEventListener('online',network);window.removeEventListener('offline',network);window.removeEventListener('beforeinstallprompt',prompt);window.removeEventListener('appinstalled',installed);};
 },[]);
 useEffect(()=>{
   const navigate=()=>{setEntry(resolveEntry(location.hash,data.current.lastLesson));setMenu(false);window.scrollTo(0,0);setTimeout(()=>document.getElementById('lesson-title')?.focus({preventScroll:true}),0);};
   window.addEventListener('hashchange',navigate);return ()=>window.removeEventListener('hashchange',navigate);
 },[]);
 useEffect(()=>{
   if(!loaded)return;
   document.title=`${entry.label} · C/S Lab`;
   if(data.current.lastLesson!==entry.id)change(p=>({...p,lastLesson:entry.id}));
 },[loaded,entry.id]);
 useEffect(()=>{
   document.body.classList.toggle('focus-mode',progress.preferences.focus);
   document.body.classList.toggle('nav-open',menu);
   document.body.classList.toggle('nav-collapsed',collapsed);
   document.body.classList.toggle('reduce-motion',progress.preferences.reducedMotion);
   document.documentElement.style.setProperty('--lesson-scale',String(progress.preferences.scale/100));
 },[progress.preferences,menu,collapsed]);
 useEffect(()=>{
   const key=(e:KeyboardEvent)=>{const target=e.target as HTMLElement;if(e.key==='Escape'){setMenu(false);if(!document.querySelector('dialog[open]'))change(p=>({...p,preferences:{...p.preferences,focus:false}}));}if(e.altKey&&e.key.toLowerCase()==='f'&&!['INPUT','TEXTAREA','SELECT'].includes(target.tagName)){e.preventDefault();change(p=>({...p,preferences:{...p.preferences,focus:!p.preferences.focus}}));}};
   document.addEventListener('keydown',key);return ()=>document.removeEventListener('keydown',key);
 },[]);
 const lesson=lessons.find(l=>l.id===entry.lessonId);
 function toggle(field:'reviewed'|'bookmarks',id:string){change(p=>({...p,[field]:p[field].includes(id)?p[field].filter(v=>v!==id):[...p[field],id]}));}
 function exportProgress(){const blob=new Blob([JSON.stringify(data.current,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`CS-Lab-progress-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice('Progress backup exported. Keep it somewhere you can find later.');}
 async function chooseBackup(file:File|undefined){setBackupError('');if(!file)return;try{if(file.size>2*1024*1024)throw new Error('Choose a progress backup smaller than 2 MB.');setIncoming(importBackup(await file.text()));setDialog('import');}catch(error){setBackupError((error as Error).message);}finally{if(fileInput.current)fileInput.current.value='';}}
 async function run(task:()=>Promise<unknown>,message?:string){try{await task();if(message)setNotice(message);}catch(error){setNotice((error as Error).message);}}
 async function updateApp(){await lastSave.current;try{await saveProgress(data.current);}catch{setStorage('memory');setNotice('Export your progress backup before reloading because device storage is unavailable.');setDialog('device');return;}applyUpdate();}
 if(!loaded)return <div className="loading-screen"><h1>C/S Lab</h1><p>Opening your instructional materials…</p></div>;
 return <><a className="skip-link" href="#lesson-title" onClick={e=>{e.preventDefault();document.getElementById('lesson-title')?.focus();}}>Skip to lesson</a>
 <aside className="sidebar" aria-label="Course navigation"><button className="sidebar-close icon-button" aria-label="Close topic navigation" onClick={()=>setMenu(false)}>×</button><a className="brand" href="#objects"><span className="brand-mark" aria-hidden="true">C/</span><span>C/S <span className="brand-light">Lab</span><small>THE C# LEARNING STUDIO</small></span></a><div className="course-label"><span className="course-chip">CS 26/L</span><span>Weeks 1–3 · Release 1</span></div><Navigation entry={entry} reviewed={progress.reviewed} bookmarks={progress.bookmarks} onClose={()=>setMenu(false)}/><div className="sidebar-bottom"><div className="progress-label"><span>Topics reviewed</span><strong>{progress.reviewed.length} / 11</strong></div><div className="progress-track"><div style={{width:`${progress.reviewed.length/11*100}%`}}/></div><p>11 lessons · 34 upcoming topics</p><p className="local-progress-note">Personal review, not assessed mastery.</p><button className="device-button" onClick={()=>setDialog('device')}>Device & offline settings →</button></div></aside>
 <div className="page-shell"><header className="topbar"><button className="icon-button nav-toggle" onClick={()=>{if(narrow)setMenu(v=>!v);else setCollapsed(v=>!v);}} aria-label="Toggle topic navigation" aria-expanded={!progress.preferences.focus&&(narrow?menu:!collapsed)}>☰</button><div className="breadcrumb">{entry.week.title}<span>/</span><strong>{entry.group.title}</strong></div><div className="top-actions"><button className="text-button" onClick={()=>setDialog('help')}>Help</button><button className="outline-button" onClick={()=>change(p=>({...p,preferences:{...p.preferences,focus:!p.preferences.focus}}))} aria-pressed={progress.preferences.focus}>{progress.preferences.focus?'Exit focus':'Focus view'}</button></div></header>
 <div className="classroom-toolbar" aria-label="Presentation controls"><div className="text-controls"><label htmlFor="text-size">Lesson size</label><select id="text-size" value={progress.preferences.scale} onChange={e=>change(p=>({...p,preferences:{...p.preferences,scale:Number(e.target.value)}}))}>{[100,115,130,150].map(n=><option key={n} value={n}>{n}%</option>)}</select></div><button className={`offline-pill ${offline.kind==='ready'?'is-ready':''}`} onClick={()=>setDialog('device')}><span aria-hidden="true">{offline.kind==='ready'?'✓':'○'}</span>{offline.kind==='ready'?'Ready offline':'Offline setup'}</button><span className="connection-label">{online?'Connected':'No internet connection'}</span></div>
 {storage==='memory'&&<div className="system-message warning" role="alert">Progress is held for this session only because device storage is unavailable. Export a backup before closing. <button onClick={exportProgress}>Export progress</button></div>}
 {update&&<div className="system-message update" role="status">A new version is available. Your current lesson will stay open.<button onClick={()=>void run(updateApp)}>Update & reload</button></div>}
 {offline.kind==='missing'&&<div className="system-message warning" role="alert">{offline.message}<button onClick={()=>setDialog('device')}>Offline settings</button></div>}
 {notice&&<div className="system-message" role="status">{notice}<button aria-label="Dismiss notification" onClick={()=>setNotice('')}>×</button></div>}
 <main id="main-content">{lesson?<LessonView key={lesson.id} lesson={lesson} entry={entry} reviewed={progress.reviewed.includes(lesson.id)} bookmarked={progress.bookmarks.includes(lesson.id)} reducedMotion={progress.preferences.reducedMotion} onReview={()=>toggle('reviewed',lesson.id)} onBookmark={()=>toggle('bookmarks',lesson.id)} onAttempt={answer=>change(p=>({...p,attempts:[...p.attempts,{lessonId:lesson.id,answer,correct:answer===lesson.correct,at:new Date().toISOString()}].slice(-2000)}))}/>:<OutlineView key={entry.id} entry={entry}/>}</main>
 <footer className="site-footer"><span>C/S LAB · C# SOFTWARE DEVELOPMENT FUNDAMENTALS</span><span>{storage==='saved'?'Progress saved on this device':storage==='saving'?'Saving progress…':'Session progress only'}</span></footer></div>
 <input type="file" accept="application/json,.json" ref={fileInput} hidden onChange={e=>void chooseBackup(e.target.files?.[0])}/>
 {dialog==='help'&&<Modal title="Present. Predict. Explain." onClose={()=>setDialog(null)}><p>Choose a week, main topic, and subtopic. Filled dots identify the 11 available lessons; hollow dots identify upcoming content.</p><ol><li>Invite a prediction before running an activity.</li><li>Use the controls to reveal a result and follow the highlighted C#.</li><li>Ask learners to explain what changed and why.</li></ol><p><strong>For projection:</strong> use Focus view (Alt + F), adjust Lesson size, and press Escape to exit focus. Activity controls work with a keyboard.</p><p><strong>Offline:</strong> open Device & offline settings and wait for “Weeks 1–3 ready for offline use” before disconnecting. Installation is optional.</p><p>These activities are guided simulations, not a C# compiler. Review marks and practice attempts are personal learning aids, not assessed mastery.</p><button className="primary-button" onClick={()=>setDialog(null)}>Continue exploring</button></Modal>}
 {dialog==='device'&&<Modal title="This device" onClose={()=>setDialog(null)}><section className="settings-section"><h3>Offline materials</h3><p className={`offline-detail ${offline.kind==='ready'?'ready':''}`} role="status">{offline.message}</p>{offline.total&&<p>{offline.total} app resources checked · 11 lessons and the course outline.</p>}<div className="settings-actions"><button className="secondary-button" onClick={()=>void verifyOffline()}>Check saved files</button><button className="secondary-button" onClick={()=>void run(checkForUpdate,'Update check finished. Any new release will be offered separately.')} disabled={!online}>Check for updates</button>{['missing','error'].includes(offline.kind)&&<button className="secondary-button" disabled={!online} onClick={()=>void run(repairOffline)}>Repair offline download</button>}</div><p className="settings-note">Internet is needed for the first download, repairs, and updates. Cached lessons work without it. External reference links require internet.</p>{install?<button className="primary-button" onClick={()=>void run(async()=>{await install.prompt();await install.userChoice;setInstall(null);})}>Install C/S Lab</button>:<p className="settings-note">To install, use your browser’s Install app or Add to Home Screen option when available. You can also keep using the browser.</p>}{offline.kind==='different'&&<button className="primary-button" onClick={()=>void run(async()=>{await lastSave.current;location.reload();})}>Reload current version</button>}</section>
 <section className="settings-section"><h3>Presentation</h3><label className="settings-check"><input type="checkbox" checked={progress.preferences.reducedMotion} onChange={e=>change(p=>({...p,preferences:{...p.preferences,reducedMotion:e.target.checked}}))}/> Reduce motion</label><p className="settings-note">Focus view hides navigation. Lesson size changes text and code. Escape exits focus.</p></section>
 <section className="settings-section"><h3>Your learning record</h3><p>{progress.reviewed.length} reviewed · {progress.bookmarks.length} bookmarks · {progress.attempts.length} practice attempts</p><p className="settings-note">{storage==='saved'?'Saved in this browser profile.':'Storage is currently unavailable or saving.'} Records stay on this device. Clearing browser data can remove them; keep a backup.</p>{progress.bookmarks.length>0&&<div className="bookmark-list">{progress.bookmarks.map(id=><a href={`#${id}`} key={id} onClick={()=>setDialog(null)}>{lessons.find(l=>l.id===id)?.short||id} →</a>)}</div>}<div className="settings-actions"><button className="secondary-button" onClick={exportProgress}>Export progress</button><button className="secondary-button" onClick={()=>fileInput.current?.click()}>Import progress</button><button className="danger-button" onClick={()=>setDialog('reset')}>Reset progress…</button></div>{backupError&&<p className="backup-error" role="alert">{backupError}</p>}</section><p className="settings-note">C/S Lab 1.0 · Content: Weeks 1–3<br/>Build {buildId}</p></Modal>}
 {dialog==='reset'&&<Modal title="Reset progress on this device?" onClose={()=>setDialog('device')}><p>This clears reviewed lessons, bookmarks, and practice attempts and restores presentation preferences. Downloaded lessons remain available.</p><p>You can export a backup first.</p><div className="settings-actions"><button className="secondary-button" onClick={exportProgress}>Export backup</button><button className="danger-button" onClick={()=>{persist({...freshProgress(systemMotion),migratedPrototype:true});location.hash='objects';setDialog('device');setNotice('Local progress reset. Downloaded lessons were kept.');}}>Reset this device’s progress</button><button className="secondary-button" onClick={()=>setDialog('device')}>Cancel</button></div></Modal>}
 {dialog==='import'&&incoming&&<Modal title="Restore this progress backup?" onClose={()=>{setIncoming(null);setDialog('device');}}><p>The backup contains {incoming.reviewed.length} reviewed lessons, {incoming.bookmarks.length} bookmarks, and {incoming.attempts.length} practice attempts.</p><p>Restoring replaces the current device’s learning record and presentation preferences. Export the current record first if you want to keep it.</p><div className="settings-actions"><button className="secondary-button" onClick={exportProgress}>Export current record</button><button className="primary-button" onClick={()=>{persist(incoming);location.hash=incoming.lastLesson;setIncoming(null);setDialog('device');setNotice('Progress backup restored on this device.');}}>Replace with backup</button><button className="secondary-button" onClick={()=>{setIncoming(null);setDialog('device');}}>Cancel</button></div></Modal>}
 </>;
}

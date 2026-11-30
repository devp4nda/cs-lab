import {readFile,writeFile,mkdir,copyFile,access} from 'node:fs/promises';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
let archived=false;try{await access(new URL('prototype/index.html',root));archived=true;}catch{}
if(archived)throw new Error('The original prototype is already preserved. Do not run extraction again.');
for(const dir of ['prototype','src/content','src/activities','public','tests'])await mkdir(new URL(dir+'/',root),{recursive:true});
for(const name of ['index.html','styles.css','lessons.js','design-lessons.js','design-lab.js','curriculum.js','app.js'])await copyFile(new URL('dist/'+name,root),new URL('prototype/'+name,root));
const context=vm.createContext({window:{}});
for(const name of ['lessons.js','design-lessons.js','curriculum.js'])vm.runInContext(await readFile(new URL('prototype/'+name,root),'utf8'),context);
for(const [key,name] of [['LESSONS','lessons'],['CURRICULUM','curriculum'],['DESIGN_CONTENT','design-content']])await writeFile(new URL(`src/content/${name}.json`,root),JSON.stringify(context.window[key],null,2)+'\n');
let design=await readFile(new URL('prototype/design-lab.js',root),'utf8');
design=design.replace('(() => {','import C from "../content/design-content.json";\nconst designLab = (() => {').replace('  const C=window.DESIGN_CONTENT;','').replace('window.DESIGN_LAB=','return ');
await writeFile(new URL('src/activities/design.js',root),design+'\nexport default designLab;\n');
const old=await readFile(new URL('prototype/app.js',root),'utf8');
let functions=old.slice(old.indexOf('  function button('),old.indexOf('  function renderDemo()')).replaceAll('window.DESIGN_LAB','designLab');
await writeFile(new URL('src/activities/models.js',root),`import designLab from './design.js';
export function createModel(current,state){
${functions}
const views={procedural:proceduralView,objects:objectsView,encapsulation:encapsulationView,inheritance:inheritanceView,polymorphism:polymorphismView,advantages:advantagesView,comparison:comparisonView};
return {html:designLab.supports(current.demo)?designLab.view(current.demo,state.design):views[current.demo](),details:modelDetails()};
}
`);
await copyFile(new URL('prototype/styles.css',root),new URL('src/styles.css',root));
console.log('Prototype preserved; 11 lessons and activity views extracted.');

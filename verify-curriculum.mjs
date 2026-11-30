import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const lessons=JSON.parse(await readFile(new URL('./src/content/lessons.json',import.meta.url),'utf8'));
const curriculum=JSON.parse(await readFile(new URL('./src/content/curriculum.json',import.meta.url),'utf8'));
const entries=[];
const allIds=new Set();
function visit(topics,week,group){
  for(const topic of topics){
    assert(!allIds.has(topic.id),`Duplicate route: ${topic.id}`);
    assert.match(topic.id,/^[a-z][a-z0-9-]*$/);
    allIds.add(topic.id);
    entries.push({...topic,week:week.id,group:group.id});
    assert(topic.label,`Missing label: ${topic.id}`);
    if(topic.lessonId)assert(lessons.some(lesson=>lesson.id===topic.lessonId),`Missing lesson: ${topic.lessonId}`);
    else assert(topic.description,`Outline needs a description: ${topic.id}`);
    if(topic.children)visit(topic.children,week,group);
  }
}
for(const week of curriculum)for(const group of week.groups)visit(group.topics,week,group);
assert.equal(curriculum.length,4);
assert.equal(curriculum.reduce((sum,week)=>sum+week.groups.length,0),8);
assert.equal(entries.length,45);
assert.deepEqual(Array.from(curriculum,week=>entries.filter(entry=>entry.week===week.id).length),[11,9,13,12]);
for(const lesson of lessons){
  const mapped=entries.filter(entry=>entry.lessonId===lesson.id);
  assert.equal(mapped.length,1,`Existing lesson must have exactly one route: ${lesson.id}`);
  assert.equal(mapped[0].week,'weeks-1-3');
  assert.equal(mapped[0].group, ['object-modeling','modeling-principles','uml-class-diagram','design-class-hierarchies'].includes(lesson.id)?'object-oriented-design':'oop-concepts');
}
assert.equal(lessons.length,11);
assert.equal(entries.filter(entry=>!entry.lessonId).length,34);
for(const id of ['base-keywords','type-checks','interface-implementation','namespace-definition','compiled-assemblies','assembly-distribution','application-publishing']){
  const entry=entries.find(item=>item.id===id);
  assert(entry?.syllabusLabel&&entry.adaptation,`C# mapping must retain syllabus wording: ${id}`);
}
const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
assert(html.includes('/src/main.tsx'),'Load the React application entrypoint');
console.log('Curriculum verified: 45 subtopics; 11 available lessons (7 OOP Concepts + 4 Object-Oriented Design); 34 outlines.');

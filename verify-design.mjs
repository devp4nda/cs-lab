import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const context=vm.createContext({window:{}});
for(const file of ['lessons.js','design-lessons.js','design-lab.js'])vm.runInContext(await readFile(new URL(`./prototype/${file}`,import.meta.url),'utf8'),context);
const lab=context.window.DESIGN_LAB;
const act=(s,key)=>lab.act(`design-${key}`,s);
for(const demo of ['design-modeling','design-hierarchy']){
  const s=lab.initialState();act(s,'mode-state');
  act(s,'borrow');assert.match(lab.details(demo,s).output,/Borrow\(\): True/);
  act(s,'borrow');assert.match(lab.details(demo,s).output,/Borrow\(\): False/);
  act(s,'return');assert.match(lab.details(demo,s).output,/Availability: True/);
  if(demo==='design-hierarchy'){assert.match(lab.details(demo,s).code,/laptop.ReturnItem\(\)/);assert.match(lab.details(demo,s).output,/projector availability: True/);}
  act(s,'borrow');assert.equal(s.borrowResult,true);
}
const model=lab.initialState();act(model,'term-ItemCode');act(model,'role-class');assert.equal(lab.details('design-modeling',model).error,true);assert.equal(model.classified.ItemCode,undefined);act(model,'role-attribute');assert.equal(model.classified.ItemCode,'attribute');
const principles=lab.initialState();act(principles,'review-history');assert.equal(lab.details('design-principles',principles).error,true);act(principles,'full-model');assert.equal(lab.details('design-principles',principles).error,false);assert.match(lab.details('design-principles',principles).explanation,/must also be implemented/);
const uml=lab.initialState();act(uml,'umlmode-relations');act(uml,'uml-history');assert.match(lab.details('design-uml',uml).explanation,/At most one active loan is a separate rule/);
const hierarchy=lab.initialState();act(hierarchy,'candidate-Loan');act(hierarchy,'relation-inherit');assert.equal(lab.details('design-hierarchy',hierarchy).error,true);assert.equal(hierarchy.placed.Loan,undefined);act(hierarchy,'relation-associate');assert.equal(hierarchy.placed.Loan,true);act(hierarchy,'candidate-Laptop');act(hierarchy,'relation-inherit');assert.equal(hierarchy.placed.Laptop,true);
for(const lesson of context.window.LESSONS.filter(lesson=>lab.supports(lesson.demo))){
  assert(lesson.sections.length>=3&&lesson.walkthrough.length>=2,`${lesson.id}: substantive instructional content`);
  assert(lesson.correct>=0&&lesson.correct<lesson.answers.length);
  const s=lab.initialState(),details=lab.details(lesson.demo,s);
  for(const line of details.lines)assert(line>0&&line<=details.code.split('\n').length);
  assert.match(lab.view(lesson.demo,s),/data-action="reset"/);
}
console.log('Archived prototype design baseline verified. Run pnpm test for the migrated C/S Lab activity tests.');

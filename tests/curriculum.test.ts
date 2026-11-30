import {describe,it,expect} from 'vitest';
import {entries,lessons,curriculum} from '../src/content';
import {createModel} from '../src/activities/models.js';
import {initialActivity,transition} from '../src/activities/state';
describe('course and activity regression',()=>{
 it('preserves all 45 unique routes and the 11 Weeks 1–3 lessons',()=>{
   expect(entries).toHaveLength(45);expect(new Set(entries.map(e=>e.id)).size).toBe(45);expect(lessons).toHaveLength(11);
   expect(entries.filter(e=>!e.lessonId)).toHaveLength(34);expect(curriculum).toHaveLength(4);
   for(const l of lessons){const mapped=entries.filter(e=>e.lessonId===l.id);expect(mapped).toHaveLength(1);expect(mapped[0].week.id).toBe('weeks-1-3');expect(l.answers[l.correct]).toBeTruthy();}
 });
 it.each(lessons.map(l=>[l.id,l] as const))('%s has a usable visual, code, and bounded highlights',(_,l)=>{
   const model=createModel(l,initialActivity());expect(model.html).toContain('data-action');expect(model.details.code).toBeTruthy();
   for(const n of model.details.lines)expect(n>0&&n<=model.details.code.split('\n').length).toBe(true);
 });
 it('updates tank A independently and then tank B',()=>{let s=transition(initialActivity(),'add','objects');expect(s.tankA).toBe(20);expect(s.tankB).toBe(0);s=transition(s,'select-B','objects');s=transition(s,'add','objects');expect(s.tankA).toBe(20);expect(s.tankB).toBe(20);});
 it('supports procedural play, pause, back, and reset',()=>{let s=transition(initialActivity(),'play','procedural');s=transition(s,'tick','procedural');expect(s.stage).toBe(1);s=transition(s,'pause','procedural');expect(s.busy).toBe(false);s=transition(s,'back','procedural');expect(s.stage).toBe(0);for(let i=0;i<6;i++)s=transition(s,'step','procedural');expect(createModel(lessons[0],s).details.output).toBe('20');s=transition(s,'reset','procedural');expect(s.stage).toBe(0);});
 it('distinguishes private-access errors from rejected runtime inputs',()=>{const l=lessons.find(l=>l.id==='encapsulation')!;let s=transition(initialActivity(),'valid',l.demo);s=transition(s,'negative',l.demo);expect(s.level).toBe(20);expect(createModel(l,s).details.error).toBe(false);s=transition(s,'direct',l.demo);expect(createModel(l,s).details.error).toBe(true);});
 it('resolves inherited and polymorphic methods',()=>{for(const [id,action,expected] of [['inheritance','eat','Eating.'],['polymorphism','speak','Meow!']]){const l=lessons.find(l=>l.id===id)!;let s=initialActivity();if(id==='polymorphism')s=transition(s,'pet-Cat',id);s=transition(s,action,id);s=transition(s,'tick',id);expect(createModel(l,s).details.output).toBe(expected);}});
 it('changes shared behavior and preserves procedural/object result equality',()=>{const a=lessons.find(l=>l.id==='advantages')!,c=lessons.find(l=>l.id==='comparison')!;expect(createModel(a,transition(initialActivity(),'update','advantages')).details.output).toContain('Eating a meal.');const s=transition(transition(initialActivity(),'compare','comparison'),'tick','comparison');expect(createModel(c,s).details.output).toBe('Procedural level: 20 L\nObject level: 20 L');});
 it('corrects classifications, repeated borrowing, return, and independent state',()=>{
   const l=lessons.find(l=>l.id==='object-modeling')!;let s=initialActivity();for(const action of ['design-term-ItemCode','design-role-class'])s=transition(s,action,l.demo);expect(createModel(l,s).details.error).toBe(true);s=transition(s,'design-role-attribute',l.demo);expect(s.design.classified.ItemCode).toBe('attribute');
   for(const id of ['object-modeling','design-class-hierarchies']){const lesson=lessons.find(l=>l.id===id)!;let state=initialActivity();for(const action of ['design-mode-state','design-borrow','design-borrow'])state=transition(state,action,lesson.demo);expect(state.design.borrowResult).toBe(false);expect(createModel(lesson,state).details.output).toContain('False');state=transition(state,'design-return',lesson.demo);expect(state.design.available).toBe(true);if(id==='design-class-hierarchies')expect(createModel(lesson,state).details.output).toContain('projector availability: True');}
 });
 it('keeps historical multiplicity and active-loan restrictions distinct',()=>{const l=lessons.find(l=>l.id==='uml-class-diagram')!;let s=initialActivity();for(const a of ['design-umlmode-relations','design-uml-history'])s=transition(s,a,l.demo);expect(createModel(l,s).details.explanation).toContain('At most one active loan is a separate rule');});
 it('reveals missing relationships and rejects Loan as equipment specialization',()=>{const l=lessons.find(l=>l.id==='modeling-principles')!;let s=transition(initialActivity(),'design-review-history',l.demo);expect(createModel(l,s).details.error).toBe(true);s=transition(s,'design-full-model',l.demo);expect(createModel(l,s).details.error).toBe(false);const h=lessons.find(l=>l.id==='design-class-hierarchies')!;s=transition(initialActivity(),'design-candidate-Loan',h.demo);s=transition(s,'design-relation-inherit',h.demo);expect(createModel(h,s).details.error).toBe(true);s=transition(s,'design-relation-associate',h.demo);expect(createModel(h,s).details.error).toBe(false);});
});

import lessonData from './lessons.json';
import curriculumData from './curriculum.json';
export interface Section {title:string;body?:string[];table?:{headers:string[];rows:string[][]}}
export interface Lesson {
 id:string;short:string;title:string;subtitle:string;tag:string;intro:string;objectives:string[];
 heading:string;paragraphs:string[];example:string;labTitle:string;labHint:string;demo:string;code:string;
 conclusion:string;question:string;answers:string[];correct:number;feedback:string;reference:string[];
 sections?:Section[];walkthrough?:string[];completeCode?:string;expectedOutput?:string;practice?:string;outputCaption?:string;
}
export interface Topic {id:string;label:string;lessonId?:string;description?:string;syllabusLabel?:string;adaptation?:string;reference?:string[];children?:Topic[]}
export interface Group {id:string;title:string;syllabusTitle?:string;introLessonId?:string;topics:Topic[]}
export interface Week {id:string;title:string;description:string;groups:Group[]}
export interface Entry extends Topic {week:Week;group:Group;ancestors:string[]}
export const lessons=lessonData as Lesson[];
export const curriculum=curriculumData as Week[];
export const entries:Entry[]=[];
function collect(topics:Topic[],week:Week,group:Group,parents:string[]=[]){
 for(const topic of topics){entries.push({...topic,week,group,ancestors:[week.id,group.id,...parents]});if(topic.children)collect(topic.children,week,group,[...parents,topic.id]);}
}
for(const week of curriculum)for(const group of week.groups)collect(group.topics,week,group);
export const lessonIds=new Set(lessons.map(l=>l.id));
export const entryIds=new Set(entries.map(e=>e.id));

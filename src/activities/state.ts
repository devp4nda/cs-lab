import designLab from './design.js';
export function initialActivity(){return {tankA:0,tankB:0,selected:'A',stage:0,level:0,pet:'Dog',updated:false,busy:false,action:'',design:designLab.initialState()};}
export type ActivityState=ReturnType<typeof initialActivity>;
export function transition(previous:ActivityState,action:string,demo:string):ActivityState{
 if(action==='reset')return initialActivity();
 const s=structuredClone(previous);
 if(action==='pause'){s.busy=false;return s;}
 if(s.busy&&action!=='tick')return previous;
 if(action.startsWith('design-')){designLab.act(action,s.design);return s;}
 if(action.startsWith('select-')){s.selected=action.slice(-1);s.action='';}
 else if(action==='add'){if(s.selected==='A')s.tankA+=20;else s.tankB+=20;s.action='add';}
 else if(['valid','negative','direct'].includes(action)){s.action=action;if(action==='valid')s.level+=20;}
 else if(action==='step')s.stage=s.stage>=6?0:s.stage+1;
 else if(action==='back'){s.stage=Math.max(0,s.stage-1);s.busy=false;}
 else if(action==='play'){s.stage=s.stage>=6?0:s.stage;s.busy=true;}
 else if(['eat','bark'].includes(action)){s.action=action;s.stage=0;s.busy=true;}
 else if(action.startsWith('pet-')){s.pet=action.slice(4);s.stage=0;}
 else if(action==='speak'){s.stage=1;s.busy=true;}
 else if(action==='update')s.updated=true;
 else if(action==='compare'){s.action='compare';s.busy=true;}
 else if(action==='tick'){
   if(demo==='procedural'){s.stage=Math.min(6,s.stage+1);s.busy=s.stage<6;}
   else if(demo==='inheritance'){s.stage=1;s.busy=false;}
   else if(demo==='polymorphism'){s.stage=2;s.busy=false;}
   else if(demo==='comparison'){s.level+=20;s.busy=false;}
 }
 return s;
}

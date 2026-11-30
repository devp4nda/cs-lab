import designLab from './design.js';
export function createModel(current,state){
  function button(action, label, kind='secondary-button', disabled=false) { return `<button class="${kind}" data-action="${action}" ${disabled?'disabled':''}>${label}</button>`; }
  function controls(content) { return `<div class="demo-controls">${content}${button('reset','↺ Reset','reset-button')}</div>`; }
  function tank(name, level, selected=true, interactive=true) {
    const scale = Math.max(100, Math.ceil(Math.max(state.tankA,state.tankB,state.level)/100)*100);
    const inner = `<span class="tank-object-name"><span class="selection-dot"></span>${name==='single'?'tank':`tank${name}`}</span><span class="tank-vessel"><span class="tank-water" data-water="${name}" data-height="${level/scale*100}" style="height:0%"></span></span><span class="tank-value">${level}<small>L</small></span><span class="tank-field">waterLevel</span>`;
    return interactive ? `<button class="tank-option ${selected?'selected':''}" data-action="select-${name}" aria-pressed="${selected}" aria-label="Select tank ${name}, ${level} liters">${inner}</button>` : `<div class="tank-option selected">${inner}</div>`;
  }
  function proceduralView() {
    const stage = state.stage;
    const returned = stage >= 4 ? '20' : '—';
    return `<p class="demo-caption">Watch the value return to its caller.</p><div class="trace-stack"><div class="trace-node ${[0,1,5,6].includes(stage)?'active':''}"><span class="node-label">CALLER · MAIN()</span><span class="node-value">waterLevel = ${stage>=5?'20':'0'}</span></div><div class="trace-arrow">↓</div><div class="trace-node ${[2,3,4].includes(stage)?'active':''}"><span class="node-label">METHOD · ADDWATER()</span><span class="node-value">${stage>=2?'0 + 20':'Waiting for arguments'}</span><span class="node-sub">${stage>=3?'amount > 0 → true':'Receives copies of the integer values'}</span></div><div class="trace-node ${stage>=4?'active':''}"><span class="node-label">RETURNED RESULT</span><span class="node-value">${returned}</span></div></div><div class="step-counter">Step ${stage} of 6</div>${controls(button('play',state.busy?'Playing…':stage===6?'↻ Replay':'▶ Play example','primary-button',state.busy)+button('step',stage===6?'Start again':'Next step →','secondary-button',state.busy))}`;
  }
  function objectsView() {
    const scale = Math.max(100,Math.ceil(Math.max(state.tankA,state.tankB)/100)*100);
    return `<p class="demo-caption">Two instances. Independent state.</p><div class="tanks">${tank('A',state.tankA,state.selected==='A')}${tank('B',state.tankB,state.selected==='B')}</div><div class="scale-note">Visual scale: 0–${scale} L · select either tank</div>${controls(button('add',`+ Add 20 L to tank${state.selected}`,'primary-button'))}`;
  }
  function encapsulationView() {
    return `<p class="demo-caption">Public operations · private state</p><div class="single-tank">${tank('single',state.level,true,false)}<div class="private-field"><strong>Inside WaterTank</strong><code>private int<br>waterLevel</code><p>Outside code uses<br><code>AddWater(amount)</code>.</p></div></div>${controls(button('valid','+ Add 20 L','primary-button')+button('negative','Try −5 L')+button('direct','Try direct access','danger-button'))}`;
  }
  function inheritanceView() {
    return `<p class="demo-caption">Dog is an Animal.</p><div class="hierarchy"><div class="class-node ${state.action==='eat'&&state.stage?'active':''}"><header>Animal<small>BASE CLASS</small></header><div class="node-method">Eat()</div></div><div class="inherit-connector ${state.action==='eat'&&state.stage?'active':''}"><span>inherits from</span></div><div class="class-node ${state.action==='bark'&&state.stage?'active':''}"><header>Dog<small>DERIVED CLASS</small></header><div class="node-method">Bark()</div></div></div>${controls(button('eat','Ask dog to eat','primary-button',state.busy)+button('bark','Ask dog to bark','secondary-button',state.busy))}`;
  }
  function polymorphismView() {
    return `<p class="demo-caption">Declared type: Animal · actual object: ${state.pet}</p><div class="reference-label">Animal pet = new ${state.pet}();</div><div class="animal-choices">${['Dog','Cat'].map(p=>`<button class="animal-choice ${state.pet===p?'selected':''}" data-action="pet-${p}" aria-pressed="${state.pet===p}" ${state.busy?'disabled':''}><span class="animal-portrait" aria-hidden="true">${p==='Dog'?'🐕':'🐈'}</span><strong>${p}</strong><small>${p}.MakeSound()</small></button>`).join('')}</div><div class="call-path ${state.stage?'active':''}">↓</div><div class="sound-bubble ${state.stage===2?'result-pulse':'waiting'}">${state.stage===2?(state.pet==='Dog'?'“Woof!”':'“Meow!”'):state.stage===1?'Following the virtual call…':'What sound do you predict?'}</div>${controls(button('speak',state.busy?'Following the call…':'▶ Call pet.MakeSound()','primary-button',state.busy))}`;
  }
  function advantagesView() {
    const message=state.updated?'Eating a meal.':'Eating.';
    return `<p class="demo-caption">One method definition, used by two derived classes.</p><div class="shared-method"><small>SHARED BEHAVIOR · ANIMAL.EAT()</small>Console.WriteLine("${message}");</div><div class="branch-lines"></div><div class="dependent-objects"><div class="dependent-object ${state.updated?'result-pulse':''}"><strong>🐕 Dog</strong><span>${message}</span></div><div class="dependent-object ${state.updated?'result-pulse':''}"><strong>🐈 Cat</strong><span>${message}</span></div></div>${controls(button('update',state.updated?'✓ Shared method updated':'↗ Update shared method','primary-button',state.updated))}`;
  }
  function comparisonView() {
    return `<p class="demo-caption">Both versions begin at 0 liters.</p><div class="compare-grid"><div class="compare-lane ${state.busy?'active':''}"><h3>Procedural</h3><div class="owner-label">STATE MAINTAINED BY<br><strong>Main()</strong></div><div class="compare-value">${state.level}<small> L</small></div><div class="compare-call">waterLevel =<br>AddWater(waterLevel, 20);</div></div><div class="compare-lane ${state.action==='compare'&&!state.busy?'active':''}"><h3>Object-oriented</h3><div class="owner-label">STATE MAINTAINED BY<br><strong>tank object</strong></div><div class="compare-value">${state.level}<small> L</small></div><div class="compare-call">tank.AddWater(20);<br>&nbsp;</div></div></div>${controls(button('compare',state.busy?'Following the update…':'+ Add 20 L to both','primary-button',state.busy))}`;
  }
  function modelDetails() {
    if(designLab.supports(current.demo))return designLab.details(current.demo,state.design);
    let code=current.code, lines=[], output='Waiting for an action…', explanation='', error=false;
    switch(current.demo) {
      case 'procedural': {
        lines=[[12],[13],[1],[3],[5],[13],[14]][state.stage];
        explanation=['Main starts with waterLevel = 0. Predict the value after adding 20.', 'Main calls AddWater with the values 0 and 20. The stored level is still 0.', 'The parameters receive copies: currentLevel = 0 and amount = 20.', '20 > 0 is true, so the method enters the addition branch.', 'The method returns 0 + 20 = 20. Main has not stored that result yet.', 'The assignment in Main stores the returned 20 in waterLevel.', 'Console.WriteLine reads the updated variable and displays 20.'][state.stage];
        if(state.stage===6)output='20'; break;
      }
      case 'objects':
        code=code.replace('tankA.AddWater(20);',`tank${state.selected}.AddWater(20);`);
        lines=state.action==='add'?[7,8,19]:[17,18];
        explanation=state.action==='add'?`tank${state.selected} received 20 L. Its instance field changed; the other object’s field did not.`:`tank${state.selected} is selected. Predict which field will change when you add water.`;
        if(state.action==='add') output=`tankA.GetWaterLevel(): ${state.tankA}\ntankB.GetWaterLevel(): ${state.tankB}`;
        break;
      case 'encapsulation':
        if(state.action==='valid'){lines=[7,8,13];output=`Water level: ${state.level} L`;explanation='20 is positive. The public method accepts it and updates the private field.';}
        else if(state.action==='negative'){lines=[7,14];output=`Water level unchanged: ${state.level} L`;explanation='The method call is valid, but −5 > 0 is false. The running method leaves the field unchanged.';}
        else if(state.action==='direct'){lines=[3,16];error=true;output='Compilation error: private field is inaccessible from Program.';explanation='This direct access would be rejected before execution. The private field cannot be assigned from Program.';}
        else{lines=[3,5];explanation='Try each action. A private access violation and a rejected negative amount happen at different stages.';}
        break;
      case 'inheritance':
        if(state.action){lines=state.stage?(state.action==='eat'?[3,5,18]:[11,13,19]):[state.action==='eat'?18:19];output=state.stage?(state.action==='eat'?'Eating.':'Woof!'):'Tracing the call…';explanation=state.stage?(state.action==='eat'?'Eat() is defined in Animal. The Dog object uses this inherited public method.':'Bark() is defined in Dog. This behavior is specific to the derived class.'):'Follow the call from the Dog object to the class that defines the method.';}
        else{lines=[9];explanation='The colon in Dog : Animal expresses inheritance. Choose a behavior to locate its definition.';}
        break;
      case 'polymorphism':
        code=code.replace('new Dog();',`new ${state.pet}();`);
        lines=state.stage===2?(state.pet==='Dog'?[8,9,18]:[13,14,18]):state.stage===1?[3,18]:[17];
        output=state.stage===2?(state.pet==='Dog'?'Woof!':'Meow!'):'Waiting for MakeSound()…';
        explanation=state.stage===2?`The reference is Animal, but the object is ${state.pet}. Its override of MakeSound() runs.`:state.stage===1?'The caller requests the virtual MakeSound() operation. Follow the actual object to its override.':`pet refers to a ${state.pet} object. The call stays pet.MakeSound(); predict which override will run.`;
        break;
      case 'advantages':
        if(state.updated)code=code.replace('"Eating."','"Eating a meal."');
        lines=state.updated?[5,12,13]:[3];output=state.updated?'Dog: Eating a meal.\nCat: Eating a meal.':'Dog: Eating.\nCat: Eating.';
        explanation=state.updated?'One edit to Animal.Eat() changes both inherited results. The objects remain separate; they reuse behavior.':'Both derived classes use Animal.Eat(). Predict the effect of changing that one implementation.';
        break;
      case 'comparison':
        lines=state.busy?[3]:state.action==='compare'?[3,7]:[2,6];
        output=state.action==='compare'&&!state.busy?`Procedural level: ${state.level} L\nObject level: ${state.level} L`:'Waiting for an addition…';
        explanation=state.busy?'Procedural: the caller must store the returned result. OOP: the operation updates the object’s own field.':state.action==='compare'?'The numeric results match. Main maintains one value; the tank object maintains the other.':'Predict the results. Both versions perform an addition; compare who maintains the state.';
        break;
    }
    return {code,lines,output,explanation,error};
  }

const views={procedural:proceduralView,objects:objectsView,encapsulation:encapsulationView,inheritance:inheritanceView,polymorphism:polymorphismView,advantages:advantagesView,comparison:comparisonView};
return {html:designLab.supports(current.demo)?designLab.view(current.demo,state.design):views[current.demo](),details:modelDetails()};
}

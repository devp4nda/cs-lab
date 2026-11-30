(() => {
  'use strict';
  const lessons = window.LESSONS;
  const curriculum = window.CURRICULUM;
  const entries = [];
  function collectTopics(topics, week, group, parents=[]) {
    topics.forEach(topic=>{
      entries.push({...topic,week,group,ancestors:[week.id,group.id,...parents]});
      if(topic.children)collectTopics(topic.children,week,group,[...parents,topic.id]);
    });
  }
  curriculum.forEach(week=>week.groups.forEach(group=>collectTopics(group.topics,week,group)));
  const expandedSections = new Set();
  let selectedEntry;
  const $ = (selector) => document.querySelector(selector);
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let reviewed;
  try { reviewed = new Set(JSON.parse(localStorage.getItem('objectlab-reviewed') || '[]').filter(id => lessons.some(l => l.id === id))); }
  catch { reviewed = new Set(); }
  let current;
  let state;
  let timers = [];
  let generation = 0;
  function clearTimers() { timers.forEach(clearTimeout); timers = []; generation += 1; }
  function later(callback, delay) {
    const version = generation;
    timers.push(setTimeout(() => { if (version === generation) callback(); }, reducedMotion ? Math.min(delay, 70) : delay));
  }
  function initialState() { return {tankA:0, tankB:0, selected:'A', stage:0, level:0, pet:'Dog', updated:false, busy:false, action:'', quizSelection:null,design:window.DESIGN_LAB.initialState()}; }
  function syntaxHighlight(line) {
    return (line.match(/\/\/.*|"(?:[^"\\]|\\.)*"|\b(?:class|private|public|static|int|void|if|return|new|virtual|override)\b|\b\d+\b|[^"/\w]+|\w+|./g) || []).map(token => {
      let type = '';
      if (token.startsWith('//')) type = 'comment';
      else if (token.startsWith('"')) type = 'string';
      else if (/^(class|private|public|static|int|void|if|return|new|virtual|override)$/.test(token)) type = 'keyword';
      else if (/^\d+$/.test(token)) type = 'number';
      return type ? `<span class="token-${type}">${escapeHTML(token)}</span>` : escapeHTML(token);
    }).join('');
  }
  function renderNavigation(reveal=false) {
    const nav=$('#topic-nav');
    const previousScroll=nav.scrollTop;
    const countTopics=topics=>topics.reduce((count,topic)=>count+1+(topic.children?countTopics(topic.children):0),0);
    const link=(topic,index,label=topic.label)=>{
      const active=selectedEntry?.id===topic.id;
      const ready=lessons.some(lesson=>lesson.id===topic.lessonId);
      const status=reviewed.has(topic.lessonId)?'Reviewed lesson':ready?'Interactive lesson available':'Lesson content not yet added';
      return `<a class="topic-link ${active?'active':''} ${ready?'lesson-ready':'outline-link'}" href="#${topic.id}" aria-label="${escapeHTML(label)}" title="${escapeHTML(status)}" ${active?'aria-current="page"':''}><span class="topic-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><span class="topic-link-label">${escapeHTML(label)}</span><span class="nav-status ${ready?'ready':''} ${reviewed.has(topic.lessonId)?'is-reviewed':''}" aria-hidden="true">${reviewed.has(topic.lessonId)?'✓':''}</span></a>`;
    };
    const topicList=topics=>topics.map((topic,index)=>topic.children?`<details class="nav-cluster" data-section="${topic.id}" ${expandedSections.has(topic.id)?'open':''}><summary><span class="disclosure-arrow" aria-hidden="true">›</span><span>${escapeHTML(topic.label)}</span></summary><div class="cluster-links">${link(topic,index,'Topic overview')}${topicList(topic.children)}</div></details>`:link(topic,index)).join('');
    nav.innerHTML=curriculum.map(week=>`<details class="nav-week ${selectedEntry?.week.id===week.id?'contains-active':''}" data-section="${week.id}" ${expandedSections.has(week.id)?'open':''}><summary><span class="week-marker" aria-hidden="true"></span><span><strong>${week.title}</strong><small>${escapeHTML(week.description)}</small></span><span class="disclosure-arrow" aria-hidden="true">›</span></summary><div class="week-groups">${week.groups.map(group=>`<details class="nav-group ${selectedEntry?.group.id===group.id?'contains-active':''}" data-section="${group.id}" ${expandedSections.has(group.id)?'open':''}><summary><span class="disclosure-arrow" aria-hidden="true">›</span><span>${escapeHTML(group.title)}</span><span class="group-count" aria-hidden="true">${countTopics(group.topics)}</span></summary><div class="topic-list">${topicList(group.topics)}</div></details>`).join('')}</div></details>`).join('');
    nav.scrollTop=previousScroll;
    if(reveal){
      const active=nav.querySelector('[aria-current="page"]');
      if(active){const parentBox=nav.getBoundingClientRect(),box=active.getBoundingClientRect();if(box.top<parentBox.top||box.bottom>parentBox.bottom)nav.scrollTop+=box.top-parentBox.top-parentBox.height/2;}
    }
    $('#progress-count').textContent = `${reviewed.size} / ${lessons.length}`;
    $('#progress-fill').style.width = `${reviewed.size / lessons.length * 100}%`;
    $('#coverage-note').textContent=`${lessons.length} interactive lessons · ${entries.length-lessons.length} outline topics`;
  }
  function renderOutline() {
    const entry=selectedEntry;
    const related=entries.filter(item=>item.group.id===entry.group.id&&item.id!==entry.id);
    const next=entries[(entries.indexOf(entry)+1)%entries.length];
    const reference=entry.reference||['C# language overview','https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/'];
    $('#main-content').innerHTML=`<section class="lesson-header"><span class="eyebrow">${entry.week.title.toUpperCase()} · ${escapeHTML(entry.group.title.toUpperCase())}</span><div class="lesson-heading-row"><h1 id="lesson-title" tabindex="-1">${escapeHTML(entry.label)}</h1><span class="outline-badge">Lesson outline</span></div><p class="lesson-intro">${escapeHTML(entry.description)}</p></section>
      <section class="outline-placement" aria-labelledby="placement-heading"><h2 class="small-heading" id="placement-heading">SYLLABUS PLACEMENT</h2><dl><div><dt>Schedule</dt><dd>${entry.week.title}</dd></div><div><dt>Main topic</dt><dd>${escapeHTML(entry.group.title)}</dd></div><div><dt>Syllabus wording</dt><dd>${escapeHTML(entry.syllabusLabel||entry.label)}</dd></div>${entry.group.syllabusTitle?`<div><dt>Syllabus main topic</dt><dd>${escapeHTML(entry.group.syllabusTitle)}</dd></div>`:''}</dl></section>
      ${entry.adaptation?`<section class="language-adaptation" aria-labelledby="adaptation-heading"><div class="section-kicker">TEACHING THIS IN C#</div><h2 id="adaptation-heading">C# terminology</h2><p>${escapeHTML(entry.adaptation)}</p></section>`:''}
      <section class="content-pending" aria-labelledby="pending-heading"><span class="pending-icon" aria-hidden="true">◌</span><div><h2 id="pending-heading">Lesson content not yet added</h2><p>This subtopic is part of the course outline. Its detailed discussion, examples, and activities are still to be developed.</p>${entry.group.introLessonId?`<a class="outline-intro-link" href="#${entry.group.introLessonId}">Explore the ${escapeHTML(entry.group.title.toLowerCase())} introduction <span aria-hidden="true">→</span></a>`:''}</div></section>
      <section class="related-topics" aria-labelledby="related-heading"><div class="section-kicker">IN THIS MAIN TOPIC</div><h2 id="related-heading">Continue exploring ${escapeHTML(entry.group.title.toLowerCase())}</h2><div class="related-topic-list">${related.map(item=>`<a href="#${item.id}"><span>${escapeHTML(item.label)}</span><span aria-hidden="true">→</span></a>`).join('')}</div></section>
      <div class="lesson-bottom outline-bottom"><span>${entry.week.title} · ${escapeHTML(entry.group.title)}</span><a class="next-button" href="#${next.id}">Next: ${escapeHTML(next.label)} <span aria-hidden="true">→</span></a></div>
      <a class="reference-link" href="${reference[1]}" target="_blank" rel="noopener noreferrer">Further reading: Microsoft Learn · ${escapeHTML(reference[0])} ↗ <span>(internet needed)</span></a>`;
  }
  function lessonSections(sections=[]) {
    return sections.map(section=>`<section class="lesson-detail"><h3>${escapeHTML(section.title)}</h3>${section.table?`<div class="lesson-table-wrap"><table class="lesson-table"><thead><tr>${section.table.headers.map(label=>`<th scope="col">${escapeHTML(label)}</th>`).join('')}</tr></thead><tbody>${section.table.rows.map(row=>`<tr>${row.map(cell=>`<td>${escapeHTML(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}${(section.body||[]).map(p=>`<p>${escapeHTML(p)}</p>`).join('')}</section>`).join('');
  }
  function navigate() {
    clearTimers();
    const target = location.hash.slice(1);
    selectedEntry=entries.find(entry=>entry.id===target)||entries.find(entry=>entry.id==='objects');
    current = lessons.find(lesson => lesson.id === selectedEntry.lessonId) || null;
    selectedEntry.ancestors.forEach(id=>expandedSections.add(id));
    state = initialState();
    renderNavigation(true);
    document.title = `${selectedEntry.label} · Object Lab`;
    $('.breadcrumb').innerHTML=`${selectedEntry.week.title}<span>/</span><strong>${escapeHTML(selectedEntry.group.title)}</strong>`;
    $('.breadcrumb').title=`Software Development Fundamentals / ${selectedEntry.week.title} / ${selectedEntry.group.title}`;
    document.body.classList.remove('nav-open');
    $('#menu-toggle').setAttribute('aria-expanded', 'false');
    if(!current){renderOutline();window.scrollTo({top:0,behavior:'instant'});return;}
    const index = entries.filter(entry=>entry.group.id===selectedEntry.group.id).findIndex(entry=>entry.id===selectedEntry.id);
    const groupSize=entries.filter(entry=>entry.group.id===selectedEntry.group.id).length;
    const next = entries[(entries.indexOf(selectedEntry) + 1) % entries.length];
    $('#main-content').innerHTML = `
      <section class="lesson-header" aria-labelledby="lesson-title">
        <span class="eyebrow">${current.tag}</span>
        <div class="lesson-heading-row"><h1 id="lesson-title" tabindex="-1">${current.title}</h1><span class="topic-position"><strong>${String(index+1).padStart(2,'0')}</strong> / ${String(groupSize).padStart(2,'0')}</span></div>
        <p class="lesson-subtitle">${current.subtitle}</p><p class="lesson-intro">${current.intro}</p>
      </section>
      <section class="objectives" aria-labelledby="objectives-heading"><h2 class="small-heading" id="objectives-heading"><span aria-hidden="true">◎</span> WHAT YOU’LL LEARN</h2><ul>${current.objectives.map(o => `<li><span class="objective-check" aria-hidden="true">✓</span>${o}</li>`).join('')}</ul></section>
      <section class="discussion" aria-labelledby="discussion-heading"><div class="section-kicker">THE IDEA</div><h2 id="discussion-heading">${current.heading}</h2>${current.paragraphs.map(p => `<p>${p}</p>`).join('')}</section>
      ${lessonSections(current.sections)}
      <section class="written-example" aria-label="Everyday example"><span class="example-icon" aria-hidden="true">◌</span><div><strong>PICTURE THIS</strong><p>${current.example}</p></div></section>
      <section class="lab-section" aria-labelledby="lab-title"><div class="lab-heading"><div><div class="section-kicker">NOW, EXPLORE IT</div><h2 id="lab-title">${current.labTitle}</h2><p>${current.labHint}</p></div><span class="lab-badge">Interactive</span></div>
        <div class="explorer"><div class="visual-side"><div class="panel-top"><span>VISUAL MODEL</span><span class="panel-right">Click to explore</span></div><div class="visual-body" id="demo-view"></div><div class="demo-explanation" id="demo-explanation" role="status" aria-live="polite"></div></div><div class="code-side"><div class="panel-top"><span><span class="code-dot"></span> C# EXCERPT</span><span class="panel-right">Follow the highlighted lines</span></div><div class="code-scroll"><pre class="code-list" id="code-list" aria-label="C sharp example"></pre></div><div class="code-output"><div class="output-label">${current.outputCaption||'SIMULATED OUTPUT'}</div><div class="output-text" id="code-output" aria-live="polite">Waiting for an action…</div></div></div></div>
        <p class="lab-footnote"><strong>Guided simulation.</strong> Excerpts show class definitions and statements from Main; they are not complete programs. This is not a live C# compiler.</p>
      </section>
      ${current.walkthrough?`<section class="lesson-detail code-walkthrough"><div class="section-kicker">READ THE EXAMPLE</div><h2>Connect the model to C#</h2>${current.walkthrough.map(p=>`<p>${escapeHTML(p)}</p>`).join('')}${current.completeCode?`<details class="complete-program"><summary>Read the complete C# equipment example</summary><pre><code>${escapeHTML(current.completeCode)}</code></pre><strong>Expected output</strong><pre>${escapeHTML(current.expectedOutput)}</pre></details>`:''}${current.demo==='design-hierarchy'?`<details class="complete-program"><summary>Read the Equipment base-class definition</summary><pre><code>${escapeHTML(window.DESIGN_CONTENT.equipment)}</code></pre></details>`:''}</section>`:''}
      <section class="check-section" aria-labelledby="check-title"><div><div class="section-kicker">PAUSE & PREDICT</div><h2 id="check-title">Check your understanding</h2><p>${current.question}</p></div><div><div class="answer-options" id="answer-options"></div><div id="answer-feedback" role="status" aria-live="polite"></div></div></section>
      <section class="conclusion" aria-labelledby="conclusion-heading"><h2 class="small-heading" id="conclusion-heading">THE TAKEAWAY</h2><p>${current.conclusion}</p></section>
      ${current.practice?`<section class="lesson-detail"><h2>Apply your design</h2><p>${escapeHTML(current.practice)}</p></section>`:''}
      <div class="lesson-bottom"><button class="review-button ${reviewed.has(current.id)?'reviewed':''}" id="review-button">${reviewed.has(current.id)?'✓ Topic reviewed':'○ Mark topic reviewed'}</button><a class="next-button" href="#${next.id}">Up next: ${escapeHTML(next.label)}<span aria-hidden="true">→</span></a></div>
      <a class="reference-link" href="${current.reference[1]}" target="_blank" rel="noopener noreferrer">Further reading: ${current.reference[1].includes('learn.microsoft.com')?'Microsoft Learn · ':''}${current.reference[0]} ↗ <span>(internet needed)</span></a>`;
    renderDemo();
    renderQuiz();
    window.scrollTo({top:0,behavior:'instant'});
  }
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
    if(window.DESIGN_LAB.supports(current.demo))return window.DESIGN_LAB.details(current.demo,state.design);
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
  function renderDemo() {
    const focused = document.activeElement?.dataset?.action;
    const oldHeights = {};
    document.querySelectorAll('[data-water]').forEach(el => {oldHeights[el.dataset.water]=el.style.height;});
    const views={procedural:proceduralView,objects:objectsView,encapsulation:encapsulationView,inheritance:inheritanceView,polymorphism:polymorphismView,advantages:advantagesView,comparison:comparisonView};
    $('#demo-view').innerHTML=window.DESIGN_LAB.supports(current.demo)?window.DESIGN_LAB.view(current.demo,state.design):views[current.demo]();
    document.querySelectorAll('[data-water]').forEach(el=>{
      el.style.height=oldHeights[el.dataset.water]||'0%';
      void el.offsetHeight;
      el.style.height=`${el.dataset.height}%`;
    });
    const details=modelDetails();
    const codeScroll=$('.code-scroll');
    const oldScroll=codeScroll.scrollTop;
    $('#code-list').innerHTML=details.code.split('\n').map((line,index)=>`<span class="code-line ${details.lines.includes(index+1)?(details.error?'error-line':'active'):''}"><span class="line-number" aria-hidden="true">${index+1}</span>${syntaxHighlight(line)||' '}</span>`).join('');
    codeScroll.scrollTop=oldScroll;
    $('#code-output').textContent=details.output;
    $('#demo-explanation').className=`demo-explanation ${details.error?'error':''}`;
    $('#demo-explanation').innerHTML=`<span class="status-symbol" aria-hidden="true">${details.error?'!':'↳'}</span><span>${escapeHTML(details.explanation)}</span>`;
    if(focused){const replacement=document.querySelector(`[data-action="${focused}"]`);if(replacement&&!replacement.disabled)replacement.focus({preventScroll:true});}
  }
  function renderQuiz() {
    $('#answer-options').innerHTML=current.answers.map((answer,index)=>`<button class="answer-option ${state.quizSelection===index?(index===current.correct?'correct':'incorrect'):''}" data-answer="${index}"><span class="answer-letter">${state.quizSelection===index&&index===current.correct?'✓':String.fromCharCode(65+index)}</span><span>${answer}</span></button>`).join('');
    const feedback=$('#answer-feedback');
    if(state.quizSelection===null){feedback.innerHTML='';return;}
    const correct=state.quizSelection===current.correct;
    feedback.innerHTML=`<div class="answer-feedback ${correct?'':'retry'}"><strong>${correct?'Correct — here’s why.':'Let’s examine that.'}</strong> ${current.feedback}</div>`;
    const selected=document.querySelector(`[data-answer="${state.quizSelection}"]`);
    selected?.focus({preventScroll:true});
  }
  function proceduralStep() {state.stage=state.stage>=6?0:state.stage+1;renderDemo();}
  function act(action) {
    if(state.busy&&action!=='reset')return;
    if(action==='reset'){clearTimers();const quizSelection=state.quizSelection;state=initialState();state.quizSelection=quizSelection;renderDemo();return;}
    if(action.startsWith('design-')&&window.DESIGN_LAB.supports(current.demo)){window.DESIGN_LAB.act(action,state.design);renderDemo();return;}
    if(action.startsWith('select-')){state.selected=action.slice(-1);state.action='';}
    else if(action==='add'){state[`tank${state.selected}`]+=20;state.action='add';}
    else if(['valid','negative','direct'].includes(action)){state.action=action;if(action==='valid')state.level+=20;}
    else if(action==='step'){proceduralStep();return;}
    else if(action==='play'){
      if(state.stage===6)state.stage=0;
      state.busy=true;
      const advance=()=>{state.stage+=1;if(state.stage===6)state.busy=false;renderDemo();if(state.busy)later(advance,850);};
      advance();return;
    }
    else if(['eat','bark'].includes(action)){
      state.action=action;state.stage=0;state.busy=true;renderDemo();
      later(()=>{state.stage=1;state.busy=false;renderDemo();},650);return;
    }
    else if(action.startsWith('pet-')){state.pet=action.slice(4);state.stage=0;}
    else if(action==='speak'){
      state.stage=1;state.busy=true;renderDemo();
      later(()=>{state.stage=2;state.busy=false;renderDemo();},850);return;
    }
    else if(action==='update'){state.updated=true;}
    else if(action==='compare'){
      state.action='compare';state.busy=true;renderDemo();
      later(()=>{state.level+=20;state.busy=false;renderDemo();},650);return;
    }
    renderDemo();
  }
  document.addEventListener('click',event=>{
    const navCommand=event.target.closest('[data-nav-command]');
    if(navCommand){
      if(navCommand.dataset.navCommand==='expand'){
        curriculum.forEach(week=>{expandedSections.add(week.id);week.groups.forEach(group=>expandedSections.add(group.id));});
        entries.filter(entry=>entry.children).forEach(entry=>expandedSections.add(entry.id));
      }else expandedSections.clear();
      renderNavigation();return;
    }
    const actionButton=event.target.closest('[data-action]');
    if(actionButton&&!actionButton.disabled){act(actionButton.dataset.action);return;}
    const answerButton=event.target.closest('[data-answer]');
    if(answerButton){state.quizSelection=Number(answerButton.dataset.answer);renderQuiz();return;}
    if(event.target.closest('#review-button')){
      if(reviewed.has(current.id))reviewed.delete(current.id);else reviewed.add(current.id);
      try{localStorage.setItem('objectlab-reviewed',JSON.stringify([...reviewed]));}catch{/* Review state stays available for this session. */}
      renderNavigation();
      $('#review-button').classList.toggle('reviewed',reviewed.has(current.id));
      $('#review-button').textContent=reviewed.has(current.id)?'✓ Topic reviewed':'○ Mark topic reviewed';
    }
  });
  $('#topic-nav').addEventListener('toggle',event=>{
    if(event.target.tagName==='DETAILS'){
      if(event.target.open)expandedSections.add(event.target.dataset.section);else expandedSections.delete(event.target.dataset.section);
    }
  },true);
  $('.skip-link').addEventListener('click',event=>{event.preventDefault();$('#lesson-title').focus();});
  $('#focus-button').addEventListener('click',()=>{
    const focused=document.body.classList.toggle('focus-mode');
    $('#focus-button').setAttribute('aria-pressed',String(focused));
    $('#focus-button').innerHTML=`<span aria-hidden="true">⛶</span> ${focused?'Exit focus':'Focus view'}`;
  });
  $('#menu-toggle').addEventListener('click',()=>{
    const open=document.body.classList.toggle('nav-open');
    $('#menu-toggle').setAttribute('aria-expanded',String(open));
    if(open)($('#topic-nav [aria-current="page"]')||$('#topic-nav summary')).focus();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      document.body.classList.remove('nav-open');$('#menu-toggle').setAttribute('aria-expanded','false');
      if(document.body.classList.contains('focus-mode'))$('#focus-button').click();
    }
  });
  $('#help-button').addEventListener('click',()=>$('#help-dialog').showModal());
  $('#close-help').addEventListener('click',()=>$('#help-dialog').close());
  $('#start-exploring').addEventListener('click',()=>$('#help-dialog').close());
  $('#help-dialog').addEventListener('click',event=>{if(event.target===$('#help-dialog')){const box=event.target.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)event.target.close();}});
  window.addEventListener('hashchange',()=>{navigate();$('#lesson-title').focus({preventScroll:true});});
  navigate();
})();

import C from "../content/design-content.json";
const designLab = (() => {
  const e=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const terms={Equipment:{role:'class',why:'Equipment represents a type of lendable item with state and behavior.'},Borrower:{role:'class',why:'Borrower represents a person identified by the system.'},Loan:{role:'class',why:'Loan represents one transaction connecting a borrower and an item.'},ItemCode:{role:'attribute',why:'ItemCode is information about an Equipment object, not a separate class in this model.'},Borrow:{role:'operation',why:'Borrow() performs an operation on an Equipment object.'}};
  const candidates={Laptop:true,Projector:true,Loan:false,Borrower:false};
  function initialState(){return {mode:'classify',term:'Equipment',classified:{},choice:null,reviewCase:'',fullModel:false,umlMode:'class',umlPart:'',candidate:'Laptop',placed:{},decision:null,available:true,borrowResult:null,returned:false};}
  const b=(action,label,selected=false)=>`<button class="design-choice ${selected?'chosen':''}" data-action="design-${action}" aria-pressed="${selected}">${e(label)}</button>`;
  const tabs=(s,left,right)=>`<div class="design-tabs">${b('mode-'+left[0],left[1],s.mode===left[0])}${b('mode-'+right[0],right[1],s.mode===right[0])}</div>`;
  function equipmentView(s,hierarchy=false){return `<div class="design-equipment ${s.borrowResult!==null||s.returned?'result-pulse':''}"><span class="design-mini-label">${hierarchy?'LAPTOP · EQ-102':'PROJECTOR · EQ-101'}</span><strong>${s.available?'Available':'Borrowed'}</strong><span class="availability-dot ${s.available?'available':'unavailable'}"></span><code>isAvailable = ${s.available}</code></div>${hierarchy?'<p class="design-hint">Separate projector object: still available (true).</p>':''}<div class="design-actions"><button class="primary-button" data-action="design-borrow">${s.available?'Borrow item':'Try borrowing again'}</button><button class="secondary-button" data-action="design-return">Return item</button></div><p class="design-hint">Each click requests the method once. These operations do not create a Loan record.</p>`;}
  function relationshipView(){return `<div class="design-association"><div class="design-class-card"><strong>Borrower</strong><code>StudentId · FullName</code></div><div class="association-link"><span>1</span><span class="association-stroke"></span><button data-action="design-uml-borrower" class="multiplicity-button">0..* loans</button></div><div class="design-class-card"><strong>Loan</strong><code>LoanId · BorrowedOn</code></div><div class="association-link"><button data-action="design-uml-history" class="multiplicity-button">0..* loans</button><span class="association-stroke"></span><span>1</span></div><div class="design-class-card"><strong>Equipment</strong><code>ItemCode · Name · availability</code></div></div>`;}
  function view(demo,s){
    let content='';
    if(demo==='design-modeling'){
      content=tabs(s,['classify','Classify requirements'],['state','Try object state']);
      if(s.mode==='state')content+=equipmentView(s);
      else content+=`<p class="demo-caption">Choose a term, then identify its role.</p><div class="design-term-list">${Object.keys(terms).map(term=>b('term-'+term,term==='Borrow'?'Borrow()':term,s.term===term)).join('')}</div><div class="design-selected-term">${e(s.term==='Borrow'?'Borrow()':s.term)}</div><div class="design-actions">${['class','attribute','operation'].map(role=>b('role-'+role,role[0].toUpperCase()+role.slice(1),s.choice===role)).join('')}</div><div class="classification-results">${Object.entries(s.classified).map(([term,role])=>`<span class="result-pulse">✓ ${e(term)} → ${role}</span>`).join('')}</div>`;
    }
    if(demo==='design-principles'){
      content=`<p class="demo-caption">Test the design against a requirement.</p><div class="design-review-questions">${b('review-availability','Is this item available?',s.reviewCase==='availability')}${b('review-borrower','Who borrowed the item?',s.reviewCase==='borrower')}${b('review-history','Who borrowed it yesterday?',s.reviewCase==='history')}</div><div class="review-model ${s.fullModel?'result-pulse':''}"><span class="design-mini-label">${s.fullModel?'FULLER STRUCTURAL MODEL':'INITIAL MODEL'}</span>${s.fullModel?'<div class="design-node-row"><span>Borrower</span><i>—</i><span>Loan</span><i>—</i><span>Equipment</span></div>':'<div class="design-class-card"><strong>Equipment</strong><code>Name · ItemCode · isAvailable</code></div>'}</div><div class="design-actions"><button class="primary-button" data-action="design-full-model" ${s.fullModel?'disabled':''}>${s.fullModel?'✓ Loan model included':'Reveal borrower & loan records'}</button></div><p class="design-hint">A fuller structure can represent records. Recording transactions still needs an implemented workflow.</p>`;
    }
    if(demo==='design-uml'){
      content=`<div class="design-tabs">${b('umlmode-class','Class notation',s.umlMode==='class')}${b('umlmode-relations','Associations',s.umlMode==='relations')}</div>`;
      if(s.umlMode==='class')content+=`<p class="demo-caption">Click a compartment or member to read it.</p><div class="uml-equipment"><button class="uml-name ${s.umlPart==='name'?'picked':''}" data-action="design-uml-name">Equipment</button><div class="uml-attributes"><button class="${s.umlPart==='attributes'?'picked':''}" data-action="design-uml-attributes">+ ItemCode : string<br>+ Name : string</button><button class="${s.umlPart==='private'?'picked':''}" data-action="design-uml-private">− isAvailable : bool</button></div><div class="uml-operations"><button class="${s.umlPart==='borrow'?'picked':''}" data-action="design-uml-borrow">+ Borrow() : bool</button><button class="${s.umlPart==='return'?'picked':''}" data-action="design-uml-return">+ ReturnItem() : void</button><button class="${s.umlPart==='check'?'picked':''}" data-action="design-uml-check">+ CheckAvailability() : bool</button></div></div><p class="design-hint">+ public · − private · # protected (not used in this class)</p>`;
      else content+=`<p class="demo-caption">Each loan links one borrower with one item.</p>${relationshipView()}<p class="design-hint">Click a 0..* label. Read the relationship in both directions.</p>`;
    }
    if(demo==='design-hierarchy'){
      content=tabs(s,['classify','Design the hierarchy'],['state','Try shared behavior']);
      if(s.mode==='state')content+=equipmentView(s,true);
      else content+=`<div class="design-term-list">${Object.keys(candidates).map(name=>b('candidate-'+name,name,s.candidate===name)).join('')}</div><p class="demo-caption">How should ${e(s.candidate)} relate to Equipment?</p><div class="design-actions">${b('relation-inherit','Is a kind of Equipment',s.decision==='inherit')}${b('relation-associate','Use a relationship',s.decision==='associate')}</div><div class="design-tree"><div class="design-class-card"><strong>Equipment</strong><code>ItemCode · Name · borrowing</code></div><svg class="generalization-lines" viewBox="0 0 300 46" role="img" aria-label="Generalization: hollow triangle points to the Equipment base class"><path d="M150 2 L143 13 L157 13 Z"/><path d="M150 13 V27 M75 46 V27 H225 V46"/></svg><div class="design-node-row"><div class="hierarchy-slot ${s.placed.Laptop?'placed result-pulse':''}">${s.placed.Laptop?'Laptop<br><small>MemoryGB</small>':'Specialization'}</div><div class="hierarchy-slot ${s.placed.Projector?'placed result-pulse':''}">${s.placed.Projector?'Projector<br><small>BrightnessLumens</small>':'Specialization'}</div></div></div>${s.placed.Loan||s.placed.Borrower?`<p class="design-hint result-pulse">Separate concepts: ${[s.placed.Borrower?'Borrower':'',s.placed.Loan?'Loan':''].filter(Boolean).join(', ')}. Borrower — Loan — Equipment is an association model.</p>`:''}`;
    }
    return `<div class="design-lab">${content}<div class="demo-controls"><button class="reset-button" data-action="reset">↺ Reset activity</button></div></div>`;
  }
  function act(action,s){
    const key=action.replace(/^design-/,'');
    if(key.startsWith('mode-')){s.mode=key.slice(5);return;}
    if(key.startsWith('term-')){s.term=key.slice(5);s.choice=null;return;}
    if(key.startsWith('role-')){s.choice=key.slice(5);if(s.choice===terms[s.term].role)s.classified[s.term]=s.choice;return;}
    if(key==='borrow'){s.returned=false;s.borrowResult=s.available;s.available=false;return;}
    if(key==='return'){s.available=true;s.borrowResult=null;s.returned=true;return;}
    if(key.startsWith('review-')){s.reviewCase=key.slice(7);return;}
    if(key==='full-model'){s.fullModel=true;return;}
    if(key.startsWith('umlmode-')){s.umlMode=key.slice(8);s.umlPart='';return;}
    if(key.startsWith('uml-')){s.umlPart=key.slice(4);return;}
    if(key.startsWith('candidate-')){s.candidate=key.slice(10);s.decision=null;return;}
    if(key.startsWith('relation-')){s.decision=key.slice(9);if((s.decision==='inherit')===candidates[s.candidate])s.placed[s.candidate]=true;}
  }
  function details(demo,s){
    let code=C.equipment,explanation='',output='Choose an action to explore the model.',error=false,needles=[];
    if((demo==='design-modeling'||demo==='design-hierarchy')&&s.mode==='state'){
      code=demo==='design-hierarchy'?C.hierarchyCode:C.equipment;
      if(demo==='design-hierarchy'&&s.returned)code=code.slice(0,code.indexOf('bool result ='))+'laptop.ReturnItem();\nConsole.WriteLine(laptop.CheckAvailability());\nConsole.WriteLine(projector.CheckAvailability());';
      if(s.returned){explanation='ReturnItem() restores availability. It has no return value; it does not create a loan record.';output='ReturnItem() completed.\nAvailability: True';needles=['ReturnItem()','isAvailable = true'];}
      else if(s.borrowResult!==null){explanation=s.borrowResult?'The item was available. Borrow() changes its flag and returns true.':'The item is already unavailable. Borrow() returns false without creating a loan record.';output=`Borrow(): ${s.borrowResult?'True':'False'}\nAvailability: False`;needles=demo==='design-hierarchy'?['laptop.Borrow()']:(s.borrowResult?['isAvailable = false','return true']:['if (!isAvailable)','return false']);}
      else{explanation='Predict the first request, a repeated request, and a return. The selected object maintains its own field.';needles=['isAvailable = true'];}
      if(demo==='design-hierarchy')output+='\nSeparate projector availability: True';
    }else if(demo==='design-modeling'){
      if(s.term==='Loan'||s.term==='Borrower')code=C.loanCode;
      needles=[s.term==='Borrow'?'bool Borrow':s.term==='ItemCode'?'string ItemCode':`class ${s.term}`];
      explanation= s.choice ? `${s.choice===terms[s.term].role?'Correct.':'Try another role.'} ${terms[s.term].why}`:'Choose a candidate term and decide what role it plays in this particular model.';
      error=!!s.choice&&s.choice!==terms[s.term].role;
      if(s.choice)output=`${s.term==='Borrow'?'Borrow()':s.term} → ${terms[s.term].role}\n${terms[s.term].why}`;
    }else if(demo==='design-principles'){
      code=s.fullModel&&s.reviewCase!=='availability'?C.loanCode:C.equipment;
      needles=s.fullModel?['public Borrower Borrower','public Equipment Item']:['isAvailable','CheckAvailability'];
      if(!s.reviewCase){explanation=s.fullModel?'The fuller model can hold borrower/item relationships. It still needs a workflow and stored records.':'An equipment-only model stores current state. Select a question to evaluate its coverage.';}
      else if(s.reviewCase==='availability'){explanation='The equipment object can report its current availability through CheckAvailability().';output='Supported: current availability.';}
      else if(s.fullModel){explanation=s.reviewCase==='history'?'Separate loan records can retain borrowing history, including who and when. The excerpt shows only the references; dates and record storage must also be implemented.':'A Loan can refer to a Borrower and Equipment. The constructor stores these references; it does not perform a borrowing operation.';output='Representable with the fuller model.\nRequires actual transaction recording and storage.';}
      else{error=true;explanation='The flag records current availability, not a borrower or past events. The design needs borrower/loan information.';output='Gap found: the equipment-only model cannot answer this question.';}
    }else if(demo==='design-uml'){
      if(s.umlMode==='relations'){
        code=C.loanCode;needles=['public Borrower Borrower','public Equipment Item'];
        explanation=s.umlPart==='history'?'Each Loan identifies one Equipment item; an item may have zero or more historical loans. At most one active loan is a separate rule.':s.umlPart==='borrower'?'Each Loan identifies one Borrower; a borrower may have zero or more loan records.':'These solid lines represent associations, not inheritance. Click a multiplicity label to read the constraint.';
        if(s.umlPart)output=s.umlPart==='history'?'One Equipment ← zero or more Loan records\nEach Loan → exactly one Equipment':'One Borrower ← zero or more Loan records\nEach Loan → exactly one Borrower';
      }else{
        const parts={name:['class Equipment','The top compartment names a class, not a particular object.'],attributes:['string ItemCode','The middle compartment describes attributes. ItemCode and Name are implemented as public properties here.'],private:['private bool','− means private; isAvailable is the attribute name and bool is its type.'],borrow:['public bool Borrow','+ means public. Borrow() returns a Boolean indicating success or rejection.'],return:['void ReturnItem','ReturnItem() is public and has no returned value (void).'],check:['bool CheckAvailability','CheckAvailability() reports the stored availability as a Boolean.']};
        if(s.umlPart&&parts[s.umlPart]){needles=[parts[s.umlPart][0]];explanation=parts[s.umlPart][1];output=explanation;}else explanation='Select the class name, attributes, or an operation to connect notation with the C# declaration.';
      }
    }else if(demo==='design-hierarchy'){
      code=C.hierarchyCode;
      const derived=candidates[s.candidate];
      if(s.decision){error=(s.decision==='inherit')!==derived;explanation=derived?`${s.candidate} is a kind of Equipment. Shared identity and borrowing belong in the base class; specialized information belongs in the derived class.`:`${s.candidate} is not a kind of Equipment. Keep it separate; loan records relate borrowers to equipment.`;output=`${error?'Review your choice.':'Suitable design.'}\n${explanation}`;}
      else explanation='Choose a candidate and justify an is-a relationship before placing it in the hierarchy.';
      needles=derived?[`class ${s.candidate}`,s.candidate==='Laptop'?'MemoryGB':'BrightnessLumens']:[];
    }
    return {code,lines:code.split('\n').flatMap((line,index)=>needles.some(part=>line.includes(part))?[index+1]:[]),output,explanation,error};
  }
  return {supports:demo=>['design-modeling','design-principles','design-uml','design-hierarchy'].includes(demo),initialState,view,act,details};
})();

export default designLab;

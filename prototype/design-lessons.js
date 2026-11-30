(() => {
  const equipment = `class Equipment
{
    public string ItemCode { get; set; } = "";
    public string Name { get; set; } = "";
    private bool isAvailable = true;

    public bool Borrow()
    {
        if (!isAvailable)
            return false;
        isAvailable = false;
        return true;
    }

    public void ReturnItem()
    {
        isAvailable = true;
    }

    public bool CheckAvailability()
    {
        return isAvailable;
    }
}`;
  const equipmentProgram = `using System;

${equipment}

class Program
{
    static void Main()
    {
        Equipment projector = new Equipment
        {
            ItemCode = "EQ-101",
            Name = "Classroom Projector"
        };
        Console.WriteLine(projector.Borrow());
        Console.WriteLine(projector.Borrow());
        projector.ReturnItem();
        Console.WriteLine(projector.CheckAvailability());
    }
}`;
  const loanCode = `class Borrower
{
    public string StudentId { get; set; } = "";
    public string FullName { get; set; } = "";
}

class Loan
{
    public Borrower Borrower { get; }
    public Equipment Item { get; }

    public Loan(Borrower borrower, Equipment item)
    {
        Borrower = borrower;
        Item = item;
    }
}

// Inside Main(), with existing objects:
Loan record = new Loan(student, projector);
// Creating this record does NOT call Borrow().`;
  const hierarchyCode = `// Equipment is the base class shown earlier.
class Laptop : Equipment
{
    public int MemoryGB { get; set; }
}

class Projector : Equipment
{
    public int BrightnessLumens { get; set; }
}

// Inside Main():
Laptop laptop = new Laptop
{
    ItemCode = "EQ-102",
    Name = "Laboratory Laptop",
    MemoryGB = 16
};
Projector projector = new Projector
{
    ItemCode = "EQ-101",
    Name = "Classroom Projector",
    BrightnessLumens = 3500
};
bool result = laptop.Borrow();
Console.WriteLine(result);
Console.WriteLine(projector.CheckAvailability());`;
  const scenario = 'A campus equipment office lends laptops and projectors to students. The system must identify equipment, check availability, record who borrows it, and record its return.';
  window.DESIGN_CONTENT = {equipment,equipmentProgram,loanCode,hierarchyCode};
  window.LESSONS.push(
    {
      id:'object-modeling',short:'Object-oriented modeling',title:'Turn a problem into a model.',subtitle:'Object-Oriented Design · Object-oriented modeling',tag:'FROM REQUIREMENTS TO RESPONSIBILITIES',
      intro:'Identify the concepts, information, and operations a system needs before deciding how to implement them.',
      objectives:['Identify candidate classes and objects','Assign state and responsibilities','Explain relationships between objects'],
      heading:'Start with the problem, then choose the objects',
      paragraphs:[
        'Object-oriented modeling represents a problem using classes, objects, responsibilities, and relationships. A model is a purposeful simplification: include details needed by the system rather than every detail that exists in the real world.',
        'A class describes a type; an object is a particular instance. Equipment describes the structure and operations of an item. Projector EQ-101 and laptop EQ-102 are separate objects whose values and availability may differ.',
        'Candidate classes are hypotheses to review. Nouns in a requirement can suggest classes, but an item code is usually an attribute, and borrowing is usually an operation. Ask what each concept must know and do.'
      ],
      sections:[
        {title:'The shared scenario',body:[scenario,'Assume each physical item has a unique code; each loan connects one borrower to one item; an item cannot have two active loans simultaneously; historical records may remain after return. These are rules of this teaching example.']},
        {title:'Give each class a clear responsibility',table:{headers:['Class','Relevant information','Responsibility'],rows:[['Equipment','Item code, name, availability','Maintain the state of a particular item'],['Borrower','Student ID, full name','Identify the person borrowing equipment'],['Loan','Borrower, item, borrowing date','Represent one borrowing transaction']]},body:['“Maintain availability” is a responsibility. Borrow(), ReturnItem(), and CheckAvailability() are possible operations supporting it. Recording a loan is a different responsibility from changing an availability flag.']},
        {title:'Choose relevant details',body:['The equipment office needs an item code to distinguish two similar projectors. Color belongs in the model only if it helps satisfy a requirement, such as identifying an item. A useful model explains why each detail is present.']}
      ],
      example:'Mia requests projector EQ-101. A borrower identifies who, an equipment object identifies what, and a loan record represents the transaction connecting them. The equipment checks its own availability; the complete lending process must coordinate that check with recording the loan.',
      labTitle:'Find the model in the requirements',labHint:'Select a term, predict its role, and classify it. Switch to object state to try the equipment behavior.',demo:'design-modeling',
      code:equipment,outputCaption:'EXAMPLE FEEDBACK',
      walkthrough:[
        'ItemCode and Name are C# properties. The private Boolean field isAvailable starts as true. Detailed property syntax belongs in the later encapsulation lessons.',
        'Borrow() returns false if the item is already unavailable. Otherwise it changes the flag to false and returns true. ReturnItem() restores availability, while CheckAvailability() returns its current value.',
        'The complete example below produces True, False, True: the first request succeeds, the second request fails, and the availability check after return succeeds. It demonstrates equipment state only; it does not create borrower or loan records.'
      ],completeCode:equipmentProgram,expectedOutput:'True\nFalse\nTrue',
      question:'Which candidate best represents a transaction connecting a borrower and an equipment item?',answers:['ItemCode','Loan','Borrow()'],correct:1,
      feedback:'Loan represents the borrowing transaction. ItemCode is information about an item; Borrow() is an operation on the equipment in this example.',
      conclusion:'Start with the requirements. Identify meaningful concepts, assign responsibilities, and explain how instances relate before committing those decisions to code.',
      reference:['C# classes','https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/classes']
    },
    {
      id:'modeling-principles',short:'Principles of modeling',title:'Test the model against the problem.',subtitle:'Object-Oriented Design · Importance and principles of modeling',tag:'MAKE THE REQUIREMENTS CHECKABLE',
      intro:'A program can run correctly and still omit something its users need. Use scenarios to discover gaps in a design.',
      objectives:['Explain the value of modeling','Evaluate relevant details and responsibilities','Revise a model when a requirement exposes a gap'],
      heading:'A diagram needs to answer real questions',
      paragraphs:[
        'Modeling clarifies broad requirements, gives people a shared language for discussing the system, exposes missing information, and guides implementation. A model is useful because of what it helps people understand and examine—not because it contains many classes.',
        'An Equipment object with an availability flag can answer whether an item is available now. That flag cannot identify every previous borrower. The model needs transaction information to support loan history.',
        'An early model can show only important concepts and relationships. Add types, operations, and implementation details as the purpose requires them. Review and revise the model as scenarios reveal missing responsibilities.'
      ],
      sections:[
        {title:'Principles for an introductory model',table:{headers:['Principle','Question to ask'],rows:[['Clear purpose','What requirement does this part help satisfy?'],['Relevant detail','Does this information matter to the system?'],['Clear responsibilities','Which class should know or do this?'],['Controlled access','How should a caller request a state change?'],['Consistency','Do the relationships agree with the rules?'],['Simplicity','Does every class have a useful reason to exist?'],['Revision','What did a scenario reveal that we missed?']]}},
        {title:'Review through concrete scenarios',body:['Walk through an available projector being borrowed, a second student requesting the same unavailable projector, the return, and a staff member reviewing past loans. For each situation, identify the objects, required information, and operations.', 'One current borrower field on Equipment may identify a current borrower, but it cannot by itself preserve many past borrowing events. Separate Loan records give each transaction its own place.']},
        {title:'Keep the design and implementation consistent',body:['A fuller model describes Equipment, Borrower, and Loan. It still needs a coordinated workflow that checks availability, updates state, and records a successful loan. Drawing a Loan class or constructing a record does not automatically perform those steps.']}
      ],
      example:'Imagine a staff member asking “Who borrowed this projector yesterday?” A model storing only Name and IsAvailable has no reliable answer. Keeping loan records addresses the missing information, while a borrowing workflow still needs to enforce the rules.',
      labTitle:'Can this model answer the question?',labHint:'Try three requirements against the equipment-only model, then reveal the fuller design.',demo:'design-principles',code:equipment,outputCaption:'MODEL REVIEW',
      walkthrough:['The first design stores current equipment state. Calling Borrow() twice can demonstrate rejection of a second request, but it does not explain who made either request.', 'The fuller design introduces borrower and loan records. The C# excerpt shows the references held by a Loan. Its constructor stores supplied objects; it does not call Borrow() or automatically create a historical collection.'],
      question:'Can an availability flag alone identify every previous borrower?',answers:['Yes, because false identifies the borrower','No, historical transactions need additional information','Yes, if Equipment is a class'],correct:1,
      feedback:'Availability is current state, not borrowing history. Loan records can preserve who borrowed which item and when, provided the application records them.',
      conclusion:'Evaluate a model against requirements and scenarios. Prefer clear responsibilities, sufficient information, and meaningful relationships over unnecessary complexity.',
      reference:['UML conceptual and design perspectives','https://www.visual-paradigm.com/guide/uml-unified-modeling-language/uml-class-diagram-tutorial/']
    },
    {
      id:'uml-class-diagram',short:'UML class diagrams',title:'Read the structure of a system.',subtitle:'Object-Oriented Design · Conceptual model of the UML class diagram',tag:'CONNECT THE DIAGRAM TO THE CODE',
      intro:'Use class symbols and relationship notation to communicate a design, then connect selected parts to C# declarations.',
      objectives:['Read class compartments and visibility','Interpret associations and multiplicity','Connect UML notation to C# declarations'],
      heading:'A class diagram describes static structure',
      paragraphs:[
        'The Unified Modeling Language (UML) provides standardized ways to represent software models. A class diagram shows classes, selected attributes and operations, and relationships. It does not ordinarily show the sequence of statements executed by a borrowing operation.',
        'A class symbol commonly has three compartments: the class name at the top, attributes in the middle, and operations at the bottom. Choose a level of detail suitable for the model: a conceptual sketch may contain less implementation detail than a design-level diagram.',
        'In “- isAvailable : bool”, the name precedes its type. In “+ Borrow() : bool”, the final type is the return type. A design attribute may be implemented through a C# field or property; these examples explicitly show both.'
      ],
      sections:[
        {title:'Recognize the notation',table:{headers:['Notation','Meaning','C# connection'],rows:[['+','Public visibility','public'],['−','Private visibility','private'],['#','Protected visibility','protected'],['isAvailable : bool','Attribute name and type','bool isAvailable'],['Borrow() : bool','Operation and return type','bool Borrow()'],['ReturnItem() : void','Operation with no returned value','void ReturnItem()']]}},
        {title:'Associations connect instances',body:['A borrower can be associated with several loan records. Each loan identifies one equipment item. These are associations: a loan refers to an item; it is not a kind of equipment. An ordinary association is drawn as a solid line.']},
        {title:'Read multiplicity in both directions',table:{headers:['Notation','Meaning'],rows:[['1','Exactly one'],['0..1','Zero or one'],['0..*','Zero or more'],['1..*','One or more']]},body:['In this model, each Loan identifies exactly one Borrower and one Equipment item. Each borrower or equipment item may be connected to zero or more loan records over time.', 'The 0..* count includes historical records. It does not authorize unlimited simultaneous borrowing. “At most one active loan per item” is an additional rule that must be stated and enforced.']}
      ],
      example:'Mia borrows EQ-101. One loan connects that borrower object with that equipment object. After return, the record may remain. A later borrowing creates another loan record involving the same item.',
      labTitle:'Explore a class diagram',labHint:'Click the class compartments and members, or switch to associations to read the multiplicities.',demo:'design-uml',code:equipment,outputCaption:'DIAGRAM READING',
      walkthrough:['The diagram’s private isAvailable attribute maps to a C# field; the public identity attributes in this example map to properties. Borrow() returns bool, while ReturnItem() has a void return type.', 'In the associations view, the Loan constructor stores references to existing objects. The excerpt intentionally omits other transaction details, such as a loan ID and borrowing date. Creating a record does not automatically change equipment availability.'],
      question:'What does Equipment 1 — 0..* Loan mean in this model?',answers:['One item may have many loan records over time; each loan identifies one item','Each loan must contain many equipment items','One item may always have unlimited simultaneous active loans'],correct:0,
      feedback:'The relationship includes historical loan records. Restricting the item to at most one active loan requires an additional rule beyond this multiplicity.',
      conclusion:'Read a class diagram as a statement about structure. Interpret members, relationships, and multiplicities together with the requirements and additional constraints.',
      reference:['UML class diagram notation','https://www.visual-paradigm.com/guide/uml-unified-modeling-language/uml-class-diagram-tutorial/']
    },
    {
      id:'design-class-hierarchies',short:'Class-hierarchy design',title:'Model meaningful specialization.',subtitle:'Object-Oriented Design · Class-hierarchy design for modeling',tag:'ASK WHETHER IT REALLY IS A KIND OF',
      intro:'Organize shared and specialized responsibilities without forcing every related concept into an inheritance hierarchy.',
      objectives:['Identify general and specialized classes','Place shared and specialized members','Distinguish inheritance from association'],
      heading:'A laptop is equipment; a loan records a transaction',
      paragraphs:[
        'A class hierarchy organizes general concepts and their specializations. Laptop and Projector are kinds of Equipment in this scenario. They share identity and availability behavior while introducing relevant characteristics of their own.',
        'In UML, a generalization uses a solid line with a hollow triangle pointing toward the more general class. In C#, “class Laptop : Equipment” declares the derived/base relationship. A class has only one direct base class.',
        'Inheritance should express a meaningful is-a relationship. Loan and Borrower participate in lending but are not equipment. Their relationships belong elsewhere in the model. Similar names or a desire to reuse a few lines are not sufficient justification for inheritance.'
      ],
      sections:[
        {title:'Place members where they belong',table:{headers:['Member or responsibility','Class'],rows:[['ItemCode and Name','Equipment'],['Availability and borrowing operations','Equipment'],['MemoryGB','Laptop'],['BrightnessLumens','Projector']]},body:['Putting MemoryGB in Equipment would imply that memory capacity matters to every kind of equipment. Keep shared responsibilities in a suitable base class and specialized members in the derived class.']},
        {title:'Shared behavior does not mean shared instance state',body:['A laptop and projector use the inherited borrowing operations, but each object has its own availability field. Borrowing the laptop leaves the projector available.', 'The private field remains controlled by Equipment. Derived code can use the accessible public operations without directly accessing that private field.']},
        {title:'A hierarchy is a design choice',body:['If categories have no meaningful differences in information, behavior, or rules, one class with a category value may be sufficient. Avoid creating subclasses solely to make a diagram larger.', 'The broader model can contain both a hierarchy (Equipment with Laptop and Projector) and associations (Borrower linked to Equipment through Loan records). They answer different questions.']}
      ],
      example:'The office records memory capacity for laptops and brightness for projectors. Both share item identity and availability. The borrower and loan remain separate concepts connected through transaction records.',
      labTitle:'Build the hierarchy for a reason',labHint:'Choose a candidate and decide whether it is a kind of Equipment. Then try the shared borrowing behavior.',demo:'design-hierarchy',code:hierarchyCode,outputCaption:'DESIGN FEEDBACK',
      walkthrough:['Laptop and Projector reuse Equipment’s public identity properties and operations. Each adds one type-specific property.', 'The object-state activity creates separate laptop and projector instances conceptually. Borrowing the laptop produces True on the first attempt and False on the next; checking the untouched projector remains True. The private field is maintained by the base-class implementation.'],
      question:'Should Loan derive from Equipment because a loan concerns an equipment item?',answers:['Yes, every related concept should inherit','No, a loan is a transaction associated with equipment','Yes, because both classes can store an ID'],correct:1,
      feedback:'A loan is not a specialized kind of equipment. Use a relationship to identify the item involved in the transaction.',
      conclusion:'Design hierarchies around meaningful specialization. Share appropriate members in a base class and use associations for other collaborating concepts.',
      practice:'Model a campus sports-equipment lending system. State its purpose and assumptions; identify classes, state, and responsibilities; draw associations with multiplicities; propose a hierarchy only if meaningful; explain one supported scenario and one rule needing additional validation.',
      reference:['Inheritance in C#','https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/inheritance']
    }
  );
})();

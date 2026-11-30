// Syllabus navigation is separate from lesson content. Existing lesson IDs stay stable.
window.CURRICULUM = [
  {
    id: 'weeks-1-3', title: 'Weeks 1–3', description: 'OOP foundations & design', groups: [
      {id:'oop-concepts',title:'OOP Concepts',topics:[
        {id:'procedural',label:'Procedural paradigm',lessonId:'procedural'},
        {id:'objects',label:'Object-oriented programming concepts',lessonId:'objects'},
        {id:'encapsulation',label:'Encapsulation · introduction',lessonId:'encapsulation'},
        {id:'inheritance',label:'Inheritance · introduction',lessonId:'inheritance'},
        {id:'polymorphism',label:'Polymorphism · introduction',lessonId:'polymorphism'},
        {id:'advantages',label:'Advantages of OOP',lessonId:'advantages'},
        {id:'comparison',label:'Procedural versus OOP',lessonId:'comparison'}
      ]},
      {id:'object-oriented-design',title:'Object-Oriented Design',topics:[
        {id:'object-modeling',lessonId:'object-modeling',label:'Object-oriented modeling',description:'Represent the important entities, responsibilities, and relationships in a problem before writing the implementation.'},
        {id:'modeling-principles',lessonId:'modeling-principles',label:'Importance & principles of modeling',description:'Examine how models help communicate a design and how to choose the details a model should represent.'},
        {id:'uml-class-diagram',lessonId:'uml-class-diagram',label:'Conceptual model of the UML class diagram',description:'Use a UML class diagram to describe classes, their members, and relevant relationships.'},
        {id:'design-class-hierarchies',lessonId:'design-class-hierarchies',label:'Class-hierarchy design for modeling',description:'Organize general and specialized concepts into meaningful class relationships.'}
      ]}
    ]
  },
  {
    id:'weeks-4-5',title:'Weeks 4–5',description:'Classes & encapsulation',groups:[
      {id:'encapsulation-details',title:'Encapsulation',introLessonId:'encapsulation',topics:[
        {id:'class-members-constructors',label:'Classes: fields, methods & constructors',syllabusLabel:'Definition of classes: fields, methods, and constructors',description:'Distinguish stored state, callable behavior, and the initialization performed when an object is constructed.'},
        {id:'access-modifiers',label:'Members: private, protected, public',description:'Compare access modifiers and decide which members should be available to callers or derived classes.'},
        {id:'abstract-data-types',label:'Creating an abstract data type (ADT)',description:'Define a type through its supported operations and rules while keeping its representation separate from how callers use it.'},
        {id:'setters',label:'Mutators (setters)',description:'Study how methods or property setters request state changes and can enforce validation rules.'},
        {id:'getters',label:'Accessors (getters)',syllabusLabel:'Assessors (Getter)',adaptation:'The conventional term is accessor. In C#, a property get accessor or a method can provide access to a value.',description:'Provide a suitable way to read information from an object without exposing every implementation detail.'},
        {id:'tostring',label:'Classes & ToString()',syllabusLabel:'Classes and Method toString',adaptation:'C# uses the case-sensitive name ToString(). The corresponding Java method is named toString().',description:'Describe an object using a useful string representation and examine the role of overriding ToString().'},
        {id:'static-instance',label:'Static & non-static members',description:'Compare members associated with a type with instance members associated with a particular object.'},
        {id:'objects-methods',label:'Objects & methods of a class',description:'Create objects and trace how instance method calls use or change the state of the receiving object.'},
        {id:'this-reference',label:'The this reference',syllabusLabel:'Reference this',description:'Use this to refer to the current instance and distinguish an instance member from a similarly named parameter.'}
      ]}
    ]
  },
  {
    id:'weeks-6-7',title:'Weeks 6–7',description:'Inheritance & polymorphism',groups:[
      {id:'inheritance-details',title:'Inheritance',introLessonId:'inheritance',topics:[
        {id:'base-class',label:'Base class (parent / superclass)',syllabusLabel:'Superclass (Parent, Based)',description:'Identify the general class that supplies a foundation for more specialized derived classes.'},
        {id:'derived-class',label:'Derived class (child / subclass)',syllabusLabel:'Subclass (Child, Derived)',description:'Explain how a specialized class builds on a suitable base class and adds or customizes behavior.'},
        {id:'base-keywords',label:'C# syntax: : and base',syllabusLabel:'Keyword: extends and super',adaptation:'C# specifies a base class after a colon (:). It uses base for applicable base-class member access and constructor initialization; extends and super are Java keywords.',description:'Read a C# inheritance declaration and locate references to base-class members or constructors.',reference:['C# for Java developers','https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/tips-for-java-developers']},
        {id:'inheritance-types',label:'Inheritance types',description:'Study single, multilevel, and hierarchical class relationships. C# permits one direct base class; implementing multiple interfaces is a separate capability.'},
        {id:'inheritance-hierarchy',label:'Class hierarchy',description:'Trace the relationships among base classes, intermediate classes, and derived classes.'},
        {id:'base-access-control',label:'Base-class access control',syllabusLabel:'Based class access control',description:'Determine which base-class members can be accessed from derived-class code and from unrelated callers.'},
        {id:'composition-inheritance',label:'Composition versus inheritance',description:'Compare a has-a relationship with an is-a relationship when choosing how objects should collaborate.'},
        {id:'protected-members',label:'Protected members',description:'Examine how protected access supports derived-class code without making a member public to unrelated callers.'}
      ]},
      {id:'polymorphism-details',title:'Polymorphism',introLessonId:'polymorphism',topics:[
        {id:'polymorphic-subclasses',label:'Subclasses & base references',syllabusLabel:'Subclasses',description:'Work with derived objects through a common base type while keeping declared type and actual object type distinct.'},
        {id:'type-checks',label:'Type checks with is',syllabusLabel:'Instance Of',adaptation:'C# uses the is operator for these type tests and supports patterns such as pet is Dog dog. instanceof is Java syntax.',description:'Test whether an object is compatible with a type and use suitable C# pattern matching.',reference:['C# for Java developers','https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/tips-for-java-developers']},
        {id:'overriding-overloading',label:'Method overriding versus overloading',description:'Distinguish a derived implementation of an inherited virtual operation from methods that share a name but have different parameter lists.'},
        {id:'method-binding',label:'Static binding versus dynamic binding',description:'Explore when the program resolves an operation and how a virtual call selects an override at runtime.'},
        {id:'polymorphism-timing',label:'Compile-time / runtime polymorphism',description:'Compare overload resolution with the runtime selection of an overridden virtual method.'}
      ]}
    ]
  },
  {
    id:'weeks-8-9',title:'Weeks 8–9',description:'Abstraction, interfaces & packaging',groups:[
      {id:'abstraction',title:'Abstraction',topics:[
        {id:'abstraction-purpose',label:'Definition, nature & application',description:'Identify the essential operations of a concept and separate what a caller needs from the implementation details.'},
        {id:'abstract-classes',label:'Abstract class definition',description:'Define a base class that cannot be directly instantiated and supplies a foundation for concrete derived classes.'},
        {id:'abstract-virtual-methods',label:'Abstract & virtual methods',description:'Compare an abstract operation requiring implementation in a concrete derived class with a virtual operation that already provides a default implementation.'}
      ]},
      {id:'interfaces',title:'Interface',topics:[
        {id:'interface-purpose',label:'Definition, nature & application',description:'Describe a contract that different types can implement to offer a common capability.'},
        {id:'interface-implementation',label:'C# interface implementation with :',syllabusLabel:'Keyword: implements',adaptation:'C# lists implemented interfaces after a colon (:); it has no implements keyword. A base class, when present, precedes the interfaces.',description:'Read and write a C# type declaration that implements an interface.',reference:['Interfaces in C#','https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/interfaces']}
      ]},
      {id:'packaging',title:'Namespaces & Application Packaging',syllabusTitle:'Creating a Package',topics:[
        {id:'namespace-definition',label:'What is a namespace?',syllabusLabel:'What is a package?',adaptation:'The syllabus uses Java package terminology. In C#, namespaces organize type names; assemblies and deployment artifacts package compiled code. These are related concerns, not identical constructs.',description:'Identify the role of a namespace in organizing and qualifying type names.',reference:['Namespaces in C#','https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/namespaces']},
        {id:'namespace-purpose',label:'Importance of namespaces',syllabusLabel:'Importance of a package',adaptation:'This C# lesson addresses type organization and naming with namespaces. Physical distribution is addressed separately through assemblies and publishing.',description:'Explain how namespaces group related types and help manage naming conflicts.'},
        {id:'runnable-application',label:'Creating a runnable application',description:'Connect source files, the project, the build output, and the runtime needed to launch a .NET application.'},
        {id:'code-distribution',label:'Importing & distributing code',syllabusLabel:'Exporting and Importing a package',adaptation:'C# uses using directives for namespace names and project or assembly references to make code available. using does not install or load a software package.',description:'Separate namespace usage from referencing, sharing, and deploying compiled code.',children:[
          {id:'compiled-assemblies',label:'Compiled assemblies (.dll / .exe)',syllabusLabel:'Individual .class files',adaptation:'Ordinary C# builds compile types into .NET assemblies rather than generating a Java .class file for every class.',description:'Identify the assembly as a compiled unit that may contain multiple types and namespaces.'},
          {id:'assembly-distribution',label:'Assembly & dependency distribution',syllabusLabel:'JAR files',adaptation:'JAR is a Java archive format. For C#, study assemblies and their dependencies; a NuGet package is a separate distribution format when needed.',description:'Identify what must accompany a compiled library or application when it is shared.'},
          {id:'application-publishing',label:'Publishing & executable hosts',syllabusLabel:'OS wrapper around class files or JAR files',adaptation:'The C#/.NET lesson covers application publishing and executable hosts (apphosts), including the relevant platform and runtime requirements.',description:'Compare a portable application launch with platform-specific deployment outputs.',reference:['.NET application publishing','https://learn.microsoft.com/en-us/dotnet/core/deploying/']}
        ]}
      ]}
    ]
  }
];

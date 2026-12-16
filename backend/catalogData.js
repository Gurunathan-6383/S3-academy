// Shared catalogue seed data used by both first-run setup and the safe migration.
// This is the source of truth for department/course relationships. It never deletes existing records.

const CATEGORIES = [
  { id: 1, key: 'engineering', name: 'Engineering' },
  { id: 2, key: 'arts-science', name: 'Arts & Science' },
];

const DEPARTMENTS = [
  // Engineering
  { name: 'CSE / IT', category: 'engineering', description: 'Programming, software development and modern computing technologies.', display_order: 1 },
  { name: 'EEE', category: 'engineering', description: 'Electrical and electronics engineering concepts with practical training.', display_order: 2 },
  { name: 'ECE', category: 'engineering', description: 'Electronics, communication and embedded system technologies.', display_order: 3 },
  { name: 'CIVIL', category: 'engineering', description: 'Design, planning and structural engineering skills.', display_order: 4 },
  { name: 'MECH', category: 'engineering', description: 'Mechanical design and industry-relevant engineering tools.', display_order: 5 },

  // Arts & Science
  { name: 'B.Sc Computer Science', category: 'arts-science', description: 'Practical programming and computing skills for B.Sc Computer Science students.', display_order: 1 },
  { name: 'BCA', category: 'arts-science', description: 'Practical computing and application development skills for BCA students.', display_order: 2 },
  { name: 'B.Com', category: 'arts-science', description: 'Commerce, accounting and business application skills for B.Com students.', display_order: 3 },
  { name: 'M.Com', category: 'arts-science', description: 'Advanced commerce and accounting skill development.', display_order: 4 },
  { name: 'BBA', category: 'arts-science', description: 'Business and management skill development for BBA students.', display_order: 5 },
  { name: 'MBA', category: 'arts-science', description: 'Professional management and business skill development.', display_order: 6 },
  { name: 'B.Sc Mathematics', category: 'arts-science', description: 'Practical mathematical problem-solving and tool support.', display_order: 7 },
  { name: 'B.Sc Physics', category: 'arts-science', description: 'Practical physics learning support and applied skills.', display_order: 8 },
  { name: 'B.Sc Chemistry', category: 'arts-science', description: 'Practical chemistry learning support and applied skills.', display_order: 9 },
  { name: 'BA English', category: 'arts-science', description: 'Communication, language and computer skills for BA English students.', display_order: 10 },
];

const COURSES = [
  // CSE / IT
  { name: 'C Programming', department: 'CSE / IT', category: 'engineering', duration: '4 Weeks', mode: 'Offline / Online', featured: 1, short_description: 'Build a strong foundation in programming with C.', description: 'Learn the fundamentals of programming using C.', what_you_learn: 'C syntax and program structure\nVariables, loops and functions\nArrays, strings and pointers\nProblem-solving with C' },
  { name: 'C++', department: 'CSE / IT', category: 'engineering', duration: '4 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Learn object-oriented programming with C++.', description: 'Understand object-oriented programming concepts using C++.', what_you_learn: 'OOP concepts\nClasses and objects\nInheritance and polymorphism\nHands-on coding practice' },
  { name: 'Java', department: 'CSE / IT', category: 'engineering', duration: '6 Weeks', mode: 'Offline / Online', featured: 1, short_description: 'Master core Java and object-oriented programming.', description: 'A practical Java course covering core concepts, OOP, collections and application building basics.', what_you_learn: 'Core Java fundamentals\nObject-oriented programming\nCollections and exception handling\nBuilding simple applications' },
  { name: 'Python', department: 'CSE / IT', category: 'engineering', duration: '6 Weeks', mode: 'Offline / Online', featured: 1, short_description: 'Learn Python for programming and real-world applications.', description: 'Start coding with Python through practical examples and hands-on exercises.', what_you_learn: 'Python basics and syntax\nData structures\nFile handling and modules\nMini projects and practice' },
  { name: 'Full Stack Development', department: 'CSE / IT', category: 'engineering', duration: '12 Weeks', mode: 'Offline / Online', featured: 1, short_description: 'Build complete web applications from front end to back end.', description: 'Learn to build end-to-end web applications using modern front-end and back-end technologies.', what_you_learn: 'HTML, CSS, JavaScript\nFront-end development\nBack-end basics and APIs\nBuild a complete web project' },
  { name: 'MERN Stack', department: 'CSE / IT', category: 'engineering', duration: '12 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Develop modern web apps using MongoDB, Express, React and Node.', description: 'A practical MERN stack program covering React, Node.js, Express and MongoDB.', what_you_learn: 'React fundamentals\nNode.js and Express APIs\nMongoDB basics\nFull MERN project' },
  { name: 'Web Development', department: 'CSE / IT', category: 'engineering', duration: '8 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Learn to create responsive and modern websites.', description: 'Learn HTML, CSS, JavaScript and responsive design.', what_you_learn: 'HTML & CSS\nJavaScript basics\nResponsive design\nWebsite project' },
  { name: 'Artificial Intelligence', department: 'CSE / IT', category: 'engineering', duration: '8 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Understand the fundamentals of AI with practical examples.', description: 'An introductory course to artificial intelligence concepts, tools and real-world applications.', what_you_learn: 'AI fundamentals\nSearch and problem solving basics\nIntro to intelligent systems\nPractical AI examples' },
  { name: 'Machine Learning', department: 'CSE / IT', category: 'engineering', duration: '8 Weeks', mode: 'Offline / Online', featured: 1, short_description: 'Learn machine learning concepts through hands-on practice.', description: 'Explore machine learning basics, algorithms and practical model building with Python.', what_you_learn: 'ML concepts and workflow\nSupervised learning basics\nModel evaluation\nHands-on mini projects' },
  { name: 'Data Science', department: 'CSE / IT', category: 'engineering', duration: '10 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Work with data to discover insights and build skills.', description: 'Learn the basics of data analysis, visualization and introductory machine learning concepts.', what_you_learn: 'Data analysis basics\nWorking with Python libraries\nData visualization\nIntro to predictive models' },

  // EEE
  { name: 'Electrical Machines', department: 'EEE', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Understand the working and applications of electrical machines.', description: 'Practical learning on electrical machines, their operation and real-world applications.', what_you_learn: 'Machine fundamentals\nOperation and characteristics\nPractical applications\nProblem solving' },
  { name: 'Power Systems', department: 'EEE', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Learn the basics of power generation, transmission and distribution.', description: 'A practical course covering the core concepts of electrical power systems.', what_you_learn: 'Power generation basics\nTransmission and distribution\nSystem analysis fundamentals\nPractical examples' },
  { name: 'Power Electronics', department: 'EEE', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Explore power electronic devices and converters.', description: 'Learn about power semiconductor devices, converters and their applications.', what_you_learn: 'Power devices\nConverters and inverters\nControl basics\nApplications' },
  { name: 'Electrical Design', department: 'EEE', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Learn practical electrical design concepts and tools.', description: 'Build skills in electrical design with practical exercises.', what_you_learn: 'Design fundamentals\nCircuit design practice\nStandards overview\nPractical design tasks' },

  // ECE
  { name: 'VLSI', department: 'ECE', category: 'engineering', duration: '8 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Introduction to VLSI design concepts and flow.', description: 'Learn the fundamentals of VLSI design, digital design basics and the VLSI flow.', what_you_learn: 'Digital design basics\nVLSI design flow\nHDL introduction\nPractical exercises' },
  { name: 'VLSI Design', department: 'ECE', category: 'engineering', duration: '8 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Practical VLSI design flow and digital design.', description: 'Learn VLSI design concepts with hands-on exercises.', what_you_learn: 'Digital design\nVLSI flow\nHDL basics\nPractical exercises' },
  { name: 'Embedded Systems', department: 'ECE', category: 'engineering', duration: '6 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Build embedded projects with microcontrollers.', description: 'Hands-on embedded systems training covering microcontrollers, sensors and real-time applications.', what_you_learn: 'Microcontroller programming\nSensor interfacing\nEmbedded C\nReal-time mini project' },
  { name: 'IoT', department: 'ECE', category: 'engineering', duration: '6 Weeks', mode: 'Offline / Online', featured: 1, short_description: 'Learn to build connected IoT applications.', description: 'Practical IoT training covering sensors, microcontrollers and cloud-connected projects.', what_you_learn: 'IoT fundamentals\nSensors and actuators\nConnectivity basics\nIoT mini project' },
  { name: 'Internet of Things', department: 'ECE', category: 'engineering', duration: '6 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Build connected IoT applications.', description: 'Learn IoT fundamentals with practical projects.', what_you_learn: 'IoT fundamentals\nSensors and actuators\nConnectivity basics\nIoT mini project' },
  { name: 'PCB Design', department: 'ECE', category: 'engineering', duration: '4 Weeks', mode: 'Offline', featured: 0, short_description: 'Design and understand printed circuit boards.', description: 'Learn PCB design concepts, schematic capture and layout basics.', what_you_learn: 'PCB basics\nSchematic design\nLayout fundamentals\nDesign practice' },

  // CIVIL
  { name: 'AutoCAD (Civil)', department: 'CIVIL', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Learn 2D drafting and design with AutoCAD.', description: 'Practical AutoCAD training for civil engineering drafting and planning.', what_you_learn: 'AutoCAD interface\n2D drafting\nDrawing standards\nCivil drafting practice' },
  { name: 'Revit Architecture', department: 'CIVIL', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Create building designs using Revit.', description: 'Learn architectural modeling and documentation using Revit.', what_you_learn: 'Revit basics\nBuilding modeling\nDocumentation\nPractical project' },
  { name: 'STAAD Pro', department: 'CIVIL', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Structural analysis and design with STAAD Pro.', description: 'Hands-on training in structural analysis and design using STAAD Pro.', what_you_learn: 'STAAD Pro basics\nStructural modeling\nAnalysis and design\nPractice problems' },

  // MECH
  { name: 'AutoCAD', department: 'MECH', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Mechanical drafting and design using AutoCAD.', description: 'Learn mechanical drafting and 2D design using AutoCAD.', what_you_learn: 'AutoCAD basics\nMechanical drafting\nDimensioning\nPractice drawings' },
  { name: 'AutoCAD (Mechanical)', department: 'MECH', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Mechanical drafting and design using AutoCAD.', description: 'Learn mechanical drafting and 2D design using AutoCAD.', what_you_learn: 'AutoCAD basics\nMechanical drafting\nDimensioning\nPractice drawings' },
  { name: 'SolidWorks', department: 'MECH', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: '3D modeling and design with SolidWorks.', description: 'Hands-on SolidWorks training for 3D part modeling and assemblies.', what_you_learn: '3D part modeling\nAssemblies\nDrawings\nDesign practice' },
  { name: 'CATIA', department: 'MECH', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Learn product design using CATIA.', description: 'Practical CATIA training for product design and modeling.', what_you_learn: 'CATIA interface\nPart design\nAssembly basics\nPractice models' },
  { name: 'ANSYS', department: 'MECH', category: 'engineering', duration: '6 Weeks', mode: 'Offline', featured: 0, short_description: 'Simulation and analysis with ANSYS.', description: 'Learn basic simulation and analysis using ANSYS.', what_you_learn: 'ANSYS basics\nPre-processing\nAnalysis\nResult interpretation' },

  // Arts & Science departments
  { name: 'Programming with Python', department: 'B.Sc Computer Science', category: 'arts-science', duration: '6 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Python programming support for B.Sc Computer Science students.', description: 'Practical Python programming sessions for B.Sc Computer Science students.', what_you_learn: 'Python fundamentals\nData structures\nFile handling\nMini projects' },
  { name: 'Web Development Basics', department: 'BCA', category: 'arts-science', duration: '6 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Practical web development skills for BCA students.', description: 'Learn HTML, CSS, JavaScript and basic web application development.', what_you_learn: 'HTML and CSS\nJavaScript basics\nResponsive pages\nMini website project' },
  { name: 'Tally', department: 'B.Com', category: 'arts-science', duration: '4 Weeks', mode: 'Offline / Online', featured: 1, short_description: 'Learn Tally with practical accounting exercises.', description: 'Practical Tally training for commerce students.', what_you_learn: 'Tally interface\nLedger management\nAccounting entries\nReports' },
  { name: 'Advanced Excel', department: 'B.Com', category: 'arts-science', duration: '3 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Spreadsheet skills for commerce students.', description: 'Practical Excel training for accounting and business tasks.', what_you_learn: 'Formulas\nWorksheets\nCharts\nBusiness reports' },
  { name: 'Business Accounting', department: 'M.Com', category: 'arts-science', duration: '4 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Advanced accounting practice for M.Com students.', description: 'Practical advanced accounting and reporting skills.', what_you_learn: 'Financial accounting\nReporting\nPractical exercises\nCase studies' },
  { name: 'Business Communication', department: 'BBA', category: 'arts-science', duration: '3 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Communication skills for management students.', description: 'Build professional communication and presentation skills.', what_you_learn: 'Business writing\nPresentations\nTeam communication\nInterviews' },
  { name: 'Management Skills', department: 'MBA', category: 'arts-science', duration: '4 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Practical management and leadership skills.', description: 'Skill support for MBA students covering management fundamentals.', what_you_learn: 'Management basics\nLeadership\nDecision making\nPresentations' },
  { name: 'Mathematics for Engineers', department: 'B.Sc Mathematics', category: 'arts-science', duration: '4 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Applied mathematics with practical examples.', description: 'Practical mathematics support with engineering and computing examples.', what_you_learn: 'Calculus basics\nLinear algebra\nProblem solving\nApplied examples' },
  { name: 'Physics Practical Support', department: 'B.Sc Physics', category: 'arts-science', duration: '4 Weeks', mode: 'Offline', featured: 0, short_description: 'Hands-on support for physics practicals.', description: 'Guided practical learning support for B.Sc Physics students.', what_you_learn: 'Practical techniques\nMeasurements\nLab records\nProject support' },
  { name: 'Chemistry Practical Support', department: 'B.Sc Chemistry', category: 'arts-science', duration: '4 Weeks', mode: 'Offline', featured: 0, short_description: 'Hands-on support for chemistry practicals.', description: 'Guided practical learning support for B.Sc Chemistry students.', what_you_learn: 'Lab techniques\nSafety\nObservations\nProject support' },
  { name: 'English Communication', department: 'BA English', category: 'arts-science', duration: '4 Weeks', mode: 'Offline / Online', featured: 0, short_description: 'Spoken and written English communication skills.', description: 'Communication and language skill development for BA English students.', what_you_learn: 'Spoken English\nWriting skills\nPresentation\nConversation practice' },
];

// Legacy broad departments and their courses are retained for existing databases.
// They are only inserted when missing; no existing row is deleted or renamed.
const LEGACY_DEPARTMENTS = [
  { name: 'Computer Applications', category: 'arts-science', description: 'Build strong computing and application development skills.', display_order: 20 },
  { name: 'Commerce', category: 'arts-science', description: 'Commerce and accounting-focused skill development programs.', display_order: 21 },
  { name: 'Management', category: 'arts-science', description: 'Develop management and business fundamentals.', display_order: 22 },
  { name: 'Science', category: 'arts-science', description: 'Strengthen core science knowledge with practical learning support.', display_order: 23 },
  { name: 'Arts', category: 'arts-science', description: 'Programs that support language and arts students.', display_order: 24 },
];

const LEGACY_COURSES = [
  { name: 'B.Sc Computer Science', department: 'Computer Applications', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Skill support and practical training for B.Sc CS students.', description: 'Practical skill development support for B.Sc Computer Science students.', what_you_learn: 'Programming fundamentals\nPractical lab support\nProject guidance\nSkill development' },
  { name: 'BCA', department: 'Computer Applications', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Practical computing skills for BCA students.', description: 'Skill development and practical training support for BCA students.', what_you_learn: 'Programming basics\nWeb and software skills\nProject support\nCareer-ready skills' },
  { name: 'M.Sc Computer Science', department: 'Computer Applications', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Advanced skill support for M.Sc CS students.', description: 'Advanced practical training and project guidance.', what_you_learn: 'Advanced programming\nProject development\nTechnical skills\nGuided practice' },
  { name: 'B.Com', department: 'Commerce', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Skill development support for B.Com students.', description: 'Practical skill-building sessions for commerce students.', what_you_learn: 'Accounting basics\nComputer applications\nPractical skills\nCareer support' },
  { name: 'B.Com CA', department: 'Commerce', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Commerce with computer application skills.', description: 'Training support combining commerce and computer application skills.', what_you_learn: 'Accounting tools\nOffice applications\nPractical computing\nProject support' },
  { name: 'M.Com', department: 'Commerce', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Advanced commerce skill development.', description: 'Skill development and practical support for M.Com students.', what_you_learn: 'Advanced commerce concepts\nAnalytical skills\nPractical tools\nGuided learning' },
  { name: 'BBA', department: 'Management', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Management and business skill development for BBA.', description: 'Practical training to build business and management skills.', what_you_learn: 'Business basics\nCommunication skills\nPractical tools\nProject support' },
  { name: 'MBA', department: 'Management', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Professional skill support for MBA students.', description: 'Skill development and practical support for MBA students.', what_you_learn: 'Management tools\nAnalytical skills\nPresentation skills\nCareer-focused learning' },
  { name: 'B.Sc Mathematics', department: 'Science', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Skill support for B.Sc Mathematics students.', description: 'Practical learning support and skill development.', what_you_learn: 'Problem-solving skills\nPractical tools\nAcademic support\nProject guidance' },
  { name: 'B.Sc Physics', department: 'Science', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Skill support for B.Sc Physics students.', description: 'Practical learning support for physics students.', what_you_learn: 'Core concepts support\nPractical skills\nTools and applications\nProject guidance' },
  { name: 'B.Sc Chemistry', department: 'Science', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Skill support for B.Sc Chemistry students.', description: 'Practical learning support for chemistry students.', what_you_learn: 'Core concepts support\nPractical skills\nLab-oriented learning\nProject guidance' },
  { name: 'BA English', department: 'Arts', category: 'arts-science', duration: 'Program Support', mode: 'Offline / Online', featured: 0, short_description: 'Communication and skill development for BA English.', description: 'Skill development support for BA English students.', what_you_learn: 'Communication skills\nPractical learning\nComputer basics\nConfidence building' },
];

// New Arts & Science - Management courses. They are inserted only when missing,
// so existing admin-managed courses are never changed.
const MANAGEMENT_STATISTICAL_COURSES = [
  {
    name: 'Statistical Analysis',
    department: 'Management',
    category: 'arts-science',
    duration: '6 Weeks',
    mode: 'Offline / Online',
    featured: 0,
    short_description: 'Learn to organise data and use simple statistics for management decisions.',
    description: 'Study averages, variation, probability, sampling and basic tests with simple business examples. Practical work uses Excel and SPSS to turn survey data into short, clear reports.',
    what_you_learn: [
      'Organise and clean data for analysis',
      'Calculate averages, spread and percentages',
      'Understand probability and sampling basics',
      'Explain results for simple business decisions',
    ].join('\n'),
    syllabus: [
      'Module 1: Data Basics - Arrange tables, clean values and understand data types.',
      'Module 2: Descriptive Statistics - Find mean, median, spread and charts in Excel.',
      'Module 3: Tests and Reports - Try basic sampling and tests in SPSS, then write findings.',
    ].join('\n'),
    topics: [
      'Excel tables, formulas and charts',
      'SPSS frequency tables and basic tests',
      'Survey data cleaning',
      'Business reports and result explanation',
    ].join('\n'),
  },
  {
    name: 'SPSS Training',
    department: 'Management',
    category: 'arts-science',
    duration: '5 Weeks',
    mode: 'Offline / Online',
    featured: 0,
    short_description: 'Learn SPSS basics for entering data, running tests and reading output.',
    description: 'Work with SPSS variable setup, data cleaning, frequency tables and common tests. Practice uses sample survey files and clear output tables to explain results.',
    what_you_learn: [
      'Set up variables and enter data in SPSS',
      'Clean and check survey responses',
      'Run frequencies, cross-tabs and t-tests',
      'Read SPSS output and write short findings',
    ].join('\n'),
    syllabus: [
      'Module 1: SPSS Basics - Set variables, enter data and save SPSS files.',
      'Module 2: Data Cleaning - Check missing values, recode answers and add labels.',
      'Module 3: Tests and Charts - Run frequencies, cross-tabs, t-tests and simple charts.',
    ].join('\n'),
    topics: [
      'SPSS Data Editor and Variable View',
      'Recoding, labels and missing values',
      'Frequencies, cross-tabs and t-tests',
      'Output tables, charts and short reports',
    ].join('\n'),
  },
  {
    name: 'PLS-SEM',
    department: 'Management',
    category: 'arts-science',
    duration: '6 Weeks',
    mode: 'Offline / Online',
    featured: 0,
    short_description: 'Learn PLS-SEM basics for analysing survey-based research models.',
    description: 'Understand constructs, indicators, reliability, validity and path results in simple terms. Practice uses SmartPLS to build a small model, check results and explain findings.',
    what_you_learn: [
      'Build a simple research model in SmartPLS',
      'Check reliability and validity of answers',
      'Read path coefficients and R-square',
      'Present model results in plain language',
    ].join('\n'),
    syllabus: [
      'Module 1: Model Setup - Draw constructs, indicators and paths in SmartPLS.',
      'Module 2: Measurement Checks - Review loadings, reliability and validity.',
      'Module 3: Structural Results - Read paths and R-square, then write a short summary.',
    ].join('\n'),
    topics: [
      'SmartPLS model building',
      'Survey questionnaire data',
      'Reliability and validity checks',
      'Path coefficients, R-square and interpretation',
    ].join('\n'),
  },
  {
    name: 'R Programming',
    department: 'Management',
    category: 'arts-science',
    duration: '6 Weeks',
    mode: 'Offline / Online',
    featured: 0,
    short_description: 'Learn R basics for data handling, analysis and simple charts.',
    description: 'Work with R syntax, vectors, data frames, packages and basic statistics. Practice uses RStudio and sample datasets to clean data, summarise results and create charts.',
    what_you_learn: [
      'Write basic R code in RStudio',
      'Work with vectors, lists and data frames',
      'Clean and summarise sample datasets',
      'Create simple charts with ggplot2',
    ].join('\n'),
    syllabus: [
      'Module 1: R Basics - Use RStudio, syntax, vectors and data types.',
      'Module 2: Data Handling - Import files, clean values and use data frames.',
      'Module 3: Analysis and Charts - Summarise data and build simple ggplot2 charts.',
    ].join('\n'),
    topics: [
      'RStudio and base R syntax',
      'dplyr for data cleaning',
      'ggplot2 for simple charts',
      'Basic statistics and sample reports',
    ].join('\n'),
  },
];

const ALL_DEPARTMENTS = [...DEPARTMENTS, ...LEGACY_DEPARTMENTS];
const ALL_COURSES = [...COURSES, ...LEGACY_COURSES, ...MANAGEMENT_STATISTICAL_COURSES];

module.exports = {
  CATEGORIES,
  DEPARTMENTS,
  COURSES,
  LEGACY_DEPARTMENTS,
  LEGACY_COURSES,
  MANAGEMENT_STATISTICAL_COURSES,
  ALL_DEPARTMENTS,
  ALL_COURSES,
};

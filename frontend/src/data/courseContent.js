// Course-specific fallback content. Used ONLY when DB/admin content is missing.
// DB/admin-managed course data always takes precedence in CourseDetails.

const content = [
  {
    match: ['python programming basic advanced', 'python programming basic & advanced', 'python programming', 'python basics', 'python'],
    about: 'This course builds strong Python fundamentals and moves into advanced programming concepts with hands-on practice.',
    description: 'Learn Python from core syntax to advanced application development. Practice includes real coding exercises, problem solving, and mini projects using Python 3 and common tools.',
    learn: [
      'Python fundamentals and syntax',
      'Variables, data types, and operators',
      'Conditional statements and loops',
      'Functions and modules',
      'Object-oriented programming in Python',
      'File handling and exception handling',
      'Libraries and practical projects',
      'Advanced Python applications'
    ],
    practical: 'Hands-on coding sessions, assignments, debugging practice, and mini projects to build confidence in real-world Python programming.',
    modules: [
      { title: 'Module 1: Python Fundamentals', text: 'Python setup, syntax, variables, data types, and operators.' },
      { title: 'Module 2: Control Flow', text: 'Conditional statements, loops, and logical problem solving.' },
      { title: 'Module 3: Functions & Modules', text: 'Reusable functions, modules, packages, and code organization.' },
      { title: 'Module 4: Data Structures', text: 'Lists, tuples, sets, dictionaries, and practical data handling.' },
      { title: 'Module 5: OOP using Python', text: 'Classes, objects, inheritance, and object-oriented design basics.' },
      { title: 'Module 6: File Handling & Exceptions', text: 'Read/write files, handle errors, and build robust scripts.' },
      { title: 'Module 7: Libraries & Practical Projects', text: 'Work with useful Python libraries and build mini projects.' },
      { title: 'Module 8: Advanced Python Applications', text: 'Advanced concepts, best practices, and real-world application development.' }
    ],
    who: 'Students, freshers, and beginners who want strong Python programming skills for academics, projects, or careers.',
    skills: ['Python coding', 'Problem solving', 'OOP', 'Scripting and automation'],
  },
  {
    match: ['python with ai & machine learning', 'python with ai and machine learning', 'python with ai/ml', 'python ai machine learning', 'ai & machine learning'],
    about: 'Learn how Python powers AI and Machine Learning through practical data handling, model building, and real-world mini projects.',
    description: 'This course covers Python for data analysis, machine learning concepts, model training, evaluation, and introductory AI workflows using industry-relevant libraries.',
    learn: [
      'Python for AI and Machine Learning',
      'NumPy and Pandas for data handling',
      'Data cleaning and preprocessing',
      'Data visualization',
      'Statistics for machine learning',
      'Supervised learning',
      'Unsupervised learning',
      'Model training and evaluation',
      'Scikit-learn workflows',
      'AI/ML hands-on projects'
    ],
    practical: 'Hands-on practice with datasets, preprocessing, model building, evaluation, and guided AI/ML mini projects.',
    modules: [
      { title: 'Module 1: Python for AI & ML', text: 'Python refresher for data work, notebooks, and development workflow.' },
      { title: 'Module 2: NumPy and Pandas', text: 'Data arrays, dataframes, manipulation, and analysis.' },
      { title: 'Module 3: Data Cleaning & Preprocessing', text: 'Handle missing values, formatting, encoding, and feature preparation.' },
      { title: 'Module 4: Data Visualization', text: 'Visualize patterns and insights using charts and plots.' },
      { title: 'Module 5: Statistics for Machine Learning', text: 'Core statistical concepts used in ML model understanding.' },
      { title: 'Module 6: Supervised Learning', text: 'Regression/classification algorithms and practical use cases.' },
      { title: 'Module 7: Unsupervised Learning', text: 'Clustering and pattern discovery techniques.' },
      { title: 'Module 8: Model Training & Evaluation', text: 'Train/test split, metrics, validation, and model improvement.' },
      { title: 'Module 9: Scikit-learn', text: 'Build ML pipelines and models using scikit-learn.' },
      { title: 'Module 10: AI/ML Hands-on Projects', text: 'Apply learning in guided real-world mini projects.' }
    ],
    who: 'Students and professionals who know basic Python or programming basics and want to enter AI/ML.',
    skills: ['Data analysis', 'Machine learning', 'Model evaluation', 'Scikit-learn'],
  },
  {
    match: ['full stack development', 'full stack'],
    about: 'Learn to build complete web applications from frontend to backend with practical project-based training.',
    description: 'This course covers modern web development including UI, client-side scripting, React, backend APIs, databases, authentication, and deployment-oriented project practice.',
    learn: [
      'Build responsive pages with HTML and CSS',
      'Program interactivity with JavaScript',
      'Create modern UIs with React.js',
      'Build backend services with Node.js and Express.js',
      'Design and use REST APIs',
      'Manage databases',
      'Implement authentication basics',
      'Develop complete full stack projects'
    ],
    practical: 'Build real web app features end-to-end: UI screens, APIs, database integration, and a full stack project.',
    modules: [
      { title: 'Module 1: HTML and CSS', text: 'Responsive layouts, semantic HTML, and modern styling.' },
      { title: 'Module 2: JavaScript', text: 'Core JS concepts, DOM, events, and logic building.' },
      { title: 'Module 3: React.js', text: 'Components, props, state, and modern frontend development.' },
      { title: 'Module 4: Node.js and Express.js', text: 'Server-side development and backend application structure.' },
      { title: 'Module 5: REST APIs', text: 'Design and build APIs for frontend-backend communication.' },
      { title: 'Module 6: Database Management', text: 'Store, query, and manage application data.' },
      { title: 'Module 7: Authentication', text: 'User login/signup basics and secure access flow.' },
      { title: 'Module 8: Full Stack Project Development', text: 'Integrate frontend, backend, and database into a complete project.' }
    ],
    who: 'Students and beginners who want practical web development skills for projects and jobs.',
    skills: ['Frontend development', 'React', 'Node/Express', 'Database & APIs'],
  },
  {
    match: ['digital marketing'],
    about: 'A practical digital marketing course covering SEO, social media, ads, content, analytics, and campaign execution.',
    description: 'Learn how to plan and run digital campaigns, improve visibility with SEO, manage social media, understand Google Ads, and measure performance with analytics.',
    learn: [
      'Digital marketing fundamentals',
      'SEO basics and on-page concepts',
      'Social media marketing',
      'Google Ads fundamentals',
      'Content marketing',
      'Email marketing',
      'Google Analytics basics',
      'Campaign planning and analysis'
    ],
    practical: 'Hands-on exercises in campaign planning, SEO/content tasks, social media strategy, and analytics review.',
    modules: [
      { title: 'Module 1: Digital Marketing Fundamentals', text: 'Core concepts, channels, and digital strategy basics.' },
      { title: 'Module 2: SEO', text: 'Search engine optimization fundamentals and best practices.' },
      { title: 'Module 3: Social Media Marketing', text: 'Platform strategy, content planning, and engagement.' },
      { title: 'Module 4: Google Ads', text: 'Ad campaign basics, structure, and targeting concepts.' },
      { title: 'Module 5: Content Marketing', text: 'Create useful content that supports brand and SEO goals.' },
      { title: 'Module 6: Email Marketing', text: 'Campaign basics, audience messaging, and best practices.' },
      { title: 'Module 7: Google Analytics', text: 'Track performance and understand key metrics.' },
      { title: 'Module 8: Campaign Analysis', text: 'Measure results and improve campaigns with data.' }
    ],
    who: 'Students, business owners, and beginners who want practical digital marketing skills.',
    skills: ['SEO', 'Social media', 'Ads & analytics', 'Campaign planning'],
  },
  {
    match: ['spss training', 'spss'],
    about: 'Learn SPSS for data entry, statistical analysis, and interpretation with practical research-oriented exercises.',
    description: 'This course covers SPSS fundamentals, data management, descriptive and inferential statistics, and reporting of results for academic and research use.',
    learn: [
      'Introduction to SPSS interface and workflow',
      'Data entry and data management',
      'Descriptive statistics',
      'Hypothesis testing',
      'Correlation and regression',
      'ANOVA',
      'Interpretation and reporting'
    ],
    practical: 'Work with real/sample datasets, run statistical tests in SPSS, and interpret outputs for reports.',
    modules: [
      { title: 'Module 1: Introduction to SPSS', text: 'SPSS interface, variables, and dataset setup.' },
      { title: 'Module 2: Data Entry & Data Management', text: 'Enter, clean, label, and manage data.' },
      { title: 'Module 3: Descriptive Statistics', text: 'Summaries, frequencies, charts, and basic analysis.' },
      { title: 'Module 4: Hypothesis Testing', text: 't-tests and common statistical tests in SPSS.' },
      { title: 'Module 5: Correlation and Regression', text: 'Relationship analysis and predictive basics.' },
      { title: 'Module 6: ANOVA', text: 'Compare group means and interpret results.' },
      { title: 'Module 7: Interpretation and Reporting', text: 'Read outputs and present findings clearly.' }
    ],
    who: 'Students, researchers, and professionals who need statistical analysis skills.',
    skills: ['SPSS', 'Statistical analysis', 'Hypothesis testing', 'Research reporting'],
  },
  {
    match: ['matlab training', 'matlab'],
    about: 'Practical MATLAB training for computation, programming, visualization, simulation, and engineering applications.',
    description: 'Learn MATLAB fundamentals, matrix operations, scripting, plotting, numerical methods, and simulation workflows used in engineering and technical problem solving.',
    learn: [
      'MATLAB fundamentals and interface',
      'Variables and matrices',
      'MATLAB programming',
      'Data visualization',
      'Numerical computation',
      'Simulation and modelling',
      'Engineering applications'
    ],
    practical: 'Hands-on MATLAB exercises including matrix computations, scripts/functions, plots, and simulation tasks.',
    modules: [
      { title: 'Module 1: MATLAB Fundamentals', text: 'Interface, commands, and basic workflow.' },
      { title: 'Module 2: Variables and Matrices', text: 'Matrix operations and data handling in MATLAB.' },
      { title: 'Module 3: MATLAB Programming', text: 'Scripts, functions, loops, and conditions.' },
      { title: 'Module 4: Data Visualization', text: '2D/3D plots and visual analysis.' },
      { title: 'Module 5: Numerical Computation', text: 'Solving mathematical and engineering problems numerically.' },
      { title: 'Module 6: Simulation and Modelling', text: 'Build and analyze simple simulation models.' },
      { title: 'Module 7: Engineering Applications', text: 'Apply MATLAB to practical engineering use cases.' }
    ],
    who: 'Engineering students and professionals who need MATLAB for computation and projects.',
    skills: ['MATLAB programming', 'Matrix computation', 'Visualization', 'Simulation'],
  },
  {
    match: ['c programming', 'c language'],
    about: 'This course teaches C programming fundamentals and problem solving.',
    description: 'Learn C syntax, control flow, functions, arrays, pointers, and file handling with hands-on lab practice.',
    learn: ['Write and run C programs', 'Use loops and functions', 'Work with arrays and pointers', 'Debug code'],
    practical: 'Lab tasks like calculators, patterns, and small file programs with compile-and-debug practice.',
    modules: [
      { title: 'Module 1: C Basics', text: 'Syntax, data types, and input/output.' },
      { title: 'Module 2: Logic and Functions', text: 'Conditions, loops, and reusable functions.' },
      { title: 'Module 3: Pointers and Files', text: 'Pointers, arrays, and basic file handling.' }
    ],
    who: 'Beginners in programming from CS/IT/engineering streams.',
    skills: ['Procedural coding', 'Memory basics', 'Problem solving', 'Debugging'],
  },
  {
    match: ['c++', 'cpp', 'c plus plus', 'cplusplus'],
    about: 'This course teaches C++ programming with object-oriented concepts.',
    description: 'Learn C++ syntax, classes, inheritance, polymorphism, and STL with practical coding exercises.',
    learn: ['Write C++ programs', 'Create classes and objects', 'Use inheritance and polymorphism', 'Work with STL containers'],
    practical: 'Console applications and lab exercises using modern C++ practices.',
    modules: [
      { title: 'Module 1: C++ Basics', text: 'Syntax, data types, and control flow.' },
      { title: 'Module 2: Object-Oriented Programming', text: 'Classes, objects, inheritance, and polymorphism.' },
      { title: 'Module 3: STL and Projects', text: 'STL containers/algorithms and a small project.' }
    ],
    who: 'CS/IT/engineering students who know basic programming.',
    skills: ['OOP', 'STL', 'C++ coding', 'Problem solving'],
  },
  {
    match: ['java programming', 'core java', 'advanced java', 'java'],
    about: 'This course teaches Java programming for building reliable applications.',
    description: 'Learn Java syntax, OOP, collections, exception handling, and practical application development.',
    learn: ['Write Java programs', 'Apply OOP concepts', 'Use collections and exceptions', 'Build small Java applications'],
    practical: 'Hands-on coding in IDE with real exercises and mini projects.',
    modules: [
      { title: 'Module 1: Java Basics', text: 'Syntax, data types, and control flow.' },
      { title: 'Module 2: OOP in Java', text: 'Classes, inheritance, interfaces, and polymorphism.' },
      { title: 'Module 3: Collections & Project', text: 'Collections, exceptions, and a mini project.' }
    ],
    who: 'Students who want strong Java fundamentals for projects and placements.',
    skills: ['Java coding', 'OOP', 'Collections', 'Debugging'],
  },
  {
    match: ['mern stack', 'mern'],
    about: 'Build web applications using MongoDB, Express.js, React, and Node.js.',
    description: 'Learn end-to-end MERN development including React UI, Express APIs, MongoDB data, and project integration.',
    learn: ['Build React interfaces', 'Create Express APIs', 'Store data in MongoDB', 'Integrate a MERN app'],
    practical: 'Build a MERN project with frontend, backend, and database integration.',
    modules: [
      { title: 'Module 1: React Front End', text: 'Components, state, and UI development.' },
      { title: 'Module 2: Node & Express Backend', text: 'REST APIs and server-side logic.' },
      { title: 'Module 3: MongoDB & Integration', text: 'Data modeling, CRUD, and full app integration.' }
    ],
    who: 'Students who know JavaScript basics and want full stack MERN skills.',
    skills: ['React', 'Express/Node', 'MongoDB', 'API integration'],
  },
];

function normalize(s) {
  return String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9+]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function scoreMatch(courseName, entry) {
  const name = normalize(courseName);
  if (!name) return 0;
  let best = 0;
  for (const raw of entry.match || []) {
    const m = normalize(raw);
    if (!m) continue;
    if (name === m) return 1000 + m.length;
    // phrase/word-boundary match (prevents "c" matching inside "machine")
    const re = new RegExp('(^| )' + escapeRegex(m) + '( |$)');
    if (re.test(name)) best = Math.max(best, 200 + m.length);
    // multi-word phrase containment
    if (m.includes(' ') && name.includes(m)) best = Math.max(best, 150 + m.length);
  }
  return best;
}

export function getCourseContent(name) {
  let best = null;
  let bestScore = 0;
  for (const entry of content) {
    const s = scoreMatch(name, entry);
    if (s > bestScore) { bestScore = s; best = entry; }
  }
  // require a meaningful match; avoid accidental weak matches
  return bestScore >= 100 ? best : null;
}

export default content;

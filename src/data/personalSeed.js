// Rohan Kumar's Personal Workspace Seed (Exams, GitHub, AI/System Design/Programming Resources & Notes)
// Versioned via storageService.js so every user edit persists cleanly in localStorage.

export const PERSONAL_SEED = {
  version: 7,
  user: {
    name: 'Rohan Kumar',
    role: 'AI Engineer & Competitive Aspirant',
    brandName: 'PathFlow'
  },
  github: {
    username: 'Rohan00kumar',
    token: '',
    profile: {
      login: 'Rohan00kumar',
      name: 'Rohan Kumar',
      bio: 'Passionate Developer | Open Source Contributor | Problem Solver',
      avatar_url: 'https://github.com/Rohan00kumar.png',
      html_url: 'https://github.com/Rohan00kumar',
      public_repos: 50,
      followers: 3,
      following: 0
    },
    lastSynced: null
  },
  exams: [
    {
      id: 'exam-afcat-2027',
      title: 'AFCAT (Air Force Common Admission Test)',
      category: 'Non Technical',
      organization: 'Indian Air Force',
      examType: 'Defence Officer Recruitment',
      registrationStart: '2026-11-09',
      registrationEnd: '2026-12-11',
      examDate: '2027-01-31',
      registrationCompleted: true,
      status: 'in_preparation',
      totalMarks: 300,
      cutoffMarks: 155,
      targetMarks: 205,
      examPattern: {
        mode: 'Online CBT',
        duration: '120 Mins',
        totalQuestions: '100 Questions',
        negativeMarking: '-1 per wrong (+3 correct)'
      },
      websiteUrl: 'https://afcat.cdac.in',
      subjects: [
        { id: 'afcat-1', name: 'General Awareness (GK & Static)', category: 'GK & Static', questions: 25, marks: 75, status: 'in_progress' },
        { id: 'afcat-2', name: 'Verbal Ability in English', category: 'English', questions: 25, marks: 75, status: 'completed' },
        { id: 'afcat-3', name: 'Numerical Ability (Quant)', category: 'Quant', questions: 20, marks: 60, status: 'in_progress' },
        { id: 'afcat-4', name: 'Reasoning & Military Aptitude', category: 'Reasoning', questions: 30, marks: 90, status: 'in_progress' }
      ]
    },
    {
      id: 'exam-barc-2027',
      title: 'BARC Scientific Officer (OCES / DGFS - CS)',
      category: 'PSU',
      organization: 'Bhabha Atomic Research Centre',
      examType: 'R&D PSU Scientific Officer',
      registrationStart: '2026-12-18',
      registrationEnd: '2027-01-12',
      examDate: '',
      registrationCompleted: false,
      status: 'registering',
      totalMarks: 300,
      cutoffMarks: 185,
      targetMarks: 235,
      examPattern: {
        mode: 'Online CBT',
        duration: '120 Mins',
        totalQuestions: '100 MCQs (+3 / -1)',
        negativeMarking: '-1 per wrong'
      },
      websiteUrl: 'https://barcocesexam.in',
      subjects: [
        { id: 'barc-1', name: 'Algorithms & Data Structures', category: 'CS Subjects', questions: 25, marks: 75, status: 'in_progress' },
        { id: 'barc-2', name: 'Operating Systems & Computer Architecture', category: 'CS Subjects', questions: 25, marks: 75, status: 'in_progress' },
        { id: 'barc-3', name: 'DBMS & Computer Networks', category: 'CS Subjects', questions: 20, marks: 60, status: 'to_study' },
        { id: 'barc-4', name: 'Theory of Computation & Compilers', category: 'CS Subjects', questions: 15, marks: 45, status: 'to_study' },
        { id: 'barc-5', name: 'Engineering Mathematics & Discrete', category: 'Engineering Mathematics', questions: 15, marks: 45, status: 'completed' }
      ]
    },
    {
      id: 'exam-bhel-2027',
      title: 'BHEL Engineer Trainee (Computer Science)',
      category: 'PSU',
      organization: 'Bharat Heavy Electricals Limited',
      examType: 'Maharatna PSU Recruitment',
      registrationStart: '2026-12-05',
      registrationEnd: '2026-12-28',
      examDate: '2027-01-27',
      registrationCompleted: true,
      status: 'in_preparation',
      totalMarks: 240,
      cutoffMarks: 165,
      targetMarks: 205,
      examPattern: {
        mode: 'Online CBT',
        duration: '150 Mins',
        totalQuestions: '240 MCQs',
        negativeMarking: '-0.25 per wrong'
      },
      websiteUrl: 'https://careers.bhel.in',
      subjects: [
        { id: 'bhel-1', name: 'Core CS Subjects (DSA, OS, DBMS, CN, COA)', category: 'CS Subjects', questions: 120, marks: 120, status: 'in_progress' },
        { id: 'bhel-2', name: 'Reasoning & Analytical Ability', category: 'Reasoning', questions: 50, marks: 50, status: 'completed' },
        { id: 'bhel-3', name: 'General Knowledge (GK)', category: 'GK & Static', questions: 35, marks: 35, status: 'in_progress' },
        { id: 'bhel-4', name: 'General English', category: 'English', questions: 35, marks: 35, status: 'completed' }
      ]
    },
    {
      id: 'exam-asrb-icar-2027',
      title: 'ASRB ICAR (ARS / NET Computer Applications)',
      category: 'Technical',
      organization: 'Agricultural Scientists Recruitment Board',
      examType: 'National Technical Research Exam',
      registrationStart: '2026-11-18',
      registrationEnd: '2026-12-11',
      examDate: '2027-02-27',
      registrationCompleted: true,
      status: 'in_preparation',
      totalMarks: 150,
      cutoffMarks: 75,
      targetMarks: 115,
      examPattern: {
        mode: 'Online CBT',
        duration: '120 Mins',
        totalQuestions: '150 MCQs',
        negativeMarking: '-0.33 per wrong'
      },
      websiteUrl: 'https://asrb.org.in',
      subjects: [
        { id: 'icar-1', name: 'Data Structures, DBMS & OS', category: 'CS Subjects', questions: 65, marks: 65, status: 'in_progress' },
        { id: 'icar-2', name: 'Computer Networks & Software Engineering', category: 'CS Subjects', questions: 40, marks: 40, status: 'to_study' },
        { id: 'icar-3', name: 'Statistical Computing, AI & ML', category: 'Programming', questions: 30, marks: 30, status: 'in_progress' },
        { id: 'icar-4', name: 'Research & Quantitative Aptitude', category: 'Aptitude', questions: 15, marks: 15, status: 'completed' }
      ]
    },
    {
      id: 'exam-upsc-cds-2027',
      title: 'UPSC CDS (Combined Defence Services)',
      category: 'Non Technical',
      organization: 'Union Public Service Commission',
      examType: 'Commissioned Officer Examination',
      registrationStart: '2026-11-12',
      registrationEnd: '2026-12-02',
      examDate: '2027-04-11',
      registrationCompleted: true,
      status: 'in_preparation',
      totalMarks: 300,
      cutoffMarks: 145,
      targetMarks: 195,
      examPattern: {
        mode: 'Offline OMR (3 Papers)',
        duration: '360 Mins (3 x 2h)',
        totalQuestions: '340 Questions Total',
        negativeMarking: '-0.33 per wrong'
      },
      websiteUrl: 'https://upsc.gov.in',
      subjects: [
        { id: 'cds-1', name: 'English Comprehension & Grammar', category: 'English', questions: 120, marks: 100, status: 'in_progress' },
        { id: 'cds-2', name: 'General Knowledge & General Studies (GS)', category: 'GS (Polity, History, Geo, Eco)', questions: 120, marks: 100, status: 'in_progress' },
        { id: 'cds-3', name: 'Elementary Mathematics (Quant)', category: 'Quant', questions: 100, marks: 100, status: 'in_progress' }
      ]
    },
    {
      id: 'exam-upsc-capf-2027',
      title: 'UPSC CAPF (Assistant Commandant)',
      category: 'Non Technical',
      organization: 'Union Public Service Commission',
      examType: 'Central Armed Police Forces Group A',
      registrationStart: '2027-02-17',
      registrationEnd: '2027-03-09',
      examDate: '2027-07-04',
      registrationCompleted: false,
      status: 'upcoming',
      totalMarks: 450,
      cutoffMarks: 210,
      targetMarks: 270,
      examPattern: {
        mode: 'Offline OMR (Paper I) + Descriptive (Paper II)',
        duration: '300 Mins (2h + 3h)',
        totalQuestions: '125 MCQs + Essays',
        negativeMarking: '-0.33 in Paper I'
      },
      websiteUrl: 'https://upsc.gov.in',
      subjects: [
        { id: 'capf-1', name: 'General Studies (Polity, History, Geo, Economy, Science)', category: 'GS (Polity, History, Geo, Eco)', questions: 85, marks: 170, status: 'to_study' },
        { id: 'capf-2', name: 'General Mental Ability & Quant', category: 'Aptitude', questions: 25, marks: 50, status: 'to_study' },
        { id: 'capf-3', name: 'Current Affairs & National Security GK', category: 'GK & Static', questions: 15, marks: 30, status: 'in_progress' },
        { id: 'capf-4', name: 'Essay, Precis & English Comprehension (Paper II)', category: 'English', questions: 6, marks: 200, status: 'to_study' }
      ]
    },
    {
      id: 'exam-ugc-net-cs',
      title: 'UGC NET (Computer Science & Applications)',
      category: 'Technical',
      organization: 'NTA / UGC',
      examType: 'National Eligibility Test',
      registrationStart: '2026-10-15',
      registrationEnd: '2026-11-08',
      examDate: '2026-12-14',
      registrationCompleted: true,
      status: 'completed',
      totalMarks: 300,
      cutoffMarks: 174,
      targetMarks: 210,
      examPattern: {
        mode: 'Online CBT',
        duration: '180 Mins',
        totalQuestions: '150 MCQs (Paper I + II)',
        negativeMarking: 'No negative marking'
      },
      websiteUrl: 'https://ugcnet.nta.ac.in',
      subjects: [
        { id: 'net-1', name: 'Discrete Structures, Algorithms & Programming', category: 'CS Subjects', questions: 38, marks: 76, status: 'completed' },
        { id: 'net-2', name: 'OS, COA, DBMS & Computer Networks', category: 'CS Subjects', questions: 37, marks: 74, status: 'completed' },
        { id: 'net-3', name: 'TOC, Compilers, Software Engg & AI', category: 'CS Subjects', questions: 25, marks: 50, status: 'in_progress' },
        { id: 'net-4', name: 'Teaching & Research Aptitude (Paper I)', category: 'Aptitude', questions: 50, marks: 100, status: 'completed' }
      ]
    },
    {
      id: 'exam-aai-atc',
      title: 'AAI ATC (Junior Executive Air Traffic Control)',
      category: 'PSU',
      organization: 'Airports Authority of India',
      examType: 'PSU Technical Cadre',
      registrationStart: '',
      registrationEnd: '',
      examDate: '',
      registrationCompleted: false,
      status: 'upcoming',
      totalMarks: 120,
      cutoffMarks: 95,
      targetMarks: 108,
      examPattern: {
        mode: 'Online CBT',
        duration: '120 Mins',
        totalQuestions: '120 MCQs',
        negativeMarking: 'No negative marking'
      },
      websiteUrl: 'https://www.aai.aero/en/careers/recruitment',
      subjects: [
        { id: 'atc-1', name: 'Mathematics & Physics (Part B)', category: 'Engineering Mathematics', questions: 60, marks: 60, status: 'to_study' },
        { id: 'atc-2', name: 'English Language', category: 'English', questions: 20, marks: 20, status: 'in_progress' },
        { id: 'atc-3', name: 'General Intelligence & Reasoning', category: 'Reasoning', questions: 15, marks: 15, status: 'in_progress' },
        { id: 'atc-4', name: 'Numerical Aptitude (Quant)', category: 'Quant', questions: 15, marks: 15, status: 'in_progress' },
        { id: 'atc-5', name: 'General Knowledge (GK)', category: 'GK & Static', questions: 10, marks: 10, status: 'to_study' }
      ]
    },
    {
      id: 'exam-sebi-grade-a',
      title: 'SEBI Grade A (IT / General Officer)',
      category: 'Non Technical',
      organization: 'Securities and Exchange Board of India',
      examType: 'Regulatory Body Officer',
      registrationStart: '',
      registrationEnd: '',
      examDate: '',
      registrationCompleted: false,
      status: 'upcoming',
      totalMarks: 200,
      cutoffMarks: 120,
      targetMarks: 155,
      examPattern: {
        mode: 'Online CBT (Phase I & II)',
        duration: '120 Mins',
        totalQuestions: 'Phase I Paper I + II',
        negativeMarking: '-0.25 per wrong'
      },
      websiteUrl: 'https://www.sebi.gov.in',
      subjects: [
        { id: 'sebi-1', name: 'IT Systems, DBMS, Networking & Coding (Stream)', category: 'CS Subjects', questions: 50, marks: 100, status: 'in_progress' },
        { id: 'sebi-2', name: 'Quantitative Aptitude (Quant)', category: 'Quant', questions: 25, marks: 30, status: 'in_progress' },
        { id: 'sebi-3', name: 'Reasoning Ability', category: 'Reasoning', questions: 25, marks: 30, status: 'in_progress' },
        { id: 'sebi-4', name: 'English & General Awareness (Finance GK)', category: 'GK & Static', questions: 30, marks: 40, status: 'to_study' }
      ]
    },
    {
      id: 'exam-ibps-so-po',
      title: 'IBPS (SO IT Officer & PO)',
      category: 'Non Technical',
      organization: 'Institute of Banking Personnel Selection',
      examType: 'Public Sector Bank Officer',
      registrationStart: '',
      registrationEnd: '',
      examDate: '',
      registrationCompleted: false,
      status: 'upcoming',
      totalMarks: 125,
      cutoffMarks: 68,
      targetMarks: 95,
      examPattern: {
        mode: 'Online CBT (Prelims + Mains)',
        duration: '120 Mins',
        totalQuestions: '150 Qs Prelims / 60 Qs IT Mains',
        negativeMarking: '-0.25 per wrong'
      },
      websiteUrl: 'https://www.ibps.in',
      subjects: [
        { id: 'ibps-1', name: 'IT Professional Knowledge (DBMS, CN, OS, Security)', category: 'CS Subjects', questions: 60, marks: 60, status: 'in_progress' },
        { id: 'ibps-2', name: 'Quantitative Aptitude & Data Interpretation', category: 'Quant', questions: 35, marks: 25, status: 'in_progress' },
        { id: 'ibps-3', name: 'Reasoning & Puzzles', category: 'Reasoning', questions: 35, marks: 25, status: 'in_progress' },
        { id: 'ibps-4', name: 'English Comprehension & Banking GK', category: 'English', questions: 30, marks: 15, status: 'in_progress' }
      ]
    },
    {
      id: 'exam-ib-acio',
      title: 'IB ACIO (Assistant Central Intelligence Officer)',
      category: 'Non Technical',
      organization: 'Ministry of Home Affairs (Intelligence Bureau)',
      examType: 'Central Intelligence Recruitment',
      registrationStart: '',
      registrationEnd: '',
      examDate: '',
      registrationCompleted: false,
      status: 'upcoming',
      totalMarks: 100,
      cutoffMarks: 65,
      targetMarks: 82,
      examPattern: {
        mode: 'Online CBT (Tier I) + Descriptive (Tier II)',
        duration: '60 Mins Tier I',
        totalQuestions: '100 MCQs (5 x 20 Qs)',
        negativeMarking: '-0.25 per wrong'
      },
      websiteUrl: 'https://www.mha.gov.in',
      subjects: [
        { id: 'ib-1', name: 'Current Affairs & General Awareness (GK)', category: 'GK & Static', questions: 20, marks: 20, status: 'in_progress' },
        { id: 'ib-2', name: 'General Studies (Polity, History, Geo, Economy)', category: 'GS (Polity, History, Geo, Eco)', questions: 20, marks: 20, status: 'to_study' },
        { id: 'ib-3', name: 'Quantitative Aptitude (Quant)', category: 'Quant', questions: 20, marks: 20, status: 'in_progress' },
        { id: 'ib-4', name: 'Numerical & Logical Reasoning', category: 'Reasoning', questions: 20, marks: 20, status: 'in_progress' },
        { id: 'ib-5', name: 'English Language & Tier II Essay', category: 'English', questions: 20, marks: 20, status: 'in_progress' }
      ]
    }
  ],

  // =========================================================================
  // PERSONAL COURSES, ROADMAPS (ai-engineer-roadmap-2026), NOTES & GITHUB REPOS
  // =========================================================================
  courses: [
    // Programming Languages
    {
      id: 'res-prog-python',
      title: 'Python & DSA Problem Solving',
      category: 'Programming Languages',
      resourceType: 'GitHub Repo & Notes',
      platform: 'GitHub (Rohan00kumar)',
      instructor: 'Personal Practice',
      status: 'in_progress',
      certificateUrl: 'https://github.com/Rohan00kumar/DSA_with_Python',
      keyLearnings: 'Python core internals, algorithms, recursion, trees, graphs, DP, and clean Pythonic implementations across Python and DSA_with_Python repos.'
    },
    {
      id: 'res-prog-java-cpp',
      title: 'Java OOP, C++, C & Rust (leaflang)',
      category: 'Programming Languages',
      resourceType: 'GitHub Repos',
      platform: 'GitHub (Rohan00kumar)',
      instructor: 'Personal Repositories',
      status: 'in_progress',
      certificateUrl: 'https://github.com/Rohan00kumar/leaflang',
      keyLearnings: 'Multi-language mastery across JAVA (OOP), cpp, C-Programmig, JavaScript, TypeScript (LoadStream), and Rust compiler experimentation in leaflang.'
    },

    // System Design
    {
      id: 'res-sd-core',
      title: 'Distributed System Design & LoadStream',
      category: 'System Design',
      resourceType: 'GitHub Repo & Architecture',
      platform: 'GitHub (Rohan00kumar)',
      instructor: 'Architecture Track',
      status: 'in_progress',
      certificateUrl: 'https://github.com/Rohan00kumar/System-design',
      keyLearnings: 'HLD/LLD blueprints: consistent hashing, caching (Redis), message queues, rate limiters, SQL/NoSQL sharding, and TypeScript streaming in LoadStream.'
    },
    {
      id: 'res-sd-ai',
      title: 'AI System Design & LLMOps (Level 9 & 10)',
      category: 'System Design',
      resourceType: 'Roadmap Module',
      platform: 'AI Engineer Roadmap 2026',
      instructor: 'CampusX',
      status: 'in_progress',
      certificateUrl: 'https://ai-engineer-roadmap-2026.vercel.app/level/9/',
      keyLearnings: 'End-to-end production AI architecture: latency/cost trade-offs, inference scaling, caching, observability, and LLMOps CI/CD pipelines.'
    },

    // AI & ML
    {
      id: 'res-aiml-roadmap',
      title: 'LLM 101, Multimodal & Fine-Tuning (L1, L12, L13)',
      category: 'AI & ML',
      resourceType: 'Roadmap Track',
      platform: 'AI Engineer Roadmap 2026',
      instructor: 'CampusX',
      status: 'in_progress',
      certificateUrl: 'https://ai-engineer-roadmap-2026.vercel.app/level/1/',
      keyLearnings: 'Transformer internals, tokenization, model selection, LoRA/QLoRA fine-tuning, and multimodal vision/audio pipelines.'
    },
    {
      id: 'res-aiml-repos',
      title: 'Deep Learning, ML, NLP & Computer Vision Repos',
      category: 'AI & ML',
      resourceType: 'GitHub Repos',
      platform: 'GitHub (Rohan00kumar)',
      instructor: 'Personal Research',
      status: 'completed',
      certificateUrl: 'https://github.com/Rohan00kumar/Deep-Learning',
      keyLearnings: 'Hands-on notebooks and Python projects across Deep-Learning, Machine_Learning, Ml_FrameWork, Computer-Vision-Projects, and Data-Extraction-Using-nlp.'
    },

    // RAG
    {
      id: 'res-rag-l4',
      title: 'RAG: Ingestion, Embeddings, Vector Search & Hybrid Retrieval (Level 4)',
      category: 'RAG',
      resourceType: 'Roadmap Module',
      platform: 'AI Engineer Roadmap 2026',
      instructor: 'CampusX (27 Sessions / 15 Modules)',
      status: 'in_progress',
      certificateUrl: 'https://ai-engineer-roadmap-2026.vercel.app/level/4/',
      keyLearnings: 'Document chunking strategies, dense + sparse hybrid search, rerankers, grounded generation, GraphRAG, and corrective/agentic RAG patterns.'
    },

    // MCP & Agentic AI
    {
      id: 'res-agent-l5',
      title: 'AI Agents: Planning, Tool Use, MCP & LangGraph (Level 5)',
      category: 'MCP & Agentic AI',
      resourceType: 'Roadmap Module',
      platform: 'AI Engineer Roadmap 2026',
      instructor: 'CampusX (22 Sessions / 11 Modules)',
      status: 'in_progress',
      certificateUrl: 'https://ai-engineer-roadmap-2026.vercel.app/level/5/',
      keyLearnings: 'Model Context Protocol (MCP) servers & clients, tool calling orchestration, persistent memory, multi-agent collaboration, and state graphs.'
    },
    {
      id: 'res-agent-l6-l8',
      title: 'Context Engineering, LLM Evals & AI Security (Levels 6-8)',
      category: 'MCP & Agentic AI',
      resourceType: 'Roadmap Track',
      platform: 'AI Engineer Roadmap 2026',
      instructor: 'CampusX',
      status: 'in_progress',
      certificateUrl: 'https://ai-engineer-roadmap-2026.vercel.app/level/6/',
      keyLearnings: 'Context window compaction, agent harnesses, automated LLM eval suites (RAGAS/benchmarks), prompt injection defense, and guardrail policies.'
    },

    // Notes & Material
    {
      id: 'res-notes-ai-roadmap',
      title: 'Full AI Engineering Roadmap 2026 Reference Notes',
      category: 'Notes & Material',
      resourceType: 'Study Material',
      platform: 'ai-engineer-roadmap-2026.vercel.app',
      instructor: 'CampusX Open Roadmap',
      status: 'in_progress',
      certificateUrl: 'https://ai-engineer-roadmap-2026.vercel.app/',
      keyLearnings: 'Complete 16-level reference syllabus (286 sessions) covering Foundations (L0-L3), RAG (L4), Agents & MCP (L5-L6), Evals/Security (L7-L8), System Design & LLMOps (L9-L11), Fine-Tuning (L13), and Interview Prep (L15).'
    },
    {
      id: 'res-notes-examprep',
      title: 'ExamPrep & Quantitative / GS / CS Revision Material',
      category: 'Notes & Material',
      resourceType: 'Study Notes',
      platform: 'GitHub (Rohan00kumar/ExamPrep)',
      instructor: 'Personal Notes',
      status: 'in_progress',
      certificateUrl: 'https://github.com/Rohan00kumar/ExamPrep',
      keyLearnings: 'Short notes & formula sheets for Core CS (OS, DBMS, CN, Algorithms), AFCAT Reasoning/GK, UPSC GS/Polity/History, and BHEL/BARC technical revision.'
    }
  ],

  milestones: [
    {
      id: 'ms-barc-form',
      title: 'Complete BARC OCES Registration Form (Last Date Jan 12)',
      time: 'Priority',
      tag: 'PSU Exam',
      accent: 'coral',
      date: '2026-12-20',
      completed: false
    },
    {
      id: 'ms-bhel-prep',
      title: 'BHEL ET CS Core Revision + Reasoning Mock (Exam Jan 27)',
      time: 'Daily Block',
      tag: 'BHEL',
      accent: 'blue',
      completed: false
    },
    {
      id: 'ms-afcat-prep',
      title: 'AFCAT Numerical, English & Military Aptitude Practice (Exam Jan 31)',
      time: 'Evening',
      tag: 'AFCAT',
      accent: 'cyan',
      completed: false
    },
    {
      id: 'ms-ai-rag-mcp',
      title: 'AI Engineer Roadmap: Level 4 RAG & Level 5 MCP Agents',
      time: 'Night Build',
      tag: 'AI & MCP',
      accent: 'green',
      date: '2026-12-22',
      completed: false
    }
  ]
};

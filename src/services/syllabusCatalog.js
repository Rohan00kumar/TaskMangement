// Category-Driven Syllabus Taxonomy & Verified Open Exam Presets
// Provides one-click subject choices (GK, GS, Aptitude, Quant, English, CS Subjects, etc.)
// tailored dynamically to Technical, Non Technical, PSU, and Offcampus exams.

export const EXAM_CATEGORIES = [
  { id: 'Technical', label: 'Technical', description: 'GATE, Engineering, Cloud & Technical Certifications' },
  { id: 'Non Technical', label: 'Non-Technical', description: 'SSC, UPSC, Banking, Railways & State Govt' },
  { id: 'PSU', label: 'PSU', description: 'ISRO, BARC, DRDO, ONGC & Public Sector' },
  { id: 'Offcampus', label: 'Offcampus', description: 'TCS NQT, Infosys, Product & SDE Drives' }
];

export const CATEGORY_SYLLABUS_CHOICES = {
  Technical: [
    { name: 'Data Structures & Algorithms', category: 'CS Subjects', defaultWeightage: 16 },
    { name: 'Operating Systems', category: 'CS Subjects', defaultWeightage: 12 },
    { name: 'Database Management Systems (DBMS)', category: 'CS Subjects', defaultWeightage: 10 },
    { name: 'Computer Networks', category: 'CS Subjects', defaultWeightage: 10 },
    { name: 'Computer Organization & Architecture', category: 'CS Subjects', defaultWeightage: 8 },
    { name: 'Theory of Computation', category: 'CS Subjects', defaultWeightage: 8 },
    { name: 'Compiler Design', category: 'CS Subjects', defaultWeightage: 6 },
    { name: 'Digital Logic', category: 'CS Subjects', defaultWeightage: 6 },
    { name: 'System Design & OOPs', category: 'CS Subjects', defaultWeightage: 10 },
    { name: 'Engineering Mathematics & Discrete', category: 'Engineering Mathematics', defaultWeightage: 14 },
    { name: 'General Aptitude', category: 'Aptitude', defaultWeightage: 15 },
    { name: 'Programming (C / Python / Java)', category: 'Programming', defaultWeightage: 12 }
  ],
  'Non Technical': [
    { name: 'General Knowledge (GK)', category: 'GK & Static', defaultWeightage: 20 },
    { name: 'General Studies (GS)', category: 'GS (Polity, History, Geo, Eco)', defaultWeightage: 25 },
    { name: 'Quantitative Aptitude (Quant)', category: 'Quant', defaultWeightage: 25 },
    { name: 'General Aptitude & DI', category: 'Aptitude', defaultWeightage: 20 },
    { name: 'Logical & Analytical Reasoning', category: 'Reasoning', defaultWeightage: 25 },
    { name: 'English Comprehension & Grammar', category: 'English', defaultWeightage: 25 },
    { name: 'Current Affairs', category: 'GK & Static', defaultWeightage: 15 },
    { name: 'General Science (Physics, Chem, Bio)', category: 'GS (Polity, History, Geo, Eco)', defaultWeightage: 15 },
    { name: 'Computer Awareness', category: 'CS Basics', defaultWeightage: 10 }
  ],
  PSU: [
    { name: 'Data Structures & Algorithms', category: 'CS Subjects', defaultWeightage: 20 },
    { name: 'Operating Systems', category: 'CS Subjects', defaultWeightage: 15 },
    { name: 'Computer Architecture & Digital Logic', category: 'CS Subjects', defaultWeightage: 15 },
    { name: 'DBMS & Computer Networks', category: 'CS Subjects', defaultWeightage: 15 },
    { name: 'Theory of Computation & Compilers', category: 'CS Subjects', defaultWeightage: 12 },
    { name: 'Engineering Mathematics', category: 'Engineering Mathematics', defaultWeightage: 13 },
    { name: 'General Aptitude', category: 'Aptitude', defaultWeightage: 10 },
    { name: 'Reasoning & Analytical Ability', category: 'Reasoning', defaultWeightage: 10 },
    { name: 'Technical GK & Domain Awareness', category: 'GK & Static', defaultWeightage: 10 }
  ],
  Offcampus: [
    { name: 'DSA & Competitive Coding', category: 'CS Subjects', defaultWeightage: 35 },
    { name: 'CS Fundamentals (OS, DBMS, CN, OOPs)', category: 'CS Subjects', defaultWeightage: 20 },
    { name: 'System Design & Problem Solving', category: 'CS Subjects', defaultWeightage: 15 },
    { name: 'Quantitative Aptitude (Quant)', category: 'Quant', defaultWeightage: 20 },
    { name: 'Logical & Inductive Reasoning', category: 'Reasoning', defaultWeightage: 15 },
    { name: 'English & Verbal Ability', category: 'English', defaultWeightage: 15 },
    { name: 'Aptitude & Data Interpretation', category: 'Aptitude', defaultWeightage: 15 }
  ]
};

export const SYLLABUS_GROUP_OPTIONS = [
  'CS Subjects',
  'GK & Static',
  'GS (Polity, History, Geo, Eco)',
  'Aptitude',
  'Quant',
  'Reasoning',
  'English',
  'Engineering Mathematics',
  'Programming',
  'General'
];

export const OPEN_SYLLABUS_PRESETS = [
  {
    id: 'gate-cs',
    name: 'GATE Computer Science & IT (CS)',
    category: 'Technical',
    organization: 'IIT / IISc GATE Committee',
    examPattern: {
      mode: 'Online CBT',
      duration: '180 Mins',
      totalQuestions: '65 Questions',
      negativeMarking: '-0.33 / -0.66 MCQs'
    },
    totalMarks: 100,
    cutoffMarks: 28.5,
    targetMarks: 75,
    subjects: [
      { id: 'gcs-1', name: 'Data Structures & Algorithms', category: 'CS Subjects', weightage: 16, status: 'to_study' },
      { id: 'gcs-2', name: 'Operating Systems', category: 'CS Subjects', weightage: 12, status: 'to_study' },
      { id: 'gcs-3', name: 'Computer Networks', category: 'CS Subjects', weightage: 11, status: 'to_study' },
      { id: 'gcs-4', name: 'Database Management Systems (DBMS)', category: 'CS Subjects', weightage: 10, status: 'to_study' },
      { id: 'gcs-5', name: 'Theory of Computation & Compiler Design', category: 'CS Subjects', weightage: 15, status: 'to_study' },
      { id: 'gcs-6', name: 'Computer Organization & Digital Logic', category: 'CS Subjects', weightage: 8, status: 'to_study' },
      { id: 'gcs-7', name: 'Engineering Mathematics & Discrete', category: 'Engineering Mathematics', weightage: 13, status: 'to_study' },
      { id: 'gcs-8', name: 'General Aptitude', category: 'Aptitude', weightage: 15, status: 'to_study' }
    ]
  },
  {
    id: 'isro-icrb-cs',
    name: "ISRO Scientist / Engineer 'SC' (CS)",
    category: 'PSU',
    organization: 'ISRO',
    examPattern: {
      mode: 'Online CBT',
      duration: '120 Mins',
      totalQuestions: '80 MCQs',
      negativeMarking: '-0.33 per wrong'
    },
    totalMarks: 100,
    cutoffMarks: 68,
    targetMarks: 85,
    subjects: [
      { id: 'isro-1', name: 'Data Structures & Algorithms', category: 'CS Subjects', weightage: 25, status: 'to_study' },
      { id: 'isro-2', name: 'Computer Architecture & Organization', category: 'CS Subjects', weightage: 18, status: 'to_study' },
      { id: 'isro-3', name: 'Operating Systems', category: 'CS Subjects', weightage: 16, status: 'to_study' },
      { id: 'isro-4', name: 'DBMS & Computer Networks', category: 'CS Subjects', weightage: 12, status: 'to_study' },
      { id: 'isro-5', name: 'Engineering Mathematics & Discrete', category: 'Engineering Mathematics', weightage: 9, status: 'to_study' },
      { id: 'isro-6', name: 'General Aptitude & Reasoning', category: 'Aptitude', weightage: 20, status: 'to_study' }
    ]
  },
  {
    id: 'ssc-cgl-tier1',
    name: 'SSC Combined Graduate Level (CGL Tier-I)',
    category: 'Non Technical',
    organization: 'Staff Selection Commission',
    examPattern: {
      mode: 'Online CBT',
      duration: '60 Mins',
      totalQuestions: '100 MCQs',
      negativeMarking: '-0.50 per wrong'
    },
    totalMarks: 200,
    cutoffMarks: 135,
    targetMarks: 165,
    subjects: [
      { id: 'ssc-1', name: 'Quantitative Aptitude (Quant)', category: 'Quant', weightage: 25, status: 'to_study' },
      { id: 'ssc-2', name: 'Logical & Analytical Reasoning', category: 'Reasoning', weightage: 25, status: 'to_study' },
      { id: 'ssc-3', name: 'English Comprehension & Grammar', category: 'English', weightage: 25, status: 'to_study' },
      { id: 'ssc-4', name: 'General Knowledge (GK) & GS', category: 'GK & Static', weightage: 25, status: 'to_study' }
    ]
  },
  {
    id: 'upsc-cse-prelims',
    name: 'UPSC Civil Services (CSE Prelims)',
    category: 'Non Technical',
    organization: 'UPSC',
    examPattern: {
      mode: 'Offline OMR',
      duration: '240 Mins',
      totalQuestions: '180 Qs',
      negativeMarking: '-0.33 per wrong'
    },
    totalMarks: 400,
    cutoffMarks: 88.5,
    targetMarks: 115,
    subjects: [
      { id: 'upsc-1', name: 'General Studies (GS) - Polity & Economy', category: 'GS (Polity, History, Geo, Eco)', weightage: 35, status: 'to_study' },
      { id: 'upsc-2', name: 'General Studies (GS) - History & Geography', category: 'GS (Polity, History, Geo, Eco)', weightage: 25, status: 'to_study' },
      { id: 'upsc-3', name: 'Current Affairs & General Knowledge (GK)', category: 'GK & Static', weightage: 15, status: 'to_study' },
      { id: 'upsc-4', name: 'CSAT Aptitude, Reasoning & English', category: 'Aptitude', weightage: 25, status: 'to_study' }
    ]
  },
  {
    id: 'tcs-nqt',
    name: 'TCS NQT (Ninja & Digital)',
    category: 'Offcampus',
    organization: 'Tata Consultancy Services',
    examPattern: {
      mode: 'Online Proctored',
      duration: '165 Mins',
      totalQuestions: '82 Qs + 2 Coding',
      negativeMarking: 'No negative marking'
    },
    totalMarks: 100,
    cutoffMarks: 65,
    targetMarks: 88,
    subjects: [
      { id: 'tcs-1', name: 'DSA & Competitive Coding', category: 'CS Subjects', weightage: 35, status: 'to_study' },
      { id: 'tcs-2', name: 'Quantitative Aptitude (Quant)', category: 'Quant', weightage: 25, status: 'to_study' },
      { id: 'tcs-3', name: 'Logical & Inductive Reasoning', category: 'Reasoning', weightage: 25, status: 'to_study' },
      { id: 'tcs-4', name: 'English & Verbal Ability', category: 'English', weightage: 15, status: 'to_study' }
    ]
  }
];

export function detectSyllabusPreset(titleOrCategory = '') {
  const q = titleOrCategory.toLowerCase();
  if (q.includes('gate')) return OPEN_SYLLABUS_PRESETS.find((p) => p.id === 'gate-cs');
  if (q.includes('isro')) return OPEN_SYLLABUS_PRESETS.find((p) => p.id === 'isro-icrb-cs');
  if (q.includes('ssc') || q.includes('cgl')) return OPEN_SYLLABUS_PRESETS.find((p) => p.id === 'ssc-cgl-tier1');
  if (q.includes('upsc') || q.includes('civil')) return OPEN_SYLLABUS_PRESETS.find((p) => p.id === 'upsc-cse-prelims');
  if (q.includes('tcs') || q.includes('nqt')) return OPEN_SYLLABUS_PRESETS.find((p) => p.id === 'tcs-nqt');
  return null;
}

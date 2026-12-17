// Real-time Live Exams & Open Contests API Service
// Pulls real-time upcoming competitive contests from Codeforces Open API + curated open examination alerts.
import { getRelativeDate } from '../utils/dateUtils';

export const LIVE_EXAM_FEED_ITEMS = [
  {
    id: 'live-psu-isro',
    title: "ISRO Scientist / Engineer 'SC' (ICRB)",
    organization: 'Indian Space Research Organisation',
    category: 'PSU',
    examType: 'Central PSU Direct Recruitment',
    registrationStart: getRelativeDate(-5),
    registrationEnd: getRelativeDate(20),
    examDate: getRelativeDate(75),
    totalMarks: 100,
    cutoffMarks: 68,
    targetMarks: 85,
    examPattern: {
      mode: 'Online CBT',
      duration: '120 Mins',
      totalQuestions: '80 MCQs',
      negativeMarking: '-0.33 per wrong'
    },
    websiteUrl: 'https://www.isro.gov.in/careers',
    youtubeUrl: 'https://www.youtube.com/results?search_query=isro+scientist+sc+computer+science+strategy',
    syllabusSummary: 'Computer Organization, Discrete Math, Data Structures, Algorithms, OS, Networks, DBMS, Compilers.',
    subjects: [
      { id: 'isro-s1', name: 'Data Structures & Algorithms', category: 'CS Subjects', weightage: 25, status: 'to_study' },
      { id: 'isro-s2', name: 'Computer Architecture & OS', category: 'CS Subjects', weightage: 30, status: 'to_study' },
      { id: 'isro-s3', name: 'DBMS & Computer Networks', category: 'CS Subjects', weightage: 25, status: 'to_study' },
      { id: 'isro-s4', name: 'General Aptitude & Reasoning', category: 'Aptitude', weightage: 20, status: 'to_study' }
    ],
    liveAlert: 'Open Source Reference Feed | PSU Recruitment'
  },
  {
    id: 'live-tech-gate-cs',
    title: 'GATE Computer Science & IT (CS)',
    organization: 'IIT / IISc Coordination Board',
    category: 'Technical',
    examType: 'National Technical Entrance',
    registrationStart: getRelativeDate(15),
    registrationEnd: getRelativeDate(55),
    examDate: getRelativeDate(120),
    totalMarks: 100,
    cutoffMarks: 28.5,
    targetMarks: 75,
    examPattern: {
      mode: 'Online CBT',
      duration: '180 Mins',
      totalQuestions: '65 Questions',
      negativeMarking: '-0.33 / -0.66 MCQs'
    },
    websiteUrl: 'https://gate2026.iitg.ac.in',
    youtubeUrl: 'https://www.youtube.com/results?search_query=gate+computer+science+roadmap',
    syllabusSummary: 'Algorithms, Data Structures, Operating Systems, DBMS, Computer Networks, TOC, Compilers, COA, Discrete Math.',
    subjects: [
      { id: 'gate-s1', name: 'Data Structures & Algorithms', category: 'CS Subjects', weightage: 16, status: 'to_study' },
      { id: 'gate-s2', name: 'Operating Systems & Networks', category: 'CS Subjects', weightage: 22, status: 'to_study' },
      { id: 'gate-s3', name: 'DBMS, TOC & Compilers', category: 'CS Subjects', weightage: 24, status: 'to_study' },
      { id: 'gate-s4', name: 'Engineering Mathematics & Discrete', category: 'Engineering Mathematics', weightage: 23, status: 'to_study' },
      { id: 'gate-s5', name: 'General Aptitude', category: 'Aptitude', weightage: 15, status: 'to_study' }
    ],
    liveAlert: 'Open Source Reference Feed | Technical Exam'
  },
  {
    id: 'live-govt-ssc-cgl',
    title: 'SSC Combined Graduate Level (CGL)',
    organization: 'Staff Selection Commission',
    category: 'Non Technical',
    examType: 'Central Govt Recruitment',
    registrationStart: getRelativeDate(-4),
    registrationEnd: getRelativeDate(24),
    examDate: getRelativeDate(90),
    totalMarks: 200,
    cutoffMarks: 135,
    targetMarks: 165,
    examPattern: {
      mode: 'Online CBT',
      duration: '60 Mins',
      totalQuestions: '100 MCQs',
      negativeMarking: '-0.50 per wrong'
    },
    websiteUrl: 'https://ssc.gov.in',
    youtubeUrl: 'https://www.youtube.com/results?search_query=ssc+cgl+syllabus+strategy',
    syllabusSummary: 'Quantitative Aptitude, Logical Reasoning, English Grammar & Comprehension, General Knowledge & GS.',
    subjects: [
      { id: 'ssc-s1', name: 'Quantitative Aptitude (Quant)', category: 'Quant', weightage: 25, status: 'to_study' },
      { id: 'ssc-s2', name: 'Logical & Analytical Reasoning', category: 'Reasoning', weightage: 25, status: 'to_study' },
      { id: 'ssc-s3', name: 'English Comprehension & Grammar', category: 'English', weightage: 25, status: 'to_study' },
      { id: 'ssc-s4', name: 'General Knowledge (GK) & GS', category: 'GK & Static', weightage: 25, status: 'to_study' }
    ],
    liveAlert: 'Open Source Reference Feed | Non-Technical Govt'
  },
  {
    id: 'live-offcampus-tcs-nqt',
    title: 'TCS National Qualifier Test (NQT)',
    organization: 'Tata Consultancy Services',
    category: 'Offcampus',
    examType: 'National Industry Hiring Qualifier',
    registrationStart: getRelativeDate(-2),
    registrationEnd: getRelativeDate(18),
    examDate: getRelativeDate(55),
    totalMarks: 100,
    cutoffMarks: 65,
    targetMarks: 88,
    examPattern: {
      mode: 'Online Proctored',
      duration: '165 Mins',
      totalQuestions: '82 Qs + 2 Coding',
      negativeMarking: 'No negative marking'
    },
    websiteUrl: 'https://learning.tcsionhub.in/hub/national-qualifier-test',
    youtubeUrl: 'https://www.youtube.com/results?search_query=tcs+nqt+coding+aptitude+preparation',
    syllabusSummary: 'DSA & Hands-on Coding, Quantitative Aptitude, Logical Reasoning, Verbal English.',
    subjects: [
      { id: 'tcs-s1', name: 'DSA & Competitive Coding', category: 'CS Subjects', weightage: 35, status: 'to_study' },
      { id: 'tcs-s2', name: 'Quantitative Aptitude (Quant)', category: 'Quant', weightage: 25, status: 'to_study' },
      { id: 'tcs-s3', name: 'Logical & Inductive Reasoning', category: 'Reasoning', weightage: 25, status: 'to_study' },
      { id: 'tcs-s4', name: 'English & Verbal Ability', category: 'English', weightage: 15, status: 'to_study' }
    ],
    liveAlert: 'Open Source Reference Feed | Offcampus Drive'
  }
];

export async function fetchLiveUpcomingExams() {
  const liveContests = [];

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    const res = await fetch('https://codeforces.com/api/contest.list?gym=false', {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json();
      if (json.status === 'OK' && Array.isArray(json.result)) {
        const upcoming = json.result
          .filter((c) => c.phase === 'BEFORE' && c.startTimeSeconds)
          .sort((a, b) => a.startTimeSeconds - b.startTimeSeconds)
          .slice(0, 6);

        upcoming.forEach((c) => {
          const startDate = new Date(c.startTimeSeconds * 1000).toISOString().slice(0, 10);
          liveContests.push({
            id: `live-cf-${c.id}`,
            title: c.name,
            organization: 'Codeforces Live API',
            category: 'Technical',
            examType: 'Live Competitive Programming Contest',
            registrationStart: new Date().toISOString().slice(0, 10),
            registrationEnd: startDate,
            examDate: startDate,
            totalMarks: 100,
            cutoffMarks: 50,
            targetMarks: 85,
            examPattern: {
              mode: 'Online Judge',
              duration: `${Math.round((c.durationSeconds || 7200) / 60)} Mins`,
              totalQuestions: '5-7 Algorithmic Tasks',
              negativeMarking: 'Submission Time Penalty'
            },
            websiteUrl: `https://codeforces.com/contests/${c.id}`,
            youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(c.name + ' editorial')}`,
            syllabusSummary: 'Algorithms, Data Structures, Dynamic Programming, Graphs, Number Theory.',
            subjects: [
              { id: `cf-s1-${c.id}`, name: 'Data Structures & Algorithms', category: 'CS Subjects', weightage: 70, status: 'to_study' },
              { id: `cf-s2-${c.id}`, name: 'Number Theory & Combinatorics', category: 'Engineering Mathematics', weightage: 30, status: 'to_study' }
            ],
            liveAlert: `Live Codeforces Contest | Starts ${new Date(c.startTimeSeconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
          });
        });
      }
    }
  } catch (err) {
    console.info('Live Codeforces contest sync skipped:', err?.message);
  }

  return [...liveContests, ...LIVE_EXAM_FEED_ITEMS];
}

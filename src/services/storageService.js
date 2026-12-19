// Versioned Persistent Workspace Storage Service
// Loads workspace seed on first visit and persists every change atomically in localStorage.
import { PERSONAL_SEED } from '../data/personalSeed.js';
import { getSafeHttpUrl } from '../utils/urlUtils.js';

export const STORAGE_KEY = 'pathflow_workspace_v8';
export const THEME_KEY = 'pathflow_theme_mode';
export const REPO_STUDY_KEY = 'pathflow_repo_study_v1';

const VALID_SUBJECT_STATUSES = new Set(['to_study', 'in_progress', 'completed', 'revision']);
const VALID_EXAM_CATEGORIES = new Set(['Technical', 'Non Technical', 'PSU', 'Offcampus']);

function cloneSeed() {
  return JSON.parse(JSON.stringify(PERSONAL_SEED));
}

export function createEmptyWorkspace() {
  return {
    version: 8,
    user: {
      name: 'Workspace',
      role: 'Exam & Course Tracker',
      brandName: 'PathFlow'
    },
    github: {
      username: '',
      token: '',
      profile: null,
      lastSynced: null
    },
    exams: [],
    courses: [],
    milestones: []
  };
}

function sanitizeSubject(sub, idx) {
  if (!sub || typeof sub !== 'object') return null;
  const name = typeof sub.name === 'string' ? sub.name.trim() : '';
  if (!name) return null;
  const hasQuestions = sub.questions !== undefined && sub.questions !== null && sub.questions !== '';
  const hasMarks = sub.marks !== undefined && sub.marks !== null && sub.marks !== '';
  const legacyWeight = Number(sub.weightage) || 0;
  const questions = hasQuestions ? Math.max(0, Number(sub.questions) || 0) : legacyWeight;
  const marks = hasMarks ? Math.max(0, Number(sub.marks) || 0) : legacyWeight;
  return {
    id: typeof sub.id === 'string' && sub.id.trim() ? sub.id : `sub-${Date.now()}-${idx}`,
    name,
    category: typeof sub.category === 'string' && sub.category.trim() ? sub.category : 'General',
    questions,
    marks,
    status: VALID_SUBJECT_STATUSES.has(sub.status) ? sub.status : 'to_study'
  };
}

function sanitizeExam(exam, idx) {
  if (!exam || typeof exam !== 'object') return null;
  const title = typeof exam.title === 'string' ? exam.title.trim() : '';
  if (!title) return null;

  const subjects = Array.isArray(exam.subjects)
    ? exam.subjects.map((s, sIdx) => sanitizeSubject(s, sIdx)).filter(Boolean)
    : [];

  const totalMarks = Number(exam.totalMarks);
  const cutoffMarks = Number(exam.cutoffMarks);
  const targetMarks = Number(exam.targetMarks);
  const registrationCompleted = Boolean(exam.registrationCompleted);

  return {
    id: typeof exam.id === 'string' && exam.id.trim() ? exam.id : `exam-${Date.now()}-${idx}`,
    title,
    category: VALID_EXAM_CATEGORIES.has(exam.category) ? exam.category : 'Technical',
    organization: typeof exam.organization === 'string' ? exam.organization : '',
    examType: typeof exam.examType === 'string' ? exam.examType : 'Competitive Examination',
    registrationStart: typeof exam.registrationStart === 'string'
      ? exam.registrationStart
      : (typeof exam.regStart === 'string' ? exam.regStart : ''),
    registrationEnd: typeof exam.registrationEnd === 'string'
      ? exam.registrationEnd
      : (typeof exam.regEnd === 'string' ? exam.regEnd : ''),
    examDate: typeof exam.examDate === 'string' ? exam.examDate : '',
    registrationCompleted,
    status: typeof exam.status === 'string'
      ? exam.status
      : (registrationCompleted ? 'in_preparation' : 'registering'),
    totalMarks: Number.isFinite(totalMarks) && totalMarks > 0 ? totalMarks : 100,
    cutoffMarks: Number.isFinite(cutoffMarks) && cutoffMarks >= 0 ? cutoffMarks : 0,
    targetMarks: Number.isFinite(targetMarks) && targetMarks >= 0 ? targetMarks : 0,
    examPattern: exam.examPattern && typeof exam.examPattern === 'object'
      ? {
          mode: typeof exam.examPattern.mode === 'string' ? exam.examPattern.mode : 'Online CBT',
          duration: typeof exam.examPattern.duration === 'string' ? exam.examPattern.duration : '120 Mins',
          totalQuestions: typeof exam.examPattern.totalQuestions === 'string' ? exam.examPattern.totalQuestions : '100 Questions',
          negativeMarking: typeof exam.examPattern.negativeMarking === 'string' ? exam.examPattern.negativeMarking : '-0.33 per wrong'
        }
      : {
          mode: 'Online CBT',
          duration: '120 Mins',
          totalQuestions: '100 Questions',
          negativeMarking: '-0.33 per wrong'
        },
    websiteUrl: getSafeHttpUrl(exam.websiteUrl),
    youtubeUrl: getSafeHttpUrl(exam.youtubeUrl),
    subjects
  };
}

function sanitizeCourse(course, idx) {
  if (!course || typeof course !== 'object') return null;
  const title = typeof course.title === 'string' ? course.title.trim() : '';
  if (!title) return null;

  return {
    id: typeof course.id === 'string' && course.id.trim() ? course.id : `res-${Date.now()}-${idx}`,
    title,
    category: typeof course.category === 'string' && course.category.trim() ? course.category : 'Notes & Material',
    resourceType: typeof course.resourceType === 'string' ? course.resourceType : 'Study Notes',
    platform: typeof course.platform === 'string' ? course.platform : 'Personal Notes',
    instructor: typeof course.instructor === 'string' ? course.instructor : '',
    status: course.status === 'completed' ? 'completed' : 'in_progress',
    certificateUrl: getSafeHttpUrl(course.certificateUrl),
    keyLearnings: typeof course.keyLearnings === 'string' ? course.keyLearnings : ''
  };
}

function sanitizeMilestone(ms, idx) {
  if (!ms || typeof ms !== 'object') return null;
  const title = typeof ms.title === 'string' ? ms.title.trim() : '';
  if (!title) return null;

  return {
    id: typeof ms.id === 'string' && ms.id.trim() ? ms.id : `ms-${Date.now()}-${idx}`,
    title,
    time: typeof ms.time === 'string' ? ms.time : 'Today',
    tag: typeof ms.tag === 'string' ? ms.tag : 'Focus',
    accent: ['blue', 'coral', 'cyan', 'green'].includes(ms.accent) ? ms.accent : 'blue',
    date: typeof ms.date === 'string' ? ms.date : '',
    completed: Boolean(ms.completed)
  };
}

export function sanitizeRepoStudy(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result = {};
  for (const [repoId, val] of Object.entries(raw)) {
    if (!val || typeof val !== 'object') continue;
    const completedIds = Array.isArray(val.completedIds)
      ? val.completedIds.filter((id) => typeof id === 'string')
      : [];
    const customTopics = Array.isArray(val.customTopics)
      ? val.customTopics
          .filter((t) => t && typeof t === 'object' && typeof t.title === 'string' && t.title.trim())
          .map((t, idx) => ({
            id: typeof t.id === 'string' && t.id ? t.id : `custom-${Date.now()}-${idx}`,
            title: t.title.trim(),
            layer: typeof t.layer === 'string' ? t.layer : 'Personal Focus',
            courseCategory: typeof t.courseCategory === 'string' ? t.courseCategory : 'Notes & Material',
            reason: typeof t.reason === 'string' ? t.reason : '',
            isCustom: true
          }))
      : [];
    result[repoId] = { completedIds, customTopics };
  }
  return result;
}

export function sanitizeWorkspace(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return cloneSeed();

  const hasGithubObj = raw.github && typeof raw.github === 'object';

  return {
    version: 8,
    user: {
      name: typeof raw.user?.name === 'string' && raw.user.name.trim() ? raw.user.name.trim() : PERSONAL_SEED.user.name,
      role: typeof raw.user?.role === 'string' && raw.user.role.trim() ? raw.user.role.trim() : PERSONAL_SEED.user.role,
      brandName: typeof raw.user?.brandName === 'string' && raw.user.brandName.trim() ? raw.user.brandName.trim() : PERSONAL_SEED.user.brandName
    },
    github: {
      username: hasGithubObj && typeof raw.github.username === 'string'
        ? raw.github.username
        : (hasGithubObj ? '' : PERSONAL_SEED.github.username),
      token: hasGithubObj && typeof raw.github.token === 'string' ? raw.github.token : '',
      profile: hasGithubObj ? (raw.github.profile || null) : PERSONAL_SEED.github.profile,
      repoCount: hasGithubObj && Number.isFinite(raw.github.repoCount) ? raw.github.repoCount : undefined,
      lastSynced: hasGithubObj ? (raw.github.lastSynced || null) : null
    },
    exams: Array.isArray(raw.exams)
      ? raw.exams.map((e, idx) => sanitizeExam(e, idx)).filter(Boolean)
      : cloneSeed().exams,
    courses: Array.isArray(raw.courses)
      ? raw.courses.map((c, idx) => sanitizeCourse(c, idx)).filter(Boolean)
      : cloneSeed().courses,
    milestones: Array.isArray(raw.milestones)
      ? raw.milestones.map((m, idx) => sanitizeMilestone(m, idx)).filter(Boolean)
      : cloneSeed().milestones
  };
}

export function loadWorkspace() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return cloneSeed();
    return sanitizeWorkspace(JSON.parse(saved));
  } catch (err) {
    console.warn('Workspace load failed, loading personal seed:', err);
    return cloneSeed();
  }
}

export function saveWorkspace(data) {
  try {
    const normalized = sanitizeWorkspace(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return true;
  } catch (err) {
    console.error('Failed to persist workspace:', err);
    return false;
  }
}

export function loadRepoStudy() {
  try {
    const raw = localStorage.getItem(REPO_STUDY_KEY);
    return raw ? sanitizeRepoStudy(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

export function saveRepoStudy(state) {
  try {
    localStorage.setItem(REPO_STUDY_KEY, JSON.stringify(sanitizeRepoStudy(state)));
    return true;
  } catch {
    return false;
  }
}

export function buildSafeExportPayload(workspaceData) {
  const sanitized = sanitizeWorkspace(workspaceData);
  return {
    ...sanitized,
    github: {
      ...sanitized.github,
      token: '' // Never export GitHub Personal Access Tokens in plaintext JSON backups
    },
    repoStudy: loadRepoStudy()
  };
}

export function clearWorkspace({ restoreDemo = false } = {}) {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(REPO_STUDY_KEY);
  } catch (err) {
    console.error('Failed to clear workspace:', err);
  }
  const next = restoreDemo ? cloneSeed() : createEmptyWorkspace();
  saveWorkspace(next);
  return next;
}

export function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
  } catch (err) {
    console.error('Failed to save theme:', err);
  }
}

// Versioned Persistent Workspace Storage Service (Client-Side Store Engine)
// Ensures atomic localStorage persistence, schema validation, and zero dummy data pollution.

export const STORAGE_KEY = 'pathflow_workspace_v6';
export const THEME_KEY = 'pathflow_theme_mode';

export const DEFAULT_WORKSPACE = {
  version: 6,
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

export function sanitizeWorkspace(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_WORKSPACE };

  return {
    version: 6,
    user: {
      name: typeof raw.user?.name === 'string' && raw.user.name.trim() ? raw.user.name : DEFAULT_WORKSPACE.user.name,
      role: typeof raw.user?.role === 'string' && raw.user.role.trim() ? raw.user.role : DEFAULT_WORKSPACE.user.role,
      brandName: typeof raw.user?.brandName === 'string' && raw.user.brandName.trim() ? raw.user.brandName : DEFAULT_WORKSPACE.user.brandName
    },
    github: {
      username: typeof raw.github?.username === 'string' ? raw.github.username : '',
      token: typeof raw.github?.token === 'string' ? raw.github.token : '',
      profile: raw.github?.profile || null,
      lastSynced: raw.github?.lastSynced || null
    },
    exams: Array.isArray(raw.exams) ? raw.exams : [],
    courses: Array.isArray(raw.courses) ? raw.courses : [],
    milestones: Array.isArray(raw.milestones)
      ? raw.milestones
      : Array.isArray(raw.upcomingTimeline)
      ? raw.upcomingTimeline
      : []
  };
}

export function loadWorkspace() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...DEFAULT_WORKSPACE };
    const parsed = JSON.parse(saved);
    return sanitizeWorkspace(parsed);
  } catch (err) {
    console.warn('Workspace load failed, initializing clean state:', err);
    return { ...DEFAULT_WORKSPACE };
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

export function clearWorkspace() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear workspace:', err);
  }
  return { ...DEFAULT_WORKSPACE };
}

export function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (err) {
    console.error('Failed to save theme:', err);
  }
}

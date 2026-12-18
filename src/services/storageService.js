// Versioned Persistent Workspace Storage Service
// Loads Rohan's personal workspace seed on first visit and persists every change atomically in localStorage.
import { PERSONAL_SEED } from '../data/personalSeed';

export const STORAGE_KEY = 'pathflow_workspace_v7';
export const THEME_KEY = 'pathflow_theme_mode';

function cloneSeed() {
  return JSON.parse(JSON.stringify(PERSONAL_SEED));
}

export function sanitizeWorkspace(raw) {
  if (!raw || typeof raw !== 'object') return cloneSeed();

  return {
    version: 7,
    user: {
      name: typeof raw.user?.name === 'string' && raw.user.name.trim() ? raw.user.name : PERSONAL_SEED.user.name,
      role: typeof raw.user?.role === 'string' && raw.user.role.trim() ? raw.user.role : PERSONAL_SEED.user.role,
      brandName: typeof raw.user?.brandName === 'string' && raw.user.brandName.trim() ? raw.user.brandName : PERSONAL_SEED.user.brandName
    },
    github: {
      username: typeof raw.github?.username === 'string' ? raw.github.username : PERSONAL_SEED.github.username,
      token: typeof raw.github?.token === 'string' ? raw.github.token : '',
      profile: raw.github?.profile || PERSONAL_SEED.github.profile,
      lastSynced: raw.github?.lastSynced || null
    },
    exams: Array.isArray(raw.exams) ? raw.exams : PERSONAL_SEED.exams,
    courses: Array.isArray(raw.courses) ? raw.courses : PERSONAL_SEED.courses,
    milestones: Array.isArray(raw.milestones)
      ? raw.milestones
      : PERSONAL_SEED.milestones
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

export function clearWorkspace() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear workspace:', err);
  }
  return cloneSeed();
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

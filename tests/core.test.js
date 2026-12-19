import test from 'node:test';
import assert from 'node:assert/strict';

import {
  parseLocalDate,
  getRelativeDate,
  getDaysDiff,
  isRegistrationLive,
  formatDisplayDate
} from '../src/utils/dateUtils.js';
import { getSafeHttpUrl, getExamCategoryTone } from '../src/utils/urlUtils.js';
import { analyzeRepositoryProject } from '../src/utils/repoAnalyzer.js';
import { detectSyllabusPreset, EXAM_CATEGORIES } from '../src/services/syllabusCatalog.js';

// Provide lightweight in-memory localStorage mock for Node test environment
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear()
};

const {
  sanitizeWorkspace,
  buildSafeExportPayload,
  clearWorkspace,
  saveRepoStudy,
  loadRepoStudy
} = await import('../src/services/storageService.js');

test('parseLocalDate & getDaysDiff handle local YYYY-MM-DD dates without UTC drift', () => {
  const todayStr = getRelativeDate(0);
  const tomorrowStr = getRelativeDate(1);
  const yesterdayStr = getRelativeDate(-1);

  assert.equal(getDaysDiff(todayStr), 0);
  assert.equal(getDaysDiff(tomorrowStr), 1);
  assert.equal(getDaysDiff(yesterdayStr), -1);
  assert.equal(parseLocalDate('2026-02-30'), null);
  assert.equal(formatDisplayDate(''), 'TBA');
});

test('isRegistrationLive evaluates inclusive start/end windows', () => {
  const yesterday = getRelativeDate(-1);
  const today = getRelativeDate(0);
  const tomorrow = getRelativeDate(1);

  assert.equal(isRegistrationLive(yesterday, tomorrow), true);
  assert.equal(isRegistrationLive(today, today), true);
  assert.equal(isRegistrationLive(tomorrow, getRelativeDate(5)), false);
  assert.equal(isRegistrationLive(getRelativeDate(-5), yesterday), false);
});

test('getSafeHttpUrl allows only http/https URLs and rejects javascript:/data:', () => {
  assert.equal(getSafeHttpUrl('https://github.com/Rohan00kumar'), 'https://github.com/Rohan00kumar');
  assert.equal(getSafeHttpUrl('http://localhost:3000'), 'http://localhost:3000/');
  assert.equal(getSafeHttpUrl('javascript:alert(1)'), '');
  assert.equal(getSafeHttpUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(getSafeHttpUrl('example.com', { allowImplicitHttps: true }), 'https://example.com/');
  assert.equal(getSafeHttpUrl('example.com'), '');
});

test('getExamCategoryTone maps all 4 categories consistently', () => {
  assert.equal(getExamCategoryTone('PSU'), 'coral');
  assert.equal(getExamCategoryTone('Technical'), 'tech');
  assert.equal(getExamCategoryTone('Offcampus'), 'cyan');
  assert.equal(getExamCategoryTone('Non Technical'), 'non-tech');
  assert.equal(EXAM_CATEGORIES.some((c) => c.id === 'Offcampus'), true);
});

test('sanitizeWorkspace filters malformed exam/course/milestone entries and unsafe URLs', () => {
  const sanitized = sanitizeWorkspace({
    user: { name: 'Alex', role: 'Dev', brandName: 'PathFlow' },
    github: { username: 'alex', token: 'secret-pat', repoCount: 12 },
    exams: [
      null,
      'invalid',
      { id: 'e1', title: '', category: 'PSU' },
      {
        id: 'e2',
        title: 'GATE CS',
        category: 'Technical',
        websiteUrl: 'javascript:alert(1)',
        youtubeUrl: 'https://youtube.com/watch?v=123',
        subjects: [
          null,
          { id: 's1', name: 'OS', questions: 12, marks: 24, status: 'completed' },
          { id: 's2', name: 'Legacy', weightage: 15, status: 'to_study' }
        ]
      }
    ],
    courses: [null, { id: 'c1', title: 'RAG', certificateUrl: 'data:text/plain,hi' }],
    milestones: [null, { id: 'm1', title: 'Mock Test', date: '2026-12-20', completed: true }]
  });

  assert.equal(sanitized.exams.length, 1);
  assert.equal(sanitized.exams[0].websiteUrl, '');
  assert.equal(sanitized.exams[0].youtubeUrl, 'https://youtube.com/watch?v=123');
  assert.equal(sanitized.exams[0].subjects.length, 2);
  assert.equal(sanitized.exams[0].subjects[0].questions, 12);
  assert.equal(sanitized.exams[0].subjects[0].marks, 24);
  assert.equal(sanitized.exams[0].subjects[1].questions, 15);
  assert.equal(sanitized.exams[0].subjects[1].marks, 15);
  assert.equal(sanitized.courses.length, 1);
  assert.equal(sanitized.courses[0].certificateUrl, '');
  assert.equal(sanitized.milestones.length, 1);
  assert.equal(sanitized.milestones[0].date, '2026-12-20');
  assert.equal(sanitized.github.repoCount, 12);
});

test('buildSafeExportPayload strips GitHub PAT and includes repoStudy; clearWorkspace clears both', () => {
  store.clear();
  saveRepoStudy({ 42: { completedIds: ['rag-pipeline'], customTopics: [] } });
  const payload = buildSafeExportPayload({
    user: { name: 'Alex', role: 'Dev', brandName: 'PathFlow' },
    github: { username: 'alex', token: 'ghp_super_secret' },
    exams: [],
    courses: [],
    milestones: []
  });

  assert.equal(payload.github.token, '');
  assert.deepEqual(payload.repoStudy['42'].completedIds, ['rag-pipeline']);

  const empty = clearWorkspace({ restoreDemo: false });
  assert.deepEqual(empty.exams, []);
  assert.deepEqual(loadRepoStudy(), {});
});

test('analyzeRepositoryProject and detectSyllabusPreset extract expected metadata', () => {
  const preset = detectSyllabusPreset('GATE CS 2027');
  assert.equal(preset?.id, 'gate-cs');

  const analysis = analyzeRepositoryProject({
    repo: { name: 'rag-agent', language: 'Python', description: 'RAG pipeline with MCP' },
    treeItems: [
      { path: 'README.md', type: 'blob' },
      { path: 'requirements.txt', type: 'blob' },
      { path: 'src/agent.py', type: 'blob' }
    ],
    languages: { Python: 9000 },
    requirementsText: 'fastapi==0.115.0\nchromadb\n',
    readmeText: '# RAG Agent\nUses vector embeddings and MCP tool calling.'
  });

  assert.ok(analysis.detectedStack.includes('FastAPI'));
  assert.ok(analysis.detectedStack.includes('Vector DB / RAG'));
  assert.ok(analysis.studyTopics.some((t) => t.id === 'rag-pipeline'));
});

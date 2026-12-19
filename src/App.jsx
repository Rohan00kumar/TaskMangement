import React, { useState, useEffect, useMemo } from 'react';
import { MotionConfig } from 'framer-motion';
import confetti from 'canvas-confetti';
import { MotionViewStage } from './components/ui/MotionPrimitives';
import {
  STORAGE_KEY,
  loadWorkspace,
  saveWorkspace,
  clearWorkspace,
  sanitizeWorkspace,
  sanitizeRepoStudy,
  saveRepoStudy,
  buildSafeExportPayload,
  loadTheme,
  saveTheme
} from './services/storageService';
import { isRegistrationLive } from './utils/dateUtils';

// Layout & Navigation
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Views
import DashboardView from './components/views/DashboardView';
import ExamsView from './components/views/ExamsView';
import CoursesView from './components/views/CoursesView';
import GithubView from './components/views/GithubView';
import SettingsView from './components/views/SettingsView';

// Modals
import AddTaskModal from './components/modals/AddTaskModal';
import SubjectManagerModal from './components/modals/SubjectManagerModal';

export default function App() {
  const [theme, setTheme] = useState(loadTheme);
  const [data, setData] = useState(loadWorkspace);

  // Active view tab: 'dashboard' | 'exams' | 'courses' | 'github' | 'settings'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Dynamic Calendar Navigation state
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());

  // Modals state (ID-driven to prevent stale snapshot bugs)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalInitialCategory, setAddModalInitialCategory] = useState('exam');
  const [editingExamId, setEditingExamId] = useState(null);
  const [subjectManagerExamId, setSubjectManagerExamId] = useState(null);
  const [detailExamId, setDetailExamId] = useState(null);
  const [storageWarning, setStorageWarning] = useState('');

  const editingExam = useMemo(
    () => (data.exams || []).find((e) => e.id === editingExamId) || null,
    [data.exams, editingExamId]
  );

  const subjectManagerExam = useMemo(
    () => (data.exams || []).find((e) => e.id === subjectManagerExamId) || null,
    [data.exams, subjectManagerExamId]
  );

  // Sync Theme & Document Title
  useEffect(() => {
    saveTheme(theme);
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [theme]);

  useEffect(() => {
    const brand = data.user?.brandName || 'PathFlow';
    const userName = data.user?.name || 'Workspace';
    document.title = `${brand} | ${userName}`;
  }, [data.user?.brandName, data.user?.name]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Atomic persistent state setter (writes immediately to localStorage + React state)
  const commitWorkspace = (updater) => {
    setData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const saved = saveWorkspace(next);
      setStorageWarning(
        saved ? '' : 'Browser storage limit reached — latest changes could not be saved locally.'
      );
      return next;
    });
  };

  // Cross-tab real-time storage sync
  useEffect(() => {
    const handleStorageSync = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setData(sanitizeWorkspace(JSON.parse(e.newValue)));
        } catch {
          // ignore malformed external event
        }
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  // Calendar month navigation
  const handlePrevMonth = () => {
    setCalendarDate((prev) => {
      const newD = new Date(prev.getFullYear(), prev.getMonth() - 1, 1);
      const today = new Date();
      if (newD.getFullYear() === today.getFullYear() && newD.getMonth() === today.getMonth()) {
        setSelectedDay(today.getDate());
      } else {
        setSelectedDay(1);
      }
      return newD;
    });
  };

  const handleNextMonth = () => {
    setCalendarDate((prev) => {
      const newD = new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
      const today = new Date();
      if (newD.getFullYear() === today.getFullYear() && newD.getMonth() === today.getMonth()) {
        setSelectedDay(today.getDate());
      } else {
        setSelectedDay(1);
      }
      return newD;
    });
  };

  const handleJumpToToday = () => {
    const today = new Date();
    setCalendarDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDay(today.getDate());
  };

  const handleJumpToDate = (monthDate, dayNum) => {
    setCalendarDate(monthDate);
    setSelectedDay(dayNum);
  };

  const tabTitles = {
    dashboard: 'Dashboard',
    exams: 'Exams',
    courses: 'Courses',
    github: 'GitHub Code',
    settings: 'Settings'
  };

  // Real-time KPI Metrics derived purely from live stored data
  const dynamicMetrics = useMemo(() => {
    const exams = data.exams || [];
    const courses = data.courses || [];
    const liveRegistrations = exams.filter((e) =>
      isRegistrationLive(e.registrationStart || e.regStart, e.registrationEnd || e.regEnd)
    ).length;

    return {
      stats: {
        totalExams: exams.length,
        liveRegistrations,
        totalCourses: courses.length,
        githubRepos: data.github?.repoCount ?? data.github?.profile?.public_repos ?? 0
      }
    };
  }, [data]);

  // Modal Open Helpers
  const handleOpenAddModal = (cat = 'exam') => {
    setEditingExamId(null);
    setAddModalInitialCategory(cat);
    setIsAddModalOpen(true);
  };

  const handleOpenEditExam = (exam) => {
    setEditingExamId(exam.id);
    setAddModalInitialCategory('exam');
    setIsAddModalOpen(true);
  };

  // Exam CRUD Handlers
  const handleAddExam = (newExam) => {
    commitWorkspace((prev) => ({
      ...prev,
      exams: [newExam, ...(prev.exams || [])]
    }));
    confetti({ particleCount: 55, spread: 55, origin: { y: 0.7 } });
  };

  const handleUpdateExam = (updatedExam) => {
    commitWorkspace((prev) => ({
      ...prev,
      exams: (prev.exams || []).map((e) => (e.id === updatedExam.id ? updatedExam : e))
    }));
  };

  const handleDeleteExam = (examId) => {
    commitWorkspace((prev) => ({
      ...prev,
      exams: (prev.exams || []).filter((e) => e.id !== examId)
    }));
  };

  const handleToggleRegistrationStatus = (examId) => {
    commitWorkspace((prev) => ({
      ...prev,
      exams: (prev.exams || []).map((e) => {
        if (e.id !== examId) return e;
        const nextCompleted = !e.registrationCompleted;
        return {
          ...e,
          registrationCompleted: nextCompleted,
          status: nextCompleted ? 'in_preparation' : 'registering'
        };
      })
    }));
  };

  const handleUpdateExamSubjects = (examId, updatedSubjects) => {
    commitWorkspace((prev) => ({
      ...prev,
      exams: (prev.exams || []).map((e) =>
        e.id === examId ? { ...e, subjects: updatedSubjects } : e
      )
    }));
    const completedCount = updatedSubjects.filter((s) => s.status === 'completed').length;
    if (updatedSubjects.length > 0 && completedCount === updatedSubjects.length) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  };

  const handleBookmarkGithubRepo = (repo) => {
    if (!repo) return;
    if ((data.courses || []).some((c) => c.certificateUrl === repo.html_url)) return;

    const txt = `${repo.name} ${repo.description || ''} ${repo.language || ''}`.toLowerCase();
    let cat = 'Programming Languages';
    if (txt.includes('rag') || txt.includes('vector') || txt.includes('retriev')) cat = 'RAG';
    else if (txt.includes('agent') || txt.includes('mcp') || txt.includes('aichat')) cat = 'MCP & Agentic AI';
    else if (txt.includes('system') || txt.includes('loadstream') || txt.includes('orch')) cat = 'System Design';
    else if (txt.includes('ai') || txt.includes('ml') || txt.includes('learning') || txt.includes('vision') || txt.includes('nlp') || txt.includes('sentiment') || txt.includes('detection')) cat = 'AI & ML';
    else if (txt.includes('exam') || txt.includes('note') || txt.includes('practice')) cat = 'Notes & Material';

    commitWorkspace((prev) => ({
      ...prev,
      courses: [
        {
          id: `res-gh-${repo.id}`,
          title: repo.name,
          category: cat,
          resourceType: repo.private ? 'Private GitHub Repo' : 'GitHub Repo',
          platform: `GitHub (${repo.owner?.login || 'Rohan00kumar'})`,
          instructor: repo.language || 'Repository',
          status: 'in_progress',
          certificateUrl: repo.html_url,
          keyLearnings: repo.description || `Source code repository on branch ${repo.default_branch || 'main'}.`
        },
        ...(prev.courses || [])
      ]
    }));
  };

  // Courses CRUD Handlers
  const handleAddCourse = (newCourse) => {
    commitWorkspace((prev) => {
      const existing = prev.courses || [];
      if (newCourse?.id && existing.some((c) => c.id === newCourse.id)) {
        return prev;
      }
      return {
        ...prev,
        courses: [newCourse, ...existing]
      };
    });
  };

  const handleToggleCourseStatus = (courseId) => {
    commitWorkspace((prev) => ({
      ...prev,
      courses: (prev.courses || []).map((c) =>
        c.id === courseId
          ? { ...c, status: c.status === 'completed' ? 'in_progress' : 'completed' }
          : c
      )
    }));
  };

  const handleDeleteCourse = (courseId) => {
    commitWorkspace((prev) => ({
      ...prev,
      courses: (prev.courses || []).filter((c) => c.id !== courseId)
    }));
  };

  // Milestones CRUD Handlers
  const handleToggleTimelineEvent = (eventId) => {
    commitWorkspace((prev) => ({
      ...prev,
      milestones: (prev.milestones || []).map((ev) =>
        ev.id === eventId ? { ...ev, completed: !ev.completed } : ev
      )
    }));
  };

  const handleAddTimelineEvent = (newEvent) => {
    commitWorkspace((prev) => ({
      ...prev,
      milestones: [...(prev.milestones || []), newEvent]
    }));
  };

  const handleDeleteTimelineEvent = (eventId) => {
    commitWorkspace((prev) => ({
      ...prev,
      milestones: (prev.milestones || []).filter((ev) => ev.id !== eventId)
    }));
  };

  // GitHub Handlers
  const handleSaveGithubConfig = (githubConfig) => {
    commitWorkspace((prev) => ({
      ...prev,
      github: githubConfig
    }));
  };

  const handleDisconnectGithub = () => {
    commitWorkspace((prev) => ({
      ...prev,
      github: { username: '', token: '', profile: null, lastSynced: null }
    }));
  };

  // Settings Handlers
  const handleUpdateUser = (updatedProfile) => {
    commitWorkspace((prev) => ({
      ...prev,
      user: { ...prev.user, ...updatedProfile }
    }));
  };

  const handleResetData = (restoreDemo = false) => {
    setDetailExamId(null);
    setStorageWarning('');
    setData(clearWorkspace({ restoreDemo }));
  };

  const handleExportData = () => {
    const safePayload = buildSafeExportPayload(data);
    const jsonStr = JSON.stringify(safePayload, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pathflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (parsedJson) => {
    if (!parsedJson || typeof parsedJson !== 'object' || Array.isArray(parsedJson)) {
      throw new Error('Backup file must contain a JSON object.');
    }
    const hasKnownKey = ['exams', 'courses', 'milestones', 'user', 'github'].some((k) => k in parsedJson);
    if (!hasKnownKey) {
      throw new Error('File does not match PathFlow workspace backup format.');
    }
    const sanitized = sanitizeWorkspace(parsedJson);
    if (parsedJson.repoStudy && typeof parsedJson.repoStudy === 'object') {
      saveRepoStudy(sanitizeRepoStudy(parsedJson.repoStudy));
    }
    commitWorkspace(sanitized);
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className={`app-layout ${theme === 'dark' ? 'dark-theme' : ''}`}>
      {/* Left Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setDetailExamId(null);
        }}
        user={data.user}
        githubProfile={data.github?.profile}
        examsCount={data.exams?.length || 0}
        coursesCount={data.courses?.length || 0}
        onOpenAddTask={() => handleOpenAddModal('exam')}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="main-wrapper">
        <Header
          activeTabTitle={tabTitles[activeTab] || 'Dashboard'}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          currentDate={new Date()}
          viewDate={calendarDate}
          selectedDay={selectedDay}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        {storageWarning && (
          <div className="gh-error-banner" style={{ marginBottom: '14px' }}>
            <span>{storageWarning}</span>
          </div>
        )}

        <MotionViewStage viewKey={activeTab}>
        {activeTab === 'dashboard' && (
          <DashboardView
            stats={dynamicMetrics.stats}
            user={data.user}
            githubProfile={data.github?.profile}
            exams={data.exams}
            upcomingTimeline={data.milestones}
            searchQuery={searchTerm}
            calendarDate={calendarDate}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onJumpToToday={handleJumpToToday}
            onJumpToDate={handleJumpToDate}
            onToggleTimelineEvent={handleToggleTimelineEvent}
            onDeleteTimelineEvent={handleDeleteTimelineEvent}
            onNavigateTab={(tab) => {
              setDetailExamId(null);
              setActiveTab(tab);
            }}
            onOpenAddModal={handleOpenAddModal}
            onViewExam={(exam) => {
              setActiveTab('exams');
              setDetailExamId(exam.id);
            }}
          />
        )}

        {activeTab === 'exams' && (
          <ExamsView
            exams={data.exams}
            globalSearch={searchTerm}
            onClearGlobalSearch={() => setSearchTerm('')}
            selectedDetailExamId={detailExamId}
            onSelectDetailExam={setDetailExamId}
            onOpenAddExam={() => handleOpenAddModal('exam')}
            onEditExam={handleOpenEditExam}
            onOpenManageSubjects={(exam) => setSubjectManagerExamId(exam.id)}
            onUpdateExamSubjects={handleUpdateExamSubjects}
            onToggleRegistration={handleToggleRegistrationStatus}
            onDeleteExam={handleDeleteExam}
          />
        )}

        {activeTab === 'courses' && (
          <CoursesView
            courses={data.courses}
            searchQuery={searchTerm}
            onClearGlobalSearch={() => setSearchTerm('')}
            onOpenAddCourse={() => handleOpenAddModal('course')}
            onToggleCourseStatus={handleToggleCourseStatus}
            onDeleteCourse={handleDeleteCourse}
          />
        )}

        {activeTab === 'github' && (
          <GithubView
            githubConfig={data.github}
            onSaveGithubConfig={handleSaveGithubConfig}
            onDisconnectGithub={handleDisconnectGithub}
            onBookmarkRepo={handleBookmarkGithubRepo}
            onAddCourse={handleAddCourse}
            globalSearch={searchTerm}
            onClearGlobalSearch={() => setSearchTerm('')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            user={data.user}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onUpdateUser={handleUpdateUser}
            onResetData={handleResetData}
            onExportData={handleExportData}
            onImportData={handleImportData}
          />
        )}
        </MotionViewStage>
      </div>

      {/* Modals */}
      <AddTaskModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingExamId(null);
        }}
        initialCategory={addModalInitialCategory}
        editingExam={editingExam}
        onAddExam={handleAddExam}
        onUpdateExam={handleUpdateExam}
        onAddCourse={handleAddCourse}
        onAddTimelineEvent={handleAddTimelineEvent}
      />

      <SubjectManagerModal
        isOpen={Boolean(subjectManagerExam)}
        onClose={() => setSubjectManagerExamId(null)}
        exam={subjectManagerExam}
        onUpdateExamSubjects={handleUpdateExamSubjects}
      />
    </div>
    </MotionConfig>
  );
}

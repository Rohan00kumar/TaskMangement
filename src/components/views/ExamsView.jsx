import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Calendar,
  Clock,
  ExternalLink,
  Plus,
  Trash2,
  FileText,
  Layers,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
  Building2,
  Compass,
  Cpu,
  Search,
  Monitor,
  HelpCircle,
  AlertTriangle,
  Pencil,
  Circle,
  X,
  Briefcase
} from 'lucide-react';
import ExamDetailView from './ExamDetailView';
import {
  getDaysDiff,
  getLiveCountdown,
  getRegistrationState,
  formatDisplayDate
} from '../../utils/dateUtils';
import { getSafeHttpUrl, getExamCategoryTone } from '../../utils/urlUtils';

export default function ExamsView({
  exams = [],
  globalSearch = '',
  onClearGlobalSearch,
  selectedDetailExamId = null,
  onSelectDetailExam,
  onOpenAddExam,
  onEditExam,
  onOpenManageSubjects,
  onUpdateExamSubjects,
  onToggleRegistration,
  onDeleteExam
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [regStatusFilter, setRegStatusFilter] = useState('all'); // 'all' | 'open' | 'applied' | 'pending'
  const [searchQuery, setSearchQuery] = useState('');
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [localDetailId, setLocalDetailId] = useState(null);

  const activeDetailId = selectedDetailExamId !== undefined && onSelectDetailExam ? selectedDetailExamId : localDetailId;
  const setSelectedExamDetailId = (id) => {
    if (onSelectDetailExam) onSelectDetailExam(id);
    else setLocalDetailId(id);
  };

  // Real-time ticking clock for accurate countdowns
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (globalSearch) setSearchQuery('');
  }, [globalSearch]);

  const selectedExamDetail = exams.find((e) => e.id === activeDetailId) || null;

  if (selectedExamDetail) {
    return (
      <ExamDetailView
        exam={selectedExamDetail}
        onBack={() => setSelectedExamDetailId(null)}
        onOpenManageSubjects={onOpenManageSubjects}
        onEditExam={onEditExam}
        onUpdateExamSubjects={onUpdateExamSubjects}
        onToggleRegistration={onToggleRegistration}
      />
    );
  }
  const effectiveQuery = (searchQuery || globalSearch || '').trim().toLowerCase();

  const filteredExams = exams.filter((exam) => {
    const matchesCat = selectedCategory === 'All' ? true : exam.category === selectedCategory;
    const topicHit = (exam.subjects || []).some(
      (s) =>
        (s.name || '').toLowerCase().includes(effectiveQuery) ||
        (s.category || '').toLowerCase().includes(effectiveQuery)
    );
    const matchesSearch =
      effectiveQuery === '' ||
      (exam.title || '').toLowerCase().includes(effectiveQuery) ||
      (exam.organization || '').toLowerCase().includes(effectiveQuery) ||
      (exam.category || '').toLowerCase().includes(effectiveQuery) ||
      (exam.examType || '').toLowerCase().includes(effectiveQuery) ||
      topicHit;

    if (upcomingOnly && exam.examDate) {
      const days = getDaysDiff(exam.examDate);
      if (days !== null && days < 0) return false;
    }

    const regState = getRegistrationState(
      exam.registrationStart || exam.regStart,
      exam.registrationEnd || exam.regEnd,
      exam.registrationCompleted,
      nowMs
    );

    if (regStatusFilter === 'applied' && !exam.registrationCompleted) return false;
    if (regStatusFilter === 'pending' && exam.registrationCompleted) return false;
    if (regStatusFilter === 'open' && regState.state !== 'open') return false;

    return matchesCat && matchesSearch;
  });

  const psuCount = exams.filter((e) => e.category === 'PSU').length;
  const techCount = exams.filter((e) => e.category === 'Technical').length;
  const govtCount = exams.filter((e) => e.category === 'Non Technical').length;
  const offcampusCount = exams.filter((e) => e.category === 'Offcampus').length;

  const appliedCount = exams.filter((e) => e.registrationCompleted).length;
  const liveClockStr = new Date(nowMs).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Clean Personal Header */}
      <div className="exam-topbar-hero">
        <div className="exam-topbar-left">
          <div className="radar-status-indicator">
            <span className="radar-pulse-dot" />
            <span style={{ fontSize: '11.5px', fontWeight: '800', color: 'var(--primary)', letterSpacing: '0.4px' }}>
              {appliedCount}/{exams.length} REGISTRATIONS COMPLETED
            </span>
            <span className="live-clock-chip">{liveClockStr}</span>
          </div>
          <h2 className="view-main-title" style={{ marginTop: '4px' }}>Target Exams</h2>
        </div>

        <div className="exam-topbar-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={onOpenAddExam}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={16} />
            <span>Add Exam</span>
          </button>
        </div>
      </div>

      {/* Category Pills + Status Filter + Search Controls */}
      <div className="category-control-bar">
        <div className="category-pills-row">
          {[
            { id: 'All', label: 'All Exams', count: exams.length },
            { id: 'Technical', label: 'Technical', icon: Cpu, count: techCount },
            { id: 'Non Technical', label: 'Non-Technical', icon: Compass, count: govtCount },
            { id: 'PSU', label: 'PSU', icon: Building2, count: psuCount },
            { id: 'Offcampus', label: 'Offcampus', icon: Briefcase, count: offcampusCount }
          ].map((cat) => {
            const Icon = cat.icon;
            const isSel = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`cat-nav-pill ${isSel ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {Icon && <Icon size={14} />}
                <span>{cat.label}</span>
                <span className="cat-count-badge">{cat.count}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            value={regStatusFilter}
            onChange={(e) => setRegStatusFilter(e.target.value)}
            className="form-select"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '11.5px', borderRadius: '18px' }}
            title="Filter by registration status"
          >
            <option value="all">All Form Status</option>
            <option value="open">Form Open Now</option>
            <option value="applied">Registration Completed</option>
            <option value="pending">Registration Pending</option>
          </select>

          <button
            type="button"
            className={`cat-nav-pill ${upcomingOnly ? 'active' : ''}`}
            onClick={() => setUpcomingOnly(!upcomingOnly)}
            style={{ fontSize: '11.5px', padding: '6px 12px' }}
            title="Hide past concluded exams"
          >
            <Calendar size={13} />
            <span>{upcomingOnly ? 'Upcoming Only' : 'All Dates'}</span>
          </button>

          <div className="minimal-search-box">
            <Search size={14} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search exam or topic..."
              value={searchQuery || globalSearch}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value === '' && globalSearch && onClearGlobalSearch) {
                  onClearGlobalSearch();
                }
              }}
              className="minimal-search-input"
            />
            {(searchQuery || globalSearch) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  if (onClearGlobalSearch) onClearGlobalSearch();
                }}
                className="minimal-search-clear"
                title="Clear search"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <div className="view-mode-toggle">
            <button
              type="button"
              className={`mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid Cards View"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={`mode-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Table Matrix View"
            >
              <TableIcon size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="grid-cards">
          {filteredExams.map((exam) => {
            const targetBuffer = (exam.targetMarks || 0) - (exam.cutoffMarks || 0);
            const subjects = exam.subjects || [];
            const completedSubjects = subjects.filter((s) => s.status === 'completed').length;

            const regState = getRegistrationState(
              exam.registrationStart || exam.regStart,
              exam.registrationEnd || exam.regEnd,
              exam.registrationCompleted,
              nowMs
            );
            const examCountdown = getLiveCountdown(exam.examDate, nowMs, false);

            const catColorClass = getExamCategoryTone(exam.category);
            const safeWebsiteUrl = getSafeHttpUrl(exam.websiteUrl);

            const pattern = exam.examPattern || {
              mode: 'Online CBT',
              duration: '120 Mins',
              totalQuestions: '100 Qs',
              negativeMarking: '-0.33 per wrong'
            };

            return (
              <div key={exam.id} className={`exam-card-pro accent-${catColorClass}`}>
                <div className="exam-card-pro-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span className={`badge-tag ${catColorClass}`}>{exam.category}</span>
                    <span className="exam-org-tag">{exam.organization || 'Exam'}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    {safeWebsiteUrl && (
                      <a
                        href={safeWebsiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-arrow-btn"
                        title="Official Portal"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                    {onEditExam && (
                      <button
                        type="button"
                        className="icon-arrow-btn"
                        onClick={() => onEditExam(exam)}
                        title="Edit Exam"
                      >
                        <Pencil size={13} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="icon-arrow-btn"
                      onClick={() => onDeleteExam && onDeleteExam(exam.id)}
                      title="Delete Exam"
                    >
                      <Trash2 size={13} color="var(--danger)" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3
                    className="exam-title-pro"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedExamDetailId(exam.id)}
                  >
                    {exam.title}
                  </h3>
                  <div className="reg-status-bar">
                    <button
                      type="button"
                      onClick={() => onToggleRegistration && onToggleRegistration(exam.id)}
                      className={`reg-status-toggle ${exam.registrationCompleted ? 'completed' : regState.tone}`}
                      title="Click to toggle Registration Completed / Pending"
                    >
                      {exam.registrationCompleted ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                      <span>{regState.label}</span>
                    </button>
                    <span className="topic-count-mini">
                      {completedSubjects}/{subjects.length} Topics
                    </span>
                  </div>
                </div>

                {/* Dates & Real-Time Countdown */}
                <div className="exam-date-pro-grid">
                  <div className="date-tile">
                    <span className="date-tile-lbl">REG START</span>
                    <span className="date-tile-val">
                      {exam.registrationStart ? formatDisplayDate(exam.registrationStart) : 'TBA'}
                    </span>
                  </div>
                  <div className="date-tile">
                    <span className="date-tile-lbl">REG END</span>
                    <span
                      className="date-tile-val"
                      style={{ color: exam.registrationCompleted ? 'var(--sage)' : exam.registrationEnd ? 'var(--amber)' : 'var(--text-muted)' }}
                    >
                      {exam.registrationCompleted
                        ? `Completed (${formatDisplayDate(exam.registrationEnd)})`
                        : exam.registrationEnd
                        ? formatDisplayDate(exam.registrationEnd)
                        : 'TBA'}
                    </span>
                  </div>
                  <div className="date-tile countdown">
                    <span className="date-tile-lbl">EXAM DATE</span>
                    <span className="date-tile-val target">
                      {exam.examDate
                        ? examCountdown && !examCountdown.isPast
                          ? `${formatDisplayDate(exam.examDate)} (${examCountdown.days}d ${examCountdown.hours}h)`
                          : `${formatDisplayDate(exam.examDate)} (Done)`
                        : 'TBA'}
                    </span>
                  </div>
                </div>

                {/* Pattern Specs */}
                <div className="pattern-chips-row">
                  <span className="pattern-chip">
                    <Monitor size={12} /> {pattern.mode || 'Online CBT'}
                  </span>
                  <span className="pattern-chip">
                    <Clock size={12} /> {pattern.duration || '120m'}
                  </span>
                  <span className="pattern-chip">
                    <HelpCircle size={12} /> {pattern.totalQuestions || '100 Qs'}
                  </span>
                  <span className="pattern-chip" style={{ color: 'var(--amber)' }}>
                    <AlertTriangle size={12} /> {pattern.negativeMarking || '-0.33 Neg'}
                  </span>
                </div>

                {/* Cutoff vs Target */}
                <div className="minimal-card-score-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Cutoff:</span>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-dark)' }}>
                      {exam.cutoffMarks ?? '—'}M
                    </span>
                    <span style={{ color: 'var(--border)' }}>|</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Target:</span>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--sage)' }}>
                      {exam.targetMarks ?? '—'}M
                    </span>
                  </div>

                  <span className="minimal-safety-tag">
                    +{targetBuffer > 0 ? targetBuffer : 0}M Buffer
                  </span>
                </div>

                {/* Inline Syllabus Category Preview */}
                {subjects.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {Object.entries(
                      subjects.reduce((acc, s) => {
                        const cat = s.category || 'General';
                        if (!acc[cat]) acc[cat] = { questions: 0, marks: 0 };
                        acc[cat].questions += Number(s.questions) || 0;
                        acc[cat].marks += Number(s.marks) || 0;
                        return acc;
                      }, {})
                    )
                      .slice(0, 3)
                      .map(([catName, catStats]) => (
                        <span key={catName} className="minimal-topic-chip" style={{ fontSize: '10px' }}>
                          {catName} &bull; {catStats.marks}M ({catStats.questions}Q)
                        </span>
                      ))}
                  </div>
                )}

                {/* Actions */}
                <div className="exam-card-pro-actions">
                  <button
                    type="button"
                    className="btn-action-primary"
                    onClick={() => setSelectedExamDetailId(exam.id)}
                    style={{ flex: 1 }}
                  >
                    <FileText size={13} />
                    <span>Details & Syllabus</span>
                  </button>

                  <button
                    type="button"
                    className="btn-action-outline"
                    onClick={() => onOpenManageSubjects && onOpenManageSubjects(exam)}
                    title="Manage Syllabus Topics"
                  >
                    <Layers size={13} />
                    <span>Topics</span>
                  </button>
                </div>
              </div>
            );
          })}

          {filteredExams.length === 0 && (
            <div className="exam-empty-box">
              <GraduationCap size={40} color="var(--primary)" />
              <h3 style={{ fontSize: '16px', fontWeight: '800', marginTop: '12px' }}>
                No matching exams found
              </h3>
              <button
                type="button"
                className="btn-primary"
                onClick={onOpenAddExam}
                style={{ marginTop: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Plus size={14} />
                <span>Add Exam</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* TABLE MATRIX VIEW */}
      {viewMode === 'table' && (
        <div className="card-panel" style={{ padding: '0', overflowX: 'auto' }}>
          <table className="exam-matrix-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Exam</th>
                <th>Reg Start / End</th>
                <th>Form Status</th>
                <th>Exam Date</th>
                <th>Cutoff / Target</th>
                <th>Topics</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredExams.map((exam) => {
                const regState = getRegistrationState(
                  exam.registrationStart || exam.regStart,
                  exam.registrationEnd || exam.regEnd,
                  exam.registrationCompleted,
                  nowMs
                );
                const examCountdown = getLiveCountdown(exam.examDate, nowMs, false);
                const subjects = exam.subjects || [];
                const completedSubs = subjects.filter((s) => s.status === 'completed').length;

                return (
                  <tr key={exam.id}>
                    <td>
                      <span className={`badge-tag ${getExamCategoryTone(exam.category)}`}>
                        {exam.category}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: '800', color: 'var(--text-dark)', fontSize: '13px' }}>
                          {exam.title}
                        </span>
                        <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                          {exam.organization || 'Exam'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '11.5px', fontWeight: '600', color: 'var(--text-dark)' }}>
                        {exam.registrationStart ? formatDisplayDate(exam.registrationStart) : 'TBA'}
                      </span>
                      <div style={{ fontSize: '10.5px', color: 'var(--amber)', fontWeight: '700' }}>
                        End: {exam.registrationEnd ? formatDisplayDate(exam.registrationEnd) : 'TBA'}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => onToggleRegistration && onToggleRegistration(exam.id)}
                        className={`reg-status-toggle ${exam.registrationCompleted ? 'completed' : regState.tone}`}
                        style={{ padding: '3px 8px', fontSize: '10.5px' }}
                      >
                        {exam.registrationCompleted ? <CheckCircle2 size={11} /> : <Circle size={11} />}
                        <span>{regState.shortLabel}</span>
                      </button>
                    </td>
                    <td>
                      <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--primary)' }}>
                        {exam.examDate ? formatDisplayDate(exam.examDate) : 'TBA'}
                      </span>
                      {exam.examDate && examCountdown && (
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                          {examCountdown.label}
                        </div>
                      )}
                    </td>
                    <td>
                      <span style={{ fontSize: '11px', fontWeight: '700' }}>
                        <span style={{ color: 'var(--amber)' }}>{exam.cutoffMarks ?? '—'}</span> /{' '}
                        <span style={{ color: 'var(--sage)' }}>{exam.targetMarks ?? '—'}</span>
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dark)' }}>
                        {completedSubs}/{subjects.length}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="icon-arrow-btn"
                          onClick={() => setSelectedExamDetailId(exam.id)}
                          title="Details & Syllabus"
                        >
                          <FileText size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-arrow-btn"
                          onClick={() => onOpenManageSubjects && onOpenManageSubjects(exam)}
                          title="Manage Topics"
                        >
                          <Layers size={13} />
                        </button>
                        {onEditExam && (
                          <button
                            type="button"
                            className="icon-arrow-btn"
                            onClick={() => onEditExam(exam)}
                            title="Edit Exam"
                          >
                            <Pencil size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  CheckCircle2,
  Circle,
  Layers,
  Video,
  RotateCw,
  Clock,
  BookOpen,
  Search,
  Pencil,
  SlidersHorizontal
} from 'lucide-react';
import {
  getLiveCountdown,
  getRegistrationState,
  formatDisplayDate
} from '../../utils/dateUtils';

export default function ExamDetailModal({
  isOpen,
  onClose,
  exam,
  onOpenManageSubjects,
  onEditExam,
  onUpdateExamSubjects,
  onToggleRegistration
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [detailTab, setDetailTab] = useState('overview'); // 'overview' | 'syllabus'
  const [topicFilter, setTopicFilter] = useState('all');
  const [topicSearch, setTopicSearch] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setNowMs(Date.now());
    setDetailTab('overview');
    setTopicFilter('all');
    setTopicSearch('');
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isOpen, exam?.id]);

  if (!isOpen || !exam) return null;

  const regState = getRegistrationState(
    exam.registrationStart || exam.regStart,
    exam.registrationEnd || exam.regEnd,
    exam.registrationCompleted,
    nowMs
  );
  const examCountdown = getLiveCountdown(exam.examDate, nowMs, false);
  const targetBuffer = (exam.targetMarks || 0) - (exam.cutoffMarks || 0);

  const subjects = exam.subjects || [];
  const totalWeight = subjects.reduce((sum, s) => sum + (Number(s.weightage) || 0), 0);
  const completedSubjects = subjects.filter((s) => s.status === 'completed');
  const completedCount = completedSubjects.length;
  const completedWeight = completedSubjects.reduce((sum, s) => sum + (Number(s.weightage) || 0), 0);

  const handleCycleTopicStatus = (subId) => {
    if (!onUpdateExamSubjects) return;
    const order = ['to_study', 'in_progress', 'completed', 'revision'];
    const updated = subjects.map((s) => {
      if (s.id !== subId) return s;
      const idx = order.indexOf(s.status || 'to_study');
      return { ...s, status: order[(idx + 1) % order.length] };
    });
    onUpdateExamSubjects(exam.id, updated);
  };

  const categorySummary = Object.entries(
    subjects.reduce((acc, sub) => {
      const cat = sub.category || (exam.category === 'Non Technical' ? 'GK & Static' : 'CS Subjects');
      if (!acc[cat]) acc[cat] = { total: 0, completed: 0, weight: 0 };
      acc[cat].total += 1;
      acc[cat].weight += Number(sub.weightage) || 0;
      if (sub.status === 'completed') acc[cat].completed += 1;
      return acc;
    }, {})
  );

  const tq = topicSearch.trim().toLowerCase();
  const filteredSubjects = subjects.filter((s) => {
    const matchStatus = topicFilter === 'all' ? true : (s.status || 'to_study') === topicFilter;
    const matchSearch =
      !tq ||
      (s.name || '').toLowerCase().includes(tq) ||
      (s.category || '').toLowerCase().includes(tq);
    return matchStatus && matchSearch;
  });

  const categorizedSubjects = filteredSubjects.reduce((acc, sub) => {
    const cat = sub.category || (exam.category === 'Non Technical' ? 'GK & Static' : 'CS Subjects');
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(sub);
    return acc;
  }, {});

  const catColor =
    exam.category === 'PSU'
      ? 'var(--amber)'
      : exam.category === 'Technical'
      ? 'var(--primary)'
      : exam.category === 'Offcampus'
      ? 'var(--sky)'
      : 'var(--sage)';

  const catBg =
    exam.category === 'PSU'
      ? 'var(--pill-coral-bg)'
      : exam.category === 'Technical'
      ? 'var(--pill-purple-bg)'
      : exam.category === 'Offcampus'
      ? 'var(--pill-cyan-bg)'
      : 'var(--pill-green-bg)';

  const pattern = exam.examPattern || {
    mode: 'Online CBT',
    duration: '180 Mins',
    totalQuestions: '100 Questions',
    negativeMarking: '-0.33 per wrong'
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content-card modal-sheet-shell modal-detail-wide"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ultra-Compact Sticky Header (Maximizes Reading Space on Mobile & Laptop) */}
        <div className="modal-sheet-header" style={{ gap: '10px', paddingBottom: '12px' }}>
          <div className="modal-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <h2 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-dark)', lineHeight: '1.25', wordBreak: 'break-word' }}>
                {exam.title}
              </h2>
            </div>
            <button type="button" className="modal-close-btn" onClick={onClose} title="Close">
              <X size={20} />
            </button>
          </div>

          <div className="modal-sub-tabs">
            <button
              type="button"
              className={`modal-sub-tab-btn ${detailTab === 'overview' ? 'active' : ''}`}
              onClick={() => setDetailTab('overview')}
            >
              <SlidersHorizontal size={14} />
              <span>Overview & Pattern</span>
            </button>
            <button
              type="button"
              className={`modal-sub-tab-btn ${detailTab === 'syllabus' ? 'active' : ''}`}
              onClick={() => setDetailTab('syllabus')}
            >
              <BookOpen size={14} />
              <span>Syllabus & Topics ({subjects.length})</span>
            </button>
          </div>
        </div>

        {/* Spacious Full-Scale Scroll Body (No Zoom-Out Required) */}
        <div className="modal-sheet-body">
          {/* Exam Status & Organization Strip (Scrolls cleanly with content) */}
          <div className="detail-meta-strip">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '800',
                  padding: '3px 10px',
                  borderRadius: '20px',
                  backgroundColor: catBg,
                  color: catColor,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                {exam.category}
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
                {exam.organization || 'Competitive Examination'}
              </span>
            </div>

            {onToggleRegistration && (
              <button
                type="button"
                onClick={() => onToggleRegistration(exam.id)}
                className={`reg-status-toggle ${exam.registrationCompleted ? 'completed' : regState.tone}`}
                title="Click to toggle Registration Completed"
              >
                {exam.registrationCompleted ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                <span>{regState.label}</span>
              </button>
            )}
          </div>

          {detailTab === 'overview' ? (
            <div className="detail-overview-grid">
              {/* Left Column: Timeline + Pattern */}
              <div className="detail-overview-col">
                <div className="exam-blueprint-timeline">
                  <div className="timeline-step">
                    <span className="step-label">REGISTRATION OPENS</span>
                    <span className="step-value">
                      {formatDisplayDate(exam.registrationStart || exam.regStart)}
                    </span>
                  </div>
                  <div className="timeline-step-arrow">-&gt;</div>
                  <div className="timeline-step active">
                    <span className="step-label">REGISTRATION CLOSES</span>
                    <span
                      className="step-value"
                      style={{ color: exam.registrationCompleted ? 'var(--sage)' : 'var(--amber)', fontWeight: '800' }}
                    >
                      {exam.registrationCompleted
                        ? `Completed (${formatDisplayDate(exam.registrationEnd || exam.regEnd)})`
                        : formatDisplayDate(exam.registrationEnd || exam.regEnd)}
                    </span>
                  </div>
                  <div className="timeline-step-arrow">-&gt;</div>
                  <div className="timeline-step target">
                    <span className="step-label">EXAM COUNTDOWN</span>
                    <span className="step-value" style={{ color: 'var(--primary)', fontWeight: '800' }}>
                      {formatDisplayDate(exam.examDate)}
                      {examCountdown && !examCountdown.isPast ? ` (${examCountdown.label})` : ''}
                    </span>
                  </div>
                </div>

                <div className="syllabus-category-card">
                  <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-dark)', marginBottom: '10px' }}>
                    Exam Pattern & Evaluation
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
                    <div className="pattern-spec-box">
                      <span className="spec-label">EXAM MODE</span>
                      <span className="spec-value">{pattern.mode || 'Online CBT'}</span>
                    </div>
                    <div className="pattern-spec-box">
                      <span className="spec-label">DURATION</span>
                      <span className="spec-value">{pattern.duration || '180 Mins'}</span>
                    </div>
                    <div className="pattern-spec-box">
                      <span className="spec-label">TOTAL QUESTIONS</span>
                      <span className="spec-value">{pattern.totalQuestions || '100 Qs'}</span>
                    </div>
                    <div className="pattern-spec-box">
                      <span className="spec-label">NEGATIVE MARKING</span>
                      <span className="spec-value" style={{ color: 'var(--amber)' }}>
                        {pattern.negativeMarking || '-0.33 per wrong'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Score Benchmarks + Category Breakdown */}
              <div className="detail-overview-col">
                <div className="minimal-cutoff-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <span style={{ fontSize: '10px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        SCORE BENCHMARKS
                      </span>
                      <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-dark)' }}>
                        Cutoff vs Target Score
                      </h4>
                    </div>
                    <span className="minimal-safety-pill">
                      Buffer: +{targetBuffer > 0 ? targetBuffer : 0} Marks
                    </span>
                  </div>

                  <div className="minimal-score-stats">
                    <div className="score-stat-item">
                      <span className="score-stat-lbl">Cutoff</span>
                      <span className="score-stat-val" style={{ color: 'var(--amber)' }}>
                        {exam.cutoffMarks ?? '—'}{' '}
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          / {exam.totalMarks || 100}
                        </span>
                      </span>
                    </div>
                    <div className="score-stat-divider" />
                    <div className="score-stat-item">
                      <span className="score-stat-lbl">Target Score</span>
                      <span className="score-stat-val" style={{ color: 'var(--sage)' }}>
                        {exam.targetMarks ?? '—'}{' '}
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          / {exam.totalMarks || 100}
                        </span>
                      </span>
                    </div>
                    <div className="score-stat-divider" />
                    <div className="score-stat-item">
                      <span className="score-stat-lbl">Syllabus Ready</span>
                      <span className="score-stat-val" style={{ color: 'var(--primary)' }}>
                        {completedCount}/{subjects.length} ({completedWeight}%)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="syllabus-category-card">
                  <div className="syllabus-category-header">
                    <span className="syllabus-category-title">Syllabus Breakdown</span>
                    <button
                      type="button"
                      className="btn-add-mini"
                      onClick={() => setDetailTab('syllabus')}
                    >
                      <span>View Topics</span>
                    </button>
                  </div>

                  {categorySummary.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '8px' }}>
                      {categorySummary.map(([catName, info]) => (
                        <button
                          key={catName}
                          type="button"
                          onClick={() => {
                            setTopicSearch(catName);
                            setDetailTab('syllabus');
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '10px 12px',
                            borderRadius: '10px',
                            border: '1px solid var(--border)',
                            background: 'var(--bg-card)',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '3px'
                          }}
                        >
                          <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-dark)' }}>
                            {catName}
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>
                            {info.completed}/{info.total} Done | {info.weight}%
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      No syllabus categories yet. Open Syllabus & Topics or Manage Topics to build it.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* SYLLABUS & STUDY TRACKER TAB */
            <div className="category-syllabus-section" style={{ marginTop: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-dark)' }}>
                    Category-Wise Syllabus & Weightage
                  </h4>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {completedCount}/{subjects.length} Done | {completedWeight}% of {totalWeight}% Ready | Tap status to update
                  </span>
                </div>

                {onOpenManageSubjects && (
                  <button
                    type="button"
                    className="btn-add-mini"
                    onClick={() => {
                      onClose();
                      onOpenManageSubjects(exam);
                    }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 12px' }}
                  >
                    <Layers size={13} />
                    <span>Add / Edit Topics</span>
                  </button>
                )}
              </div>

              {subjects.length > 0 && (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <div className="minimal-search-box" style={{ flex: 1, minWidth: '160px' }}>
                    <Search size={13} color="var(--text-muted)" />
                    <input
                      type="text"
                      placeholder="Filter topic or category..."
                      value={topicSearch}
                      onChange={(e) => setTopicSearch(e.target.value)}
                      className="minimal-search-input"
                      style={{ width: '100%' }}
                    />
                    {topicSearch && (
                      <button
                        type="button"
                        className="minimal-search-clear"
                        onClick={() => setTopicSearch('')}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'to_study', label: 'To Study' },
                      { id: 'in_progress', label: 'Active' },
                      { id: 'completed', label: 'Done' },
                      { id: 'revision', label: 'Revision' }
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setTopicFilter(st.id)}
                        className={`syllabus-choice-chip ${topicFilter === st.id ? 'selected' : ''}`}
                        style={{ padding: '4px 9px', fontSize: '11px' }}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {Object.entries(categorizedSubjects).map(([categoryName, subList]) => {
                  const catTotalWeight = subList.reduce((sum, s) => sum + (Number(s.weightage) || 0), 0);
                  const catDone = subList.filter((s) => s.status === 'completed').length;

                  return (
                    <div key={categoryName} className="syllabus-category-card">
                      <div className="syllabus-category-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <BookOpen size={14} color="var(--primary)" />
                          <span className="syllabus-category-title">{categoryName}</span>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>
                            ({catDone}/{subList.length} Done)
                          </span>
                        </div>
                        <span className="syllabus-category-weight-badge">
                          {catTotalWeight}% Weight
                        </span>
                      </div>

                      <div className="syllabus-topics-list">
                        {subList.map((s) => {
                          const statusMap = {
                            completed: { label: 'Completed', icon: CheckCircle2, bg: 'var(--pill-green-bg)', color: 'var(--sage)' },
                            to_study: { label: 'To Study', icon: Circle, bg: 'var(--bg-card)', color: 'var(--text-muted)' },
                            revision: { label: 'In Revision', icon: RotateCw, bg: 'var(--pill-coral-bg)', color: 'var(--amber)' },
                            in_progress: { label: 'In Progress', icon: Clock, bg: 'var(--pill-purple-bg)', color: 'var(--primary)' }
                          };
                          const st = statusMap[s.status] || statusMap.to_study;
                          const StIcon = st.icon;

                          return (
                            <div key={s.id} className="minimal-subject-tile" style={{ flexWrap: 'wrap' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                                <button
                                  type="button"
                                  onClick={() => handleCycleTopicStatus(s.id)}
                                  className="status-toggle-pill"
                                  style={{ backgroundColor: st.bg, color: st.color }}
                                  title="Click to cycle status"
                                >
                                  <StIcon size={11} />
                                  <span>{st.label}</span>
                                </button>
                                <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-dark)', wordBreak: 'break-word' }}>
                                  {s.name}
                                </span>
                              </div>

                              <span className="minimal-weight-tag">{s.weightage}% Weight</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {filteredSubjects.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-muted)', fontSize: '12.5px' }}>
                    {subjects.length === 0
                      ? 'No syllabus topics added yet. Click Add / Edit Topics to select GK, GS, Aptitude, Quant, English, or CS subjects.'
                      : 'No topics match the current search or status filter.'}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Actions */}
        <div className="modal-sheet-footer" style={{ flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {onEditExam && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onEditExam(exam)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Pencil size={13} />
                <span>Edit Exam</span>
              </button>
            )}

            {exam.youtubeUrl && (
              <a
                href={exam.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', textDecoration: 'none', color: 'var(--danger)', borderColor: 'rgba(220, 38, 38, 0.22)' }}
              >
                <Video size={14} color="var(--danger)" />
                <span>Prep Strategy</span>
              </a>
            )}

            {exam.websiteUrl && (
              <a
                href={exam.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
              >
                <ExternalLink size={14} />
                <span>Portal</span>
              </a>
            )}
          </div>

          <button type="button" className="btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

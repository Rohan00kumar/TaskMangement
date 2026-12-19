import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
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
  X,
  Calendar,
  Monitor,
  Award
} from 'lucide-react';
import {
  getLiveCountdown,
  getRegistrationState,
  formatDisplayDate
} from '../../utils/dateUtils';
import { getSafeHttpUrl } from '../../utils/urlUtils';

export default function ExamDetailView({
  exam,
  onBack,
  onOpenManageSubjects,
  onEditExam,
  onUpdateExamSubjects,
  onToggleRegistration
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [topicFilter, setTopicFilter] = useState('all');
  const [topicSearch, setTopicSearch] = useState('');

  useEffect(() => {
    setNowMs(Date.now());
    setTopicFilter('all');
    setTopicSearch('');
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [exam?.id]);

  if (!exam) return null;

  const regState = getRegistrationState(
    exam.registrationStart || exam.regStart,
    exam.registrationEnd || exam.regEnd,
    exam.registrationCompleted,
    nowMs
  );
  const examCountdown = getLiveCountdown(exam.examDate, nowMs, false);
  const targetBuffer = (exam.targetMarks || 0) - (exam.cutoffMarks || 0);

  const subjects = exam.subjects || [];
  const totalQuestions = subjects.reduce((sum, s) => sum + (Number(s.questions) || 0), 0);
  const totalSyllabusMarks = subjects.reduce((sum, s) => sum + (Number(s.marks) || 0), 0);
  const completedSubjects = subjects.filter((s) => s.status === 'completed');
  const completedCount = completedSubjects.length;
  const completedQuestions = completedSubjects.reduce((sum, s) => sum + (Number(s.questions) || 0), 0);
  const completedMarks = completedSubjects.reduce((sum, s) => sum + (Number(s.marks) || 0), 0);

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

  const safeWebsiteUrl = getSafeHttpUrl(exam.websiteUrl);
  const safeYoutubeUrl = getSafeHttpUrl(exam.youtubeUrl);

  const pattern = exam.examPattern || {
    mode: 'Online CBT',
    duration: '180 Mins',
    totalQuestions: '100 Questions',
    negativeMarking: '-0.33 per wrong'
  };

  return (
    <div className="exam-detail-page">
      {/* Compact Header Bar */}
      <div className="card-panel exam-detail-topbar">
        <div className="exam-detail-top-left">
          <button type="button" className="gh-back-btn" onClick={onBack}>
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>

          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2 className="exam-detail-heading">{exam.title}</h2>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: '800',
                  padding: '2px 9px',
                  borderRadius: '14px',
                  backgroundColor: catBg,
                  color: catColor,
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px'
                }}
              >
                {exam.category}
              </span>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: '600' }}>
                {exam.organization || 'Competitive Examination'}
              </span>
            </div>
          </div>
        </div>

        <div className="exam-detail-top-actions">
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

          {onOpenManageSubjects && (
            <button
              type="button"
              className="btn-primary"
              style={{ padding: '7px 14px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              onClick={() => onOpenManageSubjects(exam)}
            >
              <Layers size={13} />
              <span>Manage Topics</span>
            </button>
          )}

          {onEditExam && (
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '7px 12px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              onClick={() => onEditExam(exam)}
            >
              <Pencil size={13} />
              <span>Edit</span>
            </button>
          )}

          {safeWebsiteUrl && (
            <a
              href={safeWebsiteUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ padding: '7px 12px', fontSize: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            >
              <ExternalLink size={13} />
              <span>Portal</span>
            </a>
          )}

          {safeYoutubeUrl && (
            <a
              href={safeYoutubeUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ padding: '7px 12px', fontSize: '12px', textDecoration: 'none', color: 'var(--danger)', borderColor: 'rgba(220, 38, 38, 0.22)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            >
              <Video size={13} color="var(--danger)" />
              <span>Strategy</span>
            </a>
          )}
        </div>
      </div>

      {/* Zero-Scroll 3-Column Bento Row: Timeline, Pattern, Benchmarks */}
      <div className="exam-detail-bento-row">
        {/* Card 1: Dates & Countdown */}
        <div className="card-panel exam-detail-bento-card">
          <div className="bento-card-head">
            <Calendar size={14} color="var(--primary)" />
            <span>Schedule & Countdown</span>
          </div>
          <div className="bento-mini-grid-3">
            <div className="pattern-spec-box">
              <span className="spec-label">REG OPENS</span>
              <span className="spec-value">{formatDisplayDate(exam.registrationStart || exam.regStart)}</span>
            </div>
            <div className="pattern-spec-box">
              <span className="spec-label">REG CLOSES</span>
              <span
                className="spec-value"
                style={{ color: exam.registrationCompleted ? 'var(--sage)' : 'var(--amber)' }}
              >
                {exam.registrationCompleted
                  ? 'Completed'
                  : formatDisplayDate(exam.registrationEnd || exam.regEnd)}
              </span>
            </div>
            <div className="pattern-spec-box">
              <span className="spec-label">EXAM DATE</span>
              <span className="spec-value" style={{ color: 'var(--primary)' }}>
                {formatDisplayDate(exam.examDate)}
                {examCountdown && !examCountdown.isPast ? ` (${examCountdown.days}d)` : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Exam Pattern */}
        <div className="card-panel exam-detail-bento-card">
          <div className="bento-card-head">
            <Monitor size={14} color="var(--teal)" />
            <span>Pattern & Marking</span>
          </div>
          <div className="bento-mini-grid-2">
            <div className="pattern-spec-box">
              <span className="spec-label">MODE</span>
              <span className="spec-value">{pattern.mode || 'Online CBT'}</span>
            </div>
            <div className="pattern-spec-box">
              <span className="spec-label">DURATION</span>
              <span className="spec-value">{pattern.duration || '180 Mins'}</span>
            </div>
            <div className="pattern-spec-box">
              <span className="spec-label">QUESTIONS</span>
              <span className="spec-value">{pattern.totalQuestions || '100 Qs'}</span>
            </div>
            <div className="pattern-spec-box">
              <span className="spec-label">NEGATIVE</span>
              <span className="spec-value" style={{ color: 'var(--amber)' }}>
                {pattern.negativeMarking || '-0.33 / wrong'}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Benchmarks & Syllabus Readiness */}
        <div className="card-panel exam-detail-bento-card">
          <div className="bento-card-head">
            <Award size={14} color="var(--sage)" />
            <span>Score Benchmarks</span>
            <span className="minimal-safety-tag" style={{ marginLeft: 'auto' }}>
              +{targetBuffer > 0 ? targetBuffer : 0}M Margin
            </span>
          </div>
          <div className="bento-mini-grid-3">
            <div className="pattern-spec-box">
              <span className="spec-label">CUTOFF</span>
              <span className="spec-value" style={{ color: 'var(--amber)' }}>
                {exam.cutoffMarks ?? '—'} / {exam.totalMarks || 100}
              </span>
            </div>
            <div className="pattern-spec-box">
              <span className="spec-label">TARGET</span>
              <span className="spec-value" style={{ color: 'var(--sage)' }}>
                {exam.targetMarks ?? '—'} / {exam.totalMarks || 100}
              </span>
            </div>
            <div className="pattern-spec-box">
              <span className="spec-label">SYLLABUS</span>
              <span className="spec-value" style={{ color: 'var(--primary)' }}>
                {completedCount}/{subjects.length} ({completedMarks}M)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Category-Wise Syllabus & Topics Grid (Directly Visible Below Bento Row) */}
      <div className="card-panel exam-detail-syllabus-shell">
        <div className="exam-detail-syllabus-bar">
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-dark)' }}>
              Category-Wise Syllabus (Questions & Marks)
            </h3>
            <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              {completedCount}/{subjects.length} Topics Done | {completedQuestions}/{totalQuestions} Qs | {completedMarks}/{totalSyllabusMarks} Marks Ready
            </span>
          </div>

          {subjects.length > 0 && (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="minimal-search-box" style={{ minWidth: '165px' }}>
                <Search size={13} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Filter topic or group..."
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
                    style={{ padding: '4px 9px', fontSize: '10.5px' }}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="exam-detail-syllabus-grid">
          {Object.entries(categorizedSubjects).map(([categoryName, subList]) => {
            const catQuestions = subList.reduce((sum, s) => sum + (Number(s.questions) || 0), 0);
            const catMarks = subList.reduce((sum, s) => sum + (Number(s.marks) || 0), 0);
            const catDone = subList.filter((s) => s.status === 'completed').length;

            return (
              <div key={categoryName} className="syllabus-category-card">
                <div className="syllabus-category-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <BookOpen size={14} color="var(--primary)" />
                    <span className="syllabus-category-title">{categoryName}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>
                      ({catDone}/{subList.length})
                    </span>
                  </div>
                  <span className="syllabus-category-weight-badge">
                    {catQuestions} Qs &bull; {catMarks} Marks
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
                          <span style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--text-dark)', wordBreak: 'break-word' }}>
                            {s.name}
                          </span>
                        </div>

                        <span className="minimal-weight-tag">
                          {s.questions || 0} Qs &bull; {s.marks || 0}M
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredSubjects.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '24px 12px', color: 'var(--text-muted)', fontSize: '12.5px' }}>
              {subjects.length === 0
                ? 'No syllabus topics added yet. Click Manage Topics to select GK, GS, Aptitude, Quant, English, or CS subjects.'
                : 'No topics match the current search or status filter.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

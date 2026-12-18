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
  BookOpen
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
  onUpdateExamSubjects,
  onToggleRegistration
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!isOpen) return;
    setNowMs(Date.now());
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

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
  const completedCount = subjects.filter((s) => s.status === 'completed').length;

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

  // Category-wise Syllabus Grouping
  const categorizedSubjects = subjects.reduce((acc, sub) => {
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
        className="modal-content-card modal-sheet-shell"
        style={{ maxWidth: '820px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-sheet-header">
          <div className="modal-header">
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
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
                <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: '600' }}>
                  {exam.organization || 'Competitive Examination'}
                </span>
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
              <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-dark)', lineHeight: '1.3' }}>
                {exam.title}
              </h2>
            </div>
            <button type="button" className="modal-close-btn" onClick={onClose} title="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="modal-sheet-body">

        {/* Real-Time Timeline Stepper */}
        <div className="exam-blueprint-timeline">
          <div className="timeline-step">
            <span className="step-label">REGISTRATION OPENS</span>
            <span className="step-value">
              {formatDisplayDate(exam.registrationStart || exam.regStart)}
            </span>
          </div>
          <div className="timeline-step-arrow">→</div>
          <div className="timeline-step active">
            <span className="step-label">REGISTRATION CLOSES</span>
            <span
              className="step-value"
              style={{ color: exam.registrationCompleted ? 'var(--sage)' : 'var(--amber)', fontWeight: '800' }}
            >
              {formatDisplayDate(exam.registrationEnd || exam.regEnd)}
            </span>
          </div>
          <div className="timeline-step-arrow">→</div>
          <div className="timeline-step target">
            <span className="step-label">EXAM COUNTDOWN</span>
            <span className="step-value" style={{ color: 'var(--primary)', fontWeight: '800' }}>
              {formatDisplayDate(exam.examDate)}
              {examCountdown && !examCountdown.isPast ? ` (${examCountdown.label})` : ''}
            </span>
          </div>
        </div>

        {/* Pattern & Specifications */}
        <div>
          <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-dark)', marginBottom: '10px' }}>
            Exam Pattern & Evaluation
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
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

        {/* Score Benchmark Metrics */}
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
              Buffer: +{targetBuffer > 0 ? targetBuffer : 0} Marks Margin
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
                {completedCount}/{subjects.length} Topics
              </span>
            </div>
          </div>
        </div>

        {/* Category-Wise Interactive Syllabus & Weightage Breakdown */}
        <div className="category-syllabus-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-dark)' }}>
                Category-Wise Syllabus & Weightage
              </h4>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                {subjects.length} Topics across {Object.keys(categorizedSubjects).length} Categories | Total Weight: {totalWeight}%
                {onUpdateExamSubjects ? ' | Click topic status to update in real time' : ''}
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
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <Layers size={13} />
                <span>Manage Topics</span>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {Object.entries(categorizedSubjects).map(([categoryName, subList]) => {
              const catTotalWeight = subList.reduce((sum, s) => sum + (Number(s.weightage) || 0), 0);

              return (
                <div key={categoryName} className="syllabus-category-card">
                  <div className="syllabus-category-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <BookOpen size={14} color="var(--primary)" />
                      <span className="syllabus-category-title">{categoryName}</span>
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
                        <div key={s.id} className="minimal-subject-tile">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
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
                            <span style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--text-dark)' }}>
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

            {subjects.length === 0 && (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '12px' }}>
                No syllabus topics added yet. Click Manage Topics to select GK, GS, Aptitude, Quant, English, or CS subjects.
              </div>
            )}
          </div>
        </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="modal-sheet-footer" style={{ flexWrap: 'wrap' }}>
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
              <span>Official Portal</span>
            </a>
          )}

          <button type="button" className="btn-primary" onClick={onClose} style={{ marginLeft: 'auto' }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

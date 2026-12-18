import React from 'react';
import { ExternalLink, Calendar, Clock, FileText, Radio, ArrowRight, Plus, CheckCircle2 } from 'lucide-react';
import { getDaysDiff, isRegistrationLive, formatDisplayDate } from '../utils/dateUtils';
import { getSafeHttpUrl, getExamCategoryTone } from '../utils/urlUtils';

export default function ActiveApplications({
  exams = [],
  searchQuery = '',
  onViewExam,
  onAddExam,
  onSeeAll
}) {
  const q = (searchQuery || '').trim().toLowerCase();

  // Show live/upcoming exams normally; when user searches, search across ALL exams & syllabus topics
  const actionableExams = exams.filter((exam) => {
    const isLiveReg = !exam.registrationCompleted && isRegistrationLive(exam.registrationStart, exam.registrationEnd);
    const daysToExam = getDaysDiff(exam.examDate);
    const isUpcomingSoon = daysToExam !== null && daysToExam >= 0 && daysToExam <= 60;

    if (!q) {
      return isLiveReg || isUpcomingSoon;
    }

    const topicHit = (exam.subjects || []).some(
      (s) =>
        (s.name || '').toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q)
    );

    return (
      (exam.title || '').toLowerCase().includes(q) ||
      (exam.organization || '').toLowerCase().includes(q) ||
      (exam.category || '').toLowerCase().includes(q) ||
      topicHit
    );
  });

  return (
    <div className="card-panel active-apps-panel">
      <div className="active-apps-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="live-pulse-badge">
            <Radio size={14} color="var(--sage)" />
            <span>Active Priority</span>
          </div>
          <span className="live-count-badge">
            {actionableExams.length} {actionableExams.length === 1 ? 'Exam' : 'Exams'}
          </span>
        </div>

        {onSeeAll && (
          <button
            type="button"
            className="btn-text-link"
            onClick={onSeeAll}
          >
            <span>All Exams</span>
            <ArrowRight size={13} />
          </button>
        )}
      </div>

      <div style={{ marginTop: '10px', marginBottom: '14px' }}>
        <h3 className="section-title">
          {q ? `Matching Exams for "${searchQuery.trim()}"` : 'Open Applications & Upcoming Exams'}
        </h3>
        <span className="section-subtitle">
          {q
            ? 'Showing all matching target exams and syllabus topics'
            : 'Forms currently open for registration and target exams scheduled in the next 60 days'}
        </span>
      </div>

      <div className="active-apps-grid">
        {actionableExams.map((exam) => {
          const daysToRegEnd = getDaysDiff(exam.registrationEnd);
          const daysToExam = getDaysDiff(exam.examDate);
          const isLiveReg = !exam.registrationCompleted && isRegistrationLive(exam.registrationStart, exam.registrationEnd);

          const catColorClass = getExamCategoryTone(exam.category);
          const safeWebsiteUrl = getSafeHttpUrl(exam.websiteUrl);

          return (
            <div key={exam.id} className="active-app-card">
              <div className="active-app-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className={`badge-tag ${catColorClass}`}>
                    {exam.category}
                  </span>
                  <span className="active-app-org">
                    {exam.organization}
                  </span>
                </div>

                {exam.registrationCompleted ? (
                  <span className="reg-status-toggle completed" style={{ padding: '3px 8px', fontSize: '10.5px', cursor: 'default' }}>
                    <CheckCircle2 size={11} />
                    <span>Applied</span>
                  </span>
                ) : isLiveReg ? (
                  <span className="deadline-urgent-tag">
                    <Clock size={11} />
                    <span>
                      {daysToRegEnd === 0
                        ? 'Closes Today'
                        : `Form Closes in ${daysToRegEnd}d`}
                    </span>
                  </span>
                ) : (
                  <span className="reg-status-toggle purple" style={{ padding: '3px 8px', fontSize: '10.5px', cursor: 'default' }}>
                    <span>Upcoming</span>
                  </span>
                )}
              </div>

              <h4 className="active-app-title">
                {exam.title}
              </h4>

              <div className="active-app-dates">
                <div className="date-metric-tile">
                  <span className="tile-sublabel">REGISTRATION</span>
                  <span className="tile-mainvalue deadline" style={exam.registrationCompleted ? { color: 'var(--sage)' } : undefined}>
                    {exam.registrationCompleted
                      ? 'Completed'
                      : exam.registrationEnd
                      ? formatDisplayDate(exam.registrationEnd)
                      : 'TBA'}
                  </span>
                </div>

                <div className="date-metric-tile">
                  <span className="tile-sublabel">EXAM DATE</span>
                  <span className="tile-mainvalue exam">
                    {exam.examDate ? formatDisplayDate(exam.examDate) : 'TBA'}
                    {daysToExam !== null && daysToExam > 0 && ` (${daysToExam}d)`}
                  </span>
                </div>
              </div>

              <div className="active-app-benchmarks">
                <span className="bench-pill">
                  Cutoff: {exam.cutoffMarks || '—'}M
                </span>
                <span className="bench-pill target">
                  Target: {exam.targetMarks || '—'}M / {exam.totalMarks || 100}M
                </span>
              </div>

              <div className="active-app-actions">
                <button
                  type="button"
                  className="btn-action-primary"
                  onClick={() => onViewExam && onViewExam(exam)}
                  style={{ flex: 1, padding: '7px 12px', fontSize: '12px' }}
                >
                  <FileText size={13} />
                  <span>Details & Syllabus</span>
                </button>

                {safeWebsiteUrl && (
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-action-outline"
                    style={{ padding: '7px 12px', fontSize: '12px', textDecoration: 'none' }}
                  >
                    <span>Portal</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          );
        })}

        {actionableExams.length === 0 && (
          <div className="active-apps-empty">
            <Calendar size={30} color="var(--primary)" />
            <span style={{ fontSize: '13px', fontWeight: '800', marginTop: '8px', color: 'var(--text-dark)' }}>
              No Immediate Application Deadlines
            </span>
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {onAddExam && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onAddExam}
                  style={{ padding: '7px 14px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  <Plus size={14} />
                  <span>Add Exam</span>
                </button>
              )}
              {onSeeAll && (
                <button type="button" className="btn-secondary" onClick={onSeeAll} style={{ padding: '7px 14px', fontSize: '12px' }}>
                  View All Exams
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

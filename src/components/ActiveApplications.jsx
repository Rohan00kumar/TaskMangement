import React from 'react';
import { ExternalLink, Calendar, Clock, FileText, Radio, ArrowRight, Plus, CheckCircle2 } from 'lucide-react';
import { getDaysDiff, isRegistrationLive, formatDisplayDate } from '../utils/dateUtils';

export default function ActiveApplications({
  exams = [],
  searchQuery = '',
  onViewExam,
  onAddExam,
  onSeeAll
}) {
  const q = (searchQuery || '').trim().toLowerCase();

  // Strictly show exams whose registration window is currently live
  const liveApplications = exams.filter((exam) => {
    const isLive = isRegistrationLive(exam.registrationStart, exam.registrationEnd);
    if (!isLive) return false;
    if (!q) return true;
    return (
      (exam.title || '').toLowerCase().includes(q) ||
      (exam.organization || '').toLowerCase().includes(q) ||
      (exam.category || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="card-panel active-apps-panel">
      <div className="active-apps-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="live-pulse-badge">
            <Radio size={14} color="#20C978" />
            <span>Registration Live Now</span>
          </div>
          <span className="live-count-badge">
            {liveApplications.length} Active {liveApplications.length === 1 ? 'Form' : 'Forms'}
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
        <h3 className="section-title">Active Application Forms</h3>
        <span className="section-subtitle">
          Exams and drives currently within their open registration window
        </span>
      </div>

      <div className="active-apps-grid">
        {liveApplications.map((exam) => {
          const daysToRegEnd = getDaysDiff(exam.registrationEnd);
          const daysToExam = getDaysDiff(exam.examDate);

          const catColorClass =
            exam.category === 'PSU' ? 'coral' :
            exam.category === 'Technical' ? 'tech' :
            exam.category === 'Offcampus' ? 'cyan' : 'non-tech';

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
                ) : (
                  <span className="deadline-urgent-tag">
                    <Clock size={11} />
                    <span>
                      {daysToRegEnd === 0
                        ? 'Closes Today'
                        : daysToRegEnd === 1
                        ? 'Closes Tomorrow'
                        : `Closes in ${daysToRegEnd}d`}
                    </span>
                  </span>
                )}
              </div>

              <h4 className="active-app-title">
                {exam.title}
              </h4>

              <div className="active-app-dates">
                <div className="date-metric-tile">
                  <span className="tile-sublabel">REGISTRATION ENDS</span>
                  <span className="tile-mainvalue deadline">
                    {formatDisplayDate(exam.registrationEnd)}
                  </span>
                </div>

                <div className="date-metric-tile">
                  <span className="tile-sublabel">EXAM DATE</span>
                  <span className="tile-mainvalue exam">
                    {formatDisplayDate(exam.examDate)}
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

                {exam.websiteUrl && (
                  <a
                    href={exam.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-action-outline"
                    style={{ padding: '7px 12px', fontSize: '12px', textDecoration: 'none' }}
                  >
                    <span>Apply</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          );
        })}

        {liveApplications.length === 0 && (
          <div className="active-apps-empty">
            <Calendar size={30} color="var(--primary)" />
            <span style={{ fontSize: '13px', fontWeight: '800', marginTop: '8px', color: 'var(--text-dark)' }}>
              No Live Application Forms
            </span>
            <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px', maxWidth: '360px' }}>
              Add an exam with open registration dates or browse the Live Stream in Exams to track active applications.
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
                  Browse Live Stream
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

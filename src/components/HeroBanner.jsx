import React from 'react';
import { GraduationCap, BookOpen, Code2 } from 'lucide-react';

export default function HeroBanner({
  userName = '',
  githubLogin = '',
  onAddExam,
  onAddCourse,
  onOpenGithub
}) {
  return (
    <div className="hero-welcome-banner">
      <div className="hero-banner-content">
        <span className="hero-tag">
          {githubLogin ? `GITHUB CONNECTED (@${githubLogin})` : 'OVERVIEW'}
        </span>
        <h2 className="hero-title">
          {userName && userName !== 'Workspace' ? `${userName}'s Workspace` : 'Workspace Dashboard'}
        </h2>
        <p className="hero-desc">
          Track live exam registrations, manage category syllabi, organize courses, and read your GitHub repositories in real time.
        </p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
          <button
            type="button"
            className="hero-btn"
            onClick={onAddExam}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <GraduationCap size={15} />
            <span>Add Exam</span>
          </button>
          <button
            type="button"
            className="hero-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'var(--bg-card)',
              color: 'var(--primary)',
              border: '1px solid var(--border)'
            }}
            onClick={onAddCourse}
          >
            <BookOpen size={15} />
            <span>Add Course</span>
          </button>
          <button
            type="button"
            className="hero-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'var(--bg-card)',
              color: 'var(--text-dark)',
              border: '1px solid var(--border)'
            }}
            onClick={onOpenGithub}
          >
            <Code2 size={15} />
            <span>{githubLogin ? 'GitHub Code' : 'Connect GitHub'}</span>
          </button>
        </div>
      </div>

      <div className="hero-banner-illustration">
        <svg
          width="240"
          height="135"
          viewBox="0 0 260 145"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="75" y="15" width="135" height="105" rx="10" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2" />
          <rect x="75" y="15" width="135" height="24" rx="10" fill="#E0F2FE" />
          <circle cx="90" cy="27" r="3.5" fill="#FFFFFF" />
          <circle cx="102" cy="27" r="3.5" fill="#FFFFFF" />
          <circle cx="114" cy="27" r="3.5" fill="#FFFFFF" />

          <rect x="85" y="47" width="18" height="15" rx="3" fill="#D1FAE5" />
          <rect x="108" y="47" width="18" height="15" rx="3" fill="#FFEDD5" />
          <rect x="131" y="47" width="18" height="15" rx="3" fill="#C7D2FE" />
          <rect x="154" y="47" width="18" height="15" rx="3" fill="#D1FAE5" />
          <path d="M158 54.5L161.5 58L168 51.5" stroke="#065F46" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          <rect x="85" y="68" width="18" height="15" rx="3" fill="#E0E7FF" />
          <rect x="108" y="68" width="18" height="15" rx="3" fill="#3B5BDB" />
          <rect x="131" y="68" width="18" height="15" rx="3" fill="#BAE6FD" />
          <rect x="154" y="68" width="18" height="15" rx="3" fill="#FED7AA" />

          <rect x="85" y="89" width="18" height="15" rx="3" fill="#E0F2FE" />
          <rect x="108" y="89" width="18" height="15" rx="3" fill="#A7F3D0" />
          <rect x="131" y="89" width="18" height="15" rx="3" fill="#C7D2FE" />
          <rect x="154" y="89" width="18" height="15" rx="3" fill="#D1FAE5" />

          <rect x="25" y="40" width="55" height="75" rx="8" fill="#FFFFFF" stroke="#C7D2FE" strokeWidth="2" />
          <circle cx="40" cy="55" r="4" fill="#D1FAE5" stroke="#065F46" strokeWidth="1.2" />
          <line x1="48" y1="55" x2="70" y2="55" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="40" cy="72" r="4" fill="#3B5BDB" />
          <line x1="48" y1="72" x2="68" y2="72" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="40" cy="89" r="4" fill="#0EA5E9" />
          <line x1="48" y1="89" x2="65" y2="89" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />

          <rect x="195" y="60" width="14" height="42" rx="4" transform="rotate(-30 195 60)" fill="#3B5BDB" />
          <path d="M216 48L220 55L213 58Z" fill="#0EA5E9" />
        </svg>
      </div>
    </div>
  );
}

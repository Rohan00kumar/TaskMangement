import React from 'react';
import { GraduationCap, Radio, BookOpen, Code2 } from 'lucide-react';

export default function StatCards({ stats, onSelectStat }) {
  const cards = [
    {
      id: 'exams',
      colorClass: 'purple',
      icon: GraduationCap,
      num: stats?.totalExams || 0,
      label: 'Target Exams'
    },
    {
      id: 'live',
      colorClass: 'green',
      icon: Radio,
      num: String(stats?.liveRegistrations || 0).padStart(2, '0'),
      label: 'Live Forms'
    },
    {
      id: 'courses',
      colorClass: 'cyan',
      icon: BookOpen,
      num: String(stats?.totalCourses || 0).padStart(2, '0'),
      label: 'Courses'
    },
    {
      id: 'github',
      colorClass: 'coral',
      icon: Code2,
      num: stats?.githubRepos || 0,
      label: 'GitHub Repos'
    }
  ];

  return (
    <div className="stat-pill-row">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            className={`stat-pill-card ${card.colorClass}`}
            role="button"
            tabIndex={0}
            aria-label={`Open ${card.label}`}
            onClick={() => onSelectStat && onSelectStat(card.id)}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && onSelectStat) {
                e.preventDefault();
                onSelectStat(card.id);
              }
            }}
            title={`Open ${card.label}`}
          >
            <div className="stat-pill-icon-wrap">
              <Icon size={20} strokeWidth={2.4} />
            </div>
            <div className="stat-pill-info">
              <span className="stat-pill-num">{card.num}</span>
              <span className="stat-pill-label">{card.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

import React, { useMemo } from 'react';
import HeroBanner from '../HeroBanner';
import StatCards from '../StatCards';
import ActiveApplications from '../ActiveApplications';
import CalendarCard from '../CalendarCard';
import UpcomingTimeline from '../UpcomingTimeline';

export default function DashboardView({
  stats,
  user,
  githubProfile,
  exams = [],
  upcomingTimeline = [],
  searchQuery = '',
  calendarDate,
  selectedDay,
  onSelectDay,
  onPrevMonth,
  onNextMonth,
  onToggleTimelineEvent,
  onDeleteTimelineEvent,
  onNavigateTab,
  onOpenAddModal,
  onViewExam
}) {
  // Compute calendar day dots directly from real exam dates & registration deadlines in the viewed month
  const markedDays = useMemo(() => {
    const viewYear = calendarDate.getFullYear();
    const viewMonth = calendarDate.getMonth();
    const days = new Set();

    exams.forEach((ex) => {
      [ex.examDate, ex.registrationEnd, ex.registrationStart].forEach((dStr) => {
        if (!dStr) return;
        const d = new Date(dStr);
        if (!isNaN(d.getTime()) && d.getFullYear() === viewYear && d.getMonth() === viewMonth) {
          days.add(d.getDate());
        }
      });
    });

    return Array.from(days);
  }, [exams, calendarDate]);

  return (
    <div className="dashboard-grid">
      {/* Left Column */}
      <div className="dashboard-left-col">
        <HeroBanner
          userName={githubProfile?.name || user?.name}
          githubLogin={githubProfile?.login}
          onAddExam={() => onOpenAddModal('exam')}
          onAddCourse={() => onOpenAddModal('course')}
          onOpenGithub={() => onNavigateTab('github')}
        />

        <StatCards
          stats={stats}
          onSelectStat={(statId) => {
            if (statId === 'exams' || statId === 'live') onNavigateTab('exams');
            if (statId === 'courses') onNavigateTab('courses');
            if (statId === 'github') onNavigateTab('github');
          }}
        />

        <ActiveApplications
          exams={exams}
          searchQuery={searchQuery}
          onViewExam={onViewExam}
          onAddExam={() => onOpenAddModal('exam')}
          onSeeAll={() => onNavigateTab('exams')}
        />
      </div>

      {/* Right Column */}
      <div className="dashboard-right-col">
        <CalendarCard
          viewDate={calendarDate}
          selectedDay={selectedDay}
          onSelectDay={onSelectDay}
          onPrevMonth={onPrevMonth}
          onNextMonth={onNextMonth}
          markedDays={markedDays}
        />
        <UpcomingTimeline
          events={upcomingTimeline}
          currentDate={calendarDate}
          selectedDay={selectedDay}
          onToggleEvent={onToggleTimelineEvent}
          onDeleteEvent={onDeleteTimelineEvent}
          onAddMilestone={() => onOpenAddModal('event')}
        />
      </div>
    </div>
  );
}

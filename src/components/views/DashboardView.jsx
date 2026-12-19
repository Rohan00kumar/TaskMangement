import React from 'react';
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
  onJumpToToday,
  onJumpToDate,
  onToggleTimelineEvent,
  onDeleteTimelineEvent,
  onNavigateTab,
  onOpenAddModal,
  onViewExam
}) {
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
          onJumpToToday={onJumpToToday}
          onJumpToDate={onJumpToDate}
          exams={exams}
          milestones={upcomingTimeline}
          onViewExam={onViewExam}
          onToggleMilestone={onToggleTimelineEvent}
        />
        <UpcomingTimeline
          events={upcomingTimeline}
          searchQuery={searchQuery}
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

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { getDaysDiff, parseLocalDate } from '../utils/dateUtils';
import { SPRING_SNAPPY } from './ui/MotionPrimitives';

function parseIsoParts(dateStr) {
  const d = parseLocalDate(dateStr);
  if (!d) return null;
  return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() };
}

const EVENT_TYPE_META = {
  exam: { label: 'Exam Date', short: 'Exam', dotClass: 'exam', toneClass: 'cal-tone-exam' },
  reg_end: { label: 'Reg Closes', short: 'Reg End', dotClass: 'reg-end', toneClass: 'cal-tone-reg-end' },
  reg_start: { label: 'Reg Opens', short: 'Reg Open', dotClass: 'reg-start', toneClass: 'cal-tone-reg-start' },
  milestone: { label: 'Milestone', short: 'Task', dotClass: 'milestone', toneClass: 'cal-tone-milestone' }
};

export default function CalendarCard({
  viewDate = new Date(),
  selectedDay,
  onSelectDay,
  onPrevMonth,
  onNextMonth,
  onJumpToToday,
  onJumpToDate,
  exams = [],
  milestones = [],
  onViewExam,
  onToggleMilestone
}) {
  const safeDate = viewDate instanceof Date ? viewDate : new Date(viewDate);
  const year = safeDate.getFullYear();
  const month = safeDate.getMonth();
  const monthKey = `${year}-${month}`;

  const monthYearLabel = safeDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  // Map exam dates, registration open/close dates, and date-pinned milestones for the active month
  const dayEventsMap = useMemo(() => {
    const map = {};
    const addEv = (dStr, type, item) => {
      const p = parseIsoParts(dStr);
      if (!p || p.year !== year || p.month !== month) return;
      if (!map[p.day]) map[p.day] = [];
      map[p.day].push({ type, ...item });
    };

    exams.forEach((ex) => {
      addEv(ex.examDate, 'exam', { exam: ex, title: ex.title });
      if (!ex.registrationCompleted) {
        addEv(ex.registrationEnd || ex.regEnd, 'reg_end', { exam: ex, title: ex.title });
        addEv(ex.registrationStart || ex.regStart, 'reg_start', { exam: ex, title: ex.title });
      }
    });

    milestones.forEach((ms) => {
      if (ms.date) {
        addEv(ms.date, 'milestone', { milestone: ms, title: ms.title });
      }
    });

    return map;
  }, [exams, milestones, year, month]);

  // Compute upcoming key dates across exams & milestones for quick color-coded calendar jumps
  const upcomingQuickDates = useMemo(() => {
    const items = [];
    exams.forEach((ex) => {
      if (ex.examDate) {
        const diff = getDaysDiff(ex.examDate);
        if (diff !== null && diff >= 0) {
          items.push({
            id: `ex-${ex.id}`,
            dateStr: ex.examDate,
            diff,
            shortName: ex.title.split('(')[0].trim().slice(0, 14),
            kind: 'exam',
            title: ex.title
          });
        }
      }
      if (!ex.registrationCompleted && (ex.registrationEnd || ex.regEnd)) {
        const regEndStr = ex.registrationEnd || ex.regEnd;
        const diff = getDaysDiff(regEndStr);
        if (diff !== null && diff >= 0) {
          items.push({
            id: `reg-end-${ex.id}`,
            dateStr: regEndStr,
            diff,
            shortName: `${ex.title.split('(')[0].trim().slice(0, 11)} End`,
            kind: 'reg_end',
            title: ex.title
          });
        }
      }
      if (!ex.registrationCompleted && (ex.registrationStart || ex.regStart)) {
        const regStartStr = ex.registrationStart || ex.regStart;
        const diff = getDaysDiff(regStartStr);
        if (diff !== null && diff >= 0) {
          items.push({
            id: `reg-start-${ex.id}`,
            dateStr: regStartStr,
            diff,
            shortName: `${ex.title.split('(')[0].trim().slice(0, 11)} Open`,
            kind: 'reg_start',
            title: ex.title
          });
        }
      }
    });

    milestones.forEach((ms) => {
      if (ms.date && !ms.completed) {
        const diff = getDaysDiff(ms.date);
        if (diff !== null && diff >= 0) {
          items.push({
            id: `ms-${ms.id}`,
            dateStr: ms.date,
            diff,
            shortName: ms.title.slice(0, 14),
            kind: 'milestone',
            title: ms.title
          });
        }
      }
    });

    return items.sort((a, b) => a.diff - b.diff).slice(0, 4);
  }, [exams, milestones]);

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const gridItems = [];

  for (let i = firstDayIndex - 1; i >= 0; i--) {
    gridItems.push({ day: daysInPrevMonth - i, muted: true, events: [] });
  }

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const todayDateNum = today.getDate();

  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = isCurrentMonth && d === todayDateNum;
    const isSelected = selectedDay === d;
    const events = dayEventsMap[d] || [];

    gridItems.push({
      day: d,
      muted: false,
      isToday,
      isSelected,
      events
    });
  }

  const totalSlots = Math.ceil(gridItems.length / 7) * 7;
  const paddingNeeded = totalSlots - gridItems.length;
  for (let i = 1; i <= paddingNeeded; i++) {
    gridItems.push({ day: i, muted: true, events: [] });
  }

  const selectedDayEvents = selectedDay ? dayEventsMap[selectedDay] || [] : [];
  const selectedDateLabel = new Date(year, month, selectedDay || 1).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="card-panel calendar-card">
      <div className="calendar-header">
        <h4 className="calendar-month-title">{monthYearLabel}</h4>
        <div className="calendar-arrows">
          {onJumpToToday && (
            <button
              type="button"
              className="cal-today-btn"
              onClick={onJumpToToday}
              title="Jump to Today"
            >
              Today
            </button>
          )}
          <button type="button" className="icon-arrow-btn" onClick={onPrevMonth} title="Previous Month" aria-label="Previous Month">
            <ChevronLeft size={14} />
          </button>
          <button type="button" className="icon-arrow-btn" onClick={onNextMonth} title="Next Month" aria-label="Next Month">
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Color-Coding Legend */}
      <div className="cal-legend-strip" aria-label="Calendar color legend">
        <span className="cal-legend-item">
          <span className="cal-event-dot exam" />
          <span>Exam</span>
        </span>
        <span className="cal-legend-item">
          <span className="cal-event-dot reg-end" />
          <span>Reg End</span>
        </span>
        <span className="cal-legend-item">
          <span className="cal-event-dot reg-start" />
          <span>Reg Open</span>
        </span>
        <span className="cal-legend-item">
          <span className="cal-event-dot milestone" />
          <span>Milestone</span>
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={monthKey}
          className="calendar-grid"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          {weekdays.map((w, idx) => (
            <div key={idx} className="cal-weekday">
              {w}
            </div>
          ))}

          {gridItems.map((item, idx) => {
            const hasEvents = !item.muted && item.events.length > 0;
            const hasExam = item.events.some((e) => e.type === 'exam');
            const hasRegEnd = item.events.some((e) => e.type === 'reg_end');
            const hasRegStart = item.events.some((e) => e.type === 'reg_start');
            const hasMilestone = item.events.some((e) => e.type === 'milestone');

            // Priority tone for cell fill: Exam (Royal) > Reg End (Orange) > Reg Start (Pink #FFA1F5) > Milestone (Emerald)
            let primaryTypeClass = '';
            if (hasExam) primaryTypeClass = 'cal-has-exam';
            else if (hasRegEnd) primaryTypeClass = 'cal-has-reg-end';
            else if (hasRegStart) primaryTypeClass = 'cal-has-reg-start';
            else if (hasMilestone) primaryTypeClass = 'cal-has-milestone';

            let classes = 'cal-day';
            if (item.muted) classes += ' muted';
            if (hasEvents) classes += ` has-event ${primaryTypeClass}`;
            if (item.isSelected) classes += ' active';
            else if (item.isToday) classes += ' today-badge';

            const tooltipText = hasEvents
              ? item.events
                  .map((e) => `${EVENT_TYPE_META[e.type]?.label || 'Event'}: ${e.title}`)
                  .join(' | ')
              : undefined;

            return (
              <motion.div
                key={`${monthKey}-${idx}`}
                className={classes}
                title={tooltipText}
                whileTap={!item.muted ? { scale: 0.92 } : undefined}
                transition={SPRING_SNAPPY}
                role={!item.muted ? 'button' : undefined}
                tabIndex={!item.muted ? 0 : undefined}
                aria-label={!item.muted ? `${monthYearLabel} ${item.day}${hasEvents ? `, ${item.events.length} scheduled` : ''}` : undefined}
                onClick={() => {
                  if (!item.muted && onSelectDay) {
                    onSelectDay(item.day);
                  }
                }}
                onKeyDown={(e) => {
                  if (!item.muted && onSelectDay && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onSelectDay(item.day);
                  }
                }}
              >
                <span>{item.day}</span>
                {hasEvents && (
                  <div className="cal-dots-row">
                    {hasExam && <span className="cal-event-dot exam" />}
                    {hasRegEnd && <span className="cal-event-dot reg-end" />}
                    {hasRegStart && <span className="cal-event-dot reg-start" />}
                    {hasMilestone && <span className="cal-event-dot milestone" />}
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Dynamic Selected Date Agenda / Quick Jump Dates */}
      <div className="cal-agenda-box">
        <div className="cal-agenda-header">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <CalIcon size={12} color="var(--primary)" />
            <span>{selectedDayEvents.length > 0 ? `Schedule on ${selectedDateLabel}` : 'Next Key Dates'}</span>
          </span>
        </div>

        {selectedDayEvents.length > 0 ? (
          selectedDayEvents.map((ev, idx) => {
            const meta = EVENT_TYPE_META[ev.type] || EVENT_TYPE_META.exam;
            if (ev.type === 'milestone' && ev.milestone) {
              return (
                <button
                  key={`${ev.milestone.id}-${idx}`}
                  type="button"
                  className={`cal-agenda-item ${meta.toneClass}`}
                  onClick={() => onToggleMilestone && onToggleMilestone(ev.milestone.id)}
                >
                  <div style={{ minWidth: 0 }}>
                    <span className={`cal-agenda-tag ${meta.dotClass}`}>
                      {meta.label.toUpperCase()}
                    </span>
                    <span className="cal-agenda-title" style={ev.milestone.completed ? { textDecoration: 'line-through', opacity: 0.7 } : undefined}>
                      {ev.title}
                    </span>
                  </div>
                  {ev.milestone.completed ? (
                    <CheckCircle2 size={14} color="var(--sage)" style={{ flexShrink: 0 }} />
                  ) : (
                    <Circle size={14} color="var(--sage)" style={{ flexShrink: 0 }} />
                  )}
                </button>
              );
            }

            return (
              <button
                key={`${ev.exam?.id || idx}-${ev.type}-${idx}`}
                type="button"
                className={`cal-agenda-item ${meta.toneClass}`}
                onClick={() => ev.exam && onViewExam && onViewExam(ev.exam)}
              >
                <div style={{ minWidth: 0 }}>
                  <span className={`cal-agenda-tag ${meta.dotClass}`}>
                    {meta.label.toUpperCase()}
                  </span>
                  <span className="cal-agenda-title">
                    {ev.title}
                  </span>
                </div>
                <ArrowRight size={13} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              </button>
            );
          })
        ) : (
          <div className="cal-upcoming-strip">
            {upcomingQuickDates.map((item) => {
              const meta = EVENT_TYPE_META[item.kind] || EVENT_TYPE_META.exam;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`cal-jump-pill ${meta.toneClass}`}
                  onClick={() => {
                    const p = parseIsoParts(item.dateStr);
                    if (p && onJumpToDate) {
                      onJumpToDate(new Date(p.year, p.month, 1), p.day);
                    }
                  }}
                  title={`${meta.label}: ${item.title} (${(parseLocalDate(item.dateStr) || new Date()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })})`}
                >
                  <span className={`cal-event-dot ${meta.dotClass}`} />
                  <span className={`cal-jump-date ${meta.dotClass}`}>
                    {(parseLocalDate(item.dateStr) || new Date()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <span>{item.shortName}</span>
                </button>
              );
            })}
            {upcomingQuickDates.length === 0 && (
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                No upcoming dates scheduled
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

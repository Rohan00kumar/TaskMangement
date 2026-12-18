import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, ArrowRight } from 'lucide-react';
import { getDaysDiff, formatDisplayDate, parseLocalDate } from '../utils/dateUtils';

function parseIsoParts(dateStr) {
  const d = parseLocalDate(dateStr);
  if (!d) return null;
  return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() };
}

export default function CalendarCard({
  viewDate = new Date(),
  selectedDay,
  onSelectDay,
  onPrevMonth,
  onNextMonth,
  onJumpToToday,
  onJumpToDate,
  exams = [],
  onViewExam
}) {
  const safeDate = viewDate instanceof Date ? viewDate : new Date(viewDate);
  const year = safeDate.getFullYear();
  const month = safeDate.getMonth();

  const monthYearLabel = safeDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  // Map all exam dates & registration deadlines occurring in the currently viewed month
  const dayEventsMap = useMemo(() => {
    const map = {};
    const addEv = (dStr, type, exam) => {
      const p = parseIsoParts(dStr);
      if (!p || p.year !== year || p.month !== month) return;
      if (!map[p.day]) map[p.day] = [];
      map[p.day].push({ type, exam });
    };

    exams.forEach((ex) => {
      addEv(ex.examDate, 'exam', ex);
      if (!ex.registrationCompleted) {
        addEv(ex.registrationEnd, 'reg_end', ex);
      }
    });
    return map;
  }, [exams, year, month]);

  // Compute upcoming key dates across all exams for quick one-click calendar jumps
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
            shortName: ex.title.split('(')[0].trim().slice(0, 16),
            kind: 'Exam',
            exam: ex
          });
        }
      }
      if (!ex.registrationCompleted && ex.registrationEnd) {
        const diff = getDaysDiff(ex.registrationEnd);
        if (diff !== null && diff >= 0) {
          items.push({
            id: `reg-${ex.id}`,
            dateStr: ex.registrationEnd,
            diff,
            shortName: `${ex.title.split('(')[0].trim().slice(0, 12)} Reg`,
            kind: 'Reg End',
            exam: ex
          });
        }
      }
    });
    return items.sort((a, b) => a.diff - b.diff).slice(0, 4);
  }, [exams]);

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
          <button type="button" className="icon-arrow-btn" onClick={onPrevMonth} title="Previous Month">
            <ChevronLeft size={14} />
          </button>
          <button type="button" className="icon-arrow-btn" onClick={onNextMonth} title="Next Month">
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {weekdays.map((w, idx) => (
          <div key={idx} className="cal-weekday">
            {w}
          </div>
        ))}

        {gridItems.map((item, idx) => {
          const hasEvents = !item.muted && item.events.length > 0;
          const hasExam = item.events.some((e) => e.type === 'exam');
          const hasReg = item.events.some((e) => e.type === 'reg_end');

          let classes = 'cal-day';
          if (item.muted) classes += ' muted';
          if (hasEvents) classes += ' has-event';
          if (item.isSelected) classes += ' active';
          else if (item.isToday) classes += ' today-badge';

          const tooltipText = hasEvents
            ? item.events
                .map((e) => `${e.type === 'exam' ? 'Exam' : 'Reg End'}: ${e.exam.title}`)
                .join(' | ')
            : undefined;

          return (
            <div
              key={idx}
              className={classes}
              title={tooltipText}
              role={!item.muted ? 'button' : undefined}
              tabIndex={!item.muted ? 0 : undefined}
              aria-label={!item.muted ? `${monthYearLabel} ${item.day}` : undefined}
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
                  {hasReg && <span className="cal-event-dot reg" />}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Dynamic Selected Date Agenda / Quick Jump Dates */}
      <div className="cal-agenda-box">
        <div className="cal-agenda-header">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <CalIcon size={12} color="var(--primary)" />
            <span>{selectedDayEvents.length > 0 ? `Schedule on ${selectedDateLabel}` : 'Next Key Dates'}</span>
          </span>
        </div>

        {selectedDayEvents.length > 0 ? (
          selectedDayEvents.map((ev, idx) => (
            <button
              key={`${ev.exam.id}-${ev.type}-${idx}`}
              type="button"
              className="cal-agenda-item"
              onClick={() => onViewExam && onViewExam(ev.exam)}
            >
              <div style={{ minWidth: 0 }}>
                <span style={{ fontSize: '10px', fontWeight: '800', color: ev.type === 'exam' ? 'var(--primary)' : 'var(--amber)', display: 'block' }}>
                  {ev.type === 'exam' ? 'EXAM DATE' : 'REGISTRATION DEADLINE'}
                </span>
                <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-dark)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {ev.exam.title}
                </span>
              </div>
              <ArrowRight size={13} color="var(--text-muted)" />
            </button>
          ))
        ) : (
          <div className="cal-upcoming-strip">
            {upcomingQuickDates.map((item) => (
              <button
                key={item.id}
                type="button"
                className="cal-jump-pill"
                onClick={() => {
                  const p = parseIsoParts(item.dateStr);
                  if (p && onJumpToDate) {
                    onJumpToDate(new Date(p.year, p.month, 1), p.day);
                  }
                }}
                title={`${item.exam.title} (${formatDisplayDate(item.dateStr)})`}
              >
                <span style={{ color: item.kind === 'Exam' ? 'var(--primary)' : '#C23B60', fontWeight: '800' }}>
                  {(parseLocalDate(item.dateStr) || new Date()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                <span>{item.shortName}</span>
              </button>
            ))}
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

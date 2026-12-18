import React from 'react';
import { CheckCircle2, Circle, Plus, Clock, Trash2, Calendar } from 'lucide-react';
import { formatDisplayDate } from '../utils/dateUtils';

export default function UpcomingTimeline({
  events = [],
  searchQuery = '',
  currentDate = new Date(),
  selectedDay,
  onToggleEvent,
  onDeleteEvent,
  onAddMilestone
}) {
  const displayDate = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    selectedDay || currentDate.getDate()
  );

  const selectedIsoDate = `${displayDate.getFullYear()}-${String(displayDate.getMonth() + 1).padStart(2, '0')}-${String(displayDate.getDate()).padStart(2, '0')}`;

  const q = (searchQuery || '').trim().toLowerCase();
  const visibleEvents = events.filter((ev) => {
    const matchesSearch =
      !q ||
      (ev.title || '').toLowerCase().includes(q) ||
      (ev.tag || '').toLowerCase().includes(q);
    if (!matchesSearch) return false;
    // Unpinned milestones (no date) stay visible as daily focus items; date-pinned ones appear on their selected date (or in search)
    if (!ev.date || q) return true;
    return ev.date === selectedIsoDate;
  });

  const dateLabel = displayDate.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div className="card-panel upcoming-timeline-card">
      <div className="upcoming-header">
        <div>
          <h3 className="upcoming-title">Focus & Milestones</h3>
          <p className="upcoming-date-sub">{dateLabel}</p>
        </div>
        {onAddMilestone && (
          <button
            type="button"
            onClick={onAddMilestone}
            className="btn-add-mini"
            title="Add Milestone"
          >
            <Plus size={14} />
            <span>Add</span>
          </button>
        )}
      </div>

      <div className="timeline-clean-list">
        {visibleEvents.map((ev) => {
          const accentColor =
            ev.accent === 'coral' ? 'var(--amber)' :
            ev.accent === 'cyan' ? 'var(--sky)' :
            ev.accent === 'green' ? 'var(--sage)' : 'var(--primary)';

          return (
            <div
              key={ev.id}
              className={`timeline-clean-item ${ev.completed ? 'completed' : ''}`}
              role="button"
              tabIndex={0}
              onClick={() => onToggleEvent && onToggleEvent(ev.id)}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && onToggleEvent) {
                  e.preventDefault();
                  onToggleEvent(ev.id);
                }
              }}
            >
              <div className="timeline-item-left">
                <button
                  type="button"
                  className="check-toggle-btn"
                  aria-label={ev.completed ? 'Mark milestone incomplete' : 'Mark milestone complete'}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onToggleEvent) onToggleEvent(ev.id);
                  }}
                >
                  {ev.completed ? (
                    <CheckCircle2 size={18} color="var(--sage)" />
                  ) : (
                    <Circle size={18} color="var(--text-subtle)" />
                  )}
                </button>
                <div className="timeline-item-text">
                  <span className="timeline-item-title">{ev.title}</span>
                  <div className="timeline-item-meta">
                    <span className="time-badge">
                      <Clock size={10} />
                      {ev.time || 'Today'}
                    </span>
                    {ev.date && (
                      <span className="time-badge">
                        <Calendar size={10} />
                        {formatDisplayDate(ev.date)}
                      </span>
                    )}
                    {ev.tag && <span className="timeline-tag">{ev.tag}</span>}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {onDeleteEvent && (
                  <button
                    type="button"
                    className="minimal-del-btn"
                    aria-label="Delete milestone"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteEvent(ev.id);
                    }}
                    title="Delete milestone"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
                <div
                  className="timeline-accent-strip"
                  style={{ backgroundColor: accentColor }}
                />
              </div>
            </div>
          );
        })}

        {visibleEvents.length === 0 && (
          <div className="timeline-empty-state">
            {q ? 'No milestones match your search.' : 'No milestones for this day. Click Add to schedule a study session.'}
          </div>
        )}
      </div>
    </div>
  );
}

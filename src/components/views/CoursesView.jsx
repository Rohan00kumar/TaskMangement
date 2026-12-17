import React, { useState } from 'react';
import { Plus, Award, BookOpen, Trash2, CheckCircle2, Clock } from 'lucide-react';

export default function CoursesView({
  courses = [],
  searchQuery = '',
  onOpenAddCourse,
  onToggleCourseStatus,
  onDeleteCourse
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(courses.map((c) => c.category).filter(Boolean)))];

  const q = (searchQuery || '').trim().toLowerCase();
  const filteredCourses = courses.filter((c) => {
    const matchesCat = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesQ =
      !q ||
      (c.title || '').toLowerCase().includes(q) ||
      (c.platform || '').toLowerCase().includes(q) ||
      (c.instructor || '').toLowerCase().includes(q) ||
      (c.category || '').toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="view-header">
        <div className="view-title-wrap">
          <h2 className="view-main-title">Courses</h2>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={onOpenAddCourse}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} />
          <span>Add Course</span>
        </button>
      </div>

      {/* Category Pills */}
      {courses.length > 0 && (
        <div className="category-pills-row">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`cat-nav-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              <span>{cat}</span>
            </button>
          ))}
        </div>
      )}

      {/* Course Cards Grid */}
      <div className="grid-cards">
        {filteredCourses.map((c) => {
          const isDone = c.status === 'completed';

          return (
            <div key={c.id} className="exam-card-pro">
              <div className="exam-card-pro-top">
                <span className="badge-tag tech">{c.platform || 'Course'}</span>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  {c.certificateUrl && (
                    <a
                      href={c.certificateUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="icon-arrow-btn"
                      title="Open Credential / Course Link"
                    >
                      <Award size={13} color="#20C978" />
                    </a>
                  )}
                  <button
                    type="button"
                    className="icon-arrow-btn"
                    onClick={() => onDeleteCourse && onDeleteCourse(c.id)}
                    title="Delete Course"
                  >
                    <Trash2 size={13} color="#FF754C" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="exam-title-pro">{c.title}</h3>
                <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                  {c.instructor || 'Self-Paced'} | {c.category || 'General'}
                </p>
              </div>

              {/* Interactive Status Pill (No progress bar) */}
              <button
                type="button"
                onClick={() => onToggleCourseStatus && onToggleCourseStatus(c.id)}
                title="Click to toggle Completed / In Progress"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  background: 'var(--bg-card-subtle)',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {isDone ? (
                    <CheckCircle2 size={14} color="#20C978" />
                  ) : (
                    <Clock size={14} color="var(--primary)" />
                  )}
                  <span style={{ fontSize: '11.5px', fontWeight: '800', color: isDone ? '#20C978' : 'var(--primary)' }}>
                    {isDone ? 'Completed' : 'In Progress'}
                  </span>
                </div>

                <span className="minimal-topic-chip" style={{ fontSize: '10px' }}>
                  Click to toggle
                </span>
              </button>

              {c.keyLearnings && (
                <div style={{ fontSize: '11.5px', color: 'var(--text-dark)', background: 'var(--bg-card-subtle)', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '9.5px', fontWeight: '800', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                    NOTES
                  </span>
                  {c.keyLearnings}
                </div>
              )}
            </div>
          );
        })}

        {filteredCourses.length === 0 && (
          <div className="exam-empty-box">
            <BookOpen size={36} color="var(--primary)" />
            <h3 style={{ fontSize: '15px', fontWeight: '800', marginTop: '10px' }}>
              {courses.length === 0 ? 'No courses added yet' : 'No matching courses'}
            </h3>
            <button
              type="button"
              className="btn-primary"
              onClick={onOpenAddCourse}
              style={{ marginTop: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <Plus size={14} />
              <span>Add Course</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { getSafeHttpUrl } from '../../utils/urlUtils';
import {
  Plus,
  ExternalLink,
  BookOpen,
  Trash2,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Layers,
  Bot,
  Database,
  FileText,
  Compass,
  Search,
  X
} from 'lucide-react';

const RESOURCE_CATEGORIES = [
  { id: 'All', label: 'All Resources', icon: BookOpen },
  { id: 'Programming Languages', label: 'Programming Languages', icon: Code2 },
  { id: 'System Design', label: 'System Design', icon: Layers },
  { id: 'AI & ML', label: 'AI & ML', icon: Cpu },
  { id: 'RAG', label: 'RAG', icon: Database },
  { id: 'MCP & Agentic AI', label: 'MCP & Agentic AI', icon: Bot },
  { id: 'Notes & Material', label: 'Notes & Material', icon: FileText }
];

const AI_ROADMAP_LEVELS = [
  { code: 'L0-L3', title: 'Software, LLM 101 & Prompting', url: 'https://ai-engineer-roadmap-2026.vercel.app/level/0/' },
  { code: 'L4', title: 'RAG & Vector Retrieval', url: 'https://ai-engineer-roadmap-2026.vercel.app/level/4/' },
  { code: 'L5-L6', title: 'AI Agents, MCP & Context', url: 'https://ai-engineer-roadmap-2026.vercel.app/level/5/' },
  { code: 'L7-L8', title: 'LLM Evals & AI Security', url: 'https://ai-engineer-roadmap-2026.vercel.app/level/7/' },
  { code: 'L9-L11', title: 'AI System Design & LLMOps', url: 'https://ai-engineer-roadmap-2026.vercel.app/level/9/' },
  { code: 'L12-L15', title: 'Fine-Tuning & Interview Prep', url: 'https://ai-engineer-roadmap-2026.vercel.app/level/15/' }
];

export default function CoursesView({
  courses = [],
  searchQuery = '',
  onClearGlobalSearch,
  onOpenAddCourse,
  onToggleCourseStatus,
  onDeleteCourse
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [localSearch, setLocalSearch] = useState('');

  useEffect(() => {
    if (searchQuery) setLocalSearch('');
  }, [searchQuery]);

  const q = (localSearch || searchQuery || '').trim().toLowerCase();
  const filteredCourses = courses.filter((c) => {
    const matchesCat = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesQ =
      !q ||
      (c.title || '').toLowerCase().includes(q) ||
      (c.platform || '').toLowerCase().includes(q) ||
      (c.instructor || '').toLowerCase().includes(q) ||
      (c.resourceType || '').toLowerCase().includes(q) ||
      (c.keyLearnings || '').toLowerCase().includes(q) ||
      (c.category || '').toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="view-header">
        <div className="view-title-wrap">
          <h2 className="view-main-title">Courses, Notes & Study Material</h2>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <a
            href="https://ai-engineer-roadmap-2026.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none', fontSize: '12px' }}
          >
            <Compass size={14} color="var(--primary)" />
            <span>AI Roadmap 2026</span>
            <ExternalLink size={12} />
          </a>

          <button
            type="button"
            className="btn-primary"
            onClick={onOpenAddCourse}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Add Resource / Note</span>
          </button>
        </div>
      </div>

      {/* Quick Reference Strip: AI Engineer Roadmap 2026 Phases */}
      <div className="card-panel roadmap-strip-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-dark)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            AI Engineer Roadmap 2026 Reference (16 Levels)
          </span>
          <a
            href="https://ai-engineer-roadmap-2026.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="btn-text-link"
            style={{ fontSize: '11.5px', textDecoration: 'none' }}
          >
            <span>Open Full Roadmap</span>
            <ExternalLink size={11} />
          </a>
        </div>
        <div className="roadmap-levels-row">
          {AI_ROADMAP_LEVELS.map((lvl) => (
            <a
              key={lvl.code}
              href={lvl.url}
              target="_blank"
              rel="noreferrer"
              className="roadmap-level-pill"
            >
              <span className="roadmap-code">{lvl.code}</span>
              <span className="roadmap-lvl-title">{lvl.title}</span>
              <ExternalLink size={11} />
            </a>
          ))}
        </div>
      </div>

      {/* Category Filter Pills & Inline Search */}
      <div className="category-control-bar">
        <div className="category-pills-row">
          {RESOURCE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count =
              cat.id === 'All'
                ? courses.length
                : courses.filter((c) => c.category === cat.id).length;

            return (
              <button
                key={cat.id}
                type="button"
                className={`cat-nav-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <Icon size={13} />
                <span>{cat.label}</span>
                <span className="cat-count-badge">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="minimal-search-box">
          <Search size={14} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search courses or notes..."
            value={localSearch || searchQuery}
            onChange={(e) => {
              setLocalSearch(e.target.value);
              if (e.target.value === '' && searchQuery && onClearGlobalSearch) {
                onClearGlobalSearch();
              }
            }}
            className="minimal-search-input"
          />
          {(localSearch || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setLocalSearch('');
                if (onClearGlobalSearch) onClearGlobalSearch();
              }}
              className="minimal-search-clear"
              title="Clear search"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Resource & Study Notes Cards Grid */}
      <div className="grid-cards">
        {filteredCourses.map((c) => {
          const isDone = c.status === 'completed';
          const safeCertUrl = getSafeHttpUrl(c.certificateUrl);

          return (
            <div key={c.id} className="exam-card-pro">
              <div className="exam-card-pro-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span className="badge-tag tech">{c.category || 'Resource'}</span>
                  {c.resourceType && (
                    <span className="minimal-topic-chip" style={{ fontSize: '10px' }}>
                      {c.resourceType}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  {safeCertUrl && (
                    <a
                      href={safeCertUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="icon-arrow-btn"
                      title="Open Link / Repository / Notes"
                    >
                      <ExternalLink size={13} color="var(--primary)" />
                    </a>
                  )}
                  <button
                    type="button"
                    className="icon-arrow-btn"
                    onClick={() => onDeleteCourse && onDeleteCourse(c.id)}
                    title="Delete Resource"
                  >
                    <Trash2 size={13} color="var(--danger)" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="exam-title-pro">{c.title}</h3>
                <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                  {c.platform || 'Personal Notes'}{c.instructor ? ` | ${c.instructor}` : ''}
                </p>
              </div>

              {c.keyLearnings && (
                <div style={{ fontSize: '11.5px', color: 'var(--text-dark)', background: 'var(--bg-card-subtle)', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', lineHeight: '1.5' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '9.5px', fontWeight: '800', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                    KEY CONCEPTS & NOTES
                  </span>
                  {c.keyLearnings}
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => onToggleCourseStatus && onToggleCourseStatus(c.id)}
                  className={`reg-status-toggle ${isDone ? 'completed' : 'purple'}`}
                  style={{ flex: 1, justifyContent: 'center', padding: '7px 10px' }}
                  title="Click to toggle Completed / In Progress"
                >
                  {isDone ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                  <span>{isDone ? 'Completed' : 'In Progress'}</span>
                </button>

                {safeCertUrl && (
                  <a
                    href={safeCertUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-action-outline"
                    style={{ padding: '7px 12px', fontSize: '11.5px', textDecoration: 'none' }}
                  >
                    <span>Open</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          );
        })}

        {filteredCourses.length === 0 && (
          <div className="exam-empty-box">
            <BookOpen size={36} color="var(--primary)" />
            <h3 style={{ fontSize: '15px', fontWeight: '800', marginTop: '10px' }}>
              No resources in {selectedCategory}
            </h3>
            <button
              type="button"
              className="btn-primary"
              onClick={onOpenAddCourse}
              style={{ marginTop: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <Plus size={14} />
              <span>Add Resource / Note</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

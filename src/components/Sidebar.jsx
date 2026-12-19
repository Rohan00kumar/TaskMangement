import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { SPRING_SNAPPY } from './ui/MotionPrimitives';
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Code2,
  Settings,
  Plus,
  X,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

function PathFlowLogo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="pfGradPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B5BDB" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
        <linearGradient id="pfGradCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D1FAE5" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#pfGradPrimary)" />
      <path
        d="M10 25C10 18.5 14.5 13.5 21 13.5C27 13.5 29.5 18 26.5 22C23.5 26 16.5 25.5 14.5 21.5"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="27" cy="14" r="3.2" fill="url(#pfGradCyan)" />
      <circle cx="12" cy="26" r="2" fill="#FFFFFF" opacity="0.85" />
    </svg>
  );
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  user,
  githubProfile,
  examsCount,
  coursesCount,
  onOpenAddTask,
  isOpenMobile,
  onCloseMobile
}) {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem('pathflow_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });

  const [isMobileViewport, setIsMobileViewport] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(max-width: 960px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(max-width: 960px)');
    const handleChange = (e) => {
      setIsMobileViewport(e.matches);
      if (!e.matches && isOpenMobile && onCloseMobile) {
        onCloseMobile();
      }
    };
    setIsMobileViewport(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [isOpenMobile, onCloseMobile]);

  useEffect(() => {
    if (!isOpenMobile || !isMobileViewport) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onCloseMobile) {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpenMobile, isMobileViewport, onCloseMobile]);

  // Never render the icon-only collapsed layout inside the mobile slide-out drawer
  const effectiveCollapsed = isCollapsed && !isMobileViewport;

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('pathflow_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'exams', label: 'Exams', icon: GraduationCap, badge: examsCount },
    { id: 'courses', label: 'Courses', icon: BookOpen, badge: coursesCount },
    { id: 'github', label: 'GitHub Code', icon: Code2 }
  ];

  const displayName = githubProfile?.name || githubProfile?.login || user?.name || 'Workspace';
  const displaySub = githubProfile?.login ? `@${githubProfile.login}` : (user?.role || 'Exam & Course Tracker');

  return (
    <>
      {isOpenMobile && isMobileViewport && (
        <div className="sidebar-backdrop" aria-hidden="true" onClick={onCloseMobile} />
      )}
      <aside
        className={`sidebar ${effectiveCollapsed ? 'collapsed' : ''} ${isOpenMobile ? 'open' : ''}`}
        aria-label="Primary sidebar navigation"
      >
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="brand-logo-wrap" style={{ flexShrink: 0 }} title={user?.brandName || 'PathFlow'}>
            <PathFlowLogo size={36} />
          </div>
          {!effectiveCollapsed && (
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
              <span className="brand-name">{user?.brandName || 'PathFlow'}</span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '700', letterSpacing: '0.3px', textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                CAREER & EXAM OS
              </span>
            </div>
          )}
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={handleToggleCollapse}
            aria-expanded={!effectiveCollapsed}
            aria-label={effectiveCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            title={effectiveCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {effectiveCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
          {isMobileViewport && isOpenMobile && (
            <button
              type="button"
              className="sidebar-mobile-close-btn"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              title="Close Menu"
            >
              <X size={20} color="var(--text-muted)" />
            </button>
          )}
        </div>

        {/* Navigation Label */}
        <div className="sidebar-section-label">{effectiveCollapsed ? 'MENU' : 'WORKSPACE'}</div>

        {/* Primary Navigation */}
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const hasBadge = item.badge !== undefined && item.badge > 0;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={hasBadge ? `${item.label} (${item.badge})` : item.label}
                title={item.label}
                onClick={() => {
                  setActiveTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    className="nav-active-pill-bg"
                    transition={SPRING_SNAPPY}
                  />
                )}
                <Icon size={18} className="nav-icon" />
                {!effectiveCollapsed && <span className="nav-item-label">{item.label}</span>}
                {!effectiveCollapsed && hasBadge && (
                  <span className={`nav-badge ${item.id === 'exams' ? 'accent' : ''}`}>
                    {item.badge}
                  </span>
                )}
                {effectiveCollapsed && hasBadge && (
                  <span className={`nav-badge-dot ${item.id === 'exams' ? 'accent' : ''}`}>
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="sidebar-bottom">
          <button
            type="button"
            className="btn-add-task-card"
            aria-label="Add Exam, Course or Milestone"
            onClick={() => {
              onOpenAddTask();
              if (onCloseMobile) onCloseMobile();
            }}
            title="Add Exam, Course or Milestone"
          >
            <div className="plus-circle">
              <Plus size={16} strokeWidth={2.5} />
            </div>
            {!effectiveCollapsed && <span>Add Item</span>}
          </button>

          <button
            type="button"
            className={`sidebar-user-card ${activeTab === 'settings' ? 'active-card' : ''}`}
            aria-current={activeTab === 'settings' ? 'page' : undefined}
            aria-label={`${displayName} — Workspace Settings`}
            onClick={() => {
              setActiveTab('settings');
              if (onCloseMobile) onCloseMobile();
            }}
            title={`${displayName} — Workspace Settings`}
          >
            <div className="user-card-content">
              {githubProfile?.avatar_url ? (
                <img
                  src={githubProfile.avatar_url}
                  alt={displayName}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    flexShrink: 0
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    background: 'var(--primary-grad)',
                    color: '#fff',
                    fontWeight: '700',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
              {!effectiveCollapsed && (
                <div className="user-details">
                  <span className="user-name">{displayName}</span>
                  <span className="user-role">{displaySub}</span>
                </div>
              )}
            </div>
            {!effectiveCollapsed && <Settings size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (Visible <= 960px) */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const hasBadge = item.badge !== undefined && item.badge > 0;
          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-btn ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="mobile-nav-icon-wrap">
                <Icon size={18} />
                {hasBadge && (
                  <span className={`mobile-nav-badge ${item.id === 'exams' ? 'accent' : ''}`}>
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </span>
              <span>{item.id === 'github' ? 'GitHub' : item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'settings' ? 'active' : ''}`}
          aria-current={activeTab === 'settings' ? 'page' : undefined}
          onClick={() => setActiveTab('settings')}
        >
          <span className="mobile-nav-icon-wrap">
            <Settings size={18} />
          </span>
          <span>Settings</span>
        </button>
      </nav>
    </>
  );
}

import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Calendar,
  Clock,
  ExternalLink,
  Plus,
  Trash2,
  RefreshCw,
  Radio,
  FileText,
  Layers,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
  Check,
  Building2,
  Briefcase,
  Compass,
  Cpu,
  Search,
  Video,
  Monitor,
  HelpCircle,
  AlertTriangle,
  Pencil,
  Circle
} from 'lucide-react';
import ExamDetailModal from '../modals/ExamDetailModal';
import { fetchLiveUpcomingExams } from '../../services/liveExamsService';
import {
  getDaysDiff,
  getLiveCountdown,
  getRegistrationState,
  formatDisplayDate
} from '../../utils/dateUtils';

export default function ExamsView({
  exams = [],
  globalSearch = '',
  onOpenAddExam,
  onEditExam,
  onOpenManageSubjects,
  onUpdateExamSubjects,
  onToggleRegistration,
  onDeleteExam,
  onImportLiveExam
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [regStatusFilter, setRegStatusFilter] = useState('all'); // 'all' | 'open' | 'applied' | 'pending'
  const [searchQuery, setSearchQuery] = useState('');
  const [upcomingOnly, setUpcomingOnly] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [selectedExamDetailId, setSelectedExamDetailId] = useState(null);

  // Real-time ticking clock (updates every 1s for live countdown precision)
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const selectedExamDetail = exams.find((e) => e.id === selectedExamDetailId) || null;

  // Real-time Live API State
  const [liveFeed, setLiveFeed] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedTime, setLastSyncedTime] = useState('Just now');

  useEffect(() => {
    loadLiveFeeds();
  }, []);

  const loadLiveFeeds = async () => {
    setIsSyncing(true);
    try {
      const items = await fetchLiveUpcomingExams();
      setLiveFeed(items);
      setLastSyncedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err) {
      console.warn('Live feed sync error:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  const effectiveQuery = (searchQuery || globalSearch || '').trim().toLowerCase();

  // Filtered Target Exams with real-time registration & schedule filters
  const filteredExams = exams.filter((exam) => {
    const matchesCat = selectedCategory === 'All' ? true : exam.category === selectedCategory;
    const matchesSearch =
      effectiveQuery === '' ||
      (exam.title || '').toLowerCase().includes(effectiveQuery) ||
      (exam.organization || '').toLowerCase().includes(effectiveQuery) ||
      (exam.category || '').toLowerCase().includes(effectiveQuery);

    if (upcomingOnly && exam.examDate) {
      const days = getDaysDiff(exam.examDate);
      if (days !== null && days < 0) return false;
    }

    const regState = getRegistrationState(
      exam.registrationStart || exam.regStart,
      exam.registrationEnd || exam.regEnd,
      exam.registrationCompleted,
      nowMs
    );

    if (regStatusFilter === 'applied' && !exam.registrationCompleted) return false;
    if (regStatusFilter === 'pending' && exam.registrationCompleted) return false;
    if (regStatusFilter === 'open' && regState.state !== 'open') return false;

    return matchesCat && matchesSearch;
  });

  const filteredLiveFeed = liveFeed.filter((item) => {
    if (!effectiveQuery) return true;
    return (
      (item.title || '').toLowerCase().includes(effectiveQuery) ||
      (item.organization || '').toLowerCase().includes(effectiveQuery) ||
      (item.category || '').toLowerCase().includes(effectiveQuery)
    );
  });

  const psuCount = exams.filter((e) => e.category === 'PSU').length;
  const techCount = exams.filter((e) => e.category === 'Technical').length;
  const govtCount = exams.filter((e) => e.category === 'Non Technical').length;
  const offcampusCount = exams.filter((e) => e.category === 'Offcampus').length;

  const liveClockStr = new Date(nowMs).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Clean Real-Time Header & Live Radar Control */}
      <div className="exam-topbar-hero">
        <div className="exam-topbar-left">
          <div className="radar-status-indicator">
            <span className="radar-pulse-dot" />
            <span style={{ fontSize: '11.5px', fontWeight: '800', color: '#20C978', letterSpacing: '0.4px' }}>
              REAL-TIME MONITOR
            </span>
            <span className="live-clock-chip">{liveClockStr}</span>
          </div>
          <h2 className="view-main-title" style={{ marginTop: '4px' }}>Exams & Applications</h2>
        </div>

        <div className="exam-topbar-actions">
          <button
            type="button"
            className="btn-sync-live"
            onClick={loadLiveFeeds}
            disabled={isSyncing}
            title={`Last synced at ${lastSyncedTime}`}
          >
            <RefreshCw size={13} className={isSyncing ? 'spin-anim' : ''} />
            <span>{isSyncing ? 'Syncing...' : `Sync Live (${lastSyncedTime})`}</span>
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={onOpenAddExam}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={16} />
            <span>Add Exam</span>
          </button>
        </div>
      </div>

      {/* Category Pills + Status Filter + Search Controls */}
      <div className="category-control-bar">
        <div className="category-pills-row">
          {[
            { id: 'All', label: 'All', count: exams.length },
            { id: 'Technical', label: 'Technical', icon: Cpu, count: techCount },
            { id: 'Non Technical', label: 'Non-Technical', icon: Compass, count: govtCount },
            { id: 'PSU', label: 'PSU', icon: Building2, count: psuCount },
            { id: 'Offcampus', label: 'Offcampus', icon: Briefcase, count: offcampusCount },
            { id: 'Live', label: 'Live Stream', icon: Radio, count: liveFeed.length, isLive: true }
          ].map((cat) => {
            const Icon = cat.icon;
            const isSel = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`cat-nav-pill ${isSel ? 'active' : ''} ${cat.isLive ? 'live-tab' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {Icon && <Icon size={14} />}
                <span>{cat.label}</span>
                <span className="cat-count-badge">{cat.count}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {selectedCategory !== 'Live' && (
            <>
              <select
                value={regStatusFilter}
                onChange={(e) => setRegStatusFilter(e.target.value)}
                className="form-select"
                style={{ width: 'auto', padding: '6px 12px', fontSize: '11.5px', borderRadius: '18px' }}
                title="Filter by registration completion status"
              >
                <option value="all">All Form Status</option>
                <option value="open">Form Open Now</option>
                <option value="applied">Registration Completed</option>
                <option value="pending">Registration Pending</option>
              </select>

              <button
                type="button"
                className={`cat-nav-pill ${upcomingOnly ? 'active' : ''}`}
                onClick={() => setUpcomingOnly(!upcomingOnly)}
                style={{ fontSize: '11.5px', padding: '6px 12px' }}
                title="Toggle future vs past exams"
              >
                <Calendar size={13} />
                <span>{upcomingOnly ? 'Upcoming Only' : 'All Dates'}</span>
              </button>
            </>
          )}

          <div className="minimal-search-box">
            <Search size={14} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Filter exams..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="minimal-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="minimal-search-clear"
              >
                ×
              </button>
            )}
          </div>

          {selectedCategory !== 'Live' && (
            <div className="view-mode-toggle">
              <button
                type="button"
                className={`mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid Cards View"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                className={`mode-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Table Matrix View"
              >
                <TableIcon size={15} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          SECTION A: LIVE RADAR STREAM (REAL-TIME OPEN API & CURATED FEEDS)
          ===================================================================== */}
      {selectedCategory === 'Live' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="live-feed-banner">
            <Radio size={18} color="#20C978" />
            <div style={{ flex: 1 }}>
              <span style={{ fontWeight: '800', color: 'var(--text-dark)', fontSize: '13px' }}>
                Live Open-Source Contests & Exam Radar
              </span>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Click Track Exam to add any live item directly to your workspace.
              </p>
            </div>
          </div>

          <div className="grid-cards">
            {filteredLiveFeed.map((item) => {
              const isAlreadyTracked = exams.some(
                (e) => e.title.toLowerCase() === item.title.toLowerCase()
              );
              const regCountdown = getLiveCountdown(item.registrationEnd, nowMs, true);
              const examCountdown = getLiveCountdown(item.examDate, nowMs, false);

              return (
                <div key={item.id} className="live-exam-card">
                  <div className="live-card-top">
                    <span
                      className={`badge-tag ${
                        item.category === 'PSU'
                          ? 'coral'
                          : item.category === 'Technical'
                          ? 'tech'
                          : item.category === 'Offcampus'
                          ? 'cyan'
                          : 'non-tech'
                      }`}
                    >
                      {item.category}
                    </span>
                    <span className="live-alert-pill">{item.liveAlert || 'Live Feed'}</span>
                  </div>

                  <h3 className="exam-title-pro" style={{ marginTop: '4px' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {item.organization} | {item.examType}
                  </p>

                  <div className="live-dates-box">
                    <div>
                      <span className="live-date-label">REGISTRATION DEADLINE</span>
                      <span className="live-date-val" style={{ color: '#FF754C' }}>
                        {formatDisplayDate(item.registrationEnd)}
                        {regCountdown && !regCountdown.isPast ? ` (${regCountdown.label})` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="live-date-label">EXAM SCHEDULED</span>
                      <span className="live-date-val" style={{ color: 'var(--primary)' }}>
                        {formatDisplayDate(item.examDate)}
                        {examCountdown && !examCountdown.isPast ? ` (${examCountdown.label})` : ''}
                      </span>
                    </div>
                  </div>

                  <div className="live-pattern-summary">
                    <span>Pattern: <b>{item.examPattern?.duration || '180m'}</b></span>
                    <span>Marks: <b>{item.totalMarks}M</b></span>
                    <span>Cutoff: <b>{item.cutoffMarks}M</b></span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '10px', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ flex: 1, padding: '7px 12px', fontSize: '12px' }}
                      onClick={() => onImportLiveExam && onImportLiveExam(item)}
                      disabled={isAlreadyTracked}
                    >
                      {isAlreadyTracked ? (
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                          <Check size={13} /> Tracked
                        </span>
                      ) : (
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                          <Plus size={13} /> Track Exam
                        </span>
                      )}
                    </button>

                    {item.youtubeUrl && (
                      <a
                        href={item.youtubeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-arrow-btn"
                        title="Prep Guide"
                      >
                        <Video size={14} color="#FF0000" />
                      </a>
                    )}

                    {item.websiteUrl && (
                      <a
                        href={item.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-arrow-btn"
                        title="Official Portal"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SECTION B: DYNAMIC EXAM CARDS (GRID VIEW)
          ===================================================================== */}
      {selectedCategory !== 'Live' && viewMode === 'grid' && (
        <div className="grid-cards">
          {filteredExams.map((exam) => {
            const targetBuffer = (exam.targetMarks || 0) - (exam.cutoffMarks || 0);
            const subjects = exam.subjects || [];
            const completedSubjects = subjects.filter((s) => s.status === 'completed').length;

            const regState = getRegistrationState(
              exam.registrationStart || exam.regStart,
              exam.registrationEnd || exam.regEnd,
              exam.registrationCompleted,
              nowMs
            );
            const examCountdown = getLiveCountdown(exam.examDate, nowMs, false);

            const catColorClass =
              exam.category === 'PSU'
                ? 'coral'
                : exam.category === 'Technical'
                ? 'tech'
                : exam.category === 'Offcampus'
                ? 'cyan'
                : 'non-tech';

            const pattern = exam.examPattern || {
              mode: 'Online CBT',
              duration: '180 Mins',
              totalQuestions: '100 Qs',
              negativeMarking: '-0.33 per wrong'
            };

            return (
              <div key={exam.id} className={`exam-card-pro accent-${catColorClass}`}>
                {/* Card Header */}
                <div className="exam-card-pro-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span className={`badge-tag ${catColorClass}`}>{exam.category}</span>
                    <span className="exam-org-tag">{exam.organization || 'Competitive'}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    {exam.websiteUrl && (
                      <a
                        href={exam.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-arrow-btn"
                        title="Official Portal"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                    {onEditExam && (
                      <button
                        type="button"
                        className="icon-arrow-btn"
                        onClick={() => onEditExam(exam)}
                        title="Edit Exam"
                      >
                        <Pencil size={13} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="icon-arrow-btn"
                      onClick={() => onDeleteExam && onDeleteExam(exam.id)}
                      title="Delete Exam"
                    >
                      <Trash2 size={13} color="#FF754C" />
                    </button>
                  </div>
                </div>

                {/* Title & Interactive Registration Status Toggle */}
                <div>
                  <h3 className="exam-title-pro">{exam.title}</h3>
                  <div className="reg-status-bar">
                    <button
                      type="button"
                      onClick={() => onToggleRegistration && onToggleRegistration(exam.id)}
                      className={`reg-status-toggle ${exam.registrationCompleted ? 'completed' : regState.tone}`}
                      title="Click to toggle Registration Completed / Pending"
                    >
                      {exam.registrationCompleted ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        <Circle size={13} />
                      )}
                      <span>{regState.label}</span>
                    </button>
                    <span className="topic-count-mini">
                      {completedSubjects}/{subjects.length} Topics Ready
                    </span>
                  </div>
                </div>

                {/* Real-Time Schedule Tiles */}
                <div className="exam-date-pro-grid">
                  <div className="date-tile">
                    <span className="date-tile-lbl">REG OPENS</span>
                    <span className="date-tile-val">
                      {formatDisplayDate(exam.registrationStart || exam.regStart)}
                    </span>
                  </div>
                  <div className="date-tile">
                    <span className="date-tile-lbl">REG CLOSES</span>
                    <span className="date-tile-val" style={{ color: exam.registrationCompleted ? '#20C978' : '#FF754C' }}>
                      {formatDisplayDate(exam.registrationEnd || exam.regEnd)}
                    </span>
                  </div>
                  <div className="date-tile countdown">
                    <span className="date-tile-lbl">EXAM COUNTDOWN</span>
                    <span className="date-tile-val target">
                      {examCountdown ? examCountdown.label : 'Scheduled'}
                    </span>
                  </div>
                </div>

                {/* Pattern Specs */}
                <div className="pattern-chips-row">
                  <span className="pattern-chip">
                    <Monitor size={12} /> {pattern.mode || 'Online CBT'}
                  </span>
                  <span className="pattern-chip">
                    <Clock size={12} /> {pattern.duration || '180m'}
                  </span>
                  <span className="pattern-chip">
                    <HelpCircle size={12} /> {pattern.totalQuestions || '100 Qs'}
                  </span>
                  <span className="pattern-chip" style={{ color: '#FF754C' }}>
                    <AlertTriangle size={12} /> {pattern.negativeMarking || '-0.33 Neg'}
                  </span>
                </div>

                {/* Cutoff vs Target */}
                <div className="minimal-card-score-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Cutoff:</span>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-dark)' }}>
                      {exam.cutoffMarks ?? '—'}M
                    </span>
                    <span style={{ color: 'var(--border)' }}>|</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Target:</span>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: '#20C978' }}>
                      {exam.targetMarks ?? '—'}M
                    </span>
                  </div>

                  <span className="minimal-safety-tag">
                    +{targetBuffer > 0 ? targetBuffer : 0}M Buffer
                  </span>
                </div>

                {/* Actions */}
                <div className="exam-card-pro-actions">
                  <button
                    type="button"
                    className="btn-action-primary"
                    onClick={() => setSelectedExamDetailId(exam.id)}
                    style={{ flex: 1 }}
                  >
                    <FileText size={13} />
                    <span>Details & Syllabus</span>
                  </button>

                  <button
                    type="button"
                    className="btn-action-outline"
                    onClick={() => onOpenManageSubjects && onOpenManageSubjects(exam)}
                    title="Manage Syllabus Topics"
                  >
                    <Layers size={13} />
                    <span>Topics</span>
                  </button>
                </div>
              </div>
            );
          })}

          {filteredExams.length === 0 && (
            <div className="exam-empty-box">
              <GraduationCap size={40} color="var(--primary)" />
              <h3 style={{ fontSize: '16px', fontWeight: '800', marginTop: '12px' }}>
                {exams.length === 0 ? 'No exams added yet' : `No matching exams in ${selectedCategory}`}
              </h3>
              <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onOpenAddExam}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus size={14} />
                  <span>Add Exam</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setSelectedCategory('Live')}
                >
                  Browse Live Stream
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SECTION C: COMPARATIVE MATRIX (TABLE VIEW)
          ===================================================================== */}
      {selectedCategory !== 'Live' && viewMode === 'table' && (
        <div className="card-panel" style={{ padding: '0', overflowX: 'auto' }}>
          <table className="exam-matrix-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Exam & Organization</th>
                <th>Form Status</th>
                <th>Reg. Deadline</th>
                <th>Exam Countdown</th>
                <th>Cutoff / Target</th>
                <th>Topics</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredExams.map((exam) => {
                const regState = getRegistrationState(
                  exam.registrationStart || exam.regStart,
                  exam.registrationEnd || exam.regEnd,
                  exam.registrationCompleted,
                  nowMs
                );
                const examCountdown = getLiveCountdown(exam.examDate, nowMs, false);
                const subjects = exam.subjects || [];
                const completedSubs = subjects.filter((s) => s.status === 'completed').length;

                return (
                  <tr key={exam.id}>
                    <td>
                      <span
                        className={`badge-tag ${
                          exam.category === 'PSU'
                            ? 'coral'
                            : exam.category === 'Technical'
                            ? 'tech'
                            : exam.category === 'Offcampus'
                            ? 'cyan'
                            : 'non-tech'
                        }`}
                      >
                        {exam.category}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: '800', color: 'var(--text-dark)', fontSize: '13px' }}>
                          {exam.title}
                        </span>
                        <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                          {exam.organization || 'Competitive'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => onToggleRegistration && onToggleRegistration(exam.id)}
                        className={`reg-status-toggle ${exam.registrationCompleted ? 'completed' : regState.tone}`}
                        style={{ padding: '3px 8px', fontSize: '10.5px' }}
                      >
                        {exam.registrationCompleted ? <CheckCircle2 size={11} /> : <Circle size={11} />}
                        <span>{regState.shortLabel}</span>
                      </button>
                    </td>
                    <td>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#FF754C' }}>
                        {formatDisplayDate(exam.registrationEnd || exam.regEnd)}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--primary)' }}>
                        {formatDisplayDate(exam.examDate)}
                      </span>
                      {examCountdown && (
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                          {examCountdown.label}
                        </div>
                      )}
                    </td>
                    <td>
                      <span style={{ fontSize: '11px', fontWeight: '700' }}>
                        <span style={{ color: '#FF754C' }}>{exam.cutoffMarks ?? '—'}</span> /{' '}
                        <span style={{ color: '#20C978' }}>{exam.targetMarks ?? '—'}</span>
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-dark)' }}>
                        {completedSubs}/{subjects.length}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="icon-arrow-btn"
                          onClick={() => setSelectedExamDetailId(exam.id)}
                          title="Details & Syllabus"
                        >
                          <FileText size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-arrow-btn"
                          onClick={() => onOpenManageSubjects && onOpenManageSubjects(exam)}
                          title="Manage Topics"
                        >
                          <Layers size={13} />
                        </button>
                        {onEditExam && (
                          <button
                            type="button"
                            className="icon-arrow-btn"
                            onClick={() => onEditExam(exam)}
                            title="Edit Exam"
                          >
                            <Pencil size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Full Examination Details & Category Syllabus Modal */}
      <ExamDetailModal
        isOpen={Boolean(selectedExamDetail)}
        onClose={() => setSelectedExamDetailId(null)}
        exam={selectedExamDetail}
        onOpenManageSubjects={onOpenManageSubjects}
        onUpdateExamSubjects={onUpdateExamSubjects}
        onToggleRegistration={onToggleRegistration}
      />
    </div>
  );
}

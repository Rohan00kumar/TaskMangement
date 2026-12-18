import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Clock,
  RotateCw,
  Circle,
  Check,
  ListChecks,
  Search
} from 'lucide-react';
import {
  OPEN_SYLLABUS_PRESETS,
  CATEGORY_SYLLABUS_CHOICES,
  SYLLABUS_GROUP_OPTIONS,
  detectSyllabusPreset
} from '../../services/syllabusCatalog';

export default function SubjectManagerModal({
  isOpen,
  onClose,
  exam,
  onUpdateExamSubjects
}) {
  const [subjects, setSubjects] = useState([]);
  const [activeTab, setActiveTab] = useState('topics'); // 'topics' | 'add'
  const [subName, setSubName] = useState('');
  const [subCategory, setSubCategory] = useState('CS Subjects');
  const [subWeight, setSubWeight] = useState(15);
  const [subStatus, setSubStatus] = useState('to_study');
  const [selectedPresetId, setSelectedPresetId] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [topicSearch, setTopicSearch] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [pendingPreset, setPendingPreset] = useState(null);
  const [weightDrafts, setWeightDrafts] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && exam) {
      const list = Array.isArray(exam.subjects) ? exam.subjects : [];
      setSubjects(list);
      setSubCategory(exam.category === 'Non Technical' ? 'GK & Static' : 'CS Subjects');
      setSelectedPresetId('');
      setStatusFilter('all');
      setTopicSearch('');
      setActiveTab(list.length === 0 ? 'add' : 'topics');
      setFeedbackMsg('');
      setPendingPreset(null);
      setWeightDrafts({});
    }
  }, [isOpen, exam]);

  if (!isOpen || !exam) return null;

  const detectedPreset = detectSyllabusPreset(exam.title || exam.category);
  const categoryChoices =
    CATEGORY_SYLLABUS_CHOICES[exam.category] || CATEGORY_SYLLABUS_CHOICES.Technical;

  const totalWeight = subjects.reduce((sum, s) => sum + (Number(s.weightage) || 0), 0);
  const completedCount = subjects.filter((s) => s.status === 'completed').length;
  const inProgressCount = subjects.filter((s) => s.status === 'in_progress').length;

  const showTempFeedback = (msg) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 2000);
  };

  const commitUpdate = (updatedList) => {
    setSubjects(updatedList);
    if (onUpdateExamSubjects) {
      onUpdateExamSubjects(exam.id, updatedList);
    }
  };

  const handleToggleQuickChoice = (choice) => {
    const exists = subjects.some((s) => s.name.toLowerCase() === choice.name.toLowerCase());
    if (exists) {
      commitUpdate(subjects.filter((s) => s.name.toLowerCase() !== choice.name.toLowerCase()));
    } else {
      commitUpdate([
        ...subjects,
        {
          id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: choice.name,
          category: choice.category,
          weightage: choice.defaultWeightage || 15,
          status: 'to_study'
        }
      ]);
    }
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!subName.trim()) return;

    const newSub = {
      id: `sub-${Date.now()}`,
      name: subName.trim(),
      category: subCategory,
      weightage: Number(subWeight) || 10,
      status: subStatus
    };

    commitUpdate([...subjects, newSub]);
    showTempFeedback(`Added "${newSub.name}"`);
    setSubName('');
    setSubWeight(15);
    setSubStatus('to_study');
  };

  const handleDeleteSubject = (subId) => {
    commitUpdate(subjects.filter((s) => s.id !== subId));
  };

  const handleCycleStatus = (subId) => {
    const order = ['to_study', 'in_progress', 'completed', 'revision'];
    const updated = subjects.map((s) => {
      if (s.id !== subId) return s;
      const currentIdx = order.indexOf(s.status || 'to_study');
      const nextStatus = order[(currentIdx + 1) % order.length];
      return { ...s, status: nextStatus };
    });
    commitUpdate(updated);
  };

  const applyPresetSubjects = (preset) => {
    const mapped = preset.subjects.map((s, idx) => ({
      id: `sub-${Date.now()}-${idx}`,
      name: s.name,
      category: s.category || 'General',
      weightage: s.weightage,
      status: s.status || 'to_study'
    }));
    commitUpdate(mapped);
    setPendingPreset(null);
    showTempFeedback(`Loaded ${mapped.length} topics`);
    setActiveTab('topics');
  };

  const handleLoadPreset = (preset) => {
    if (!preset || !preset.subjects) return;
    if (subjects.length > 0) {
      setPendingPreset(preset);
      return;
    }
    applyPresetSubjects(preset);
  };

  const handleUpdateWeight = (subId, weightVal) => {
    setWeightDrafts((prev) => ({ ...prev, [subId]: weightVal }));
    if (weightVal === '') return;
    const val = Math.max(0, Math.min(100, Number(weightVal) || 0));
    commitUpdate(subjects.map((s) => (s.id === subId ? { ...s, weightage: val } : s)));
  };

  const handleCommitWeightBlur = (subId, fallbackWeight) => {
    const draft = weightDrafts[subId];
    if (draft === undefined) return;
    const val = draft === '' ? 0 : Math.max(0, Math.min(100, Number(draft) || 0));
    setWeightDrafts((prev) => {
      const next = { ...prev };
      delete next[subId];
      return next;
    });
    if (val !== fallbackWeight) {
      commitUpdate(subjects.map((s) => (s.id === subId ? { ...s, weightage: val } : s)));
    }
  };

  const handleBalance100 = () => {
    if (subjects.length === 0) return;
    if (totalWeight === 0) {
      const equal = Math.floor(100 / subjects.length);
      const rem = 100 - equal * subjects.length;
      commitUpdate(subjects.map((s, idx) => ({ ...s, weightage: equal + (idx === 0 ? rem : 0) })));
      return;
    }
    let running = 0;
    const balanced = subjects.map((s, idx) => {
      if (idx === subjects.length - 1) {
        return { ...s, weightage: Math.max(1, 100 - running) };
      }
      const w = Math.max(1, Math.round(((Number(s.weightage) || 0) / totalWeight) * 100));
      running += w;
      return { ...s, weightage: w };
    });
    commitUpdate(balanced);
  };

  const tq = topicSearch.trim().toLowerCase();
  const visibleSubjects = subjects.filter((s) => {
    const matchStatus = statusFilter === 'all' ? true : (s.status || 'to_study') === statusFilter;
    const matchSearch =
      !tq ||
      (s.name || '').toLowerCase().includes(tq) ||
      (s.category || '').toLowerCase().includes(tq);
    return matchStatus && matchSearch;
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content-card modal-sheet-shell modal-detail-wide"
        style={{ maxWidth: '820px' }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="subject-manager-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Sticky Header */}
        <div className="modal-sheet-header" style={{ gap: '10px', paddingBottom: '12px' }}>
          <div className="modal-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <span style={{ fontSize: '10.5px', fontWeight: '800', color: 'var(--primary)', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                SYLLABUS & TOPIC MANAGER ({exam.category})
              </span>
              <h3 id="subject-manager-title" className="modal-title" style={{ marginTop: '2px', wordBreak: 'break-word' }}>
                {exam.title}
              </h3>
            </div>
            <button type="button" className="modal-close-btn" onClick={onClose} title="Close" aria-label="Close modal">
              <X size={18} />
            </button>
          </div>

          <div className="modal-sub-tabs">
            <button
              type="button"
              className={`modal-sub-tab-btn ${activeTab === 'topics' ? 'active' : ''}`}
              onClick={() => setActiveTab('topics')}
            >
              <ListChecks size={14} />
              <span>Topics ({subjects.length})</span>
            </button>
            <button
              type="button"
              className={`modal-sub-tab-btn ${activeTab === 'add' ? 'active' : ''}`}
              onClick={() => setActiveTab('add')}
            >
              <Plus size={14} />
              <span>Add & Presets</span>
            </button>
          </div>
        </div>

        {/* Full-Scale Single Scroll Sheet Body (Summary Scrolls Naturally with Topics) */}
        <div className="modal-sheet-body">
          <div className="subject-minimal-summary">
            <div className="summary-chip">
              <span className="summary-chip-label">TOTAL WEIGHT</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span
                  className={`summary-chip-value ${totalWeight === 100 ? 'balanced' : ''}`}
                  style={totalWeight > 100 ? { color: 'var(--amber)' } : undefined}
                >
                  {totalWeight}% {totalWeight === 100 ? '(Balanced)' : totalWeight > 100 ? `(Over ${totalWeight - 100}%)` : `(${100 - totalWeight}% left)`}
                </span>
                {subjects.length > 0 && totalWeight !== 100 && (
                  <button
                    type="button"
                    onClick={handleBalance100}
                    className="btn-add-mini"
                    style={{ padding: '2px 8px', fontSize: '10px' }}
                  >
                    Balance 100%
                  </button>
                )}
              </div>
            </div>

            <div className="summary-chip">
              <span className="summary-chip-label">STATUS</span>
              <span className="summary-chip-value">
                <span style={{ color: 'var(--sage)' }}>{completedCount} Done</span> | <span style={{ color: 'var(--primary)' }}>{inProgressCount} Active</span>
              </span>
            </div>

            <div className="summary-chip">
              <span className="summary-chip-label">TOPICS</span>
              <span className="summary-chip-value">{subjects.length} Subjects</span>
            </div>
          </div>
          {feedbackMsg && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'var(--pill-green-bg)',
                color: 'var(--pill-green-text)',
                fontSize: '12px',
                fontWeight: '700'
              }}
            >
              <Check size={14} />
              <span>{feedbackMsg}</span>
            </div>
          )}

          {activeTab === 'topics' ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  Showing {visibleSubjects.length} of {subjects.length} Topics
                </span>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                  {subjects.length > 4 && (
                    <div className="minimal-search-box" style={{ padding: '4px 10px' }}>
                      <Search size={12} color="var(--text-muted)" />
                      <input
                        type="text"
                        placeholder="Find topic..."
                        value={topicSearch}
                        onChange={(e) => setTopicSearch(e.target.value)}
                        className="minimal-search-input"
                        style={{ width: '100px' }}
                      />
                      {topicSearch && (
                        <button
                          type="button"
                          onClick={() => setTopicSearch('')}
                          className="minimal-search-clear"
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  )}

                  {[
                    { id: 'all', label: 'All' },
                    { id: 'to_study', label: 'To Study' },
                    { id: 'in_progress', label: 'Active' },
                    { id: 'completed', label: 'Done' },
                    { id: 'revision', label: 'Revision' }
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStatusFilter(st.id)}
                      className={`syllabus-choice-chip ${statusFilter === st.id ? 'selected' : ''}`}
                      style={{ padding: '4px 10px', fontSize: '11px' }}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="minimal-subjects-list">
                {visibleSubjects.map((s) => {
                  const statusConfig = {
                    to_study: { label: 'To Study', icon: Circle, color: 'var(--text-muted)', bg: 'var(--bg-card)' },
                    in_progress: { label: 'In Progress', icon: Clock, color: 'var(--primary)', bg: 'var(--pill-purple-bg)' },
                    completed: { label: 'Completed', icon: CheckCircle2, color: 'var(--sage)', bg: 'var(--pill-green-bg)' },
                    revision: { label: 'In Revision', icon: RotateCw, color: 'var(--amber)', bg: 'var(--pill-coral-bg)' }
                  };
                  const currentStatus = statusConfig[s.status] || statusConfig.to_study;
                  const StatusIcon = currentStatus.icon;

                  return (
                    <div key={s.id} className="minimal-subject-row">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: 0 }}>
                        <span className="minimal-subject-name" title={s.name}>
                          {s.name}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="status-toggle-pill"
                            onClick={() => handleCycleStatus(s.id)}
                            style={{ backgroundColor: currentStatus.bg, color: currentStatus.color }}
                            title="Click to cycle status"
                          >
                            <StatusIcon size={12} />
                            <span>{currentStatus.label}</span>
                          </button>
                          {s.category && (
                            <span className="minimal-topic-chip" style={{ fontSize: '10px' }}>
                              {s.category}
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <button
                            type="button"
                            className="icon-arrow-btn"
                            style={{ width: '26px', height: '26px', fontSize: '13px', fontWeight: '700' }}
                            onClick={() => handleUpdateWeight(s.id, Math.max(1, (Number(s.weightage) || 0) - 5))}
                            title="Decrease weight by 5%"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={weightDrafts[s.id] !== undefined ? weightDrafts[s.id] : s.weightage}
                            onChange={(e) => handleUpdateWeight(s.id, e.target.value)}
                            onBlur={() => handleCommitWeightBlur(s.id, s.weightage)}
                            className="form-input"
                            style={{ width: '54px', padding: '5px', fontSize: '12px', textAlign: 'center' }}
                            title="Edit weightage %"
                          />
                          <button
                            type="button"
                            className="icon-arrow-btn"
                            style={{ width: '26px', height: '26px', fontSize: '13px', fontWeight: '700' }}
                            onClick={() => handleUpdateWeight(s.id, Math.min(100, (Number(s.weightage) || 0) + 5))}
                            title="Increase weight by 5%"
                          >
                            +
                          </button>
                          <span style={{ fontSize: '11.5px', fontWeight: '700', color: 'var(--text-muted)' }}>%</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteSubject(s.id)}
                          className="minimal-del-btn"
                          title="Remove Subject"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {visibleSubjects.length === 0 && (
                <div className="minimal-empty-state">
                  <BookOpen size={30} color="var(--text-muted)" />
                  <p style={{ marginTop: '8px', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                    {subjects.length === 0
                      ? 'No topics added yet. Switch to Add & Presets to build your syllabus.'
                      : 'No topics match the selected status filter.'}
                  </p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setActiveTab('add')}
                    style={{ marginTop: '12px', padding: '8px 16px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Plus size={14} />
                    <span>Add Topics</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Presets Section */}
              <div className="open-syllabus-autobar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={15} color="var(--primary)" />
                  <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-dark)' }}>
                    Auto-Fill Official Syllabus Preset
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', width: '100%' }}>
                  {detectedPreset && (
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ padding: '7px 14px', fontSize: '11.5px', borderRadius: '14px' }}
                      onClick={() => handleLoadPreset(detectedPreset)}
                    >
                      Apply {detectedPreset.name.split(' ')[0]}
                    </button>
                  )}

                  <select
                    className="form-select"
                    style={{ padding: '7px 10px', fontSize: '12px', flex: 1, minWidth: '170px' }}
                    value={selectedPresetId}
                    onChange={(e) => {
                      setSelectedPresetId(e.target.value);
                      const found = OPEN_SYLLABUS_PRESETS.find((p) => p.id === e.target.value);
                      if (found) handleLoadPreset(found);
                    }}
                  >
                    <option value="">Choose preset syllabus...</option>
                    {OPEN_SYLLABUS_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {pendingPreset && (
                  <div className="constraint-warning-box" style={{ marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                    <span className="constraint-warning-item">
                      Replace {subjects.length} existing topic{subjects.length === 1 ? '' : 's'} with "{pendingPreset.name}"?
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '5px 10px', fontSize: '11.5px' }}
                        onClick={() => {
                          setPendingPreset(null);
                          setSelectedPresetId('');
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ padding: '5px 12px', fontSize: '11.5px' }}
                        onClick={() => applyPresetSubjects(pendingPreset)}
                      >
                        Replace Topics
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* One-Click Category Choices (Full Flow, No Nested Box Scrollbar) */}
              <div className="syllabus-builder-box">
                <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-dark)' }}>
                  Quick Toggle {exam.category} Subjects
                </span>
                <div className="syllabus-choices-grid">
                  {categoryChoices.map((choice) => {
                    const isSelected = subjects.some(
                      (s) => s.name.toLowerCase() === choice.name.toLowerCase()
                    );
                    return (
                      <button
                        key={choice.name}
                        type="button"
                        onClick={() => handleToggleQuickChoice(choice)}
                        className={`syllabus-choice-chip ${isSelected ? 'selected' : ''}`}
                      >
                        {isSelected && <Check size={11} />}
                        <span>{choice.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Topic Form */}
              <form onSubmit={handleAddSubject} className="syllabus-builder-box">
                <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-dark)' }}>
                  Add Custom Subject or Topic
                </span>

                <input
                  type="text"
                  required
                  placeholder="Topic name (e.g. System Design, Polity, Quant)..."
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  className="form-input"
                />

                <div className="form-row-3">
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="form-select"
                  >
                    {SYLLABUS_GROUP_OPTIONS.map((grp) => (
                      <option key={grp} value={grp}>
                        {grp}
                      </option>
                    ))}
                  </select>

                  <div style={{ position: 'relative' }}>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      placeholder="Weight"
                      value={subWeight}
                      onChange={(e) => setSubWeight(e.target.value)}
                      className="form-input"
                      style={{ paddingRight: '26px' }}
                      title="Weightage percentage"
                    />
                    <span style={{ position: 'absolute', right: '10px', top: '11px', fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>
                      %
                    </span>
                  </div>

                  <select
                    value={subStatus}
                    onChange={(e) => setSubStatus(e.target.value)}
                    className="form-select"
                  >
                    <option value="to_study">To Study</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="revision">Revision</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <Plus size={15} />
                  <span>Add Custom Topic</span>
                </button>
              </form>
            </>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="modal-sheet-footer" style={{ justifyContent: 'space-between' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Auto-saved to workspace
          </span>
          <button type="button" className="btn-primary" onClick={onClose} style={{ padding: '9px 24px' }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

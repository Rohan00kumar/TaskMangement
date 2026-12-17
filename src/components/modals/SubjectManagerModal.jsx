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
  Check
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
  const [subName, setSubName] = useState('');
  const [subCategory, setSubCategory] = useState('CS Subjects');
  const [subWeight, setSubWeight] = useState(15);
  const [subStatus, setSubStatus] = useState('to_study');
  const [selectedPresetId, setSelectedPresetId] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Always keep subjects synchronized with the currently opened exam
  useEffect(() => {
    if (isOpen && exam) {
      setSubjects(Array.isArray(exam.subjects) ? exam.subjects : []);
      setSubCategory(exam.category === 'Non Technical' ? 'GK & Static' : 'CS Subjects');
      setSelectedPresetId('');
      setStatusFilter('all');
    }
  }, [isOpen, exam]);

  if (!isOpen || !exam) return null;

  const detectedPreset = detectSyllabusPreset(exam.title || exam.category);
  const categoryChoices =
    CATEGORY_SYLLABUS_CHOICES[exam.category] || CATEGORY_SYLLABUS_CHOICES.Technical;

  const totalWeight = subjects.reduce((sum, s) => sum + (Number(s.weightage) || 0), 0);
  const completedCount = subjects.filter((s) => s.status === 'completed').length;
  const inProgressCount = subjects.filter((s) => s.status === 'in_progress').length;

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

  const handleLoadPreset = (preset) => {
    if (!preset || !preset.subjects) return;
    const mapped = preset.subjects.map((s, idx) => ({
      id: `sub-${Date.now()}-${idx}`,
      name: s.name,
      category: s.category || 'General',
      weightage: s.weightage,
      status: s.status || 'to_study'
    }));
    commitUpdate(mapped);
  };

  const handleUpdateWeight = (subId, weightVal) => {
    const val = Math.max(0, Math.min(100, Number(weightVal) || 0));
    commitUpdate(subjects.map((s) => (s.id === subId ? { ...s, weightage: val } : s)));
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

  const visibleSubjects = subjects.filter((s) =>
    statusFilter === 'all' ? true : (s.status || 'to_study') === statusFilter
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content-card modal-fixed-frame"
        style={{ maxWidth: '720px', maxHeight: '92vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-docked-top">
          <div className="modal-header">
            <div>
              <span style={{ fontSize: '10.5px', fontWeight: '800', color: 'var(--primary)', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                SYLLABUS & TOPIC MANAGER ({exam.category})
              </span>
              <h3 className="modal-title" style={{ marginTop: '2px' }}>
                {exam.title}
              </h3>
            </div>
            <button type="button" className="modal-close-btn" onClick={onClose} title="Close">
              <X size={18} />
            </button>
          </div>

          <div className="subject-minimal-summary">
            <div className="summary-chip">
              <span className="summary-chip-label">TOTAL WEIGHT</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span className={`summary-chip-value ${totalWeight === 100 ? 'balanced' : ''}`} style={totalWeight > 100 ? { color: '#FF754C' } : undefined}>
                  {totalWeight}% {totalWeight === 100 ? '(Balanced)' : totalWeight > 100 ? `(Over ${totalWeight - 100}%)` : `(${100 - totalWeight}% left)`}
                </span>
                {subjects.length > 0 && totalWeight !== 100 && (
                  <button
                    type="button"
                    onClick={handleBalance100}
                    className="btn-add-mini"
                    style={{ padding: '2px 7px', fontSize: '10px' }}
                  >
                    Balance 100%
                  </button>
                )}
              </div>
            </div>

            <div className="summary-chip">
              <span className="summary-chip-label">STATUS</span>
              <span className="summary-chip-value">
                <span style={{ color: '#20C978' }}>{completedCount} Done</span> | <span style={{ color: 'var(--primary)' }}>{inProgressCount} Active</span>
              </span>
            </div>

            <div className="summary-chip">
              <span className="summary-chip-label">TOPICS</span>
              <span className="summary-chip-value">{subjects.length} Subjects</span>
            </div>
          </div>

          <div className="open-syllabus-autobar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={15} color="var(--primary)" />
              <span style={{ fontSize: '11.5px', fontWeight: '800', color: 'var(--text-dark)' }}>
                Auto-Fill Preset or Toggle Category Choices
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              {detectedPreset && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '6px 12px', fontSize: '11px', borderRadius: '14px' }}
                  onClick={() => handleLoadPreset(detectedPreset)}
                >
                  Apply {detectedPreset.name.split(' ')[0]}
                </button>
              )}

              <select
                className="form-select"
                style={{ padding: '6px 10px', fontSize: '11px', width: 'auto', borderRadius: '14px' }}
                value={selectedPresetId}
                onChange={(e) => {
                  setSelectedPresetId(e.target.value);
                  const found = OPEN_SYLLABUS_PRESETS.find((p) => p.id === e.target.value);
                  if (found) handleLoadPreset(found);
                }}
              >
                <option value="">Load preset syllabus...</option>
                {OPEN_SYLLABUS_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Category Choices */}
          <div className="syllabus-choices-grid" style={{ maxHeight: '88px', overflowY: 'auto' }}>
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

          {/* Pinned Add Subject Form */}
          <form onSubmit={handleAddSubject} className="minimal-add-form">
            <input
              type="text"
              required
              placeholder="Custom subject or topic..."
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="form-input"
              style={{ flex: 2, minWidth: '150px' }}
            />

            <select
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="form-select"
              style={{ width: '145px' }}
            >
              {SYLLABUS_GROUP_OPTIONS.map((grp) => (
                <option key={grp} value={grp}>
                  {grp}
                </option>
              ))}
            </select>

            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', width: '76px' }}>
                <input
                  type="number"
                  min="1"
                  max="100"
                  placeholder="Weight"
                  value={subWeight}
                  onChange={(e) => setSubWeight(e.target.value)}
                  className="form-input"
                  style={{ paddingRight: '22px' }}
                  title="Weightage percentage"
                />
                <span style={{ position: 'absolute', right: '8px', top: '10px', fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>
                  %
                </span>
              </div>

              <select
                value={subStatus}
                onChange={(e) => setSubStatus(e.target.value)}
                className="form-select"
                style={{ width: '110px' }}
              >
                <option value="to_study">To Study</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="revision">Revision</option>
              </select>

              <button type="submit" className="btn-primary" style={{ padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap' }}>
                <Plus size={14} />
                <span>Add Topic</span>
              </button>
            </div>
          </form>
        </div>

        {/* Scrollable Subjects Area */}
        <div className="modal-scroll-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 2px', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Topics ({visibleSubjects.length} of {subjects.length})
            </span>

            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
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
                  style={{ padding: '3px 8px', fontSize: '10px' }}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {visibleSubjects.map((s) => {
            const statusConfig = {
              to_study: { label: 'To Study', icon: Circle, color: 'var(--text-muted)', bg: 'var(--bg-card-subtle)' },
              in_progress: { label: 'In Progress', icon: Clock, color: 'var(--primary)', bg: 'var(--pill-purple-bg)' },
              completed: { label: 'Completed', icon: CheckCircle2, color: '#20C978', bg: 'var(--pill-green-bg)' },
              revision: { label: 'In Revision', icon: RotateCw, color: '#FF754C', bg: 'var(--pill-coral-bg)' }
            };
            const currentStatus = statusConfig[s.status] || statusConfig.to_study;
            const StatusIcon = currentStatus.icon;

            return (
              <div key={s.id} className="minimal-subject-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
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

                  <span className="minimal-subject-name" title={s.name}>
                    {s.name}
                  </span>
                  {s.category && (
                    <span className="minimal-topic-chip" style={{ fontSize: '9.5px' }}>
                      {s.category}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={s.weightage}
                      onChange={(e) => handleUpdateWeight(s.id, e.target.value)}
                      className="form-input"
                      style={{ width: '56px', padding: '4px 6px', fontSize: '11px', textAlign: 'center' }}
                      title="Edit weightage %"
                    />
                    <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>%</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteSubject(s.id)}
                    className="minimal-del-btn"
                    title="Remove Subject"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}

          {subjects.length === 0 && (
            <div className="minimal-empty-state">
              <BookOpen size={30} color="var(--text-muted)" />
              <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
                No topics added yet. Toggle subject choices above or add a custom topic.
              </p>
            </div>
          )}
        </div>

        <div className="modal-docked-footer">
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Saved automatically to local workspace
          </span>
          <button type="button" className="btn-primary" onClick={onClose} style={{ padding: '8px 24px' }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

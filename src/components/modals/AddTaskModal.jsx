import React, { useState, useEffect } from 'react';
import {
  X,
  GraduationCap,
  BookOpen,
  Clock,
  Sparkles,
  Plus,
  Check,
  Trash2,
  Calendar,
  SlidersHorizontal,
  Layers
} from 'lucide-react';
import {
  EXAM_CATEGORIES,
  CATEGORY_SYLLABUS_CHOICES,
  SYLLABUS_GROUP_OPTIONS,
  OPEN_SYLLABUS_PRESETS
} from '../../services/syllabusCatalog';
import { getRelativeDate, parseLocalDate } from '../../utils/dateUtils';
import { getSafeHttpUrl } from '../../utils/urlUtils';
import { MotionModal } from '../ui/MotionPrimitives';

export default function AddTaskModal({
  isOpen,
  onClose,
  initialCategory = 'exam',
  editingExam = null,
  onAddExam,
  onUpdateExam,
  onAddCourse,
  onAddTimelineEvent
}) {
  const [tab, setTab] = useState(initialCategory);
  const [examStep, setExamStep] = useState('basics'); // 'basics' | 'pattern' | 'syllabus'
  const [validationMsg, setValidationMsg] = useState('');

  // Exam state
  const [examTitle, setExamTitle] = useState('');
  const [examOrg, setExamOrg] = useState('');
  const [examCategory, setExamCategory] = useState('Technical');
  const [regStart, setRegStart] = useState(getRelativeDate(0));
  const [regEnd, setRegEnd] = useState(getRelativeDate(20));
  const [examDate, setExamDate] = useState(getRelativeDate(60));
  const [examTotalMarks, setExamTotalMarks] = useState('100');
  const [cutoffMarks, setCutoffMarks] = useState('60');
  const [targetMarks, setTargetMarks] = useState('80');
  const [examMode, setExamMode] = useState('Online CBT');
  const [duration, setDuration] = useState('180 Mins');
  const [totalQuestions, setTotalQuestions] = useState('100 Questions');
  const [negativeMarking, setNegativeMarking] = useState('-0.33 per wrong');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [examSubjects, setExamSubjects] = useState([]);
  const [registrationCompleted, setRegistrationCompleted] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState('');

  // Custom subject inline builder inside Exam modal
  const [customSubName, setCustomSubName] = useState('');
  const [customSubGroup, setCustomSubGroup] = useState('CS Subjects');
  const [customSubQuestions, setCustomSubQuestions] = useState('10');
  const [customSubMarks, setCustomSubMarks] = useState('20');

  // Course / Study Resource state
  const [courseTitle, setCourseTitle] = useState('');
  const [coursePlatform, setCoursePlatform] = useState('AI Engineer Roadmap 2026');
  const [courseInstructor, setCourseInstructor] = useState('');
  const [courseCategory, setCourseCategory] = useState('AI & ML');
  const [courseResourceType, setCourseResourceType] = useState('Study Notes');
  const [courseStatus, setCourseStatus] = useState('in_progress');
  const [courseCertUrl, setCourseCertUrl] = useState('');
  const [courseNotes, setCourseNotes] = useState('');

  // Milestone Event state
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('10:00 AM');
  const [eventTag, setEventTag] = useState('Study');
  const [eventAccent, setEventAccent] = useState('blue');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    setValidationMsg('');
    setSelectedPresetId('');
    setExamStep('basics');

    if (editingExam) {
      setTab('exam');
      setExamTitle(editingExam.title || '');
      setExamOrg(editingExam.organization || '');
      setExamCategory(editingExam.category || 'Technical');
      setRegStart(editingExam.registrationStart || editingExam.regStart || '');
      setRegEnd(editingExam.registrationEnd || editingExam.regEnd || '');
      setExamDate(editingExam.examDate || '');
      setExamTotalMarks(String(editingExam.totalMarks ?? 100));
      setCutoffMarks(String(editingExam.cutoffMarks ?? 60));
      setTargetMarks(String(editingExam.targetMarks ?? 80));
      setExamMode(editingExam.examPattern?.mode || 'Online CBT');
      setDuration(editingExam.examPattern?.duration || '180 Mins');
      setTotalQuestions(editingExam.examPattern?.totalQuestions || '100 Questions');
      setNegativeMarking(editingExam.examPattern?.negativeMarking || '-0.33 per wrong');
      setWebsiteUrl(editingExam.websiteUrl || '');
      setYoutubeUrl(editingExam.youtubeUrl || '');
      setRegistrationCompleted(Boolean(editingExam.registrationCompleted));
      setExamSubjects(Array.isArray(editingExam.subjects) ? editingExam.subjects : []);
    } else {
      setTab(initialCategory === 'course' || initialCategory === 'event' ? initialCategory : 'exam');
      setExamTitle('');
      setExamOrg('');
      setExamCategory('Technical');
      setRegStart(getRelativeDate(0));
      setRegEnd(getRelativeDate(20));
      setExamDate(getRelativeDate(60));
      setExamTotalMarks('100');
      setCutoffMarks('60');
      setTargetMarks('80');
      setExamMode('Online CBT');
      setDuration('180 Mins');
      setTotalQuestions('100 Questions');
      setNegativeMarking('-0.33 per wrong');
      setWebsiteUrl('');
      setYoutubeUrl('');
      setRegistrationCompleted(false);
      setExamSubjects([]);
      setCustomSubName('');
      setCustomSubGroup('CS Subjects');
      setCustomSubQuestions('10');
      setCustomSubMarks('20');

      setCourseTitle('');
      setCoursePlatform('AI Engineer Roadmap 2026');
      setCourseInstructor('');
      setCourseCategory('AI & ML');
      setCourseResourceType('Study Notes');
      setCourseStatus('in_progress');
      setCourseCertUrl('');
      setCourseNotes('');

      setEventTitle('');
      setEventDate('');
      setEventTime('10:00 AM');
      setEventTag('Study');
      setEventAccent('blue');
    }
  }, [isOpen, initialCategory, editingExam]);

  useEffect(() => {
    if (examCategory === 'Non Technical') {
      setCustomSubGroup('GK & Static');
    } else {
      setCustomSubGroup('CS Subjects');
    }
  }, [examCategory]);

  const availableChoices = CATEGORY_SYLLABUS_CHOICES[examCategory] || CATEGORY_SYLLABUS_CHOICES.Technical;

  const handleToggleChoice = (choice) => {
    const exists = examSubjects.some(
      (s) => s.name.toLowerCase() === choice.name.toLowerCase()
    );
    if (exists) {
      setExamSubjects((prev) =>
        prev.filter((s) => s.name.toLowerCase() !== choice.name.toLowerCase())
      );
    } else {
      setExamSubjects((prev) => [
        ...prev,
        {
          id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: choice.name,
          category: choice.category,
          questions: choice.defaultQuestions || 10,
          marks: choice.defaultMarks || 15,
          status: 'to_study'
        }
      ]);
    }
  };

  const handleAddCustomSubject = () => {
    if (!customSubName.trim()) return;
    setExamSubjects((prev) => [
      ...prev,
      {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: customSubName.trim(),
        category: customSubGroup,
        questions: Math.max(0, Number(customSubQuestions) || 0),
        marks: Math.max(0, Number(customSubMarks) || 0),
        status: 'to_study'
      }
    ]);
    setCustomSubName('');
  };

  const handleUpdateSubjectField = (id, field, value) => {
    setExamSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        if (value === '') return { ...s, [field]: '' };
        const n = Math.max(0, Number(value) || 0);
        return { ...s, [field]: n };
      })
    );
  };

  const handleRemoveSubject = (id) => {
    setExamSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  const handleApplyPreset = (preset) => {
    if (!preset) return;
    setExamTitle(preset.name);
    setExamOrg(preset.organization || '');
    setExamCategory(preset.category || 'Technical');
    setExamTotalMarks(String(preset.totalMarks || 100));
    setCutoffMarks(String(preset.cutoffMarks || 60));
    setTargetMarks(String(preset.targetMarks || 80));
    if (preset.examPattern) {
      setExamMode(preset.examPattern.mode || 'Online CBT');
      setDuration(preset.examPattern.duration || '180 Mins');
      setTotalQuestions(preset.examPattern.totalQuestions || '100 Questions');
      setNegativeMarking(preset.examPattern.negativeMarking || '-0.33 per wrong');
    }
    if (Array.isArray(preset.subjects)) {
      setExamSubjects(
        preset.subjects.map((s, idx) => ({
          id: `sub-${Date.now()}-${idx}`,
          name: s.name,
          category: s.category || 'CS Subjects',
          questions: s.questions ?? 10,
          marks: s.marks ?? 10,
          status: s.status || 'to_study'
        }))
      );
    }
  };

  const totalSyllabusQuestions = examSubjects.reduce((sum, s) => sum + (Number(s.questions) || 0), 0);
  const totalSyllabusMarks = examSubjects.reduce((sum, s) => sum + (Number(s.marks) || 0), 0);

  const examConstraints = [];
  const parsedRegStart = parseLocalDate(regStart);
  const parsedRegEnd = parseLocalDate(regEnd);
  const parsedExamDate = parseLocalDate(examDate);

  if (parsedRegStart && parsedRegEnd && parsedRegEnd < parsedRegStart) {
    examConstraints.push('Registration end date cannot be earlier than start date.');
  }
  if (parsedRegEnd && parsedExamDate && parsedExamDate < parsedRegEnd) {
    examConstraints.push('Exam date should be on or after the registration closing date.');
  }
  const totalNum = examTotalMarks === '' ? NaN : Number(examTotalMarks);
  const cutoffNum = cutoffMarks === '' ? 0 : Number(cutoffMarks);
  const targetNum = targetMarks === '' ? 0 : Number(targetMarks);
  if (!Number.isFinite(totalNum) || totalNum <= 0) {
    examConstraints.push('Total marks must be greater than 0.');
  }
  if (Number.isFinite(totalNum) && totalNum > 0 && cutoffNum > totalNum) {
    examConstraints.push('Cutoff marks cannot exceed Total marks.');
  }
  if (Number.isFinite(totalNum) && totalNum > 0 && targetNum > totalNum) {
    examConstraints.push('Target score cannot exceed Total marks.');
  }
  if (targetNum > 0 && cutoffNum > 0 && targetNum < cutoffNum) {
    examConstraints.push('Target score is lower than qualifying cutoff.');
  }
  if (Number.isFinite(totalNum) && totalNum > 0 && totalSyllabusMarks > totalNum) {
    examConstraints.push(`Subject marks (${totalSyllabusMarks}) exceed exam Total Marks (${totalNum}).`);
  }

  const hasHardDateError = Boolean(parsedRegStart && parsedRegEnd && parsedRegEnd < parsedRegStart);

  const handleSave = (e) => {
    if (e) e.preventDefault();
    setValidationMsg('');

    if (tab === 'exam') {
      if (!examTitle.trim()) {
        setExamStep('basics');
        setValidationMsg('Please enter an exam name before saving.');
        return;
      }
      if (hasHardDateError) {
        setExamStep('basics');
        setValidationMsg('Fix the registration date order before saving.');
        return;
      }
      const cleanWebsite = getSafeHttpUrl(websiteUrl);
      if (websiteUrl.trim() && !cleanWebsite) {
        setExamStep('basics');
        setValidationMsg('Official Portal URL must start with http:// or https://.');
        return;
      }
      const cleanYoutube = getSafeHttpUrl(youtubeUrl);
      if (youtubeUrl.trim() && !cleanYoutube) {
        setExamStep('basics');
        setValidationMsg('Strategy / Video URL must start with http:// or https://.');
        return;
      }
      if (!Number.isFinite(totalNum) || totalNum <= 0) {
        setExamStep('pattern');
        setValidationMsg('Total marks must be greater than 0.');
        return;
      }
      if (cutoffNum < 0 || targetNum < 0 || cutoffNum > totalNum || targetNum > totalNum) {
        setExamStep('pattern');
        setValidationMsg('Cutoff and Target marks must be between 0 and Total marks.');
        return;
      }

      const cleanSubjects = examSubjects.map((s) => ({
        ...s,
        questions: Math.max(0, Number(s.questions) || 0),
        marks: Math.max(0, Number(s.marks) || 0)
      }));

      const payload = {
        id: editingExam ? editingExam.id : `exam-${Date.now()}`,
        title: examTitle.trim(),
        organization: examOrg.trim() || examCategory,
        category: examCategory,
        examType: `${examCategory} Examination`,
        registrationStart: regStart,
        registrationEnd: regEnd,
        examDate,
        totalMarks: totalNum,
        cutoffMarks: cutoffNum,
        targetMarks: targetNum,
        examPattern: {
          mode: examMode,
          duration,
          totalQuestions,
          negativeMarking
        },
        registrationCompleted,
        status: registrationCompleted ? 'in_preparation' : 'registering',
        websiteUrl: cleanWebsite,
        youtubeUrl: cleanYoutube,
        subjects: cleanSubjects
      };

      if (editingExam && onUpdateExam) {
        onUpdateExam(payload);
      } else if (onAddExam) {
        onAddExam(payload);
      }
    } else if (tab === 'course') {
      if (!courseTitle.trim()) {
        setValidationMsg('Please enter a course or study resource title.');
        return;
      }
      const cleanCertUrl = getSafeHttpUrl(courseCertUrl);
      if (courseCertUrl.trim() && !cleanCertUrl) {
        setValidationMsg('Resource URL must start with http:// or https://.');
        return;
      }
      if (onAddCourse) {
        onAddCourse({
          id: `res-${Date.now()}`,
          title: courseTitle.trim(),
          platform: coursePlatform.trim() || 'Personal Notes',
          instructor: courseInstructor.trim(),
          category: courseCategory,
          resourceType: courseResourceType,
          status: courseStatus,
          certificateUrl: cleanCertUrl,
          keyLearnings: courseNotes.trim()
        });
      }
    } else if (tab === 'event') {
      if (!eventTitle.trim()) {
        setValidationMsg('Please enter a milestone title.');
        return;
      }
      if (onAddTimelineEvent) {
        onAddTimelineEvent({
          id: `ev-${Date.now()}`,
          title: eventTitle.trim(),
          date: eventDate,
          time: eventTime,
          tag: eventTag.trim() || 'Focus',
          accent: eventAccent,
          completed: false
        });
      }
    }

    onClose();
  };

  return (
    <MotionModal
      isOpen={isOpen}
      onClose={onClose}
      shellClassName="modal-content-card modal-sheet-shell"
      maxWidth="720px"
      labelledBy="add-task-modal-title"
    >
        {/* Sticky Header */}
        <div className="modal-sheet-header">
          <div className="modal-header">
            <h3 id="add-task-modal-title" className="modal-title">
              {editingExam ? 'Edit Exam & Syllabus' : 'Add to Workspace'}
            </h3>
            <button type="button" className="modal-close-btn" onClick={onClose} title="Close" aria-label="Close modal">
              <X size={18} />
            </button>
          </div>

          {!editingExam && (
            <div className="modal-sub-tabs cols-3">
              {[
                { id: 'exam', label: 'Exam', icon: GraduationCap },
                { id: 'course', label: 'Course', icon: BookOpen },
                { id: 'event', label: 'Milestone', icon: Clock }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`modal-sub-tab-btn ${tab === item.id ? 'active' : ''}`}
                    onClick={() => {
                      setTab(item.id);
                      setValidationMsg('');
                    }}
                  >
                    <Icon size={14} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'exam' && (
            <div className="modal-sub-tabs cols-3">
              <button
                type="button"
                className={`modal-sub-tab-btn ${examStep === 'basics' ? 'active' : ''}`}
                onClick={() => setExamStep('basics')}
              >
                <Calendar size={13} />
                <span>Details & Dates</span>
              </button>
              <button
                type="button"
                className={`modal-sub-tab-btn ${examStep === 'pattern' ? 'active' : ''}`}
                onClick={() => setExamStep('pattern')}
              >
                <SlidersHorizontal size={13} />
                <span>Marks & Pattern</span>
              </button>
              <button
                type="button"
                className={`modal-sub-tab-btn ${examStep === 'syllabus' ? 'active' : ''}`}
                onClick={() => setExamStep('syllabus')}
              >
                <Layers size={13} />
                <span>Syllabus ({examSubjects.length})</span>
              </button>
            </div>
          )}
        </div>

        {/* Single Clean Scroll Body (Zero Nested Scrollbars) */}
        <form id="add-workspace-form" noValidate onSubmit={handleSave} className="modal-sheet-body">
          {validationMsg && (
            <div className="constraint-warning-box">
              <span className="constraint-warning-item">{validationMsg}</span>
            </div>
          )}

          {tab === 'exam' && examStep === 'basics' && (
            <>
              <div className="open-syllabus-autobar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={15} color="var(--primary)" />
                  <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-dark)' }}>
                    Quick Fill Official Exam Preset
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', width: '100%' }}>
                  <select
                    className="form-select"
                    style={{ padding: '7px 10px', fontSize: '12px', flex: 1, minWidth: '170px' }}
                    value={selectedPresetId}
                    onChange={(e) => {
                      setSelectedPresetId(e.target.value);
                      const found = OPEN_SYLLABUS_PRESETS.find((p) => p.id === e.target.value);
                      if (found) handleApplyPreset(found);
                    }}
                  >
                    <option value="">Select preset template...</option>
                    {OPEN_SYLLABUS_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Exam Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. GATE CS, UPSC CAPF, BARC, AAI ATC"
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    value={examCategory}
                    onChange={(e) => setExamCategory(e.target.value)}
                    className="form-select"
                  >
                    {EXAM_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Organization / Body</label>
                  <input
                    type="text"
                    placeholder="e.g. UPSC, NTA, BARC, BHEL"
                    value={examOrg}
                    onChange={(e) => setExamOrg(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Registration Status</label>
                  <select
                    value={registrationCompleted ? 'completed' : 'pending'}
                    onChange={(e) => setRegistrationCompleted(e.target.value === 'completed')}
                    className="form-select"
                  >
                    <option value="pending">Pending / Open to Apply</option>
                    <option value="completed">Registration Completed</option>
                  </select>
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label className="form-label">Registration Start</label>
                  <input
                    type="date"
                    value={regStart}
                    onChange={(e) => setRegStart(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Registration End</label>
                  <input
                    type="date"
                    value={regEnd}
                    onChange={(e) => setRegEnd(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Exam Date</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-2" style={{ marginBottom: 0 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Official Portal URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Strategy / Video URL</label>
                  <input
                    type="url"
                    placeholder="https://youtube.com/..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>
            </>
          )}

          {tab === 'exam' && examStep === 'pattern' && (
            <>
              <div className="form-row-3">
                <div className="form-group">
                  <label className="form-label">Total Marks</label>
                  <input
                    type="number"
                    value={examTotalMarks}
                    onChange={(e) => setExamTotalMarks(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Cutoff Marks</label>
                  <input
                    type="number"
                    step="0.5"
                    value={cutoffMarks}
                    onChange={(e) => setCutoffMarks(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Target Score</label>
                  <input
                    type="number"
                    step="0.5"
                    value={targetMarks}
                    onChange={(e) => setTargetMarks(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Mode & Duration</label>
                  <div className="form-split-2">
                    <input
                      type="text"
                      placeholder="Mode (CBT)"
                      value={examMode}
                      onChange={(e) => setExamMode(e.target.value)}
                      className="form-input"
                    />
                    <input
                      type="text"
                      placeholder="Duration"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Questions & Negative Marking</label>
                  <div className="form-split-2">
                    <input
                      type="text"
                      placeholder="Total Qs"
                      value={totalQuestions}
                      onChange={(e) => setTotalQuestions(e.target.value)}
                      className="form-input"
                    />
                    <input
                      type="text"
                      placeholder="Negative"
                      value={negativeMarking}
                      onChange={(e) => setNegativeMarking(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'exam' && examStep === 'syllabus' && (
            <div className="syllabus-builder-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: '800', color: 'var(--text-dark)' }}>
                  Subjects for {examCategory} ({examSubjects.length} Selected)
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: '700',
                      color: totalSyllabusMarks > (Number(examTotalMarks) || 0) ? 'var(--amber)' : 'var(--primary)'
                    }}
                  >
                    {totalSyllabusQuestions} Qs &bull; {totalSyllabusMarks} / {examTotalMarks || 100} Marks
                  </span>
                </div>
              </div>

              <div className="syllabus-choices-grid">
                {availableChoices.map((choice) => {
                  const isSelected = examSubjects.some(
                    (s) => s.name.toLowerCase() === choice.name.toLowerCase()
                  );
                  return (
                    <button
                      key={choice.name}
                      type="button"
                      onClick={() => handleToggleChoice(choice)}
                      className={`syllabus-choice-chip ${isSelected ? 'selected' : ''}`}
                    >
                      {isSelected && <Check size={12} />}
                      <span>{choice.name}</span>
                      <span className="choice-cat-badge">{choice.category}</span>
                    </button>
                  );
                })}
              </div>

              <div className="custom-subject-row">
                <input
                  type="text"
                  placeholder="Custom topic (e.g. Polity, Cloud, ML)..."
                  value={customSubName}
                  onChange={(e) => setCustomSubName(e.target.value)}
                  className="form-input"
                  style={{ flex: 2, minWidth: '150px' }}
                />
                <select
                  value={customSubGroup}
                  onChange={(e) => setCustomSubGroup(e.target.value)}
                  className="form-select"
                  style={{ flex: 1, minWidth: '120px' }}
                >
                  {SYLLABUS_GROUP_OPTIONS.map((grp) => (
                    <option key={grp} value={grp}>
                      {grp}
                    </option>
                  ))}
                </select>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="number"
                    min="0"
                    placeholder="Qs"
                    value={customSubQuestions}
                    onChange={(e) => setCustomSubQuestions(e.target.value)}
                    className="form-input"
                    style={{ width: '66px' }}
                    title="Number of Questions"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Marks"
                    value={customSubMarks}
                    onChange={(e) => setCustomSubMarks(e.target.value)}
                    className="form-input"
                    style={{ width: '72px' }}
                    title="Total Marks"
                  />
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleAddCustomSubject}
                    style={{ padding: '9px 14px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Plus size={14} />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {examSubjects.length > 0 && (
                <div className="selected-subjects-list">
                  {examSubjects.map((s) => (
                    <div key={s.id} className="selected-subject-item">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '140px' }}>
                        <span className="minimal-topic-chip" style={{ fontSize: '10px', flexShrink: 0 }}>
                          {s.category || 'General'}
                        </span>
                        <span style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--text-dark)', wordBreak: 'break-word' }}>
                          {s.name}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <input
                          type="number"
                          min="0"
                          value={s.questions}
                          onChange={(e) => handleUpdateSubjectField(s.id, 'questions', e.target.value)}
                          className="form-input"
                          style={{ width: '58px', padding: '5px 6px', fontSize: '12px', textAlign: 'center' }}
                          title="Questions"
                        />
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>Qs</span>
                        <input
                          type="number"
                          min="0"
                          value={s.marks}
                          onChange={(e) => handleUpdateSubjectField(s.id, 'marks', e.target.value)}
                          className="form-input"
                          style={{ width: '58px', padding: '5px 6px', fontSize: '12px', textAlign: 'center' }}
                          title="Marks"
                        />
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>M</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSubject(s.id)}
                          className="minimal-del-btn"
                          title="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'exam' && examConstraints.length > 0 && (
            <div className="constraint-warning-box">
              {examConstraints.map((msg, i) => (
                <span key={i} className="constraint-warning-item">{msg}</span>
              ))}
            </div>
          )}

          {tab === 'course' && (
            <>
              <div className="form-group">
                <label className="form-label">Resource / Course / Note Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hybrid RAG Chunking Notes, MCP Server Architecture, Rust Lifetimes..."
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Track / Category</label>
                  <select
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value)}
                    className="form-select"
                  >
                    <option value="Programming Languages">Programming Languages</option>
                    <option value="System Design">System Design</option>
                    <option value="AI & ML">AI & ML</option>
                    <option value="RAG">RAG</option>
                    <option value="MCP & Agentic AI">MCP & Agentic AI</option>
                    <option value="Notes & Material">Notes & Material</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Resource Type</label>
                  <select
                    value={courseResourceType}
                    onChange={(e) => setCourseResourceType(e.target.value)}
                    className="form-select"
                  >
                    <option value="Study Notes">Study Notes</option>
                    <option value="Roadmap Module">Roadmap Module</option>
                    <option value="GitHub Repo">GitHub Repo</option>
                    <option value="Course">Course</option>
                    <option value="Reference Material">Reference Material</option>
                  </select>
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label className="form-label">Source / Platform</label>
                  <input
                    type="text"
                    placeholder="e.g. GitHub, CampusX, Docs"
                    value={coursePlatform}
                    onChange={(e) => setCoursePlatform(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Author / Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Personal, CampusX"
                    value={courseInstructor}
                    onChange={(e) => setCourseInstructor(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    value={courseStatus}
                    onChange={(e) => setCourseStatus(e.target.value)}
                    className="form-select"
                  >
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Resource / GitHub / Roadmap URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={courseCertUrl}
                  onChange={(e) => setCourseCertUrl(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Notes & Key Concepts</label>
                <textarea
                  rows={3}
                  placeholder="Write concise notes, architecture formulas, or revision takeaways..."
                  value={courseNotes}
                  onChange={(e) => setCourseNotes(e.target.value)}
                  className="form-input"
                  style={{ resize: 'vertical' }}
                />
              </div>
            </>
          )}

          {tab === 'event' && (
            <>
              <div className="form-group">
                <label className="form-label">Milestone Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DSA Graph Revision, Quant Mock Test..."
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Date (Optional — blank = Daily)</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Time Slot</label>
                  <input
                    type="text"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Tag</label>
                  <input
                    type="text"
                    value={eventTag}
                    onChange={(e) => setEventTag(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Accent</label>
                  <select
                    value={eventAccent}
                    onChange={(e) => setEventAccent(e.target.value)}
                    className="form-select"
                  >
                    <option value="blue">Indigo</option>
                    <option value="coral">Amber</option>
                    <option value="cyan">Sky</option>
                    <option value="green">Sage</option>
                  </select>
                </div>
              </div>
            </>
          )}
        </form>

        {/* Sticky Footer */}
        <div className="modal-sheet-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="add-workspace-form"
            className="btn-primary"
            disabled={tab === 'exam' && hasHardDateError}
            style={tab === 'exam' && hasHardDateError ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
          >
            {editingExam ? 'Save Changes' : 'Save Item'}
          </button>
        </div>
    </MotionModal>
  );
}

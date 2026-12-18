import React, { useState, useEffect, useRef } from 'react';
import { Download, Upload, RotateCcw, Check, Sun, Moon, AlertCircle, Sparkles } from 'lucide-react';

export default function SettingsView({
  user,
  theme = 'light',
  onToggleTheme,
  onUpdateUser,
  onResetData,
  onExportData,
  onImportData
}) {
  const [name, setName] = useState(user?.name || 'Workspace');
  const [role, setRole] = useState(user?.role || 'Exam & Course Tracker');
  const [brand, setBrand] = useState(user?.brandName || 'PathFlow');
  const [savedMsg, setSavedMsg] = useState(false);
  const [importStatus, setImportStatus] = useState({ text: '', isError: false });
  const [pendingAction, setPendingAction] = useState(null); // null | 'clear' | 'demo'
  const importInputRef = useRef(null);

  // Sync local form fields whenever workspace user changes (e.g. after import or reset)
  useEffect(() => {
    setName(user?.name || 'Workspace');
    setRole(user?.role || 'Exam & Course Tracker');
    setBrand(user?.brandName || 'PathFlow');
  }, [user?.name, user?.role, user?.brandName]);

  const showImportFeedback = (text, isError = false) => {
    setImportStatus({ text, isError });
    setTimeout(() => {
      setImportStatus((prev) => (prev.text === text ? { text: '', isError: false } : prev));
    }, 3500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onUpdateUser) {
      onUpdateUser({
        name: name.trim() || 'Workspace',
        role: role.trim() || 'Exam & Course Tracker',
        brandName: brand.trim() || 'PathFlow'
      });
    }
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (onImportData) {
          onImportData(parsed);
          showImportFeedback('Backup restored successfully', false);
        }
      } catch (err) {
        showImportFeedback(err?.message || 'Invalid JSON backup file', true);
      }
    };
    reader.onerror = () => {
      showImportFeedback('Could not read the selected file', true);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div className="view-header">
        <div className="view-title-wrap">
          <h2 className="view-main-title">Settings</h2>
        </div>
      </div>

      {/* Appearance Theme Selector */}
      <div className="card-panel" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '16px', color: 'var(--text-dark)' }}>
          Appearance Theme
        </h3>

        <div className="form-row-2">
          <button
            type="button"
            className={`theme-card-option ${theme === 'light' ? 'active' : ''}`}
            onClick={() => theme === 'dark' && onToggleTheme && onToggleTheme()}
          >
            <div className="theme-card-preview light">
              <div className="preview-bar" />
              <div className="preview-boxes">
                <span /><span /><span />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sun size={16} color="var(--amber)" />
                <span style={{ fontSize: '13px', fontWeight: '700' }}>Light Theme</span>
              </div>
              {theme === 'light' && <Check size={16} color="var(--primary)" />}
            </div>
          </button>

          <button
            type="button"
            className={`theme-card-option ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => theme === 'light' && onToggleTheme && onToggleTheme()}
          >
            <div className="theme-card-preview dark">
              <div className="preview-bar" />
              <div className="preview-boxes">
                <span /><span /><span />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Moon size={16} color="var(--primary)" />
                <span style={{ fontSize: '13px', fontWeight: '700' }}>Dark Theme</span>
              </div>
              {theme === 'dark' && <Check size={16} color="var(--primary)" />}
            </div>
          </button>
        </div>
      </div>

      {/* Profile Card */}
      <div className="card-panel" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '16px', color: 'var(--text-dark)' }}>
          Workspace Identity
        </h3>

        <form onSubmit={handleSubmit}>
          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label" htmlFor="settings-name">Display Name</label>
              <input
                id="settings-name"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="settings-role">Subtitle</label>
              <input
                id="settings-role"
                type="text"
                className="form-input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="settings-brand">App Title</label>
            <input
              id="settings-brand"
              type="text"
              className="form-input"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
            {savedMsg && (
              <span style={{ fontSize: '12px', color: 'var(--sage)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '700' }}>
                <Check size={14} /> Saved
              </span>
            )}
            <button type="submit" className="btn-primary">
              Save Identity
            </button>
          </div>
        </form>
      </div>

      {/* Backup & Restore */}
      <div className="card-panel">
        <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '8px', color: 'var(--text-dark)' }}>
          Backup & Workspace Data
        </h3>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Exports include exams, courses, milestones, and repo study notes. GitHub Personal Access Tokens are automatically excluded for security.
        </p>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            onClick={onExportData}
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Download size={14} />
            <span>Export Backup (.json)</span>
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Upload size={14} />
            <span>Import Backup (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => setPendingAction('demo')}
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Sparkles size={14} color="var(--primary)" />
            <span>Restore Demo Seed</span>
          </button>

          <button
            type="button"
            onClick={() => setPendingAction('clear')}
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--danger)' }}
          >
            <RotateCcw size={14} />
            <span>Clear All Data</span>
          </button>
        </div>

        {pendingAction && (
          <div className="constraint-warning-box" style={{ marginTop: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <span className="constraint-warning-item">
              {pendingAction === 'clear'
                ? 'Remove all exams, courses, milestones, repo notes, and GitHub settings? This leaves an empty workspace.'
                : 'Reset all workspace data back to the default demo dataset?'}
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '6px 12px', fontSize: '12px' }}
                onClick={() => setPendingAction(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{
                  padding: '6px 12px',
                  fontSize: '12px',
                  background: pendingAction === 'clear' ? 'var(--danger)' : 'var(--primary)'
                }}
                onClick={() => {
                  const restoreDemo = pendingAction === 'demo';
                  setPendingAction(null);
                  if (onResetData) onResetData(restoreDemo);
                  showImportFeedback(
                    restoreDemo ? 'Demo workspace restored' : 'Workspace cleared',
                    false
                  );
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        )}

        {importStatus.text && (
          <div
            style={{
              marginTop: '12px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              color: importStatus.isError ? 'var(--danger)' : 'var(--sage)',
              fontWeight: '700'
            }}
          >
            {importStatus.isError ? <AlertCircle size={14} /> : <Check size={14} />}
            <span>{importStatus.text}</span>
          </div>
        )}
      </div>
    </div>
  );
}

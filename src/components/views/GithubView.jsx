import React, { useState, useEffect, useMemo } from 'react';
import {
  Folder,
  FolderOpen,
  FileCode2,
  FileText,
  Search,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  KeyRound,
  ChevronRight,
  ChevronDown,
  GitBranch,
  Star,
  Users,
  BookMarked,
  LogOut,
  AlertCircle,
  Lock,
  Globe,
  BookmarkPlus
} from 'lucide-react';
import {
  fetchGithubProfile,
  fetchGithubRepos,
  fetchRepoTree,
  fetchGithubFile,
  clearGithubCache
} from '../../services/githubService';

function GithubMark({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

// Build nested tree structure from GitHub flat recursive tree array
function buildNestedTree(flatItems) {
  const root = { name: '', path: '', type: 'tree', children: {} };

  for (const item of flatItems) {
    const parts = item.path.split('/');
    let curr = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isLast = i === parts.length - 1;
      if (!curr.children[part]) {
        curr.children[part] = {
          name: part,
          path: parts.slice(0, i + 1).join('/'),
          type: isLast ? item.type : 'tree',
          size: item.size || 0,
          children: {}
        };
      }
      curr = curr.children[part];
    }
  }

  function sortNodes(nodeMap) {
    return Object.values(nodeMap)
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === 'tree' ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .map((n) => ({
        ...n,
        childrenList: sortNodes(n.children)
      }));
  }

  return sortNodes(root.children);
}

function FileTreeNode({ node, depth, expandedDirs, onToggleDir, activeFilePath, onSelectFile }) {
  const isDir = node.type === 'tree';
  const isExpanded = Boolean(expandedDirs[node.path]);
  const isSelected = activeFilePath === node.path;

  return (
    <div>
      <button
        type="button"
        onClick={() => (isDir ? onToggleDir(node.path) : onSelectFile(node.path))}
        className={`gh-tree-row ${isSelected ? 'active' : ''}`}
        style={{ paddingLeft: `${10 + depth * 14}px` }}
        title={node.path}
      >
        {isDir ? (
          <>
            {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            {isExpanded ? <FolderOpen size={14} color="var(--primary)" /> : <Folder size={14} color="var(--primary)" />}
          </>
        ) : (
          <>
            <span style={{ width: '13px', display: 'inline-block' }} />
            <FileCode2 size={14} color={isSelected ? '#FFFFFF' : 'var(--text-muted)'} />
          </>
        )}
        <span className="gh-tree-name">{node.name}</span>
      </button>

      {isDir && isExpanded && node.childrenList?.length > 0 && (
        <div>
          {node.childrenList.map((child) => (
            <FileTreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              expandedDirs={expandedDirs}
              onToggleDir={onToggleDir}
              activeFilePath={activeFilePath}
              onSelectFile={onSelectFile}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function GithubView({
  githubConfig,
  onSaveGithubConfig,
  onDisconnectGithub,
  onBookmarkRepo,
  globalSearch = ''
}) {
  const [usernameInput, setUsernameInput] = useState(githubConfig?.username || 'Rohan00kumar');
  const [tokenInput, setTokenInput] = useState(githubConfig?.token || '');
  const [showTokenField, setShowTokenField] = useState(false);

  const [profile, setProfile] = useState(githubConfig?.profile || null);
  const [repos, setRepos] = useState([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [repoSearch, setRepoSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [visibilityFilter, setVisibilityFilter] = useState('all'); // 'all' | 'public' | 'private'
  const [bookmarkedRepoId, setBookmarkedRepoId] = useState(null);

  // Active Repository & Code Reader State
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [treeItems, setTreeItems] = useState([]);
  const [fileSearch, setFileSearch] = useState('');
  const [expandedDirs, setExpandedDirs] = useState({});
  const [isLoadingTree, setIsLoadingTree] = useState(false);

  const [activeFile, setActiveFile] = useState(null);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Sync saved GitHub connection on mount
  useEffect(() => {
    if (githubConfig?.username) {
      setUsernameInput(githubConfig.username);
      setTokenInput(githubConfig.token || '');
      loadGithubWorkspace(githubConfig.username, githubConfig.token || '', false);
    }
  }, []);

  const loadGithubWorkspace = async (user, token = '', skipCache = false) => {
    const clean = (user || '').trim().replace(/^@/, '');
    if (!clean) return;

    setIsConnecting(true);
    setErrorMsg('');

    try {
      const [prof, repoList] = await Promise.all([
        fetchGithubProfile(clean, token, skipCache),
        fetchGithubRepos(clean, token, skipCache)
      ]);

      setProfile(prof);
      setRepos(repoList);

      if (onSaveGithubConfig) {
        onSaveGithubConfig({
          username: prof.login,
          token: token.trim(),
          profile: {
            login: prof.login,
            name: prof.name || prof.login,
            avatar_url: prof.avatar_url,
            bio: prof.bio || '',
            html_url: prof.html_url,
            public_repos: prof.public_repos,
            followers: prof.followers,
            following: prof.following
          },
          lastSynced: new Date().toISOString()
        });
      }

      if (repoList.length > 0 && !selectedRepo) {
        handleOpenRepo(repoList[0], prof.login, token);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to connect to GitHub profile.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleConnectSubmit = (e) => {
    e.preventDefault();
    setSelectedRepo(null);
    setTreeItems([]);
    setActiveFile(null);
    clearGithubCache();
    loadGithubWorkspace(usernameInput, tokenInput, true);
  };

  const handleRefresh = () => {
    if (!profile?.login) return;
    clearGithubCache();
    loadGithubWorkspace(profile.login, tokenInput, true);
  };

  const handleDisconnect = () => {
    setProfile(null);
    setRepos([]);
    setSelectedRepo(null);
    setTreeItems([]);
    setActiveFile(null);
    setUsernameInput('');
    setTokenInput('');
    setErrorMsg('');
    if (onDisconnectGithub) onDisconnectGithub();
  };

  const handleOpenRepo = async (repo, ownerOverride, tokenOverride) => {
    const owner = ownerOverride || repo.owner?.login || profile?.login;
    const tok = tokenOverride !== undefined ? tokenOverride : tokenInput;
    const branch = repo.default_branch || 'main';

    setSelectedRepo(repo);
    setActiveFile(null);
    setTreeItems([]);
    setExpandedDirs({});
    setFileSearch('');
    setIsLoadingTree(true);
    setErrorMsg('');

    try {
      const result = await fetchRepoTree(owner, repo.name, branch, tok);
      setTreeItems(result.tree);

      // Auto-expand top-level folder or open README / first file
      const readme = result.tree.find(
        (t) => t.type === 'blob' && /^readme\.md$/i.test(t.path)
      );
      const firstCodeFile = result.tree.find(
        (t) => t.type === 'blob' && /\.(js|jsx|ts|tsx|py|java|cpp|c|go|rs|html|css|md|json)$/i.test(t.path)
      );
      const initialTarget = readme || firstCodeFile;
      if (initialTarget) {
        handleReadFile(initialTarget.path, owner, repo.name, branch, tok);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Could not load repository file tree.');
    } finally {
      setIsLoadingTree(false);
    }
  };

  const handleReadFile = async (filePath, ownerOverride, repoOverride, branchOverride, tokenOverride) => {
    const owner = ownerOverride || selectedRepo?.owner?.login || profile?.login;
    const repoName = repoOverride || selectedRepo?.name;
    const branch = branchOverride || selectedRepo?.default_branch || 'main';
    const tok = tokenOverride !== undefined ? tokenOverride : tokenInput;

    if (!owner || !repoName) return;

    setIsLoadingFile(true);
    setErrorMsg('');
    try {
      const fileData = await fetchGithubFile(owner, repoName, filePath, branch, tok);
      setActiveFile(fileData);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to read file contents.');
    } finally {
      setIsLoadingFile(false);
    }
  };

  const handleCopyCode = async () => {
    if (!activeFile?.content) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const languages = useMemo(() => {
    const set = new Set();
    repos.forEach((r) => {
      if (r.language) set.add(r.language);
    });
    return ['All', ...Array.from(set).sort()];
  }, [repos]);

  const filteredRepos = useMemo(() => {
    const q = (repoSearch || globalSearch || '').trim().toLowerCase();
    return repos.filter((r) => {
      const matchLang = languageFilter === 'All' || r.language === languageFilter;
      const matchVis =
        visibilityFilter === 'all'
          ? true
          : visibilityFilter === 'private'
          ? Boolean(r.private)
          : !r.private;
      const matchQ =
        !q ||
        r.name.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q);
      return matchLang && matchVis && matchQ;
    });
  }, [repos, repoSearch, globalSearch, languageFilter, visibilityFilter]);

  const nestedTree = useMemo(() => {
    if (!treeItems.length) return [];
    const q = fileSearch.trim().toLowerCase();
    const visible = q
      ? treeItems.filter((item) => item.type === 'blob' && item.path.toLowerCase().includes(q))
      : treeItems;
    return buildNestedTree(visible);
  }, [treeItems, fileSearch]);

  const codeLines = useMemo(() => {
    if (!activeFile || activeFile.isBinary) return [];
    return (activeFile.content || '').split('\n');
  }, [activeFile]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Connect GitHub Bar / Profile Header */}
      {!profile ? (
        <div className="card-panel gh-connect-hero">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div className="gh-icon-badge">
              <GithubMark size={24} />
            </div>
            <div>
              <h2 className="view-main-title">Connect GitHub Profile</h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Browse your repositories and read your source code directly inside PathFlow
              </span>
            </div>
          </div>

          <form onSubmit={handleConnectSubmit} className="gh-connect-form">
            <input
              type="text"
              required
              placeholder="Enter GitHub username (e.g. Rohan00kumar)"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="form-input"
              style={{ flex: 2, minWidth: '200px' }}
            />

            {showTokenField && (
              <input
                type="password"
                placeholder="Optional Personal Access Token (for private repos / 5000 req/hr)"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                className="form-input"
                style={{ flex: 2, minWidth: '220px' }}
              />
            )}

            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowTokenField(!showTokenField)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <KeyRound size={14} />
              <span>{showTokenField ? 'Hide Token' : 'Token (Optional)'}</span>
            </button>

            <button type="submit" className="btn-primary" disabled={isConnecting}>
              {isConnecting ? 'Connecting...' : 'Connect Profile'}
            </button>
          </form>

          {errorMsg && (
            <div className="gh-error-banner" style={{ marginTop: '12px' }}>
              <AlertCircle size={15} />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="card-panel gh-profile-card">
          <div className="gh-profile-left">
            <div className="gh-avatar-ring">
              <img
                src={profile.avatar_url}
                alt={profile.login}
                className="gh-avatar-img"
              />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-dark)' }}>
                  {profile.name || profile.login}
                </h2>
                <a
                  href={profile.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="minimal-topic-chip"
                  style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'var(--bg-card)' }}
                >
                  <span>@{profile.login}</span>
                  <ExternalLink size={11} />
                </a>
              </div>
              {profile.bio && (
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>
                  {profile.bio}
                </p>
              )}
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                <span className="gh-stat-inline">
                  <BookMarked size={13} color="var(--primary)" /> {repos.length || profile.public_repos} Repos
                </span>
                <span className="gh-stat-inline">
                  <Users size={13} color="#1B7A8C" /> {profile.followers} Followers
                </span>
                {languages.slice(1, 6).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguageFilter(languageFilter === lang ? 'All' : lang)}
                    className="gh-lang-pill"
                    style={languageFilter === lang ? { background: 'var(--primary-grad)', color: '#fff', borderColor: 'transparent' } : undefined}
                    title={`Filter repositories by ${lang}`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowTokenField(!showTokenField)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 12px' }}
              title="Add GitHub Personal Access Token to unlock private repositories"
            >
              <KeyRound size={13} color={tokenInput ? '#20C978' : 'var(--primary)'} />
              <span>{tokenInput ? 'Private Token Active' : 'Private Repos Token'}</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleRefresh}
              disabled={isConnecting}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 14px' }}
            >
              <RefreshCw size={13} className={isConnecting ? 'spin-anim' : ''} />
              <span>Sync Repos</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleDisconnect}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 14px', color: '#FF754C' }}
            >
              <LogOut size={13} />
              <span>Switch Account</span>
            </button>
          </div>
        </div>
      )}

      {profile && showTokenField && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            clearGithubCache();
            loadGithubWorkspace(profile.login, tokenInput, true);
            setShowTokenField(false);
          }}
          className="card-panel gh-connect-form"
          style={{ padding: '14px 18px' }}
        >
          <input
            type="password"
            placeholder="Paste GitHub Personal Access Token (repo scope) to unlock private repositories..."
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            className="form-input"
            style={{ flex: 1, minWidth: '220px' }}
          />
          <button type="submit" className="btn-primary" style={{ padding: '8px 16px' }}>
            Sync Public & Private Repos
          </button>
        </form>
      )}

      {profile && errorMsg && (
        <div className="gh-error-banner">
          <AlertCircle size={15} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Repository Selector + Code Reader Workspace */}
      {profile && (
        <div className="gh-workspace-grid">
          {/* Left Column: Repositories List */}
          <div className="card-panel gh-repos-sidebar">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-dark)' }}>
                  Repositories ({filteredRepos.length})
                </span>
              </div>

              <div className="minimal-search-box" style={{ width: '100%' }}>
                <Search size={13} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Find repository..."
                  value={repoSearch}
                  onChange={(e) => setRepoSearch(e.target.value)}
                  className="minimal-search-input"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <select
                  value={languageFilter}
                  onChange={(e) => setLanguageFilter(e.target.value)}
                  className="form-select"
                  style={{ padding: '6px 8px', fontSize: '11px' }}
                >
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang === 'All' ? 'All Langs' : lang}
                    </option>
                  ))}
                </select>

                <select
                  value={visibilityFilter}
                  onChange={(e) => setVisibilityFilter(e.target.value)}
                  className="form-select"
                  style={{ padding: '6px 8px', fontSize: '11px' }}
                >
                  <option value="all">All Repos</option>
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                </select>
              </div>
            </div>

            <div className="gh-repo-list">
              {filteredRepos.map((repo) => {
                const isActive = selectedRepo?.id === repo.id;
                return (
                  <button
                    key={repo.id}
                    type="button"
                    onClick={() => handleOpenRepo(repo)}
                    className={`gh-repo-item ${isActive ? 'active' : ''}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '6px' }}>
                      <span className="gh-repo-name">{repo.name}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                        {repo.private ? (
                          <Lock size={11} color="#FF754C" title="Private Repository" />
                        ) : (
                          <Globe size={11} color="var(--text-muted)" title="Public Repository" />
                        )}
                        {repo.stargazers_count > 0 && (
                          <span className="gh-star-pill">
                            <Star size={10} /> {repo.stargazers_count}
                          </span>
                        )}
                      </div>
                    </div>
                    {repo.description && (
                      <span className="gh-repo-desc">{repo.description}</span>
                    )}
                    <div className="gh-repo-meta">
                      {repo.language && <span className="minimal-topic-chip" style={{ fontSize: '10px', padding: '1px 6px' }}>{repo.language}</span>}
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                        {repo.default_branch}
                      </span>
                    </div>
                  </button>
                );
              })}

              {filteredRepos.length === 0 && (
                <div style={{ textAlign: 'center', padding: '20px', fontSize: '12px', color: 'var(--text-muted)' }}>
                  No matching repositories found.
                </div>
              )}
            </div>
          </div>

          {/* Right Area: File Explorer + Code Reader */}
          <div className="card-panel gh-reader-panel">
            {!selectedRepo ? (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
                <FileCode2 size={36} color="var(--primary)" style={{ margin: '0 auto 10px' }} />
                <p style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-dark)' }}>
                  Select a repository to read its source code
                </p>
              </div>
            ) : (
              <div className="gh-reader-inner">
                {/* Repo Subheader */}
                <div className="gh-reader-topbar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-dark)' }}>
                      {selectedRepo.name}
                    </span>
                    <span className="minimal-topic-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <GitBranch size={11} /> {selectedRepo.default_branch}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {onBookmarkRepo && (
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '5px 10px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        onClick={() => {
                          onBookmarkRepo(selectedRepo);
                          setBookmarkedRepoId(selectedRepo.id);
                          setTimeout(() => setBookmarkedRepoId(null), 2000);
                        }}
                      >
                        {bookmarkedRepoId === selectedRepo.id ? (
                          <>
                            <Check size={11} color="#20C978" />
                            <span>Saved to Courses</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus size={11} />
                            <span>Save to Resources</span>
                          </>
                        )}
                      </button>
                    )}
                    <a
                      href={selectedRepo.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary"
                      style={{ padding: '5px 10px', fontSize: '11px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <span>Open Repo</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                </div>

                {/* Split Tree & Code Content */}
                <div className="gh-split-viewer">
                  {/* File Tree Column */}
                  <div className="gh-file-tree-pane">
                    <div className="minimal-search-box" style={{ width: '100%', marginBottom: '8px' }}>
                      <Search size={12} color="var(--text-muted)" />
                      <input
                        type="text"
                        placeholder="Filter files..."
                        value={fileSearch}
                        onChange={(e) => setFileSearch(e.target.value)}
                        className="minimal-search-input"
                        style={{ width: '100%', fontSize: '11.5px' }}
                      />
                    </div>

                    {isLoadingTree ? (
                      <div style={{ padding: '20px', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
                        Loading file tree...
                      </div>
                    ) : (
                      <div className="gh-tree-scroll">
                        {fileSearch.trim() ? (
                          treeItems
                            .filter((t) => t.type === 'blob' && t.path.toLowerCase().includes(fileSearch.trim().toLowerCase()))
                            .slice(0, 60)
                            .map((item) => (
                              <button
                                key={item.path}
                                type="button"
                                onClick={() => handleReadFile(item.path)}
                                className={`gh-tree-row ${activeFile?.path === item.path ? 'active' : ''}`}
                                title={item.path}
                              >
                                <FileCode2 size={13} />
                                <span className="gh-tree-name">{item.path}</span>
                              </button>
                            ))
                        ) : (
                          nestedTree.map((node) => (
                            <FileTreeNode
                              key={node.path}
                              node={node}
                              depth={0}
                              expandedDirs={expandedDirs}
                              onToggleDir={(dirPath) =>
                                setExpandedDirs((prev) => ({ ...prev, [dirPath]: !prev[dirPath] }))
                              }
                              activeFilePath={activeFile?.path}
                              onSelectFile={(p) => handleReadFile(p)}
                            />
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  {/* Code Content Column */}
                  <div className="gh-code-pane">
                    {isLoadingFile ? (
                      <div style={{ padding: '40px', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
                        Reading file from GitHub...
                      </div>
                    ) : !activeFile ? (
                      <div style={{ padding: '40px', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
                        <FileText size={28} color="var(--text-muted)" style={{ margin: '0 auto 8px' }} />
                        <span>Click any file in the tree to read its code</span>
                      </div>
                    ) : (
                      <>
                        <div className="gh-code-header">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                            <span className="gh-code-path" title={activeFile.path}>
                              {activeFile.path}
                            </span>
                            {!activeFile.isBinary && (
                              <span className="minimal-topic-chip" style={{ fontSize: '10px', flexShrink: 0, background: 'var(--pill-green-bg)', color: 'var(--pill-green-text)' }}>
                                {codeLines.length} lines
                              </span>
                            )}
                            <span className="minimal-topic-chip" style={{ fontSize: '10px', flexShrink: 0 }}>
                              {Math.max(1, Math.round((activeFile.size || 0) / 1024))} KB
                            </span>
                          </div>

                          <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                            {!activeFile.isBinary && (
                              <button
                                type="button"
                                className="btn-secondary"
                                onClick={handleCopyCode}
                                style={{ padding: '4px 10px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                              >
                                {copiedCode ? <Check size={12} color="#20C978" /> : <Copy size={12} />}
                                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                              </button>
                            )}
                            {activeFile.htmlUrl && (
                              <a
                                href={activeFile.htmlUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="icon-arrow-btn"
                                title="View File on GitHub"
                              >
                                <ExternalLink size={12} />
                              </a>
                            )}
                          </div>
                        </div>

                        {activeFile.isBinary ? (
                          <div style={{ padding: '24px', textAlign: 'center' }}>
                            {/\.(png|jpe?g|gif|webp|svg)$/i.test(activeFile.name) && activeFile.downloadUrl ? (
                              <img
                                src={activeFile.downloadUrl}
                                alt={activeFile.name}
                                style={{ maxWidth: '100%', maxHeight: '360px', borderRadius: '8px' }}
                              />
                            ) : (
                              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                Binary file ({activeFile.name}). Open on GitHub to download.
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="gh-code-scroll">
                            <table className="gh-code-table">
                              <tbody>
                                {codeLines.map((line, i) => (
                                  <tr key={i}>
                                    <td className="gh-line-num">{i + 1}</td>
                                    <td className="gh-line-code">{line || ' '}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

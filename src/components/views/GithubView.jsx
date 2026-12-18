import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  GitFork,
  Star,
  Users,
  BookMarked,
  LogOut,
  AlertCircle,
  Lock,
  Globe,
  BookmarkPlus,
  ArrowLeft,
  ArrowRight,
  Layers,
  GraduationCap,
  Plus,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import {
  fetchGithubProfile,
  fetchGithubRepos,
  fetchRepoTree,
  fetchRepoLanguages,
  fetchGithubFile,
  clearGithubCache
} from '../../services/githubService';
import {
  analyzeRepositoryProject,
  formatRelativeDate,
  getLanguageColor
} from '../../utils/repoAnalyzer';
import { loadRepoStudy, saveRepoStudy } from '../../services/storageService';
import { getSafeHttpUrl } from '../../utils/urlUtils';

const MAX_DISPLAY_LINES = 3000;

function GithubMark({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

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
  onAddCourse,
  globalSearch = '',
  onClearGlobalSearch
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

  // Focused Project Workspace State (null = show space-optimized Project Gallery)
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [projectTab, setProjectTab] = useState('overview'); // 'overview' | 'code'

  const [treeItems, setTreeItems] = useState([]);
  const [repoLanguages, setRepoLanguages] = useState({});
  const [repoManifests, setRepoManifests] = useState({ readme: '', readmePath: '', packageJson: '', requirements: '' });
  const [isLoadingProject, setIsLoadingProject] = useState(false);

  const [fileSearch, setFileSearch] = useState('');
  const [expandedDirs, setExpandedDirs] = useState({});
  const [activeFile, setActiveFile] = useState(null);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Study Progress & Custom Notes per Repository
  const [studyStateByRepo, setStudyStateByRepo] = useState(loadRepoStudy);
  const [customTopicTitle, setCustomTopicTitle] = useState('');
  const [customTopicNote, setCustomTopicNote] = useState('');
  const [savedTopicId, setSavedTopicId] = useState(null);

  const workspaceAbortRef = useRef(null);
  const repoAbortRef = useRef(null);
  const fileAbortRef = useRef(null);

  useEffect(() => {
    if (globalSearch) setRepoSearch('');
  }, [globalSearch]);

  useEffect(() => {
    if (githubConfig?.username) {
      setUsernameInput(githubConfig.username);
      setTokenInput(githubConfig.token || '');
      loadGithubWorkspace(githubConfig.username, githubConfig.token || '', false);
    }
    return () => {
      workspaceAbortRef.current?.abort();
      repoAbortRef.current?.abort();
      fileAbortRef.current?.abort();
    };
  }, []);

  const updateRepoStudy = (repoId, updater) => {
    setStudyStateByRepo((prev) => {
      const current = prev[repoId] || { completedIds: [], customTopics: [] };
      const next = { ...prev, [repoId]: updater(current) };
      saveRepoStudy(next);
      return next;
    });
  };

  const loadGithubWorkspace = async (user, token = '', skipCache = false) => {
    const clean = (user || '').trim().replace(/^@/, '');
    if (!clean) return;

    workspaceAbortRef.current?.abort();
    const controller = new AbortController();
    workspaceAbortRef.current = controller;

    setIsConnecting(true);
    setErrorMsg('');

    try {
      const [prof, repoList] = await Promise.all([
        fetchGithubProfile(clean, token, skipCache, controller.signal),
        fetchGithubRepos(clean, token, skipCache, controller.signal)
      ]);
      if (controller.signal.aborted) return;

      setProfile(prof);
      setRepos(repoList);

      if (onSaveGithubConfig) {
        onSaveGithubConfig({
          username: prof.login,
          token: token.trim(),
          repoCount: repoList.length,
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
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setErrorMsg(err?.message || 'Unable to connect to GitHub profile.');
    } finally {
      if (workspaceAbortRef.current === controller) {
        setIsConnecting(false);
      }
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

  // Opens Project Overview & Study Topics first (NOT cramped code panels!)
  const handleOpenRepo = async (repo) => {
    const owner = repo.owner?.login || profile?.login;
    const tok = tokenInput;
    const branch = repo.default_branch || 'main';

    repoAbortRef.current?.abort();
    fileAbortRef.current?.abort();
    const controller = new AbortController();
    repoAbortRef.current = controller;

    setSelectedRepo(repo);
    setProjectTab('overview');
    setActiveFile(null);
    setTreeItems([]);
    setRepoLanguages({});
    setRepoManifests({ readme: '', readmePath: '', packageJson: '', requirements: '' });
    setExpandedDirs({});
    setFileSearch('');
    setIsLoadingProject(true);
    setErrorMsg('');

    try {
      const [treeRes, langsRes] = await Promise.all([
        fetchRepoTree(owner, repo.name, branch, tok, controller.signal),
        fetchRepoLanguages(owner, repo.name, tok, controller.signal).catch(() => ({}))
      ]);
      if (controller.signal.aborted) return;

      setTreeItems(treeRes.tree);
      setRepoLanguages(langsRes);

      // Quietly fetch README and manifest files if present to build rich Project Details & Study Topics
      const blobs = treeRes.tree.filter((t) => t.type === 'blob');
      const readmeNode = blobs.find((t) => /^readme\.md$/i.test(t.path));
      const pkgNode = blobs.find((t) => /^package\.json$/i.test(t.path));
      const reqNode = blobs.find((t) => /^(requirements\.txt|pyproject\.toml)$/i.test(t.path));

      const [readmeData, pkgData, reqData] = await Promise.all([
        readmeNode ? fetchGithubFile(owner, repo.name, readmeNode.path, branch, tok, controller.signal).catch(() => null) : Promise.resolve(null),
        pkgNode ? fetchGithubFile(owner, repo.name, pkgNode.path, branch, tok, controller.signal).catch(() => null) : Promise.resolve(null),
        reqNode ? fetchGithubFile(owner, repo.name, reqNode.path, branch, tok, controller.signal).catch(() => null) : Promise.resolve(null)
      ]);
      if (controller.signal.aborted) return;

      setRepoManifests({
        readme: readmeData?.content || '',
        readmePath: readmeNode?.path || '',
        packageJson: pkgData?.content || '',
        requirements: reqData?.content || ''
      });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setErrorMsg(err?.message || 'Could not load repository details.');
    } finally {
      if (repoAbortRef.current === controller) {
        setIsLoadingProject(false);
      }
    }
  };

  const handleReadFile = async (filePath, switchToCodeTab = false) => {
    const owner = selectedRepo?.owner?.login || profile?.login;
    const repoName = selectedRepo?.name;
    const branch = selectedRepo?.default_branch || 'main';
    if (!owner || !repoName || !filePath) return;

    fileAbortRef.current?.abort();
    const controller = new AbortController();
    fileAbortRef.current = controller;

    if (switchToCodeTab) {
      setProjectTab('code');
    }

    setIsLoadingFile(true);
    setErrorMsg('');
    try {
      const fileData = await fetchGithubFile(owner, repoName, filePath, branch, tokenInput, controller.signal);
      if (controller.signal.aborted) return;
      setActiveFile(fileData);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setErrorMsg(err?.message || 'Failed to read file contents.');
    } finally {
      if (fileAbortRef.current === controller) {
        setIsLoadingFile(false);
      }
    }
  };

  const handleSwitchToCodeTab = () => {
    setProjectTab('code');
    if (!activeFile && treeItems.length > 0) {
      const readme = treeItems.find((t) => t.type === 'blob' && /^readme\.md$/i.test(t.path));
      const firstCode = treeItems.find(
        (t) => t.type === 'blob' && /\.(js|jsx|ts|tsx|py|java|cpp|c|go|rs|html|css|md|json)$/i.test(t.path)
      );
      const target = firstCode || readme;
      if (target) handleReadFile(target.path, false);
    }
  };

  const handleCopyCode = async () => {
    if (!activeFile?.content) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAddCustomStudyTopic = (e) => {
    e.preventDefault();
    if (!selectedRepo || !customTopicTitle.trim()) return;
    const newTopic = {
      id: `custom-${Date.now()}`,
      title: customTopicTitle.trim(),
      layer: 'Personal Focus',
      courseCategory: 'Notes & Material',
      reason: customTopicNote.trim() || `Custom study takeaway from ${selectedRepo.name}.`,
      isCustom: true
    };
    updateRepoStudy(selectedRepo.id, (curr) => ({
      ...curr,
      customTopics: [newTopic, ...(curr.customTopics || [])]
    }));
    setCustomTopicTitle('');
    setCustomTopicNote('');
  };

  const handleSaveTopicToCourses = (topic) => {
    if (!onAddCourse || !selectedRepo) return;
    onAddCourse({
      id: `gh-topic-${selectedRepo.id}-${topic.id}`,
      title: `${topic.title} (${selectedRepo.name})`,
      category: topic.courseCategory || 'Notes & Material',
      resourceType: 'Project Study Topic',
      platform: `GitHub: ${selectedRepo.name}`,
      instructor: selectedRepo.language || topic.layer,
      status: 'in_progress',
      certificateUrl: selectedRepo.html_url,
      keyLearnings: topic.reason
    });
    setSavedTopicId(topic.id);
    setTimeout(() => setSavedTopicId(null), 1800);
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
        (r.description || '').toLowerCase().includes(q) ||
        (r.topics || []).some((t) => t.toLowerCase().includes(q));
      return matchLang && matchVis && matchQ;
    });
  }, [repos, repoSearch, globalSearch, languageFilter, visibilityFilter]);

  const projectAnalysis = useMemo(() => {
    if (!selectedRepo) return null;
    return analyzeRepositoryProject({
      repo: selectedRepo,
      treeItems,
      languages: repoLanguages,
      packageJsonText: repoManifests.packageJson,
      requirementsText: repoManifests.requirements,
      readmeText: repoManifests.readme
    });
  }, [selectedRepo, treeItems, repoLanguages, repoManifests]);

  const activeRepoStudy = selectedRepo
    ? studyStateByRepo[selectedRepo.id] || { completedIds: [], customTopics: [] }
    : { completedIds: [], customTopics: [] };

  const allStudyTopics = useMemo(() => {
    if (!projectAnalysis) return [];
    return [...(activeRepoStudy.customTopics || []), ...(projectAnalysis.studyTopics || [])];
  }, [projectAnalysis, activeRepoStudy.customTopics]);

  const studiedCount = allStudyTopics.filter((t) => activeRepoStudy.completedIds.includes(t.id)).length;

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

  const displayedCodeLines = useMemo(
    () => codeLines.slice(0, MAX_DISPLAY_LINES),
    [codeLines]
  );

  const matchingFileBlobs = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    if (!q) return [];
    return treeItems.filter((t) => t.type === 'blob' && t.path.toLowerCase().includes(q));
  }, [treeItems, fileSearch]);

  const safeProfileUrl = getSafeHttpUrl(profile?.html_url);
  const safeRepoUrl = getSafeHttpUrl(selectedRepo?.html_url);
  const safeHomepageUrl = getSafeHttpUrl(selectedRepo?.homepage, { allowImplicitHttps: true });
  const safeActiveFileHtmlUrl = getSafeHttpUrl(activeFile?.htmlUrl);
  const safeActiveFileDownloadUrl = getSafeHttpUrl(activeFile?.downloadUrl);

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
                Browse your repositories cleanly, inspect project details & study key engineering topics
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
                {safeProfileUrl ? (
                  <a
                    href={safeProfileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="minimal-topic-chip"
                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'var(--bg-card)' }}
                  >
                    <span>@{profile.login}</span>
                    <ExternalLink size={11} />
                  </a>
                ) : (
                  <span className="minimal-topic-chip">@{profile.login}</span>
                )}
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
                  <Users size={13} color="var(--teal)" /> {profile.followers} Followers
                </span>
                {!selectedRepo && languages.slice(1, 6).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguageFilter(languageFilter === lang ? 'All' : lang)}
                    className={`gh-lang-pill ${languageFilter === lang ? 'active' : ''}`}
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
              <KeyRound size={13} color={tokenInput ? 'var(--sage)' : 'var(--primary)'} />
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
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 14px', color: 'var(--danger)' }}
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

      {/* VIEW 1: Space-Optimized Project Gallery (Nothing auto-opened!) */}
      {profile && !selectedRepo && (
        <>
          <div className="card-panel gh-toolbar">
            <div className="gh-toolbar-left">
              <div className="minimal-search-box" style={{ flex: 1, minWidth: '210px', maxWidth: '380px' }}>
                <Search size={14} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Search repositories by name, stack or topic..."
                  value={repoSearch || globalSearch}
                  onChange={(e) => {
                    setRepoSearch(e.target.value);
                    if (e.target.value === '' && globalSearch && onClearGlobalSearch) {
                      onClearGlobalSearch();
                    }
                  }}
                  className="minimal-search-input"
                  style={{ width: '100%' }}
                />
                {(repoSearch || globalSearch) && (
                  <button
                    type="button"
                    onClick={() => {
                      setRepoSearch('');
                      if (onClearGlobalSearch) onClearGlobalSearch();
                    }}
                    className="minimal-search-clear"
                    title="Clear search"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              <select
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
                className="form-select"
                style={{ width: 'auto', padding: '7px 12px', fontSize: '12px' }}
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang === 'All' ? 'All Languages' : lang}
                  </option>
                ))}
              </select>

              <select
                value={visibilityFilter}
                onChange={(e) => setVisibilityFilter(e.target.value)}
                className="form-select"
                style={{ width: 'auto', padding: '7px 12px', fontSize: '12px' }}
              >
                <option value="all">All Visibility</option>
                <option value="public">Public Only</option>
                <option value="private">Private Only</option>
              </select>
            </div>

            <div className="gh-toolbar-right">
              <span className="minimal-topic-chip" style={{ fontSize: '11.5px', fontWeight: '700' }}>
                {filteredRepos.length} {filteredRepos.length === 1 ? 'Project' : 'Projects'}
              </span>
            </div>
          </div>

          <div className="gh-projects-grid">
            {filteredRepos.map((repo, idx) => (
              <button
                key={repo.id}
                type="button"
                onClick={() => handleOpenRepo(repo)}
                className="gh-project-card"
                style={{ animationDelay: `${Math.min(idx * 25, 250)}ms` }}
              >
                <div className="gh-project-card-head">
                  <div style={{ minWidth: 0 }}>
                    <h3 className="gh-project-title">{repo.name}</h3>
                    <span style={{ fontSize: '11px', color: 'var(--text-subtle)', fontWeight: '600' }}>
                      {formatRelativeDate(repo.pushed_at || repo.updated_at)}
                    </span>
                  </div>
                  <span className={`gh-visibility-pill ${repo.private ? 'private' : 'public'}`}>
                    {repo.private ? <Lock size={10} /> : <Globe size={10} />}
                    <span>{repo.private ? 'Private' : 'Public'}</span>
                  </span>
                </div>

                <p className="gh-project-desc">
                  {repo.description || 'Click to inspect project architecture, key study topics, and source files.'}
                </p>

                <div className="gh-project-tags">
                  {repo.language && (
                    <span className="gh-lang-ratio-chip" style={{ padding: '2px 8px', fontSize: '10.5px' }}>
                      <span className="gh-lang-dot" style={{ backgroundColor: getLanguageColor(repo.language) }} />
                      {repo.language}
                    </span>
                  )}
                  {(repo.topics || []).slice(0, 2).map((t) => (
                    <span key={t} className="minimal-topic-chip" style={{ fontSize: '10px', padding: '2px 7px' }}>
                      {t}
                    </span>
                  ))}
                  {!repo.language && (!repo.topics || repo.topics.length === 0) && (
                    <span className="minimal-topic-chip" style={{ fontSize: '10px', padding: '2px 7px' }}>
                      <GitBranch size={10} style={{ marginRight: '3px' }} /> {repo.default_branch || 'main'}
                    </span>
                  )}
                </div>

                <div className="gh-project-card-foot">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <Star size={12} color="var(--amber)" /> {repo.stargazers_count || 0}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <GitFork size={12} /> {repo.forks_count || 0}
                    </span>
                  </div>
                  <span className="gh-project-cta">
                    <span>Project & Study Topics</span>
                    <ArrowRight size={12} />
                  </span>
                </div>
              </button>
            ))}

            {filteredRepos.length === 0 && (
              <div className="card-panel" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '36px 20px', color: 'var(--text-muted)' }}>
                No matching repositories found. Try adjusting search or filters.
              </div>
            )}
          </div>
        </>
      )}

      {/* VIEW 2: Focused Project Details, Important Study Topics & Code Explorer */}
      {profile && selectedRepo && (
        <div className="gh-project-workspace">
          {/* Top Project Hero Bar */}
          <div className="card-panel gh-project-hero">
            <div className="gh-project-hero-top">
              <button
                type="button"
                className="gh-back-btn"
                onClick={() => {
                  setSelectedRepo(null);
                  setActiveFile(null);
                  setTreeItems([]);
                }}
              >
                <ArrowLeft size={14} />
                <span>Back to All Projects</span>
              </button>

              <div className="gh-mode-tabs">
                <button
                  type="button"
                  className={`gh-mode-tab ${projectTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setProjectTab('overview')}
                >
                  <GraduationCap size={14} />
                  <span>Details & Study Topics</span>
                </button>
                <button
                  type="button"
                  className={`gh-mode-tab ${projectTab === 'code' ? 'active' : ''}`}
                  onClick={handleSwitchToCodeTab}
                >
                  <FileCode2 size={14} />
                  <span>Source Code ({projectAnalysis?.fileCount || 0})</span>
                </button>
              </div>
            </div>

            <div className="gh-project-hero-main">
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-dark)' }}>
                    {selectedRepo.name}
                  </h2>
                  <span className={`gh-visibility-pill ${selectedRepo.private ? 'private' : 'public'}`}>
                    {selectedRepo.private ? <Lock size={10} /> : <Globe size={10} />}
                    <span>{selectedRepo.private ? 'Private' : 'Public'}</span>
                  </span>
                  <span className="minimal-topic-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <GitBranch size={11} /> {selectedRepo.default_branch}
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: '1.5' }}>
                  {selectedRepo.description || 'Repository connected live from your GitHub profile.'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                {onBookmarkRepo && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '7px 12px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                    onClick={() => {
                      onBookmarkRepo(selectedRepo);
                      setBookmarkedRepoId(selectedRepo.id);
                      setTimeout(() => setBookmarkedRepoId(null), 2000);
                    }}
                  >
                    {bookmarkedRepoId === selectedRepo.id ? (
                      <>
                        <Check size={13} color="var(--sage)" />
                        <span>Saved to Courses</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus size={13} />
                        <span>Save Project</span>
                      </>
                    )}
                  </button>
                )}
                {safeHomepageUrl && (
                  <a
                    href={safeHomepageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                    style={{ padding: '7px 12px', fontSize: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <Globe size={13} />
                    <span>Live Demo</span>
                  </a>
                )}
                {safeRepoUrl && (
                  <a
                    href={safeRepoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary"
                    style={{ padding: '7px 14px', fontSize: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <span>Open on GitHub</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          </div>

          {isLoadingProject ? (
            <div className="card-panel" style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '600' }}>
              Analyzing project structure, languages, and study topics...
            </div>
          ) : projectTab === 'overview' && projectAnalysis ? (
            <div className="gh-study-grid">
              {/* LEFT: Project Overview, Tech Stack, Key Files & README */}
              <div className="gh-details-column">
                <div className="card-panel gh-section-card">
                  <div className="gh-section-title-row">
                    <span className="gh-section-title">
                      <Layers size={15} color="var(--primary)" />
                      <span>Project Overview & Tech Stack</span>
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>
                      {formatRelativeDate(selectedRepo.pushed_at || selectedRepo.updated_at)}
                    </span>
                  </div>

                  <div className="gh-specs-grid">
                    <div className="gh-spec-cell">
                      <span className="gh-spec-lbl">Files</span>
                      <span className="gh-spec-val">{projectAnalysis.fileCount}</span>
                    </div>
                    <div className="gh-spec-cell">
                      <span className="gh-spec-lbl">Folders</span>
                      <span className="gh-spec-val">{projectAnalysis.folderCount}</span>
                    </div>
                    <div className="gh-spec-cell">
                      <span className="gh-spec-lbl">Stars / Forks</span>
                      <span className="gh-spec-val">{selectedRepo.stargazers_count || 0} / {selectedRepo.forks_count || 0}</span>
                    </div>
                    <div className="gh-spec-cell">
                      <span className="gh-spec-lbl">Size</span>
                      <span className="gh-spec-val">{selectedRepo.size || 0} KB</span>
                    </div>
                  </div>

                  {projectAnalysis.languageStats.length > 0 && (
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                        LANGUAGES
                      </span>
                      <div className="gh-lang-chips">
                        {projectAnalysis.languageStats.map((lang) => (
                          <span key={lang.name} className="gh-lang-ratio-chip">
                            <span className="gh-lang-dot" style={{ backgroundColor: lang.color }} />
                            <span>{lang.name}</span>
                            <span style={{ color: 'var(--text-muted)' }}>{lang.percent}%</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {projectAnalysis.detectedStack.length > 0 && (
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                        DETECTED STACK & FRAMEWORKS
                      </span>
                      <div className="gh-lang-chips">
                        {projectAnalysis.detectedStack.map((item) => (
                          <span key={item} className="minimal-topic-chip" style={{ fontSize: '11px', padding: '4px 10px' }}>
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {projectAnalysis.keyFiles.length > 0 && (
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                        KEY ARCHITECTURE FILES (CLICK TO OPEN CODE)
                      </span>
                      <div className="gh-quick-files-row">
                        {projectAnalysis.keyFiles.map((filePath) => (
                          <button
                            key={filePath}
                            type="button"
                            className="gh-quick-file-btn"
                            onClick={() => handleReadFile(filePath, true)}
                            title={`Inspect ${filePath}`}
                          >
                            <FileCode2 size={12} color="var(--primary)" />
                            <span>{filePath}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {projectAnalysis.readmeSummary && (
                  <div className="card-panel gh-section-card">
                    <div className="gh-section-title-row">
                      <span className="gh-section-title">
                        <FileText size={15} color="var(--teal)" />
                        <span>README Highlights</span>
                      </span>
                      {repoManifests.readmePath && (
                        <button
                          type="button"
                          className="btn-text-link"
                          style={{ fontSize: '11px' }}
                          onClick={() => handleReadFile(repoManifests.readmePath, true)}
                        >
                          Read Full File
                        </button>
                      )}
                    </div>
                    <div className="gh-readme-preview">{projectAnalysis.readmeSummary}</div>
                  </div>
                )}
              </div>

              {/* RIGHT: Important Topics to Study from This Project */}
              <div className="gh-topics-column">
                <div className="card-panel gh-section-card">
                  <div className="gh-section-title-row">
                    <span className="gh-section-title">
                      <Sparkles size={15} color="var(--primary)" />
                      <span>Important Topics to Study</span>
                    </span>
                    <span className="minimal-safety-tag">
                      {studiedCount} / {allStudyTopics.length} Reviewed
                    </span>
                  </div>

                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                    Key engineering concepts derived from {selectedRepo.name}. Mark topics reviewed or save any concept straight to Courses.
                  </p>

                  <div className="gh-topics-list">
                    {allStudyTopics.map((topic) => {
                      const isDone = activeRepoStudy.completedIds.includes(topic.id);
                      const wasJustSaved = savedTopicId === topic.id;

                      return (
                        <div key={topic.id} className={`gh-study-topic-card ${isDone ? 'studied' : ''}`}>
                          <button
                            type="button"
                            className="gh-topic-check-btn"
                            onClick={() => {
                              updateRepoStudy(selectedRepo.id, (curr) => {
                                const exists = curr.completedIds.includes(topic.id);
                                return {
                                  ...curr,
                                  completedIds: exists
                                    ? curr.completedIds.filter((x) => x !== topic.id)
                                    : [...curr.completedIds, topic.id]
                                };
                              });
                            }}
                            title={isDone ? 'Mark as Unstudied' : 'Mark Topic Reviewed'}
                          >
                            <Check size={12} strokeWidth={3} />
                          </button>

                          <div className="gh-topic-body">
                            <div className="gh-topic-title-line">
                              <span className="gh-topic-name">{topic.title}</span>
                              <span className="gh-topic-layer-tag">{topic.layer}</span>
                            </div>
                            <p className="gh-topic-reason">{topic.reason}</p>

                            <div style={{ display: 'flex', gap: '6px', marginTop: '4px', flexWrap: 'wrap' }}>
                              {topic.relatedFile && (
                                <button
                                  type="button"
                                  className="gh-topic-save-btn"
                                  onClick={() => handleReadFile(topic.relatedFile, true)}
                                  title={`Open ${topic.relatedFile}`}
                                >
                                  <FileCode2 size={11} />
                                  <span>{topic.relatedFile}</span>
                                </button>
                              )}

                              {onAddCourse && (
                                <button
                                  type="button"
                                  className="gh-topic-save-btn"
                                  onClick={() => handleSaveTopicToCourses(topic)}
                                  title="Save this study topic to Courses & Study Material"
                                >
                                  {wasJustSaved ? (
                                    <>
                                      <Check size={11} color="var(--sage)" />
                                      <span>Added to Courses</span>
                                    </>
                                  ) : (
                                    <>
                                      <BookmarkPlus size={11} />
                                      <span>Save to Courses</span>
                                    </>
                                  )}
                                </button>
                              )}

                              {topic.isCustom && (
                                <button
                                  type="button"
                                  className="gh-topic-save-btn"
                                  onClick={() => {
                                    updateRepoStudy(selectedRepo.id, (curr) => ({
                                      ...curr,
                                      customTopics: (curr.customTopics || []).filter((t) => t.id !== topic.id),
                                      completedIds: (curr.completedIds || []).filter((id) => id !== topic.id)
                                    }));
                                  }}
                                  title="Remove custom topic"
                                >
                                  <Trash2 size={11} color="var(--danger)" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add Personal Study Topic for This Project */}
                  <form onSubmit={handleAddCustomStudyTopic} className="gh-topic-add-form">
                    <input
                      type="text"
                      placeholder="Add study topic (e.g. JWT Refresh Flow)"
                      value={customTopicTitle}
                      onChange={(e) => setCustomTopicTitle(e.target.value)}
                      className="form-input"
                      style={{ flex: 1, minWidth: '160px', padding: '7px 11px', fontSize: '12px' }}
                    />
                    <input
                      type="text"
                      placeholder="Note / focus area (optional)"
                      value={customTopicNote}
                      onChange={(e) => setCustomTopicNote(e.target.value)}
                      className="form-input"
                      style={{ flex: 1.2, minWidth: '160px', padding: '7px 11px', fontSize: '12px' }}
                    />
                    <button
                      type="submit"
                      className="btn-primary"
                      style={{ padding: '7px 14px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Plus size={13} />
                      <span>Add Topic</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ) : (
            /* Spacious 2-Pane Source Code Explorer (When Code Tab is Selected) */
            <div className="card-panel gh-reader-panel">
              <div className="gh-split-viewer">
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
                    {fileSearch && (
                      <button
                        type="button"
                        onClick={() => setFileSearch('')}
                        className="minimal-search-clear"
                        title="Clear file filter"
                      >
                        <X size={11} />
                      </button>
                    )}
                  </div>

                  <div className="gh-tree-scroll">
                    {fileSearch.trim() ? (
                      <>
                        {matchingFileBlobs.slice(0, 60).map((item) => (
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
                        ))}
                        {matchingFileBlobs.length > 60 && (
                          <div style={{ padding: '8px 10px', fontSize: '11px', color: 'var(--text-muted)' }}>
                            Showing 60 of {matchingFileBlobs.length} matches. Refine search to narrow results.
                          </div>
                        )}
                      </>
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
                </div>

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
                              {copiedCode ? <Check size={12} color="var(--sage)" /> : <Copy size={12} />}
                              <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                            </button>
                          )}
                          {safeActiveFileHtmlUrl && (
                            <a
                              href={safeActiveFileHtmlUrl}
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
                          {/\.(png|jpe?g|gif|webp|svg)$/i.test(activeFile.name) && safeActiveFileDownloadUrl ? (
                            <img
                              src={safeActiveFileDownloadUrl}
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
                          {codeLines.length > MAX_DISPLAY_LINES && (
                            <div style={{ padding: '8px 14px', fontSize: '11.5px', color: 'var(--amber)', borderBottom: '1px solid var(--border)', fontWeight: '700' }}>
                              Showing first {MAX_DISPLAY_LINES.toLocaleString()} of {codeLines.length.toLocaleString()} lines to keep the browser responsive. Open on GitHub to view full file.
                            </div>
                          )}
                          <table className="gh-code-table">
                            <tbody>
                              {displayedCodeLines.map((line, i) => (
                                <tr key={i}>
                                  <td className="gh-line-num">{i + 1}</td>
                                  <td className="gh-line-code">{line}</td>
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
      )}
    </div>
  );
}

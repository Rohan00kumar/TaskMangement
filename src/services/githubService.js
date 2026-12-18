// GitHub REST API v3 Client Service
// Supports real-time profile sync, repository listing, recursive file tree browsing,
// and UTF-8 safe source code reading with in-memory TTL caching.

const GITHUB_API_BASE = 'https://api.github.com';
const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes cache to preserve rate limits
const memoryCache = new Map();

function buildHeaders(token) {
  const headers = {
    Accept: 'application/vnd.github.v3+json'
  };
  if (token && token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

function getCached(key) {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  memoryCache.set(key, { data, timestamp: Date.now() });
}

export function clearGithubCache() {
  memoryCache.clear();
}

async function githubFetch(url, token, skipCache = false, signal = undefined) {
  const cacheKey = `${url}::${token ? 'auth' : 'anon'}`;
  if (!skipCache) {
    const cached = getCached(cacheKey);
    if (cached) return cached;
  }

  const res = await fetch(url, {
    headers: buildHeaders(token),
    signal
  });

  if (!res.ok) {
    const remaining = res.headers.get('X-RateLimit-Remaining');
    const resetUnix = res.headers.get('X-RateLimit-Reset');

    if (res.status === 404) {
      throw new Error('GitHub user, repository, or file not found.');
    }
    if (res.status === 401) {
      const err = new Error('Invalid GitHub Personal Access Token.');
      err.status = 401;
      throw err;
    }
    if (res.status === 403 && remaining === '0') {
      const resetTime = resetUnix
        ? new Date(Number(resetUnix) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : 'soon';
      throw new Error(`GitHub API rate limit reached. Resets at ${resetTime} or add a Personal Access Token.`);
    }

    let message = `GitHub request failed (${res.status})`;
    try {
      const errJson = await res.json();
      if (errJson?.message) message = errJson.message;
    } catch {
      // ignore json parse failure
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  const json = await res.json();
  setCached(cacheKey, json);
  return json;
}

/**
 * Decode GitHub base64 file content safely as UTF-8
 */
export function decodeBase64Utf8(base64Str) {
  if (!base64Str) return '';
  const cleaned = base64Str.replace(/\n/g, '');
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

/**
 * Fetch GitHub User Profile
 */
export async function fetchGithubProfile(username, token = '', skipCache = false, signal = undefined) {
  const cleanUser = (username || '').trim().replace(/^@/, '');
  if (!cleanUser) throw new Error('Please enter a GitHub username.');
  return githubFetch(`${GITHUB_API_BASE}/users/${encodeURIComponent(cleanUser)}`, token, skipCache, signal);
}

async function fetchPaginatedRepos(baseUrl, token, skipCache, signal, maxPages = 3) {
  const all = [];
  for (let page = 1; page <= maxPages; page++) {
    const sep = baseUrl.includes('?') ? '&' : '?';
    const pageRepos = await githubFetch(`${baseUrl}${sep}per_page=100&page=${page}`, token, skipCache, signal);
    if (!Array.isArray(pageRepos) || pageRepos.length === 0) break;
    all.push(...pageRepos);
    if (pageRepos.length < 100) break;
  }
  return all;
}

/**
 * Fetch Repositories for user.
 * When a Personal Access Token is supplied, calls /user/repos?visibility=all so PRIVATE repositories are included.
 * Otherwise fetches public repositories for the specified username.
 */
export async function fetchGithubRepos(username, token = '', skipCache = false, signal = undefined) {
  const cleanUser = (username || '').trim().replace(/^@/, '');
  const cleanToken = (token || '').trim();

  if (cleanToken) {
    try {
      const authRepos = await fetchPaginatedRepos(
        `${GITHUB_API_BASE}/user/repos?visibility=all&affiliation=owner,collaborator&sort=updated`,
        cleanToken,
        skipCache,
        signal
      );
      if (!cleanUser) return authRepos;
      const ownedOrMatch = authRepos.filter(
        (r) => (r.owner?.login || '').toLowerCase() === cleanUser.toLowerCase()
      );
      return ownedOrMatch.length > 0 ? ownedOrMatch : authRepos;
    } catch (err) {
      if (err?.name === 'AbortError' || err?.status === 401 || !cleanUser) throw err;
      // Fallback to unauthenticated public repos only if token lacked user/repo scope
      const publicRepos = await fetchPaginatedRepos(
        `${GITHUB_API_BASE}/users/${encodeURIComponent(cleanUser)}/repos?sort=updated`,
        '',
        skipCache,
        signal
      );
      return publicRepos;
    }
  }

  if (!cleanUser) throw new Error('Please enter a GitHub username.');

  return fetchPaginatedRepos(
    `${GITHUB_API_BASE}/users/${encodeURIComponent(cleanUser)}/repos?sort=updated`,
    '',
    skipCache,
    signal
  );
}

/**
 * Fetch language byte breakdown for a repository
 */
export async function fetchRepoLanguages(owner, repo, token = '', signal = undefined) {
  const data = await githubFetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`,
    token,
    false,
    signal
  );
  return data && typeof data === 'object' ? data : {};
}

/**
 * Fetch flat recursive file tree for a repository branch
 */
export async function fetchRepoTree(owner, repo, branch = 'main', token = '', signal = undefined) {
  const data = await githubFetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    token,
    false,
    signal
  );
  return {
    truncated: Boolean(data.truncated),
    tree: Array.isArray(data.tree) ? data.tree : []
  };
}

/**
 * Fetch directory contents for fallback or shallow browsing
 */
export async function fetchRepoContents(owner, repo, path = '', branch = 'main', token = '', signal = undefined) {
  const encodedPath = path ? `/${path.split('/').map(encodeURIComponent).join('/')}` : '';
  return githubFetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents${encodedPath}?ref=${encodeURIComponent(branch)}`,
    token,
    false,
    signal
  );
}

/**
 * Fetch and decode a single source file from GitHub
 */
export async function fetchGithubFile(owner, repo, filePath, branch = 'main', token = '', signal = undefined) {
  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const data = await githubFetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`,
    token,
    false,
    signal
  );

  if (Array.isArray(data)) {
    throw new Error('Selected path is a directory, not a file.');
  }

  const isBinaryExtension = /\.(png|jpe?g|gif|webp|svg|ico|pdf|zip|woff2?|ttf|eot|mp4|mp3)$/i.test(filePath);
  if (isBinaryExtension) {
    return {
      name: data.name,
      path: data.path,
      size: data.size,
      htmlUrl: data.html_url,
      downloadUrl: data.download_url,
      isBinary: true,
      content: ''
    };
  }

  let content = '';
  if (data.content && data.encoding === 'base64') {
    content = decodeBase64Utf8(data.content);
  } else if (data.download_url) {
    const rawRes = await fetch(data.download_url, { signal });
    content = rawRes.ok ? await rawRes.text() : '';
  }

  return {
    name: data.name,
    path: data.path,
    size: data.size,
    htmlUrl: data.html_url,
    downloadUrl: data.download_url,
    isBinary: false,
    content
  };
}

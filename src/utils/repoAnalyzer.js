// Analyzes a GitHub repository's metadata, languages, file tree, manifests, and README
// to extract space-optimized project details and personalized study topics.

const LANG_COLORS = {
  JavaScript: '#EAB308',
  TypeScript: '#2563EB',
  Python: '#0D9488',
  CSS: '#6366F1',
  HTML: '#EA580C',
  Java: '#B45309',
  'C++': '#3B5BDB',
  C: '#475569',
  Go: '#0284C7',
  Rust: '#C2410C',
  JupyterNotebook: '#D97706',
  'Jupyter Notebook': '#D97706',
  Shell: '#10B981'
};

export function getLanguageColor(lang) {
  return LANG_COLORS[lang] || '#64748B';
}

export function formatRelativeDate(isoStr) {
  if (!isoStr) return 'Recently';
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return 'Recently';
  const diffDays = Math.floor((Date.now() - dt.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Updated today';
  if (diffDays === 1) return 'Updated yesterday';
  if (diffDays < 30) return `Updated ${diffDays}d ago`;
  return `Updated ${dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

export function summarizeReadme(rawText) {
  if (!rawText) return '';
  const cleaned = rawText
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // remove markdown images/badges
    .replace(/<[^>]+>/g, ' ') // strip raw HTML tags
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // keep link text
    .replace(/```[\s\S]*?```/g, (block) => block.split('\n').slice(0, 6).join('\n'))
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (cleaned.length <= 1100) return cleaned;
  return `${cleaned.slice(0, 1100).trim()}...`;
}

function findMatchingFile(blobs, patterns) {
  for (const rx of patterns) {
    const match = blobs.find((b) => rx.test(b.path));
    if (match) return match.path;
  }
  return null;
}

export function analyzeRepositoryProject({
  repo,
  treeItems = [],
  languages = {},
  packageJsonText = '',
  requirementsText = '',
  readmeText = ''
}) {
  const blobs = treeItems.filter((item) => item.type === 'blob');
  const pathsLower = blobs.map((b) => b.path.toLowerCase());

  // 1. Language percentages
  const totalBytes = Object.values(languages || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
  const languageStats = Object.entries(languages || {})
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: totalBytes > 0 ? Math.max(1, Math.round((bytes / totalBytes) * 100)) : 0,
      color: getLanguageColor(name)
    }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 6);

  if (languageStats.length === 0 && repo?.language) {
    languageStats.push({
      name: repo.language,
      bytes: 1,
      percent: 100,
      color: getLanguageColor(repo.language)
    });
  }

  // 2. Parse manifests for real packages
  const pkgNames = new Set();
  if (packageJsonText) {
    try {
      const parsed = JSON.parse(packageJsonText);
      Object.keys(parsed.dependencies || {}).forEach((k) => pkgNames.add(k.toLowerCase()));
      Object.keys(parsed.devDependencies || {}).forEach((k) => pkgNames.add(k.toLowerCase()));
    } catch {
      // ignore invalid package.json
    }
  }
  if (requirementsText) {
    requirementsText
      .split(/\r?\n/)
      .map((line) => line.trim().split(/[=<>!~[\s]/)[0].toLowerCase())
      .filter(Boolean)
      .forEach((p) => pkgNames.add(p));
  }

  const hasPkg = (candidates) => candidates.some((c) => pkgNames.has(c) || Array.from(pkgNames).some((p) => p.includes(c)));
  const hasFile = (rx) => pathsLower.some((p) => rx.test(p));

  const combinedText = [
    repo?.name || '',
    repo?.description || '',
    ...(repo?.topics || []),
    ...Array.from(pkgNames),
    readmeText.slice(0, 1800)
  ]
    .join(' ')
    .toLowerCase();

  // 3. Detected Tech Stack Pills
  const detectedStack = [];
  const addStack = (label) => {
    if (!detectedStack.includes(label)) detectedStack.push(label);
  };

  if (hasPkg(['react'])) addStack('React');
  if (hasPkg(['next'])) addStack('Next.js');
  if (hasPkg(['vite'])) addStack('Vite');
  if (hasPkg(['typescript']) || hasFile(/\.tsx?$/)) addStack('TypeScript');
  if (hasPkg(['tailwindcss']) || hasFile(/tailwind\.config/)) addStack('Tailwind CSS');
  if (hasPkg(['express'])) addStack('Express');
  if (hasPkg(['fastapi'])) addStack('FastAPI');
  if (hasPkg(['flask'])) addStack('Flask');
  if (hasPkg(['django'])) addStack('Django');
  if (hasPkg(['langchain', 'langgraph', 'llamaindex'])) addStack('LangChain / Agents');
  if (hasPkg(['openai', 'google-genai', '@google/genai', 'anthropic', 'groq'])) addStack('LLM SDK');
  if (hasPkg(['chromadb', 'faiss', 'pinecone', 'qdrant', 'pgvector'])) addStack('Vector DB / RAG');
  if (hasPkg(['torch', 'tensorflow', 'scikit-learn', 'transformers', 'numpy', 'pandas'])) addStack('ML / Data Science');
  if (hasPkg(['prisma', 'mongoose', 'sqlalchemy', 'pg', 'mysql', 'sqlite']) || hasFile(/\.sql$/)) addStack('Database / SQL');
  if (hasFile(/dockerfile|docker-compose/)) addStack('Docker');
  if (hasFile(/^\.github\/workflows\//)) addStack('CI/CD Workflows');
  if (hasFile(/\.ipynb$/)) addStack('Jupyter Notebooks');

  if (detectedStack.length === 0 && repo?.language) {
    addStack(repo.language);
  }

  // 4. Key Architecture Files (click to open directly in code explorer)
  const keyFileCandidates = [
    /^readme\.md$/i,
    /^package\.json$/i,
    /^requirements\.txt$/i,
    /^pyproject\.toml$/i,
    /^src\/app\.(jsx?|tsx?)$/i,
    /^src\/main\.(jsx?|tsx?)$/i,
    /^app\.(py|js|ts)$/i,
    /^main\.(py|go|cpp|java|rs)$/i,
    /^index\.(html|js|ts)$/i,
    /dockerfile/i
  ];
  const keyFiles = [];
  for (const rx of keyFileCandidates) {
    const found = blobs.find((b) => rx.test(b.path));
    if (found && !keyFiles.includes(found.path)) {
      keyFiles.push(found.path);
    }
    if (keyFiles.length >= 6) break;
  }
  if (keyFiles.length < 4) {
    for (const b of blobs) {
      if (/\.(jsx?|tsx?|py|java|cpp|go|rs|sql)$/i.test(b.path) && !keyFiles.includes(b.path)) {
        keyFiles.push(b.path);
      }
      if (keyFiles.length >= 6) break;
    }
  }

  // 5. Synthesize Important Study Topics tailored to this repo
  const topics = [];
  const pushTopic = (topic) => {
    if (!topics.some((t) => t.id === topic.id)) {
      topics.push(topic);
    }
  };

  // AI / RAG / Agents
  if (/\b(rag|vector|embedding|chromadb|faiss|pinecone|retrieval|chunk)\b/.test(combinedText)) {
    pushTopic({
      id: 'rag-pipeline',
      title: 'RAG Architecture, Chunking & Vector Retrieval',
      layer: 'RAG & Search',
      courseCategory: 'RAG',
      reason: 'Understand document splitting, embedding similarity, top-k retrieval quality, and grounding prompts.',
      relatedFile: findMatchingFile(blobs, [/rag|vector|embed|retriev/i, /\.py$/i, /readme\.md$/i])
    });
  }

  if (/\b(agent|mcp|llm|openai|gemini|anthropic|langchain|langgraph|prompt|gpt)\b/.test(combinedText)) {
    pushTopic({
      id: 'agentic-llm',
      title: 'LLM Tool Calling, Context & Prompt Engineering',
      layer: 'AI & Agents',
      courseCategory: 'MCP & Agentic AI',
      reason: 'Study structured tool schemas, context window management, fallback handling, and response evaluation.',
      relatedFile: findMatchingFile(blobs, [/agent|mcp|llm|chat|prompt/i, /\.py$|\.ts$/i])
    });
  }

  if (/\b(torch|tensorflow|sklearn|scikit|pandas|numpy|model|train|dataset|neural|ml)\b/.test(combinedText) || hasFile(/\.ipynb$/)) {
    pushTopic({
      id: 'ml-pipeline',
      title: 'Feature Engineering, Model Training & Evaluation',
      layer: 'AI & ML',
      courseCategory: 'AI & ML',
      reason: 'Review data preprocessing pipelines, overfitting prevention, validation splits, and inference metrics.',
      relatedFile: findMatchingFile(blobs, [/\.ipynb$/i, /train|model|predict/i])
    });
  }

  // Frontend React / JS / UI
  if (hasPkg(['react', 'next', 'vue']) || hasFile(/\.(jsx|tsx)$/)) {
    pushTopic({
      id: 'react-hooks-state',
      title: 'Component Lifecycle, Hooks & Memoized State',
      layer: 'Frontend',
      courseCategory: 'Programming Languages',
      reason: 'Trace how state updates, useEffect dependencies, and useMemo prevent unnecessary re-renders.',
      relatedFile: findMatchingFile(blobs, [/src\/app\.(jsx|tsx)/i, /src\/components\//i])
    });
    pushTopic({
      id: 'responsive-css-tokens',
      title: 'Design Tokens, CSS Grid & Mobile Responsiveness',
      layer: 'UI Architecture',
      courseCategory: 'System Design',
      reason: 'Study CSS custom properties, theme switching, and fluid grid breakpoints across screen sizes.',
      relatedFile: findMatchingFile(blobs, [/index\.css$|app\.css$|globals\.css$/i, /\.css$/i])
    });
  }

  // APIs, Services & Async
  if (hasFile(/service|api|client|route|controller|server/) || /\b(fetch|axios|fastapi|express|rest|graphql|endpoint)\b/.test(combinedText)) {
    pushTopic({
      id: 'api-resilience',
      title: 'REST API Design, Caching & Rate-Limit Resilience',
      layer: 'System Design',
      courseCategory: 'System Design',
      reason: 'Examine request headers, TTL caching, HTTP error recovery, and async Promise/await concurrency.',
      relatedFile: findMatchingFile(blobs, [/service|api|client|server|route/i])
    });
  }

  // Storage / Persistence / Database
  if (/\b(localstorage|indexeddb|sqlite|postgres|mongo|prisma|sql|database|schema|storage)\b/.test(combinedText) || hasFile(/storage|db|schema|\.sql$/)) {
    pushTopic({
      id: 'data-persistence',
      title: 'Data Modeling, Sanitization & Persistence Contracts',
      layer: 'Data Layer',
      courseCategory: 'System Design',
      reason: 'Learn schema validation, backward-compatible migrations, and safe serialization/deserialization.',
      relatedFile: findMatchingFile(blobs, [/storage|db|schema|model|\.sql$/i])
    });
  }

  // DSA / Algorithms / Core Language
  if (/\b(dsa|algorithm|leetcode|graph|tree|dp|sorting|array|cp|interview)\b/.test(combinedText) || ['C++', 'Java', 'C'].includes(repo?.language)) {
    pushTopic({
      id: 'dsa-complexity',
      title: 'Time/Space Complexity & Core Data Structures',
      layer: 'CS & DSA',
      courseCategory: 'Programming Languages',
      reason: 'Revisit asymptotic analysis, recursion vs iteration trade-offs, and optimal container selection.',
      relatedFile: findMatchingFile(blobs, [/\.(cpp|java|py|c)$/i])
    });
  }

  // Python core
  if (repo?.language === 'Python' || hasFile(/\.py$/)) {
    pushTopic({
      id: 'python-internals',
      title: 'Python Typing, Virtual Envs & Async Execution',
      layer: 'Core Language',
      courseCategory: 'Programming Languages',
      reason: 'Focus on clean module packaging, dependency pinning, exception hierarchies, and async I/O.',
      relatedFile: findMatchingFile(blobs, [/requirements\.txt|pyproject\.toml/i, /\.py$/i])
    });
  }

  // DevOps / Docker / CI
  if (hasFile(/dockerfile|docker-compose|\.github\/workflows/)) {
    pushTopic({
      id: 'devops-ci',
      title: 'Containerization, Multi-Stage Builds & CI Pipelines',
      layer: 'DevOps',
      courseCategory: 'System Design',
      reason: 'Study reproducible build environments, environment secret handling, and automated checks.',
      relatedFile: findMatchingFile(blobs, [/dockerfile|\.github\/workflows/i])
    });
  }

  // Ensure meaningful baseline study topics for any repo
  if (topics.length < 3) {
    pushTopic({
      id: 'code-modularity',
      title: `${repo?.language || 'Project'} Modularity & Separation of Concerns`,
      layer: 'Architecture',
      courseCategory: 'System Design',
      reason: 'Analyze how entry points, utilities, and state boundaries divide responsibilities cleanly.',
      relatedFile: keyFiles[0] || null
    });
    pushTopic({
      id: 'error-edge-cases',
      title: 'Defensive Error Handling & Edge-Case Validation',
      layer: 'Engineering',
      courseCategory: 'Programming Languages',
      reason: 'Inspect input sanitization, empty/loading states, and graceful fallback paths across modules.',
      relatedFile: findMatchingFile(blobs, [/\.(jsx?|tsx?|py|java|cpp|go)$/i])
    });
    pushTopic({
      id: 'deployment-build',
      title: 'Production Bundling, Environment Vars & Deployment',
      layer: 'System Design',
      courseCategory: 'System Design',
      reason: 'Review build scripts, static asset optimization, and safe configuration outside source control.',
      relatedFile: findMatchingFile(blobs, [/package\.json|vite\.config|readme\.md/i])
    });
  }

  return {
    languageStats,
    detectedStack,
    keyFiles,
    studyTopics: topics.slice(0, 8),
    readmeSummary: summarizeReadme(readmeText),
    fileCount: blobs.length,
    folderCount: treeItems.filter((item) => item.type === 'tree').length
  };
}

# PathFlow — Modern Learning, Exam & Career Operating System

[![React](https://img.shields.io/badge/Frontend-React%2018-blue.svg?logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Bundler-Vite%205-purple.svg?logo=vite)](https://vitejs.dev/)
[![Deployment](https://img.shields.io/badge/Deploy-Vercel-black.svg?logo=vercel)](https://vercel.com/)
[![Theme](https://img.shields.io/badge/Theme-Light%20%7C%20Dark%20Mode-yellow.svg)](#-light--dark-theme-feature)

**PathFlow** is a client-side **React 18 + Vite 5 Single Page Application (SPA)** designed for managing **Target Exams (with Category-Wise Syllabus & Weightages)**, **Courses, Roadmaps & Study Notes**, and **GitHub Repository Study & Code Exploration**.

It features full **Light & Dark mode**, a dynamic interactive calendar with real-time countdowns, local-first workspace persistence with JSON backup/restore, and pre-configured **Vercel** static SPA deployment.

> **Architecture Note:** PathFlow currently runs entirely in the browser with `localStorage` persistence (`pathflow_workspace_v8`, `pathflow_repo_study_v1`, `pathflow_theme_mode`, `pathflow_sidebar_collapsed`) and direct GitHub REST API v3 calls. There is no server backend or database in this repository.

---

## Light & Dark Theme Feature

- **Instant Header Toggle**: Moon/Sun toggle button in the top header bar.
- **Settings Theme Selector**: Visual theme preview cards in `SettingsView`.
- **Persistent Preference**: Saved to `localStorage` (`pathflow_theme_mode`).
- **Custom Tuned Palettes**:
  - **Light Mode**: Solid royal indigo, orchid pink (`#FFA1F5`), & vibrant orange (`#F97316`) on crisp alabaster (`#F4F5FB` background, `#FFFFFF` cards, `#2B3AE0` primary).
  - **Dark Mode**: Royal midnight slate (`#090D1C` background, `#11162B` cards, `#7082FF` primary, `#FFA1F5` orchid pink, `#FB923C` orange).

---

## Dynamic Calendar & Real-Time Date Features

- **Local Timezone Date Calculations**: Local `YYYY-MM-DD` parsing and countdowns down to the second (`dateUtils.js`).
- **Interactive Month Navigation**: Previous/Next month controls and a `Today` jump button in `CalendarCard` and `Header`.
- **Color-Coded Calendar Dates**: Visual cell & dot color-coding for `Exam` (Royal Blue), `Reg End` (Orange), `Reg Open` (`#FFA1F5` Pink), and `Milestone` (Emerald), with an inline legend and animated month transitions via `framer-motion`.
- **Date-Pinned & Daily Milestones**: Filterable timeline supporting both daily focus blocks and date-specific milestones.

---

## Core Modules

### 1. Target Exams & Syllabus Tracker (`ExamsView` & `ExamDetailView`)
- **4 Exam Categories**: `Technical`, `Non Technical`, `PSU`, and `Offcampus`.
- **Registration & Countdown Tracking**: Live registration window states (`open`, `upcoming`, `completed`, `closed`) and exam day countdowns.
- **Exam Detail Bento View (`ExamDetailView`)**: Schedule & countdowns, pattern & marking scheme, cutoff vs. target margin, and interactive category-grouped syllabus status toggles.
- **Syllabus & Topic Manager (`SubjectManagerModal`)**: Built-in presets (GATE CS, ISRO CS, SSC CGL, UPSC CSE Prelims, TCS NQT), category quick-picks, custom topics, and per-topic **Number of Questions & Marks** tracking.
- **Dual View Switcher**: Grid Cards view and Comparative Matrix Table view.

### 2. Courses, Roadmaps & Study Notes (`CoursesView`)
- **Track Categories**: `Programming Languages`, `System Design`, `AI & ML`, `RAG`, `MCP & Agentic AI`, and `Notes & Material`.
- **AI Engineer Roadmap 2026 Strip**: Quick links to roadmap phases (`L0-L3` through `L12-L15`).
- **Status Toggle & Safe Links**: Toggle `In Progress` / `Completed` and bookmark GitHub repos or study topics directly from `GithubView`.

### 3. GitHub Code & Project Study Hub (`GithubView`)
- **Live GitHub REST API v3 Client (`githubService.js`)**: Connect by username and optional Personal Access Token (for private repos and 5,000 req/hr rate limits) with 3-minute in-memory TTL caching and request cancellation.
- **Automated Repo Analysis (`repoAnalyzer.js`)**: Detects languages, frameworks/stack from `package.json`/`requirements.txt`, key architecture files, README highlights, and tailored study topics.
- **2-Pane Source Code Explorer**: Nested file tree, file search, line-numbered viewer, clipboard copy, and image/SVG preview.

### 4. Workspace Settings & Safe Backups (`SettingsView`)
- **Workspace Identity**: Customize display name, subtitle, and app title (also synced to `document.title`).
- **Export / Import JSON**: Exports workspace data and repo study notes while **automatically stripping GitHub PAT tokens** for security.
- **Restore Demo Seed / Clear All Data**: Restore the initial demo dataset or clear to an empty workspace.

---

## Local Setup, Testing & Deployment

### Prerequisites
- Node.js 20+ (tested on Node 20.11.1)
- npm

### Commands

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Run unit tests (Node built-in test runner)
npm test

# Build for production (outputs to dist/)
npm run build
```

### Deployment on Vercel

Pre-configured with `vercel.json` for static SPA deployment with catch-all client routing to `/index.html`.

---

## License

This project is open-source under the MIT License.

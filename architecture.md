# Architecture Documentation

## Project overview

Educational site hosting **interactive science simulations** (HKDSE / secondary level): physics, chemistry, biology, integrated science, astronomy, and related folders. Each simulation is typically a **standalone HTML** file using CDN libraries (Tailwind, Chart.js, Three.js, MathJax, etc.).

The same codebase may be deployed as:

| Mode | Entry | Purpose |
|------|--------|---------|
| **SPA frontend (recommended)** | `app/` | Catalogue, self-study courses, notes, worksheets, quizzes, flashcards, articles, science pages, pronunciation, oral explanation, SDL dashboard, assignments, **summer homework**, science tutor |
| **Legacy redirect** | `index.php` | 302 → `app/` |
| **REST API** | `api/v1/` | JSON endpoints for catalogue, auth, CRUD, review, classes, worksheet assignments, summer homework |
| **Optional redirect** | `index.html` | If `.env` sets validated `DEFAULT_REDIRECT_URL`, sync XHR then `location.replace` |
| **Static hosting** | Individual HTML under `physics/`, `chem/`, … | GitHub Pages–style; **no DB** |
| **Code Space** | `codespace/index.html` | Standalone HTML/CSS/JS live editor (linked from admin) |

**Related repositories (typical setup)**

- **`science_sims`** — canonical app + DB + admin (this tree).
- **`qos-lkb.github.io`** — GitHub Pages mirror / user site; may track the same or a subset of static assets.

---

## Technology stack

### Core

- **HTML5**, **CSS3**, **Vanilla JS**; **Tailwind CSS** via CDN on many pages.
- **PHP 8+** (`declare(strict_types=1);`) for admin, auth, API, DB access.
- **MariaDB / MySQL** for catalogue, learning content, users, roles, classes, assignments (see **`schema.sql`**).
- **Timezone**: `Asia/Hong_Kong` across PHP, MySQL session, and frontend display.

### CDN libraries (representative)

| Library | Typical use |
|---------|----------------|
| Tailwind CSS | Layout, admin UI, SPA shell |
| Chart.js | Graphs in simulations |
| MathJax 3 | Equations (simulations; SPA notes / worksheets / summer homework) |
| Three.js (+ OrbitControls) | 3D sims |
| html2canvas | Simulation modal PNG capture |
| DOMPurify | Sanitized Markdown in SPA |
| jsPDF | Learning note PDF export |
| React 18 + Babel standalone | Selected sims only |

### PHP includes (`includes/`)

| File | Role |
|------|------|
| `config.php` | Loads `.env`, merges `config.local.php`, DB DSN |
| `db.php` | PDO connection |
| `auth.php`, `bootstrap.php` | Sessions, CSRF, impersonation, `bootstrap_public()` |
| `simulations_lib.php`, `simulation_save.php` | Simulation CRUD |
| `learning_tools_lib.php`, `lt_qb_migrate_lib.php`, `articles_lib.php` | Legacy MCQ tools (frozen) + migrate helpers; science articles |
| `learning_notes_lib.php`, `worksheets_lib.php` | Notes and worksheets |
| `worksheet_blocks_lib.php` | Parse worksheet Markdown embed blocks |
| `worksheet_assignments_lib.php`, `worksheet_permissions_lib.php` | Assignments, submissions, grading |
| `learning_videos_lib.php`, `topic_items_lib.php` | Course videos and curriculum items |
| `question_bank_lib.php` | Question banks (multi-type) |
| `classes_lib.php`, `qsis_import_lib.php` | Class/course management, QSIS import |
| `qsis_auth_lib.php` | Login id = QSIS username (no `@qos.edu.hk`); verify QSIS `password_hash` only |
| `summer_homework_lib.php` | S1/S2 summer homework: grading, due dates, class report, attempt analytics |
| `adaptive_lib.php`, `learning_analytics_lib.php`, `learning_assessment_lib.php` | SDL, mastery, attempts |
| `user_names_lib.php`, `account_lib.php` | Bilingual names, profile helpers |
| `api_response.php`, `api_auth.php`, `api_rate_limit.php` | REST JSON helpers |
| `user_admin.php` | Roles (`admin`, `teacher`, `student`), permissions matrix |
| `data_dictionary_lib.php` | Table/column descriptions for `data_dictionary.md` |
| `flashcard_sets_lib.php` | Flashcard sets, reviews, quiz attempts |
| `tutor_lib.php` | Science tutor (xAI chat; tables auto-created) |
| `pronunciation_lib.php` | Term pronunciation scoring (audio not stored) |
| `explanation_lib.php` | Spoken explanations; subject/question bank |
| `science_edu_lib.php` | Science pages on disk (`science-edu/`, no DB) |
| `sim_html_agent_lib.php`, `sim_topic_classify_lib.php`, `sim_screenshot_lib.php`, `sim_recovery_classify_lib.php` | Simulation HTML assist, topic classify, screenshots, recovery |
| `db_backup_lib.php` | Server-side SQL dumps under `backup/` |
| `course_discussions_lib.php` | Class topic threads, replies, reactions |
| `student_coursework_lib.php` | Class coursework KPIs, inbox, school overview |
| `spa_nav_lib.php` | Front nav visibility and order |
| `schema_runtime.php` | `CREATE TABLE IF NOT EXISTS` on first use |

---

## Database schema

Single canonical file: **[`schema.sql`](schema.sql)** — full MariaDB schema for fresh installs.

```bash
mysql -u USER -p DB_NAME < schema.sql
```

- **No FOREIGN KEY** constraints; relations enforced in PHP libs.
- **Timezone**: set `APP_TIMEZONE=Asia/Hong_Kong` in `.env`; schema sets session `+08:00`.
- **Seed data**: roles (`admin`, `teacher`, `student`), all permissions, default role grants, system user (`system@science-sims.internal`).
- **Admin account**: create via SPA `/app/admin/users` after import (no bundled default password).
- **Existing databases**: re-importing `schema.sql` **drops all tables** — back up first via SPA `/app/admin/db`.
- **Incremental upgrades**: new tables and columns are created on first API use by PHP `*_ensure_schema()` (`includes/schema_runtime.php`). Keep **`schema.sql`** and **`schema_upgrade_all.sql`** in sync. `php scripts/apply_schema.php` (or importing the upgrade file) remains available; `--status` shows progress.

| File | Purpose |
|------|---------|
| `schema.sql` | Full schema for new databases |
| `schema_upgrade_all.sql` | Single idempotent upgrade for existing DBs |
| `schema_drop_quiz_legacy.sql` | Optional DROP of legacy quiz / learning_tools tables |

### Full API direction

Learner SPA and admin UI use **`/api/v1` only** (session + CSRF). `admin/` and `portal/` PHP files redirect into the SPA. Contract: [`docs/openapi.yaml`](docs/openapi.yaml). Gap list: [`docs/api_gaps.md`](docs/api_gaps.md)（後台主線已收斂為 API + SPA）. Routes registered in [`api/v1/build_router.php`](api/v1/build_router.php). Simulation HTML stays on disk (`simulations.html_path`); do not copy the body into the database. Path aliases: `scripts/sim_path_aliases.php`. New sims: [`templates/sim_skeleton.html`](templates/sim_skeleton.html) + checklist [`docs/sim_standards.md`](docs/sim_standards.md); lint with `php scripts/check_sim_standards.php`.

### Tables (summary)

| Group | Tables |
|-------|--------|
| Auth | `users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `api_rate_limits` |
| Catalogue | `subjects`, `topics`, `simulations`, `tags`, `simulation_tags` |
| Content | `question_banks`, `qb_*`, `science_articles`, `article_*`, `learning_notes`, `worksheets`, `learning_videos`, `topic_learning_items`, `flashcard_sets`, `flashcard_cards`, `flashcard_card_reviews`（`learning_tools`／`quiz_*` 已凍結，見 Phase 7） |
| Question banks | `qb_questions`, `qb_mcq_options`, `qb_question_parts`, `qb_fill_blanks`, `qb_question_media` |
| Classes & SDL | `classes` (incl. `form_level`, `course_subject`), `class_enrollments` (MOI), `student_profiles`, `learning_events`, `learning_attempts`, `learning_responses`, `topic_mastery`, `learning_goals`, `content_bookmarks` |
| Discussions | `course_discussion_threads`, `course_discussion_posts`, `course_discussion_reactions` |
| Assignments | `worksheet_assignments`, `worksheet_assignment_students`, `worksheet_submissions` |
| Summer homework | `summer_homework_items` (+ `content_refs_json`), `summer_homework_media`, `summer_homework_questions` (+ `multi_select` / `match_mode`), options / blanks / attempts |
| Practice & tutor | `pronunciation_attempts`, `explanation_subjects`, `explanation_questions`, `explanation_attempts`, `tutor_conversations`, `tutor_messages`, `tutor_settings` |
| SPA settings | `spa_nav_visibility`, `spa_nav_order` |
| Ops | `admin_audit_log`, `schema_migrations` |
| Disk, not DB | `science-edu/`（`nav.json`、`pages/`、`images/`） |

---

## REST API (`api/v1/`)

Front controller: [`api/index.php`](api/index.php). Session cookie auth (`SCI_SIM_SESSID`); mutating requests require `X-CSRF-Token`.

Handlers live under [`api/v1/handlers/`](api/v1/handlers/). [`api/v1/router.php`](api/v1/router.php) dispatches; the route table is [`api/v1/build_router.php`](api/v1/build_router.php).

### Public / catalogue

| Method | Path | Description |
|--------|------|-------------|
| GET | `/catalog` | Simulations tree + published learning content |
| GET | `/courses`, `/courses/{subject}` | Self-study course structure |
| GET | `/simulations/{slug}`, `/simulations/{slug}/html` | Simulation metadata / iframe HTML |
| GET/POST | `/simulations/contribute` | Public contribute form bootstrap / submit (pending_review) |
| GET | `/learning-tools/{slug}`, `/question-banks/{slug}`, `/articles/{slug}` | Quiz（相容 LT）／試題庫／文章 |
| GET | `/learning-notes/{slug}`, `/worksheets/{slug}` | Notes / worksheets |
| GET | `/learning-videos/{slug}` | Embedded video metadata |
| GET | `/question-banks/{slug}` | Question bank (student view) |
| GET | `/flashcard-sets`, `/flashcard-sets/{slug}` | Published flashcard sets |
| POST | `/flashcard-sets/{slug}/reviews`, `/flashcard-sets/{slug}/attempts` | Spaced review and set quiz |
| GET | `/subjects` | Subject list |
| GET/POST | `/pronunciation`, `/pronunciation/attempts` | Term list; score a recording (not stored) |
| GET/POST | `/explain`, `/explain/attempts` | Spoken-explanation prompts and attempts |

Answer keys for quizzes: `GET …/{slug}/answers` on learning-tools, articles, question-banks (authenticated / role-gated as implemented).

### Auth & account

| Method | Path | Description |
|--------|------|-------------|
| GET | `/auth/me` | Current user (includes impersonation state) |
| POST | `/auth/login`, `/auth/logout` | Session login / logout |
| POST | `/auth/register` | Student self-registration (invite code) |
| POST | `/auth/student-profile` | Update student profile |
| POST | `/auth/profile` | Account settings |
| POST | `/auth/dev-login` | Local-only passwordless login (`APP_ENV=local`) |
| POST | `/auth/stop-impersonation` | End admin impersonation session |

### Student SDL (`/learning/*`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/learning/dashboard` | Student SDL dashboard data |
| POST | `/learning/events` | Batch learning events |
| GET | `/learning/events/summary` | Learning time summary |
| POST/GET | `/learning/attempts` | Submit or list quiz attempts |
| GET | `/learning/mastery` | Topic mastery scores |
| GET | `/learning/progress` | Content completion by topic |
| POST | `/learning/goals` | Save weekly learning goal |
| GET | `/learning/recommendations` | Adaptive recommendations |
| GET | `/learning/adaptive-quiz` | Adaptive quiz for topic |
| GET | `/learning/streak`, `/learning/badges`, `/learning/class-leaderboard` | Streak, badges, class leaderboard |
| GET/POST | `/learning/bookmarks` | List or toggle content bookmarks |

### Student worksheet assignments

| Method | Path | Description |
|--------|------|-------------|
| GET | `/student/worksheet-assignments` | List assigned worksheets |
| GET | `/student/worksheet-assignments/{id}` | Assignment detail + worksheet |
| POST | `/student/worksheet-assignments/{id}/submit` | Submit responses |

### Teacher classes & assignments

| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/teacher/classes` | Teacher class list / create |
| POST | `/teacher/classes/{id}/enroll` | Enroll students by email |
| POST | `/teacher/classes/{id}/invite` | Reset class invite code |
| GET | `/teacher/classes/{id}/report` | Class learning report |
| GET | `/teacher/classes/{id}/report.csv` | Export class report CSV |
| GET | `/teacher/classes/{id}/students/{user_id}` | Student detail in class |
| GET/POST | `/teacher/classes/{id}/worksheet-assignments` | List / create class assignments |
| GET/POST | `/teacher/worksheet-assignments/{id}` | Assignment detail / update |
| POST | `/teacher/worksheet-submissions/{id}/grade` | Grade submission + feedback |
| GET | `/teacher/worksheets` | Worksheets available to teacher |
| GET | `/teacher/inbox`, `/teacher/inbox/count` | Pending marks and overdue work |
| GET | `/course-discussions` | Threads for a class topic |
| POST | `/course-discussions/posts` | Student post (starts `pending`) |
| POST | `/course-discussions/posts/{id}/reactions` | Toggle a reaction |

### Summer homework (S1 / S2)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/summer-homework` | Published items (students filtered by form level) |
| GET | `/summer-homework/{slug}` | Item + questions (no answer keys) + user progress |
| POST | `/summer-homework/{slug}/submit` | Grade & always INSERT a new attempt |
| GET/POST/DELETE | `/admin/summer-homework` | Admin list / create / delete |
| GET | `/admin/summer-homework/{id}` | Admin item detail with answers |
| POST/DELETE | `/admin/summer-homework/{id}/media` | Upload / delete item images |
| POST | `/admin/summer-homework/{id}/import-questions` | Copy questions from a question bank |

Handler: `api/v1/handlers/summer_homework.php`. Business logic: `includes/summer_homework_lib.php`.

### Tutor, pronunciation, explanations

| Method | Path | Description |
|--------|------|-------------|
| GET | `/tutor/status` | Whether the tutor is enabled for this user |
| GET/PUT | `/tutor/settings` | Chatbot on/off, model, system prompt (`user.manage`) |
| GET/POST | `/tutor/conversations` | List or start a conversation |
| POST | `/tutor/chat` | Stream a reply (server holds `XAI_API_KEY`) |
| GET | `/admin/explanations` | Attempt review |
| GET/POST | `/admin/explanations/bank`, `…/subjects`, `…/questions` | Explanation subject and question CRUD |

Text chat uses xAI first. If the key is missing or the API fails, optional **LM Studio** (`LLM_FALLBACK`) answers. Speech transcription stays on xAI (`grok-voice-transcribe-2.0`).

### Science pages and simulation ops

Science education pages are **files** under `science-edu/` (`nav.json`, `pages/*.html`, `images/`). The SPA reads them at `/science` and `/science/{slug}` (DOMPurify). Editors use:

| Method | Path | Description |
|--------|------|-------------|
| GET/PUT | `/admin/science-edu` | Read or replace `nav.json` |
| POST | `/admin/science-edu/pages`, `/admin/science-edu/images` | Create a page; upload an image |
| GET/PUT/DELETE | `/admin/science-edu/pages/{slug}` | Page HTML |

| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/admin/simulations/html-agent` | Revise or draft simulation HTML (preview until save) |
| GET/POST | `/admin/simulations/topic-classify` | Suggest topics for unclassified sims |
| GET/POST | `/admin/simulations/screenshots` | Fill missing or refresh screenshots |
| GET/POST | `/admin/simulations/export-html`, `/import-disk`, `/recovery` | Write HTML to disk, import disk files, recover lost rows |
| GET/POST | `/admin/db/backups`, `POST /admin/db/backups/delete` | List, create, delete server dumps |
| GET | `/admin/db/backups/{filename}` | Download a dump |
| GET | `/admin/school-overview` | School coursework overview |

### Admin / contributor (RBAC)

| Method | Path | Description |
|--------|------|-------------|
| GET/POST/DELETE | `/admin/simulations` | Simulation CRUD |
| POST | `/admin/simulations/upload-html`, `/admin/simulations/upload-screenshot` | Simulation editor uploads |
| GET/POST | `/admin/simulations/preview-html` | Editor sandbox preview (simulation CSP, not the SPA CSP) |
| GET/POST/DELETE | `/admin/question-banks` | Question bank CRUD（canonical） |
| GET/POST/DELETE | `/admin/flashcard-sets` | Flashcard set CRUD；cards at `/admin/flashcard-sets/{id}/cards` |
| GET/POST/DELETE | `/admin/learning-tools` | **Frozen** — writes return 410（Phase 7） |
| GET/POST/DELETE | `/admin/articles` | Article CRUD |
| GET/POST/DELETE | `/admin/learning-notes` | Learning note CRUD |
| GET/POST/DELETE | `/admin/worksheets` | Worksheet CRUD |
| GET/POST/DELETE | `/admin/learning-videos` | Learning video CRUD |
| GET/POST/DELETE | `/admin/question-banks` | Question bank CRUD |
| GET/POST/DELETE | `/admin/topic-items` | Course curriculum item ordering |
| GET/POST/DELETE | `/admin/classes` | Class CRUD (admin) |
| GET/PUT|POST | `/admin/nav-menu` | SPA main menu visibility + order (`user.manage`) |
| GET | `/nav-menu` | Visible nav items + order for current audience |
| GET | `/review-queue` | Pending review items |
| POST | `/review/{type}/{id}/publish\|reject` | Approve or reject content |

Pending lists for contributors: `GET /{type}/pending` on learning-tools, articles, learning-notes, worksheets, learning-videos.

---

## Frontend SPA (`app/`)

**Vite + ESM** (`app/src/`); build with `cd app && npm run build` → `app/dist/`. Design tokens: teal `brand-*` + amber `accent-*` in `tailwind.config.js` / `app.css`.

| Module | Role |
|--------|------|
| `api.js`, `auth.js` | REST client, session, account menu |
| `router.js`, `app.js` | Client routes, grouped nav (Learn / Browse / Tasks), mobile bottom nav, admin sidebar |
| `catalog.js`, `simulation.js` | Simulation catalogue (one-click modal launch) and detail page |
| `course.js`, `video.js` | Self-study courses and embedded videos |
| `note.js`, `note-pdf.js` | Learning notes + PDF export |
| `worksheet.js`, `assignments.js` | Worksheets; class assignment list & submit flow |
| `summer-homework.js` | Summer homework list / item / submit (home hub by role when nav `summer` is visible) |
| `dashboard.js`, `learning-tracker.js` | SDL dashboard; page-view / time tracking |
| `quiz.js`, `article.js`, `flashcards.js` | Interactive tools, articles, flashcard review |
| `pronunciation.js`, `explanation.js`, `audio-playback.js` | Term speech and spoken explanations |
| `science-edu.js`, `science-tutor.js` | Science pages; corner tutor chat |
| `markdown.js`, `content-embeds.js`, `inline-edit.js` | Markdown render (+ MathJax), embeds, inline editing |
| `sidebar.js`, `modal-capture.js` | Layout, fullscreen, PNG capture |
| `guest-home.js`, `login.js` | Guest landing hero; SPA login |
| `app-loader.js`, `admin-loader.js` | Route-level lazy load of front and admin modules |

### Navigation IA

- **Desktop**: header groups — 學習 (`courses`, `notes`, `worksheets`, `videos`, `flashcards`, `pronunciation`, `explain`), 探索 (`simulations`, `articles`, `learning`), 作業 (`summer` when visible via `spa_nav_visibility`). 學科網頁 (`/science`) is outside that matrix.
- **Mobile**: bottom nav — 課程 / 模擬 / 筆記 / 更多; subject sidebar remains a drawer.
- **Admin**: `#admin-sidebar` on `/admin/*` (dashboard / teaching / content / platform). Chatbot admin is `/admin/tutor`.

### Main routes

| Section | Paths |
|---------|-------|
| 暑期功課（首頁分流） | `/`（學生：習作列表；教師／管理員：任教課程入口）、`/summer-homework`, `/summer-homework/{slug}` |
| 自學課程 | `/courses`, `/course/{subject}/{topic}` |
| 課程及學習筆記 | `/learning-notes`, `/note/{slug}` |
| 工作紙 | `/worksheets`, `/worksheet/{slug}` |
| 模擬程式 | `/simulations`（卡片直接開 modal）、`/simulation/{slug}`（說明）、`/simulations/contribute` |
| 科學文章 | `/articles`, `/article/{slug}` |
| 科學教育網頁 | `/science`, `/science/{slug}`（讀 `science-edu/` 靜態檔） |
| 試題庫測驗 | `/learning-tools`, `/quiz/{slug}`（資料來自 question banks） |
| 閃卡 | `/flashcards`, `/flashcards/{slug}` |
| 讀音／口述解釋 | `/pronunciation`, `/explain` |
| SDL 儀表板 | `/dashboard` |
| 工作紙作業 | `/assignments`, `/worksheet/{slug}?assignment={id}` |

Simulations open in a **sandboxed iframe** via `/api/v1/simulations/{slug}/html`. Markdown content is rendered client-side with **DOMPurify**; notes / worksheets / summer homework support **MathJax** (`$…$` / `$$…$$`).

---

## Data & admin (current model)

- **Catalogue data** comes from **MariaDB** (`/api/v1/catalog`). Disk HTML is source of truth via `simulations.html_path`. `scripts/sync_simulations_to_db.php` only checks that those files exist. `index.csv` is retired (`docs/reference/index.csv.bak`).
- **Content types** (each with `draft` → `pending_review` → `published` workflow):

| Tables | Purpose |
|--------|---------|
| `simulations`, `subjects`, `topics` | Simulation catalogue |
| `question_banks`, `qb_*` | Canonical multi-type question banks |
| `learning_tools`, `quiz_*` | **Legacy** four-option MCQ（frozen; migrate then DROP） |
| `science_articles`, `article_*` | Markdown articles + comprehension |
| `learning_notes` | Bilingual notes (Markdown) |
| `worksheets` | Worksheet content (Markdown + embed blocks) |
| `learning_videos` | Bilingual embed URLs (YouTube, Vimeo, …) |
| `flashcard_sets`, `flashcard_cards` | Sets in the curriculum (`content_type = flashcard_set`) |
| `topic_learning_items` | Mixed ordering per topic (self-study curriculum) |
| `classes`, `class_enrollments` | Teacher courses; form level, subject, form class, class no, MOI |
| `worksheet_assignments`, `worksheet_assignment_students`, `worksheet_submissions` | Class worksheet workflow |
| `summer_homework_*` | S1/S2 summer assessments (see pattern below) |
| `spa_nav_visibility`, `spa_nav_order` | Per-audience visibility and order (`summer` defaults to hidden; keys include `flashcards`, `pronunciation`, `explain`) |

### Roles & permissions

- **Roles**: `admin`, `teacher`, `student`.
- **Content**: `*.manage_own` (contributors) and `*.manage_any` (admins).
- **Worksheets**: `worksheet.assign_own`, `worksheet.grade_own`, `worksheet.submit_own` (seeded in **`schema.sql`**).
- **Classes**: `class.manage_own`, `class.manage_any` — **only admin** may edit class roster / MOI (`classes_can_edit_students()`).
- **Summer homework**: `summer_homework.manage_own`, `summer_homework.manage_any`, `summer_homework.submit_own`. Teachers/admins with review access (`sh_can_review`) may view all items' answers and analytics; editing remains owner/`manage_any` only.
- **Flashcards**: `flashcard_set.manage_own`, `flashcard_set.manage_any`.
- **Spoken explanations**: `explanation.manage` (or `user.manage`) edits the bank; first explanation API call grants it to admin and teacher.

### Admin pages (representative)

後台 UI 以 SPA **`/app/admin/…`** 為準（經 `/api/v1`）。`admin/*.php`／`portal/*.php` 僅 **302 轉址**（相容舊書籤）。

| Area | SPA routes |
|------|------------|
| Home | `/admin` |
| Users & roles | `/admin/users`、`/admin/permissions`（模仿走 REST） |
| Catalogue | `/admin/subjects`、`/admin/simulations` |
| Learning content | `/admin/learning-notes`、`/admin/worksheets`、`/admin/articles`、`/admin/science-edu`、`/admin/question-banks`、`/admin/flashcard-sets`、`/admin/learning-videos`、`/admin/explanations` |
| Summer homework | `/admin/summer-homework`（含 edit／view／analytics） |
| Curriculum | `/admin/course-curriculum` |
| Classes / courses | `/admin/courses`（含 students／report／worksheets／summer／discussions）、`/admin/inbox`、`/admin/school-overview` |
| Simulations ops | `/admin/export-sim-html`、`/admin/import-disk-simulations`、`/admin/recover-simulations`、`/admin/classify-sim-topics`、`/admin/sim-screenshots` |
| Platform / ops | `/admin/nav-menu`、`/admin/review-queue`、`/admin/tutor`、`/admin/db`、`/admin/qsis-import`、`/admin/data-dictionary` |

- **`portal/`** — Deprecated；302 直連 SPA。
- **`assets/js/`** — 仍含 `admin-api.js`、`user-menu.js` 等（PHP 殼或共用）；SPA 主要用 `ScienceApi`。
- **`assets/css/user-menu.css`** — Shared account dropdown (SPA + admin).

---

## Repository layout (high level)

```
science_sims/
├── app/                   # SPA frontend (Vite; build → app/dist/)
│   ├── src/main.js        # ESM entry
│   ├── src/modules/       # Converted app modules
│   ├── index.php          # Prefers dist/, else index.legacy.html
│   └── package.json
├── api/v1/                # REST router + handlers
├── assets/js/, assets/css/
├── codespace/             # HTML/CSS/JS live editor
├── index.php              # Legacy redirect → app/
├── index.html             # Optional redirect shell
├── default_redirect_url.php # Optional index.html redirect helper
├── login.php, logout.php, register.php
├── simulation_view.php      # 302 → /api/v1/simulations/{slug}/html
├── markdown_reader.php    # Whitelist + admin for sensitive .md
├── index_csv_editor.php     # 302 → /app/admin/simulations
├── docs/openapi.yaml        # API contract stub
├── docs/reference/          # Non-runtime teaching/legacy files
├── scripts/apply_schema.php
├── scripts/sync_simulations_to_db.php
├── src/                     # PSR-4 ScienceSims\
├── tests/                   # PHPUnit
│
├── backup/                # Server-side SQL dumps (HTTP denied)
├── includes/              # PHP config, DB, auth, content libs
├── admin/                 # Redirect shells → /app/admin/…
├── portal/                # Deprecated redirects → SPA
├── schema.sql             # Full database schema (fresh install)
├── schema_upgrade_all.sql # Idempotent upgrade for existing DBs
├── schema_drop_quiz_legacy.sql
│
├── physics/               # HKDSE-style units (01, 02, …, e01–e03)
├── chem/ / chemistry/
├── biology/, science/, astronomy/, …
├── science-edu/           # Science pages: nav.json, pages/, images/ (not in MariaDB)
├── dev/                   # Planning notes (e.g. plan.md)
│
├── .cursorrules           # Cursor AI project rules (summary)
├── .cursor/rules/         # Cursor file-specific rules
├── architecture.md        # This file (canonical; on case-insensitive FS same as ARCHITECTURE.md)
├── change_log.md, README.md, rule.md, prompt.md
└── .env, .env.example
```

---

## Architecture patterns

### 1. Standalone simulation HTML

Self-contained pages, CDN scripts, optional inline JS. No bundler required. Suited for static hosting and embedding from SPA modal (iframe).

### 2. SPA catalogue (`app/`)

- Client fetches **`GET /api/v1/catalog`** and type-specific list endpoints.
- **Course mode** merges notes, sims, worksheets, articles, tools, and videos via `topic_learning_items`.
- **Preview page** for simulations in course flow before opening the modal iframe.
- **Home (`/`)** follows `spa_nav_visibility`. When `summer` is visible for that audience, students see their form’s homework and teachers/admins see teaching courses. When it is hidden, `/` and summer routes go to another visible tab. `summer` defaults to hidden for guest, student, teacher, and admin.

### 3. Worksheet embed blocks

Worksheet Markdown is parsed server-side (`worksheet_blocks_lib.php`) into blocks. Directive lines embed resources:

```
::simulation slug="0105_gas_laws"
::video slug="intro-forces"
::article slug="gas-laws-intro"
::question bank="physics-mcq" id="42" score="2"
```

Rendered in SPA via `content-embeds.js`; assignment submissions store answers in `worksheet_submissions.responses_json` with optional auto-scoring.

### 4. Summer homework (attempts & analytics)

- **Items** (`summer_homework_items`): form_level `1`|`2`, reading or video body, `pass_percent` (default 80), optional `due_at` + `allow_late_submit`.
- **Questions**: `mcq` (2–6 options), `fill_blank` (multiple acceptable answers per blank), `true_false`, `short_answer`, `long_answer` (manual marks; excluded from auto pass %). Upsert on save keeps stable `question_id`. Saving an item **re-grades all existing attempts** against the latest answers / `pass_percent` (keeps `responses_json`, `submitted_at`, `teacher_marks_json`).
- **Every submit** `INSERT`s into `summer_homework_attempts` (UI still shows **best** percent only).
  - `responses_json` — raw answers (`selected_option_index` / blanks / `selected_bool` / `text`).
  - `grading_json` — score summary + per-question `details[]` (`question_id`, `type`, `correct`, `score`, `max`, …); MCQ includes options snapshot.
  - `teacher_marks_json` — optional teacher scores/comments for long-answer items.
- **Due status**: **準時** / **遲交** / **未交** / **欠交** from **first passing** attempt’s `submitted_at` vs `due_at` (not best-score attempt). Not passed before due = 未交; not passed after due = 欠交; first pass after due = 遲交.
- **Class report**: SPA `/app/admin/courses/{id}/summer` via `sh_class_report()` — status filter + CSV export. `?cohort=previous` uses this class roster with last year’s items (S2→S1, S3→S2) for chase after promotion.
- **Item analytics**: SPA `/app/admin/summer-homework/{id}/analytics` via `GET /admin/summer-homework/{id}/analytics` + attempts/marks APIs (`sh_item_attempt_analytics()`). Legacy `admin/summer_homework_analytics.php` 302s to SPA.
- **Student content language**: follows enrollment **MOI** (E→en, C→zh), not the SPA UI language toggle.
- Upgrade script: **`schema_upgrade_all.sql`** (includes summer homework media, `content_refs_json`, `multi_select`, `match_mode`, and prior SH / classes / nav / auth patches).
- Content embeds: `::note` / `::article` / `::video` / `::simulation` / `::question` (see `app/src/modules/content-embeds.js`).
- Module docs: **[`README.md`](README.md)** § 暑期功課.

### 5. Auth & permissions

Session-based login; admin routes and API mutations check RBAC capabilities. Admins may **impersonate** via `POST /api/v1/admin/users/{id}/impersonate` (audit via session flags; stop via `POST /api/v1/auth/stop-impersonation`). Legacy `admin/impersonate.php` returns 410.

**Login identity**: school accounts use the **same login id as QSIS `user.username`** (e.g. `s20171060`) — **no** `@qos.edu.hk`. If a user still types `sid@qos.edu.hk`, the domain is stripped. Legacy DB rows are migrated on login / via **`schema_upgrade_all.sql`**.

**Password**: login always verifies against **QSIS** `user.password_hash` (bcrypt or legacy MD5). This platform does **not** store passwords (`users.password_hash` removed; migrate with **`schema_upgrade_all.sql`**). Password changes must be done in the school QSIS system. QSIS must be configured in `.env` (`QSIS_DB_*`) or login will fail.

### 6. Bilingual UI

`AppRouter.t(zh, en)`, `data-zh` / `data-en` on simulations; language persisted in `localStorage`. User display names: `name_zh` / `name_en`. Videos: separate `embed_url_zh` / `embed_url_en`. Summer homework **body language for students** follows MOI (see pattern 4).

### 7. Practice, tutor, and science pages

- **Flashcards** (`/flashcards`): published sets; flip review plus a short quiz. Curriculum rows use `topic_learning_items.content_type = flashcard_set`.
- **Pronunciation** (`/pronunciation`): the student hears a science term, records once, and xAI transcribes it. The recording is discarded. Score and transcript go to `pronunciation_attempts` (20 scores / 10 minutes / user).
- **Spoken explanation** (`/explain`): Cantonese or Mandarin answers. Audio, score, transcript, and comment are kept (`explanation_attempts`, files under `uploads/explanations/`). 70 or above means the main idea is correct. Prompts live in `explanation_subjects` / `explanation_questions` (10 scored / 10 minutes / user).
- **Tutor**: logged-in corner chat. The server streams Grok; history is `tutor_conversations` / `tutor_messages`. `/admin/tutor` sets the switch, model, and system prompt.
- **Science pages**: authored HTML in `science-edu/`, listed from `nav.json`, shown at `/science`. Editing is `/admin/science-edu`.

### 8. Security notes

- **Apache `.htaccess` (LAMPP / PHP host)**:
  - **Root** denies dotfiles (`.env`, `.gitignore`, `.git`, …), sensitive types (`*.sql`, `composer.*`, `*.md`/`*.yml`/`*.yaml`, `phpunit.xml`, `*.lock`, `*.code-workspace`, backups), and narrows static Allow to `html|php|css|js|images|fonts`. Uses Apache 2.4 `Require` with 2.2 fallback.
  - **HTTP deny-all directories**: `includes/`, `vendor/`, `scripts/`, `src/`, `tests/`, `templates/`, `docs/`, `dev/`, `backup/`, `.github/`, `.cursor/`, `.phpunit.cache/` (each has its own `.htaccess`).
  - **Simulation dirs** (`physics/`, `chem/`, …): deny PHP + dotfiles; screenshots allow images only; `uploads/` blocks script execution.
  - Public entry points remain: `app/`, `api/`, `admin/`, `portal/`, `assets/`, subject HTML, `codespace/`. Requires `AllowOverride` on the vhost.
- Admin/API mutating requests use **CSRF** (`X-CSRF-Token` or JSON `csrf`).
- **`logout.php`**: POST only (GET shows confirmation form).
- **Login / register rate limit**: 5 attempts / 15 min per IP+identity (`api_rate_limits`); applies to API and `login.php` / `register.php`.
- **`POST /auth/dev-login`**: passwordless login only when `APP_ENV=local`; audited.
- **Passwords**: verified against QSIS only; no self-service change-password API (removed).
- **Impersonation**: admin-only; 1-hour TTL auto-stop; start/stop/timeout written to `admin_audit_log`.
- **DB wipe import** (SPA `/admin/db`): blocked unless `APP_ENV` is `local`/`staging` or `APP_ALLOW_DB_WIPE=1`; requires checkbox + typed phrase `DELETE ALL TABLES`; audited. One-click dumps go to `backup/` (HTTP denied via `backup/.htaccess`).
- **Simulation HTML**: CSP via `simulation_html_csp()` (HTTPS CDNs + request origin; `frame-ancestors 'self'`). The sim modal iframe includes `allow-same-origin` so the parent can snapshot the live document with the browser's own renderer (text stays on the CSS baseline).
- **Simulation workflow**: draft → pending_review → published (aligned with other content; only `simulation.manage_any` publishes; guest/contributor form at `/simulations/contribute`).
- **`DEFAULT_REDIRECT_URL`**: validated via `REDIRECT_URL_WHITELIST` / HTTPS check.
- **`markdown_reader.php`**: public whitelist only; other files require `user.manage`. Root `*.md` are not HTTP-downloadable; use this endpoint or the Git repo.
- **Markdown / HTML content**: client-side sanitization (DOMPurify).

---

## Deployment

### PHP / LAMPP

1. PHP 8+ with PDO MySQL, MariaDB with schema applied.
2. Copy `.env.example` → `.env`, set `DB_*` and optional `DEFAULT_REDIRECT_URL`.
3. Import **`schema.sql`** on MariaDB (or **`schema_upgrade_all.sql`** on existing DBs).
4. Point vhost document root at project root; open **`/app/`**.

### GitHub Pages (static subset)

- **No PHP execution**: `index.php`, admin, API, and DB-backed catalogue **will not run**.
- Use **per-simulation HTML URLs** or a static mirror strategy; `index.html` redirect only works on **PHP hosts**.

### Environment variables (subset)

| Variable | Role |
|----------|------|
| `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`, … | Database |
| `SITE_NAME`, `SITE_NAME_EN` | Site titles injected into SPA / admin |
| `SITE_COPYRIGHT_YEAR`, `SITE_COPYRIGHT_OWNER` | Footer copyright year and owner |
| `APP_ENV` | `local` / `staging` / `production` (default); gates dev-login & DB wipe |
| `APP_ALLOW_DB_WIPE` | Emergency override to allow production DB import wipe |
| `DEFAULT_REDIRECT_URL` | Optional validated redirect for `index.html` |
| `REDIRECT_URL_WHITELIST` | Comma-separated allowed redirect hosts |
| `CORS_ALLOWED_ORIGINS` | Optional cross-origin API access |
| `SESSION_COOKIE_SECURE` | Set on HTTPS production |
| `XAI_API_KEY`, `XAI_MODEL`, `XAI_REASONING_EFFORT` | Tutor, HTML assist, topic classify, pronunciation, explanations |
| `LLM_PROVIDER`, `LLM_FALLBACK` | Text chat defaults to `xai`; `lmstudio` is the backup |
| `LMSTUDIO_HOST`, `LMSTUDIO_PORT`, `LMSTUDIO_MODEL`, `LMSTUDIO_API_KEY` | Local LM Studio fallback |

---

## Development guidelines

- Follow **`rule.md`** for naming, HTML skeleton, PHP/SPA conventions, and worksheet embed syntax.
- New simulations: add HTML under the correct subject folder; register via **SPA `/app/admin/simulations`**.
- Learning content: use **SPA `/app/admin/…`** editors (`admin/`／`portal/` redirect shells); SPA reads published items via **`/api/v1/`**. Subjects: SPA `/app/admin/subjects`.
- Schema changes: add `*_ensure_schema()` so the first API call creates missing tables/columns; also edit **`schema.sql`**, **`schema_upgrade_all.sql`**, and **`change_log.md`**.
- Document significant changes in **`change_log.md`**; summer-homework module notes in **`README.md`**.
- Prefer **small, focused diffs**; match existing style in each directory.
- Cursor AI: see **`.cursorrules`** and **`.cursor/rules/`**.

---

## Related docs

- **`README.md`** — Overview, quick start, summer homework guide, links.
- **`change_log.md`** — Version history from Git.
- **`schema.sql`** — Full database schema for fresh installs.
- **`data_dictionary.md`** — Table/column reference (run `php update_data_dictionary.php`).
- **`rule.md`** — File naming, structure, accessibility, PHP/SPA rules.
- **`dev/plan.md`** — Optional curriculum / project ideation list (Traditional Chinese).

> **Note (macOS / case-insensitive volumes):** `ARCHITECTURE.md` and `architecture.md` resolve to the **same file**. Keep this document as the single canonical architecture source; do not maintain a separate thin index under the other casing.

---

**Last updated**: 2026-12-18  
**Maintainer**: Mr. Bryan Leung (see README)

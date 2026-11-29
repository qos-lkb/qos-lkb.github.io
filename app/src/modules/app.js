'use strict';
    const NAV_LABELS = {
        courses: { zh: '課程', en: 'Courses' },
        notes: { zh: '筆記', en: 'Notes' },
        worksheets: { zh: '工作紙', en: 'Worksheets' },
        videos: { zh: '影片', en: 'Videos' },
        simulations: { zh: '模擬', en: 'Sims' },
        articles: { zh: '文章', en: 'Articles' },
        learning: { zh: '工具', en: 'Tools' },
        flashcards: { zh: '閃卡', en: 'Cards' },
        pronunciation: { zh: '讀音', en: 'Speech' },
        explain: { zh: '解釋', en: 'Explain' },
        summer: { zh: '暑期功課', en: 'Summer HW' },
        science: { zh: '學科網頁', en: 'Subjects' },
    };

    const GROUP_LABELS = {
        learn: { zh: '學習', en: 'Learn' },
        browse: { zh: '探索', en: 'Browse' },
        tasks: { zh: '作業', en: 'Tasks' },
    };

    const NAV_GROUPS = {
        learn: ['courses', 'notes', 'worksheets', 'videos', 'flashcards', 'pronunciation', 'explain'],
        browse: ['simulations', 'articles', 'learning'],
        tasks: ['summer'],
    };

    const BOTTOM_PRIMARY = ['courses', 'simulations', 'notes'];
    const MORE_TABS = ['worksheets', 'videos', 'articles', 'flashcards', 'pronunciation', 'explain', 'learning', 'summer'];

    const TAB_ROUTES = {
        summer: '/summer-homework',
        courses: '/courses',
        notes: '/learning-notes',
        worksheets: '/worksheets',
        videos: '/learning-videos',
        simulations: '/simulations',
        science: '/science',
        articles: '/articles',
        learning: '/learning-tools',
        flashcards: '/flashcards',
        pronunciation: '/pronunciation',
        explain: '/explain',
    };

    const ADMIN_NAV = [
        {
            id: 'dash',
            label: { zh: '儀表板', en: 'Dashboard' },
            items: [
                { route: '/admin', label: { zh: '總覽', en: 'Overview' } },
                { route: '/admin/subjects', label: { zh: '科目', en: 'Subjects' } },
            ],
        },
        {
            id: 'teach',
            label: { zh: '教學', en: 'Teaching' },
            items: [
                { route: '/admin/courses', label: { zh: '課程', en: 'Courses' } },
                { route: '/admin/inbox', label: { zh: '收件箱', en: 'Inbox' } },
                { route: '/admin/school-overview', label: { zh: '學校總覽', en: 'School' } },
                { route: '/admin/summer-homework', label: { zh: '暑期功課', en: 'Summer HW' } },
                { route: '/admin/worksheets', label: { zh: '工作紙', en: 'Worksheets' } },
            ],
        },
        {
            id: 'content',
            label: { zh: '內容', en: 'Content' },
            items: [
                { route: '/admin/simulations', label: { zh: '模擬', en: 'Simulations' } },
                { route: '/admin/learning-notes', label: { zh: '筆記', en: 'Notes' } },
                { route: '/admin/articles', label: { zh: '文章', en: 'Articles' } },
                { route: '/admin/science-edu', label: { zh: '科學教育', en: 'Science pages' } },
                { route: '/admin/learning-videos', label: { zh: '影片', en: 'Videos' } },
                { route: '/admin/flashcard-sets', label: { zh: '閃卡', en: 'Flashcards' } },
                { route: '/admin/question-banks', label: { zh: '題庫', en: 'Question banks' } },
                {
                    route: '/admin/explanations',
                    label: { zh: '口述解釋題庫', en: 'Explanation bank' },
                    anyPerm: ['explanation.manage', 'user.manage'],
                },
                { route: '/admin/review-queue', label: { zh: '審核', en: 'Review' } },
            ],
        },
        {
            id: 'platform',
            label: { zh: '平台', en: 'Platform' },
            items: [
                { route: '/admin/users', label: { zh: '使用者', en: 'Users' } },
                { route: '/admin/permissions', label: { zh: '權限', en: 'Permissions' } },
                { route: '/admin/nav-menu', label: { zh: '導覽選單', en: 'Nav menu' } },
                {
                    route: '/admin/export-sim-html',
                    label: { zh: '模擬 HTML 匯出', en: 'Sim HTML export' },
                    anyPerm: ['simulation.manage_any', 'user.manage'],
                },
                {
                    route: '/admin/import-disk-simulations',
                    label: { zh: '磁碟模擬匯入', en: 'Import sims from disk' },
                    anyPerm: ['simulation.manage_any', 'user.manage'],
                },
                {
                    route: '/admin/recover-simulations',
                    label: { zh: '失散模擬找回', en: 'Recover lost sims' },
                    anyPerm: ['simulation.manage_any', 'user.manage'],
                },
                {
                    route: '/admin/classify-sim-topics',
                    label: { zh: '模擬課題分類', en: 'Classify sim topics' },
                    anyPerm: ['simulation.manage_any', 'user.manage'],
                },
                {
                    route: '/admin/sim-screenshots',
                    label: { zh: '模擬截圖', en: 'Sim screenshots' },
                    anyPerm: ['simulation.manage_any', 'user.manage'],
                },
                { route: '/admin/db', label: { zh: '資料庫', en: 'Database' } },
                { route: '/admin/qsis-import', label: { zh: 'QSIS 匯入', en: 'QSIS import' } },
                { route: '/admin/data-dictionary', label: { zh: '資料字典', en: 'Data dictionary' } },
            ],
        },
    ];

    /** @type {Record<string, boolean>|null} */
    let navVisibility = null;
    /** @type {string[]|null} */
    let navOrder = null;

    function applyNavOrder(order) {
        if (!Array.isArray(order) || !order.length) return;
        navOrder = order.slice();
        document.querySelectorAll('.nav-group-panel').forEach((panel) => {
            const tabs = Array.from(panel.querySelectorAll('.nav-tab'));
            if (!tabs.length) return;
            const byKey = {};
            tabs.forEach((btn) => {
                const key = btn.dataset.tab;
                if (key) byKey[key] = btn;
            });
            const keysInPanel = tabs.map((b) => b.dataset.tab).filter(Boolean);
            const ordered = order.filter((k) => keysInPanel.includes(k));
            ordered.forEach((key) => {
                if (byKey[key]) panel.appendChild(byKey[key]);
            });
            keysInPanel.forEach((key) => {
                if (!ordered.includes(key) && byKey[key]) panel.appendChild(byKey[key]);
            });
        });
    }

    function isGroupVisible(groupId) {
        const keys = NAV_GROUPS[groupId] || [];
        return keys.some((k) => isTabVisible(k));
    }

    function syncNavGroupsVisibility() {
        Object.keys(NAV_GROUPS).forEach((groupId) => {
            const el = document.querySelector(`.nav-group[data-group="${groupId}"]`);
            if (!el) return;
            const show = isGroupVisible(groupId);
            el.hidden = !show;
            el.classList.toggle('hidden', !show);
            if (!show) el.classList.remove('open');
        });
    }

    function applyNavVisibility(items, order) {
        navVisibility = items && typeof items === 'object' ? items : null;
        if (Array.isArray(order) && order.length) {
            applyNavOrder(order);
        }
        document.querySelectorAll('.nav-tab').forEach((btn) => {
            const key = btn.dataset.tab;
            const show = isTabVisible(key);
            btn.classList.toggle('hidden', !show);
            btn.toggleAttribute('hidden', !show);
            if (!show) btn.classList.remove('active');
        });
        syncNavGroupsVisibility();
        updateBottomNavLabels();
        renderBottomMoreItems();
    }

    function firstVisibleTabRoute() {
        const order = (navOrder && navOrder.length) ? navOrder : Object.keys(TAB_ROUTES);
        for (const key of order) {
            if (!TAB_ROUTES[key]) continue;
            if (isTabVisible(key)) {
                return TAB_ROUTES[key];
            }
        }
        return '/courses';
    }

    function isTabVisible(tab) {
        // Until /nav-menu loads (or on failure), keep summer hidden so a temporary hide cannot flash open.
        if (!navVisibility) {
            return tab !== 'summer';
        }
        return navVisibility[tab] !== false;
    }

    /** Soft-redirect away from summer when the tab is hidden for this audience. */
    function redirectIfSummerHidden() {
        if (isTabVisible('summer')) return false;
        if (window.AppRouter && typeof AppRouter.navigate === 'function') {
            AppRouter.navigate(firstVisibleTabRoute(), true);
            return true;
        }
        return false;
    }

    async function refreshNavVisibility() {
        try {
            if (!window.ScienceApi || !ScienceApi.apiFetch) {
                applyNavVisibility(null, null);
                return;
            }
            const data = await ScienceApi.apiFetch('/nav-menu');
            applyNavVisibility(
                data && data.items ? data.items : null,
                data && Array.isArray(data.order) ? data.order : null
            );
        } catch (e) {
            applyNavVisibility(null, null);
        }

        const active = document.querySelector('.nav-tab.active');
        const activeTab = active?.dataset?.tab;
        if (activeTab && !isTabVisible(activeTab) && window.AppRouter?.navigate) {
            AppRouter.navigate(firstVisibleTabRoute(), true);
        }
    }

    let catalogLoaded = false;
    let firstCategoryId = null;

    function copyrightPrefix(lang) {
        const c = window.__SITE_COPYRIGHT__ || {};
        const year = String(c.year || '').trim();
        const owner = String(c.owner || '').trim() || 'Mr. Bryan Leung';
        const body = [year, owner].filter(Boolean).join(' ');
        return (lang === 'zh' ? '版權 © ' : '© ') + body + ' · ';
    }

    function updateSiteBranding() {
        const names = window.__SITE_NAMES__;
        const lang = AppRouter.getLang();
        if (names) {
            const name = lang === 'zh' ? names.zh : names.en;
            const brand = document.getElementById('site-brand');
            if (brand) brand.textContent = name;
            document.title = name;
        }
        const copyEl = document.getElementById('site-copyright');
        if (copyEl) copyEl.textContent = copyrightPrefix(lang);
    }

    function updateNavLabels() {
        const lang = AppRouter.getLang();
        document.querySelectorAll('.nav-tab').forEach(btn => {
            const labels = NAV_LABELS[btn.dataset.tab];
            if (labels) btn.textContent = lang === 'zh' ? labels.zh : labels.en;
        });
        document.querySelectorAll('[data-group-btn]').forEach((btn) => {
            const g = btn.getAttribute('data-group-btn');
            const labels = GROUP_LABELS[g];
            if (labels) btn.textContent = lang === 'zh' ? labels.zh : labels.en;
        });
        const coreLabel = document.getElementById('sidebar-core-label');
        if (coreLabel) {
            const courseTab = document.querySelector('.nav-tab[data-tab="courses"]')?.classList.contains('active')
                || ['notes', 'worksheets', 'videos', 'articles'].some((tab) =>
                    document.querySelector(`.nav-tab[data-tab="${tab}"]`)?.classList.contains('active')
                );
            coreLabel.textContent = lang === 'zh'
                ? (courseTab ? '課程' : '科目')
                : (courseTab ? 'Courses' : 'Subjects');
        }
        const collapseBtn = document.getElementById('btn-sidebar-collapse');
        if (collapseBtn) {
            collapseBtn.setAttribute('aria-label', lang === 'zh' ? '收合選單' : 'Collapse menu');
            collapseBtn.title = lang === 'zh' ? '收合選單' : 'Collapse menu';
        }
        const expandBtn = document.getElementById('sidebar-expand');
        if (expandBtn) {
            expandBtn.setAttribute('aria-label', lang === 'zh' ? '展開選單' : 'Expand menu');
        }
        const adminTitle = document.getElementById('admin-sidebar-title');
        if (adminTitle) {
            adminTitle.textContent = lang === 'zh' ? '後台' : 'Admin';
        }
        updateBottomNavLabels();
        if (document.body.classList.contains('admin-mode')) {
            renderAdminNav();
        }
    }

    function updateBottomNavLabels() {
        const lang = AppRouter.getLang ? AppRouter.getLang() : 'zh';
        BOTTOM_PRIMARY.forEach((key) => {
            const el = document.querySelector(`[data-bottom-label="${key}"]`);
            const labels = NAV_LABELS[key];
            if (el && labels) el.textContent = lang === 'zh' ? labels.zh : labels.en;
        });
        const moreLabel = document.querySelector('[data-bottom-label="more"]');
        if (moreLabel) moreLabel.textContent = lang === 'zh' ? '更多' : 'More';
        const moreTitle = document.getElementById('bottom-more-title');
        if (moreTitle) moreTitle.textContent = lang === 'zh' ? '更多' : 'More';
    }

    function closeNavGroups() {
        document.querySelectorAll('.nav-group').forEach((g) => {
            g.classList.remove('open');
            const btn = g.querySelector('[data-group-btn]');
            if (btn) btn.setAttribute('aria-expanded', 'false');
        });
    }

    function closeBottomMore() {
        const sheet = document.getElementById('bottom-more-sheet');
        const moreBtn = document.querySelector('.bottom-nav-btn[data-bottom="more"]');
        if (sheet) {
            sheet.classList.remove('open');
            sheet.setAttribute('aria-hidden', 'true');
        }
        if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false');
    }

    function openBottomMore() {
        renderBottomMoreItems();
        const sheet = document.getElementById('bottom-more-sheet');
        const moreBtn = document.querySelector('.bottom-nav-btn[data-bottom="more"]');
        if (sheet) {
            sheet.classList.add('open');
            sheet.setAttribute('aria-hidden', 'false');
        }
        if (moreBtn) moreBtn.setAttribute('aria-expanded', 'true');
    }

    function renderBottomMoreItems() {
        const box = document.getElementById('bottom-more-items');
        if (!box) return;
        const lang = AppRouter.getLang ? AppRouter.getLang() : 'zh';
        const parts = [];
        MORE_TABS.forEach((key) => {
            if (!isTabVisible(key)) return;
            const labels = NAV_LABELS[key] || { zh: key, en: key };
            const active = document.querySelector(`.nav-tab[data-tab="${key}"]`)?.classList.contains('active');
            parts.push(`<button type="button" class="nav-tab${active ? ' active' : ''}" data-tab="${key}" data-more-tab="${key}">${lang === 'zh' ? labels.zh : labels.en}</button>`);
        });
        parts.push(`<button type="button" class="nav-tab" data-spa-extra="/dashboard">${lang === 'zh' ? '學習儀表板' : 'Dashboard'}</button>`);
        parts.push(`<button type="button" class="nav-tab" data-spa-extra="/assignments">${lang === 'zh' ? '我的作業' : 'Assignments'}</button>`);
        box.innerHTML = parts.join('');
        box.querySelectorAll('[data-more-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const tab = btn.getAttribute('data-more-tab');
                closeBottomMore();
                const route = TAB_ROUTES[tab];
                if (route) AppRouter.navigate(route);
            });
        });
        box.querySelectorAll('[data-spa-extra]').forEach((btn) => {
            btn.addEventListener('click', () => {
                closeBottomMore();
                AppRouter.navigate(btn.getAttribute('data-spa-extra'));
            });
        });
    }

    function syncBottomNavActive(tab) {
        document.querySelectorAll('.bottom-nav-btn').forEach((btn) => {
            const key = btn.getAttribute('data-bottom');
            const on = key === tab || (key === 'more' && MORE_TABS.includes(tab));
            btn.classList.toggle('active', on && key !== 'more');
            if (key !== 'more') {
                if (on) btn.setAttribute('aria-current', 'page');
                else btn.removeAttribute('aria-current');
            }
        });
    }

    function groupIdForTab(tab) {
        for (const [gid, keys] of Object.entries(NAV_GROUPS)) {
            if (keys.includes(tab)) return gid;
        }
        return null;
    }

    function syncGroupBtnActive(tab) {
        const gid = groupIdForTab(tab);
        document.querySelectorAll('[data-group-btn]').forEach((btn) => {
            const on = btn.getAttribute('data-group-btn') === gid;
            btn.classList.toggle('active', on);
        });
    }

    function adminNavItemVisible(item) {
        const perms = item.anyPerm;
        if (!Array.isArray(perms) || !perms.length) return true;
        return perms.some((p) => window.ScienceApi && ScienceApi.hasPermission(p));
    }

    function renderAdminNav(activePath) {
        const nav = document.getElementById('admin-nav');
        if (!nav) return;
        const lang = AppRouter.getLang ? AppRouter.getLang() : 'zh';
        const path = activePath
            || (window.AppRouter && typeof AppRouter.getPath === 'function' ? AppRouter.getPath() : '');
        nav.innerHTML = ADMIN_NAV.map((section) => {
            const label = lang === 'zh' ? section.label.zh : section.label.en;
            const links = section.items.filter(adminNavItemVisible).map((item) => {
                const text = lang === 'zh' ? item.label.zh : item.label.en;
                const exact = item.route === '/admin';
                const active = exact
                    ? (path === '/admin' || path === '/admin/')
                    : (path === item.route || path.startsWith(item.route + '/'));
                return `<button type="button" class="admin-nav-link${active ? ' active' : ''}" data-admin-route="${item.route}">${text}</button>`;
            }).join('');
            return `<div class="admin-nav-section"><div class="admin-nav-label">${label}</div>${links}</div>`;
        }).join('');
        nav.querySelectorAll('[data-admin-route]').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.body.classList.remove('admin-nav-open');
                if (window.AppSidebar) AppSidebar.closeMobileSidebar();
                AppRouter.navigate(btn.getAttribute('data-admin-route'));
            });
        });
    }

    function enterAdminMode(pathHint) {
        document.body.classList.add('admin-mode');
        document.body.classList.remove('sidebar-tab-active', 'sidebar-is-collapsed', 'guest-landing');
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.style.display = 'none';
        renderAdminNav(pathHint);
        closeNavGroups();
        closeBottomMore();
    }

    function exitAdminMode() {
        document.body.classList.remove('admin-mode', 'admin-nav-open');
    }

    const SIDEBAR_TABS = new Set(['courses', 'simulations', 'notes', 'worksheets', 'videos', 'articles', 'flashcards']);

    function setActiveTab(tab) {
        exitAdminMode();
        document.body.classList.remove('guest-landing');
        document.querySelectorAll('.nav-tab').forEach(btn => {
            const on = btn.dataset.tab === tab && isTabVisible(tab);
            btn.classList.toggle('active', on);
        });
        syncGroupBtnActive(tab);
        syncBottomNavActive(tab);
        const sidebar = document.getElementById('sidebar');
        const showSidebar = SIDEBAR_TABS.has(tab);
        document.body.classList.toggle('sidebar-tab-active', showSidebar);
        if (sidebar) {
            sidebar.style.display = showSidebar ? '' : 'none';
        }
        if (!showSidebar) {
            document.body.classList.remove('sidebar-is-collapsed');
            if (window.AppSidebar) AppSidebar.closeMobileSidebar();
        } else if (window.AppSidebar) {
            AppSidebar.initSidebar();
        }
        updateNavLabels();
    }

    function restoreMainShell() {
        document.getElementById('main-content').innerHTML = `
            <div class="max-w-6xl mx-auto w-full">
                <div class="mb-6 pb-6 border-b border-slate-200/80">
                    <h1 id="page-title" class="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display"></h1>
                </div>
                <div id="card-container" class="space-y-4"></div>
            </div>`;
    }

    function clearNavTabActive() {
        document.querySelectorAll('.nav-tab').forEach((btn) => {
            btn.classList.remove('active');
        });
        document.querySelectorAll('[data-group-btn]').forEach((btn) => btn.classList.remove('active'));
        document.querySelectorAll('.bottom-nav-btn').forEach((btn) => {
            btn.classList.remove('active');
            btn.removeAttribute('aria-current');
        });
    }

    async function runAdminRoute(renderFn, pathHint) {
        restoreMainShell();
        clearNavTabActive();
        const path = pathHint
            || (window.AppRouter && typeof AppRouter.getPath === 'function'
                ? AppRouter.getPath()
                : (location.pathname || '/admin'));
        enterAdminMode(path);
        // Wait for /auth/me before deciding login redirect (cold deep-links).
        if (window.AppAuth && typeof AppAuth.whenReady === 'function') {
            await AppAuth.whenReady();
        }
        if (window.ScienceApi && typeof ScienceApi.loadSession === 'function') {
            try {
                await ScienceApi.loadSession();
                if (window.AppAuth && typeof AppAuth.updateAuthNav === 'function') {
                    AppAuth.updateAuthNav();
                }
            } catch (e) {
                console.warn('Admin session refresh failed', e);
            }
        }
        try {
            if (window.AppAdminLoader) {
                if (typeof AppAdminLoader.ensureAdminRoute === 'function') {
                    await AppAdminLoader.ensureAdminRoute(path);
                } else if (typeof AppAdminLoader.ensureAdminModules === 'function') {
                    await AppAdminLoader.ensureAdminModules();
                }
            }
            await renderFn();
            renderAdminNav(path);
        } catch (err) {
            console.error('Admin route failed', err);
            const box = document.getElementById('card-container');
            const title = document.getElementById('page-title');
            if (title && !title.textContent) {
                title.textContent = AppRouter.t('後台', 'Admin');
            }
            if (box) {
                const msg = (err && err.message) ? String(err.message) : AppRouter.t('載入失敗', 'Load failed');
                box.innerHTML = `<p class="text-red-600">${AppRouter.escapeHtml(msg)}</p>`;
            }
        }
    }

    async function ensureFrontModules(pathOrGroup) {
        if (window.AppFrontLoader && typeof AppFrontLoader.ensureAppRoute === 'function') {
            await AppFrontLoader.ensureAppRoute(pathOrGroup);
        }
    }

    /** Wrap a front route handler so required modules load before render. */
    function front(pathHint, fn) {
        return async (...args) => {
            await ensureFrontModules(pathHint);
            return fn(...args);
        };
    }

    async function ensureCatalog() {
        await ensureFrontModules('catalog');
        if (!catalogLoaded) {
            await AppCatalog.loadCatalog();
            catalogLoaded = true;
            const sub = await ScienceApi.apiFetch('/catalog');
            const keys = Object.keys(sub.simulations?.subjects || {});
            if (keys.length) {
                firstCategoryId = keys[0].toLowerCase().replace(/\s+/g, '-');
            }
        }
    }

    async function showScience(slug) {
        await ensureFrontModules('/science');
        setActiveTab('science');
        if (window.AppScienceEdu) {
            await AppScienceEdu.renderPage(slug || 'home');
        }
    }

    async function showHome() {
        await ensureFrontModules('/');
        const user = window.ScienceApi && ScienceApi.getUser ? ScienceApi.getUser() : null;
        if (!user) {
            document.querySelectorAll('.nav-tab').forEach((btn) => btn.classList.remove('active'));
            document.querySelector('[data-tab="science"]')?.classList.add('active');
            document.querySelectorAll('[data-group-btn]').forEach((btn) => btn.classList.remove('active'));
            document.querySelectorAll('.bottom-nav-btn').forEach((btn) => {
                btn.classList.remove('active');
                btn.removeAttribute('aria-current');
            });
            exitAdminMode();
            document.body.classList.remove('sidebar-tab-active', 'sidebar-is-collapsed');
            const sidebar = document.getElementById('sidebar');
            if (sidebar) sidebar.style.display = 'none';
            if (window.AppGuestHome) {
                AppGuestHome.renderGuestHome();
            } else {
                document.body.classList.add('guest-landing');
            }
            return;
        }
        await showScience('home');
    }

    async function showSummerList(formFilter) {
        if (redirectIfSummerHidden()) return;
        await ensureFrontModules('/summer-homework');
        setActiveTab('summer');
        if (!window.AppSummerHomework) return;
        const user = window.ScienceApi && ScienceApi.getUser ? ScienceApi.getUser() : null;
        // Teachers/admins: hub is course list; S1/S2 routes still allow previewing published items.
        if (user && user.is_teacher && formFilter == null) {
            await AppSummerHomework.renderHome();
            return;
        }
        await AppSummerHomework.renderList(formFilter);
    }

    async function showCoursesHome() {
        await ensureFrontModules('/courses');
        restoreMainShell();
        setActiveTab('courses');
        if (window.AppCourse) {
            AppCourse.clearCourseContext();
            await AppCourse.renderCoursesHome();
        }
    }

    async function showSimulationsHome() {
        restoreMainShell();
        setActiveTab('simulations');
        await ensureCatalog();
        if (window.AppCatalog && AppCatalog.prepareSimulationsSidebar) {
            await AppCatalog.prepareSimulationsSidebar(null);
        }
        if (firstCategoryId) AppCatalog.showCategory(firstCategoryId, null);
    }

    document.addEventListener('langchange', async () => {
        updateNavLabels();
        updateSiteBranding();
        await ensureFrontModules('catalog');
        if (window.AppCatalog) await AppCatalog.loadCatalog({ skipNavRender: true });
        if (window.AppCourse) await AppCourse.loadCourses(true);
        const path = location.pathname.replace(/.*\/app/, '') || '/';
        AppRouter.dispatch(path.replace(/\/index\.html/i, '') || '/');
    });

    function currentAppPath() {
        let p = location.pathname || '/';
        const appIdx = p.indexOf('/app');
        if (appIdx >= 0) {
            p = p.slice(appIdx + 4) || '/';
        }
        return p.replace(/\/index\.html$/i, '') || '/';
    }

    function isHomePath(path) {
        return path === '/' || path === '/summer-homework' || path === '/summer-homework/';
    }

    async function boot() {
        // Paint first: register routes and dispatch immediately (guest shell already in HTML).
        if (window.AppUserMenu) AppUserMenu.init();
        if (window.AppLearningTracker) AppLearningTracker.init();
        if (window.AppSidebar) AppSidebar.init();
        updateNavLabels();
        updateSiteBranding();

        // Show login link immediately while session loads.
        const authNav = document.getElementById('auth-nav');
        if (authNav && !authNav.innerHTML.trim()) {
            const base = (window.__SITE_BASE__ || '') + '/login.php?next=' + encodeURIComponent('app/');
            authNav.innerHTML = `<a href="${base}" class="user-menu-login">登入</a>`;
        }

        // Start session before first route handlers await AppAuth.whenReady().
        const authBoot = (window.AppAuth && typeof AppAuth.initAuth === 'function')
            ? AppAuth.initAuth()
            : Promise.resolve();

        AppRouter.init({
            '/': showHome,
            '/index.html': showHome,
            '/courses': showCoursesHome,
            '/course/:subject': front('/course/', async (subjectSlug) => {
                restoreMainShell();
                setActiveTab('courses');
                if (window.AppCourse) await AppCourse.renderSubject(subjectSlug);
            }),
            '/course/:subject/:topic': front('/course/', async (subjectSlug, topicSlug) => {
                restoreMainShell();
                setActiveTab('courses');
                if (window.AppCourse) await AppCourse.renderTopic(subjectSlug, topicSlug);
            }),
            '/simulations': showSimulationsHome,
            '/science': async () => {
                await showScience('home');
            },
            '/science/:slug': async (slug) => {
                await showScience(slug);
            },
            '/simulations/contribute': front('/simulations/contribute', async () => {
                restoreMainShell();
                setActiveTab('simulations');
                if (window.AppCourse) AppCourse.clearCourseContext();
                if (window.AppSimContribute) await AppSimContribute.renderContribute();
            }),
            '/learning-notes': front('/learning-notes', async () => {
                restoreMainShell();
                setActiveTab('notes');
                if (window.AppCourse) AppCourse.clearCourseContext();
                await AppCatalog.renderLearningNotesList();
            }),
            '/worksheets': front('/worksheets', async () => {
                restoreMainShell();
                setActiveTab('worksheets');
                if (window.AppCourse) AppCourse.clearCourseContext();
                await AppCatalog.renderWorksheetsList();
            }),
            '/learning-videos': front('/learning-videos', async () => {
                restoreMainShell();
                setActiveTab('videos');
                if (window.AppCourse) AppCourse.clearCourseContext();
                await AppCatalog.renderLearningVideosList();
            }),
            '/learning-tools': front('/learning-tools', async () => {
                restoreMainShell();
                setActiveTab('learning');
                if (window.AppCourse) AppCourse.clearCourseContext();
                await ensureCatalog();
                AppCatalog.renderLearningToolsList();
            }),
            '/articles': front('/articles', async () => {
                restoreMainShell();
                setActiveTab('articles');
                if (window.AppCourse) AppCourse.clearCourseContext();
                await AppCatalog.renderArticlesList();
            }),
            '/pronunciation': front('/pronunciation', async () => {
                setActiveTab('pronunciation');
                if (window.AppCourse) AppCourse.clearCourseContext();
                if (window.AppPronunciation) await AppPronunciation.renderPronunciation();
            }),
            '/explain': front('/explain', async () => {
                setActiveTab('explain');
                if (window.AppCourse) AppCourse.clearCourseContext();
                if (window.AppExplanation) await AppExplanation.renderExplanation();
            }),
            '/flashcards': front('/flashcards', async () => {
                restoreMainShell();
                setActiveTab('flashcards');
                if (window.AppCourse) AppCourse.clearCourseContext();
                await AppCatalog.renderFlashcardsList();
            }),
            '/flashcards/:slug': front('/flashcards/', async (slug) => {
                setActiveTab(window.AppCourse && AppCourse.isCourseMode() ? 'courses' : 'flashcards');
                await AppCatalog.loadCatalog({ skipNavRender: true });
                if (window.AppCourse && AppCourse.isCourseMode()) {
                    const ctx = AppCourse.getCourseContext();
                    if (ctx) AppCourse.renderCoursesSidebar(ctx.subjectSlug, ctx.topicSlug);
                } else {
                    await AppCatalog.prepareFlashcardsSidebar(slug);
                }
                await AppFlashcards.renderFlashcardsSet(slug);
            }),
            '/quiz/:slug': front('/quiz/', async (slug) => {
                setActiveTab(window.AppCourse && AppCourse.isCourseMode() ? 'courses' : 'learning');
                document.getElementById('sidebar').style.display = window.AppCourse && AppCourse.isCourseMode() ? '' : 'none';
                await AppQuiz.renderQuiz(slug);
            }),
            '/article/:slug': front('/article/', async (slug) => {
                setActiveTab(window.AppCourse && AppCourse.isCourseMode() ? 'courses' : 'articles');
                await AppCatalog.loadCatalog({ skipNavRender: true });
                if (window.AppCourse && AppCourse.isCourseMode()) {
                    const ctx = AppCourse.getCourseContext();
                    if (ctx) AppCourse.renderCoursesSidebar(ctx.subjectSlug, ctx.topicSlug);
                } else {
                    await AppCatalog.prepareArticlesSidebar(slug);
                }
                await AppArticle.renderArticle(slug);
            }),
            '/note/:slug': front('/note/', async (slug) => {
                setActiveTab(window.AppCourse && AppCourse.isCourseMode() ? 'courses' : 'notes');
                await AppCatalog.loadCatalog({ skipNavRender: true });
                if (window.AppCourse && AppCourse.isCourseMode()) {
                    const ctx = AppCourse.getCourseContext();
                    if (ctx) AppCourse.renderCoursesSidebar(ctx.subjectSlug, ctx.topicSlug);
                } else {
                    await AppCatalog.prepareNotesSidebar(slug);
                }
                await AppNote.renderNote(slug);
            }),
            '/worksheet/:slug': front('/worksheet/', async (slug) => {
                setActiveTab(window.AppCourse && AppCourse.isCourseMode() ? 'courses' : 'worksheets');
                await AppCatalog.loadCatalog({ skipNavRender: true });
                if (window.AppCourse && AppCourse.isCourseMode()) {
                    const ctx = AppCourse.getCourseContext();
                    if (ctx) AppCourse.renderCoursesSidebar(ctx.subjectSlug, ctx.topicSlug);
                } else {
                    await AppCatalog.prepareWorksheetsSidebar(slug);
                }
                await AppWorksheet.renderWorksheet(slug);
            }),
            '/video/:slug': front('/video/', async (slug) => {
                const inCourse = window.AppCourse && AppCourse.isCourseMode();
                setActiveTab(inCourse ? 'courses' : 'videos');
                const sidebar = document.getElementById('sidebar');
                if (sidebar) sidebar.style.display = '';
                if (inCourse) {
                    const ctx = AppCourse.getCourseContext();
                    if (ctx) AppCourse.renderCoursesSidebar(ctx.subjectSlug, ctx.topicSlug);
                } else {
                    await AppCatalog.loadCatalog({ skipNavRender: true });
                    await AppCatalog.prepareVideosSidebar(slug);
                }
                await AppVideo.renderVideo(slug);
            }),
            '/simulation/:slug': front('/simulation/', async (slug) => {
                if (window.AppCatalog && AppCatalog.closeModal) AppCatalog.closeModal();
                const inCourse = window.AppCourse && AppCourse.isCourseMode();
                setActiveTab(inCourse ? 'courses' : 'simulations');
                const sidebar = document.getElementById('sidebar');
                if (sidebar) sidebar.style.display = '';
                if (inCourse) {
                    const ctx = AppCourse.getCourseContext();
                    if (ctx) AppCourse.renderCoursesSidebar(ctx.subjectSlug, ctx.topicSlug);
                } else {
                    await AppCatalog.loadCatalog({ skipNavRender: true });
                    await AppCatalog.prepareSimulationsSidebar(slug);
                }
                await AppSimulation.renderSimulation(slug);
            }),
            '/dashboard': front('/dashboard', async () => {
                document.querySelectorAll('.nav-tab').forEach(btn => {
                    btn.classList.remove('active');
                    btn.classList.add('text-brand-200');
                });
                if (window.AppDashboard) await AppDashboard.renderDashboard();
            }),
            '/assignments': front('/assignments', async () => {
                document.querySelectorAll('.nav-tab').forEach(btn => {
                    btn.classList.remove('active');
                    btn.classList.add('text-brand-200');
                });
                if (window.AppAssignments) await AppAssignments.renderAssignmentsList();
            }),
            '/assignment/:id': front('/assignment/', async (id) => {
                document.querySelectorAll('.nav-tab').forEach(btn => {
                    btn.classList.remove('active');
                    btn.classList.add('text-brand-200');
                });
                if (window.AppAssignments) await AppAssignments.renderAssignment(id);
            }),
            '/summer-homework': async () => {
                await showSummerList(null);
            },
            '/summer-homework/s1': async () => {
                await showSummerList('1');
            },
            '/summer-homework/s2': async () => {
                await showSummerList('2');
            },
            '/summer-homework/:slug': front('/summer-homework', async (slug) => {
                if (redirectIfSummerHidden()) return;
                setActiveTab('summer');
                if (window.AppSummerHomework) await AppSummerHomework.renderItem(slug);
            }),
            '/login': front('/login', async () => {
                restoreMainShell();
                clearNavTabActive();
                if (window.AppAuth && typeof AppAuth.whenReady === 'function') {
                    await AppAuth.whenReady();
                }
                if (window.AppLogin) await AppLogin.renderLogin();
            }),
            '/admin': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminHome();
                }, '/admin');
            },
            '/admin/subjects': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSubjects();
                }, '/admin/subjects');
            },
            '/admin/science-edu': async () => {
                await runAdminRoute(async () => {
                    if (window.AppScienceEduAdmin) await AppScienceEduAdmin.render();
                }, '/admin/science-edu');
            },
            '/admin/courses': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminCourses();
                }, '/admin/courses');
            },
            '/admin/courses/:id': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminCourseEdit(id);
                }, '/admin/courses/' + id);
            },
            '/admin/courses/:id/students': async (id) => {
                await runAdminRoute(async () => {
                    if (typeof AppAdmin?.renderAdminCourseStudents !== 'function') {
                        throw new Error(AppRouter.t('學生頁模組未載入', 'Students module not loaded'));
                    }
                    await AppAdmin.renderAdminCourseStudents(id);
                }, '/admin/courses/' + id + '/students');
            },
            '/admin/courses/:id/students/:userId': async (id, userId) => {
                await runAdminRoute(async () => {
                    if (typeof AppAdmin?.renderAdminStudentDossier !== 'function') {
                        throw new Error(AppRouter.t('學生課業模組未載入', 'Student dossier module not loaded'));
                    }
                    await AppAdmin.renderAdminStudentDossier(id, userId);
                }, '/admin/courses/' + id + '/students/' + userId);
            },
            '/admin/courses/:id/report': async (id) => {
                await runAdminRoute(async () => {
                    if (typeof AppAdmin?.renderAdminCourseReport !== 'function') {
                        throw new Error(AppRouter.t('報告頁模組未載入', 'Report module not loaded'));
                    }
                    await AppAdmin.renderAdminCourseReport(id);
                }, '/admin/courses/' + id + '/report');
            },
            '/admin/courses/:id/discussions': async (id) => {
                await runAdminRoute(async () => {
                    if (typeof AppAdmin?.renderAdminCourseDiscussions !== 'function') {
                        throw new Error(AppRouter.t('討論審核模組未載入', 'Discussions module not loaded'));
                    }
                    await AppAdmin.renderAdminCourseDiscussions(id);
                }, '/admin/courses/' + id + '/discussions');
            },
            '/admin/courses/:id/summer': async (id) => {
                await runAdminRoute(async () => {
                    if (typeof AppAdmin?.renderAdminCourseSummer !== 'function') {
                        throw new Error(AppRouter.t('暑期功課模組未載入', 'Summer module not loaded'));
                    }
                    await AppAdmin.renderAdminCourseSummer(id);
                }, '/admin/courses/' + id + '/summer');
            },
            '/admin/courses/:id/worksheets': async (id) => {
                await runAdminRoute(async () => {
                    if (typeof AppAdmin?.renderAdminCourseWorksheets !== 'function') {
                        throw new Error(AppRouter.t('工作紙模組未載入', 'Worksheets module not loaded'));
                    }
                    await AppAdmin.renderAdminCourseWorksheets(id);
                }, '/admin/courses/' + id + '/worksheets');
            },
            '/admin/inbox': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminInbox();
                });
            },
            '/admin/tutor': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminTutor();
                });
            },
            '/admin/tutor/:id': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminTutorThread(id);
                }, '/admin/tutor/' + id);
            },
            '/admin/explanations': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminExplanations();
                });
            },
            '/admin/school-overview': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSchoolOverview();
                });
            },
            '/admin/summer-homework/:id/analytics': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSummerAnalytics(id);
                });
            },
            '/admin/summer-homework/new': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSummerHomeworkEdit();
                });
            },
            '/admin/summer-homework/:id/preview': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSummerHomeworkPreview(id);
                });
            },
            '/admin/summer-homework/:id/edit': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSummerHomeworkEdit(id);
                });
            },
            '/admin/summer-homework/:id/view': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSummerHomeworkView(id);
                });
            },
            '/admin/summer-homework': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSummerHomeworkList();
                });
            },
            '/admin/worksheets/new': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminWorksheetEdit();
                });
            },
            '/admin/worksheets/:id/edit': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminWorksheetEdit(id);
                });
            },
            '/admin/worksheets': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminWorksheetsList();
                });
            },
            '/admin/review-queue': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminReviewQueue();
                });
            },
            '/admin/articles': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminArticlesList();
                });
            },
            '/admin/articles/new': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminArticleEdit();
                });
            },
            '/admin/articles/:id/edit': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminArticleEdit(id);
                });
            },
            '/admin/learning-videos': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminLearningVideosList();
                });
            },
            '/admin/learning-videos/new': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminLearningVideoEdit();
                });
            },
            '/admin/learning-videos/:id/edit': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminLearningVideoEdit(id);
                });
            },
            '/admin/learning-notes': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminLearningNotesList();
                });
            },
            '/admin/learning-notes/new': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminLearningNoteEdit();
                });
            },
            '/admin/learning-notes/:id/edit': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminLearningNoteEdit(id);
                });
            },
            '/admin/simulations': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSimulationsList();
                });
            },
            '/admin/simulations/new': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSimulationEdit();
                });
            },
            '/admin/simulations/:id/edit': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSimulationEdit(id);
                });
            },
            '/admin/question-banks': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminQuestionBanksList();
                });
            },
            '/admin/question-banks/new': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminQuestionBankEdit();
                });
            },
            '/admin/question-banks/:id/edit': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminQuestionBankEdit(id);
                });
            },
            '/admin/flashcard-sets': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminFlashcardSetsList();
                });
            },
            '/admin/flashcard-sets/new': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminFlashcardSetEdit();
                });
            },
            '/admin/flashcard-sets/:id/edit': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminFlashcardSetEdit(id);
                });
            },
            '/admin/course-curriculum': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminCourseCurriculum();
                });
            },
            '/admin/nav-menu': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminNavMenu();
                });
            },
            '/admin/permissions': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminPermissions();
                });
            },
            '/admin/export-sim-html': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSimHtmlExport();
                });
            },
            '/admin/import-disk-simulations': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSimDiskImport();
                });
            },
            '/admin/recover-simulations': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSimRecovery();
                });
            },
            '/admin/classify-sim-topics': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSimTopicClassify();
                });
            },
            '/admin/sim-screenshots': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminSimScreenshots();
                });
            },
            '/admin/db': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminDbManage();
                });
            },
            '/admin/db-export': async () => {
                await AppRouter.navigate('/admin/db', true);
            },
            '/admin/db-import': async () => {
                await AppRouter.navigate('/admin/db', true);
            },
            '/admin/qsis-import': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminQsisImport();
                });
            },
            '/admin/data-dictionary': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminDataDictionary();
                });
            },
            '/admin/users': async () => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminUsers();
                });
            },
            '/admin/users/:id': async (id) => {
                await runAdminRoute(async () => {
                    if (window.AppAdmin) await AppAdmin.renderAdminUserEdit(id);
                });
            },
        });

        document.querySelectorAll('#nav-groups .nav-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                if (!isTabVisible(tab)) return;
                closeNavGroups();
                const route = TAB_ROUTES[tab];
                if (route) AppRouter.navigate(route);
            });
        });

        document.querySelectorAll('[data-group-btn]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const group = btn.closest('.nav-group');
                const wasOpen = group?.classList.contains('open');
                closeNavGroups();
                if (!wasOpen && group) {
                    group.classList.add('open');
                    btn.setAttribute('aria-expanded', 'true');
                }
            });
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-group')) closeNavGroups();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeNavGroups();
                closeBottomMore();
            }
        });

        document.querySelectorAll('.bottom-nav-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const key = btn.getAttribute('data-bottom');
                if (key === 'more') {
                    const sheet = document.getElementById('bottom-more-sheet');
                    if (sheet?.classList.contains('open')) closeBottomMore();
                    else openBottomMore();
                    return;
                }
                if (!isTabVisible(key)) return;
                closeBottomMore();
                const route = TAB_ROUTES[key];
                if (route) AppRouter.navigate(route);
            });
        });
        document.querySelectorAll('[data-close-more]').forEach((el) => {
            el.addEventListener('click', () => closeBottomMore());
        });

        document.getElementById('btn-lang')?.addEventListener('click', () => AppRouter.toggleLang());

        document.getElementById('sim-modal-close')?.addEventListener('click', (e) => {
            e.stopPropagation();
            AppCatalog.closeModal();
        });
        document.getElementById('sim-modal')?.addEventListener('click', (e) => {
            if (e.target.id === 'sim-modal') AppCatalog.closeModal();
        });

        // Session + nav menu in background — do not block first paint.
        void (async () => {
            try {
                await authBoot;
            } catch (e) {
                console.warn('Auth init failed', e);
            }
            void refreshNavVisibility();
            if (window.ScienceTutor && window.ScienceApi?.getUser?.()) {
                void ScienceTutor.mount();
            }
            // First dispatch may have run before session; refresh current route
            // (home for teachers, and any /admin deep link after cookie is known).
            if (window.AppRouter?.dispatch) {
                AppRouter.dispatch(currentAppPath());
            }
        })();
    }

    window.AppNav = {
        refresh: refreshNavVisibility,
        apply: applyNavVisibility,
        isTabVisible,
    };

    document.addEventListener('DOMContentLoaded', boot);

export {};

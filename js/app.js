/**
 * js/app.js
 * Application Entry Point & Client-side View Router.
 * Connects State Store to all Views, Sound FX, Caustic Optics & Workspace Switching.
 */

import { store } from './state.js';
import { initHomeView, renderHome } from './views/home.js';
import { renderDashboard } from './views/dashboard.js';
import { initClientsView, renderClients } from './views/clients.js';
import { initTasksView, renderTasks } from './views/tasks.js';
import { initDocumentsView, renderDocuments } from './views/documents.js';
import { initSettingsView, renderSettings } from './views/settings.js';
import { initClientFormModal } from './components/clientForm.js';
import { initClientDrawer, updateDrawerIfOpen } from './components/clientDrawer.js';
import { initAuthModal } from './components/authModal.js';
import { initTheme } from './components/theme.js';
import { initLiquidGlassEffects } from './components/glassTilt.js';
import { initSoundSystem, sound } from './components/sound.js';
import { initCaustics } from './components/caustics.js';
import { icons } from './components/icons.js';
import { showToast } from './components/toast.js';

// Active View State & Page Titles
let currentView = 'home';

const VALID_VIEWS = ['home', 'dashboard', 'clients', 'tasks', 'documents', 'settings'];

const PAGE_TITLES = {
    home: 'Lynk — All your clients. All your work. One place.',
    dashboard: 'Overview — Lynk | Connected Client Experiences',
    clients: 'Clients — Lynk | Connected Client Experiences',
    tasks: 'Deliverables & Tasks — Lynk | Connected Client Experiences',
    documents: 'Documents & Assets — Lynk | Connected Client Experiences',
    settings: 'Workspace Settings — Lynk | Connected Client Experiences',
    '404': '404 Page Not Found — Lynk'
};

function initRouter() {
    // Navigation items (both desktop sidebar and mobile drawer)
    const navItems = document.querySelectorAll('.nav-item');

    navItems.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetView = e.currentTarget.dataset.view;
            if (targetView) {
                sound.playTap();
                switchView(targetView);
                closeMobileDrawer();
            }
        });
    });

    // Footer quick view buttons
    document.querySelectorAll('[data-footer-view]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetView = e.currentTarget.dataset.footerView;
            if (targetView) {
                sound.playTap();
                switchView(targetView);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });

    // 404 Action buttons
    const btn404Home = document.getElementById('btn-404-home');
    if (btn404Home) {
        btn404Home.addEventListener('click', () => {
            sound.playTap();
            switchView('dashboard');
        });
    }

    const btn404Clients = document.getElementById('btn-404-clients');
    if (btn404Clients) {
        btn404Clients.addEventListener('click', () => {
            sound.playTap();
            switchView('clients');
        });
    }

    // Logo click triggers (Sidebar, Mobile drawer, Footer)
    const logoBtns = [
        document.getElementById('sidebar-logo-btn'),
        document.getElementById('mobile-logo-btn'),
        document.getElementById('footer-logo-btn')
    ].filter(Boolean);

    logoBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            sound.playTap();
            const user = store.getState().user;
            switchView(user?.isLoggedIn ? 'dashboard' : 'home');
            closeMobileDrawer();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    // Listen to browser hash changes (back/forward navigation)
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.replace('#', '').trim();
        if (hash) {
            handleRoute(hash);
        }
    });

    // Handle initial hash in URL if present
    const initialHash = window.location.hash.replace('#', '').trim();
    if (initialHash) {
        handleRoute(initialHash);
    } else {
        const user = store.getState().user;
        switchView(user?.isLoggedIn ? 'dashboard' : 'home');
    }
}

function handleRoute(hash) {
    if (VALID_VIEWS.includes(hash)) {
        switchView(hash);
    } else {
        switchView('404');
    }
}

export function switchView(viewName) {
    const target = VALID_VIEWS.includes(viewName) ? viewName : '404';
    currentView = target;

    // Toggle contextual layout mode (marketing vs CRM workspace)
    document.body.classList.toggle('layout-marketing', target === 'home');

    // 1. Update Navigation Pill active state
    document.querySelectorAll('.nav-item').forEach(btn => {
        const isActive = btn.dataset.view === target;
        btn.classList.toggle('active', isActive);
        if (isActive) {
            btn.setAttribute('aria-current', 'page');
        } else {
            btn.removeAttribute('aria-current');
        }
    });

    // 2. Hide all view sections and show the target view
    document.querySelectorAll('.view').forEach(section => {
        if (section.id === `view-${target}`) {
            section.hidden = false;
            section.classList.add('active-view');
        } else {
            section.hidden = true;
            section.classList.remove('active-view');
        }
    });

    // 3. Update dynamic page title
    document.title = PAGE_TITLES[target] || PAGE_TITLES.dashboard;

    // 4. Update URL hash cleanly without reload
    window.history.replaceState(null, '', `#${target}`);

    // 5. Render only the active target view on switch
    renderCurrentView(store.getState(), target);
}

/**
 * Mobile Navigation Drawer Controls
 */
function initMobileMenu() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav-drawer');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    const closeBtn = document.getElementById('mobile-drawer-close');

    if (!menuBtn || !drawer) return;

    const openDrawer = () => {
        drawer.classList.add('is-open');
        backdrop?.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        menuBtn.setAttribute('aria-expanded', 'true');
        sound.playTap();
    };

    menuBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeMobileDrawer);
    if (backdrop) backdrop.addEventListener('click', closeMobileDrawer);

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
            closeMobileDrawer();
        }
    });
}

function closeMobileDrawer() {
    const drawer = document.getElementById('mobile-nav-drawer');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    const menuBtn = document.getElementById('mobile-menu-btn');
    if (!drawer) return;

    drawer.classList.remove('is-open');
    backdrop?.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    menuBtn?.setAttribute('aria-expanded', 'false');
}

/**
 * Set current copyright year dynamically
 */
function initCopyrightYear() {
    const yearEl = document.getElementById('copyright-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}

/**
 * Initializes the Sound FX Toggle button in the Topbar.
 */
function initSoundToggle() {
    const btn = document.getElementById('sound-toggle-btn');
    const text = document.getElementById('sound-btn-text');
    if (!btn) return;

    const updateUI = (enabled) => {
        btn.classList.toggle('active', enabled);
        if (text) text.textContent = enabled ? 'Audio FX' : 'Muted';
    };

    updateUI(sound.isEnabled());

    btn.addEventListener('click', () => {
        const isNowEnabled = sound.toggle();
        updateUI(isNowEnabled);
    });
}

/**
 * Initializes the Quick Persona Switcher in the Overview header.
 */
function initPersonaSwitcher() {
    const container = document.querySelector('.persona-switcher-bar');
    if (!container) return;

    container.addEventListener('click', (e) => {
        const pill = e.target.closest('.persona-pill');
        if (!pill) return;

        const personaKey = pill.getAttribute('data-persona');
        if (!personaKey) return;

        sound.playTap();

        if (window.spawnNeonSparkles) {
            const rect = pill.getBoundingClientRect();
            window.spawnNeonSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
        }

        store.setWorkspace(personaKey);
    });
}

function updatePersonaPills(currentWorkspace) {
    document.querySelectorAll('.persona-pill').forEach(pill => {
        const isActive = pill.getAttribute('data-persona') === currentWorkspace;
        pill.classList.toggle('active', isActive);
    });
}

function renderTopbarAuth(state) {
    const container = document.getElementById('topbar-auth-container');
    if (!container) return;

    if (state.user?.isLoggedIn) {
        const initial = (state.user.name || 'U').charAt(0).toUpperCase();
        container.innerHTML = `
            <div class="user-profile-pill glass" id="user-profile-pill" title="Workspace: ${escapeHtml(state.user.businessName || 'Active')}">
                <span class="user-avatar-initial">${initial}</span>
                <span class="user-profile-name">${escapeHtml(state.user.name)}</span>
                <span class="user-biz-badge">${escapeHtml(state.user.businessName || 'Workspace')}</span>
                <button type="button" class="btn-logout-mini" id="btn-user-logout" title="Sign out of account" aria-label="Sign out">
                    ${icons.close}
                </button>
            </div>
        `;

        document.getElementById('btn-user-logout')?.addEventListener('click', (e) => {
            e.stopPropagation();
            store.logoutUser();
            sound.playTap();
            showToast('Signed out of workspace.', 'info');
        });
    } else {
        container.innerHTML = `
            <button type="button" class="btn btn-ghost btn-sm" data-action="open-signin" id="nav-signin-btn">Sign In</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="open-signup" id="nav-signup-btn">Get Started</button>
        `;

        container.querySelector('[data-action="open-signin"]')?.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'login' } }));
        });
        container.querySelector('[data-action="open-signup"]')?.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'onboarding' } }));
        });
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Helper: Renders only the active view on state updates or navigation
function renderCurrentView(state, viewName = currentView) {
    switch (viewName) {
        case 'home':
            renderHome(state);
            break;
        case 'dashboard':
            renderDashboard(state);
            break;
        case 'clients':
            renderClients(state);
            break;
        case 'tasks':
            renderTasks(state);
            break;
        case 'documents':
            renderDocuments(state);
            break;
        case 'settings':
            renderSettings(state);
            break;
    }
}

// Master Render Function: called whenever state updates in store
function renderApp(state) {
    renderCurrentView(state, currentView);
    updateDrawerIfOpen(state);
    updatePersonaPills(state.currentWorkspace);
    renderTopbarAuth(state);

    // Update workspace badges
    const desktopBadge = document.getElementById('current-workspace-badge');
    const mobileBadge = document.getElementById('mobile-workspace-badge');
    const activeWorkspaceObj = state.workspaces[state.currentWorkspace];
    const label = state.user?.isLoggedIn && state.user.businessName ? state.user.businessName : (activeWorkspaceObj ? activeWorkspaceObj.label : state.currentWorkspace);
    if (desktopBadge) desktopBadge.textContent = label;
    if (mobileBadge) mobileBadge.textContent = label;
}

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize view listeners & interactive engines
    initRouter();
    initMobileMenu();
    initCopyrightYear();
    initHomeView();
    initAuthModal();
    initClientsView();
    initTasksView();
    initDocumentsView();
    initSettingsView();
    initClientFormModal();
    initClientDrawer();
    initTheme();
    initLiquidGlassEffects();
    initSoundSystem();
    initCaustics();
    initSoundToggle();
    initPersonaSwitcher();

    // 2. Subscribe render loop to central state store
    store.subscribe((newState) => {
        renderApp(newState);
    });

    // 3. First initial render
    renderApp(store.getState());

    console.log('[Lynk] Futuristic Liquid Glass HUD initialized.');
});

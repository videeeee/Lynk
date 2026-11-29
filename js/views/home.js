/**
 * js/views/home.js
 * Interactive Hero Landing Page Controller.
 * Powers the dynamic persona showcase, live interactive liquid glass tablet preview,
 * and seamless onboarding / dashboard launch transitions.
 */

import { store } from '../state.js';
import { icons } from '../components/icons.js';
import { sound } from '../components/sound.js';
import { switchView } from '../app.js';
import { triggerTaskCelebration } from '../components/confetti.js';
import { showToast } from '../components/toast.js';

const PERSONA_PREVIEWS = {
    designer: {
        title: 'Design & Creative Studios',
        tagline: 'Track Figma canvas versions, client approval rounds & visual asset kits.',
        stat1: '8 Design Rounds',
        stat2: '100% Figma Synced',
        clientName: 'Luminary Studio',
        deliverable: 'Hero 3D Spline & Design System v2',
        status: 'Delivered',
        deadline: 'Oct 28, 2026',
        badgeClass: 'badge-completed'
    },
    developer: {
        title: 'Software & Engineering Teams',
        tagline: 'Connect PR milestones, cloud staging links & tech stacks in one HUD.',
        stat1: '14 Active Repos',
        stat2: 'Staging Green',
        clientName: 'Hyperion Cloud',
        deliverable: 'Kubernetes Cluster & API Gateway v1.4',
        status: 'In Progress',
        deadline: 'Nov 04, 2026',
        badgeClass: 'badge-active'
    },
    freelancer: {
        title: 'Independent Consultants',
        tagline: 'Monitor fixed contracts, hourly retainers & signed invoice milestones.',
        stat1: '$18.4k Retainers',
        stat2: '4 Active Clients',
        clientName: 'Twyne Studio',
        deliverable: 'Brand Identity & Homepage UI Kit',
        status: 'Active',
        deadline: 'Oct 24, 2026',
        badgeClass: 'badge-active'
    },
    enterprise: {
        title: 'Enterprise Operations',
        tagline: 'Multi-department accounts, custom SLA contracts & renewal schedules.',
        stat1: '$140k Annual Value',
        stat2: 'SLA 99.98%',
        clientName: 'OmniCorp Global',
        deliverable: 'Quarterly Executive Review & Security Audit',
        status: 'Pending',
        deadline: 'Dec 15, 2026',
        badgeClass: 'badge-pending'
    }
};

let activePersonaTab = 'designer';

export function initHomeView() {
    // 1. Primary Hero CTAs
    document.querySelectorAll('[data-action="open-signup"]').forEach(btn => {
        btn.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'onboarding' } }));
        });
    });

    document.querySelectorAll('[data-action="open-signin"]').forEach(btn => {
        btn.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'login' } }));
        });
    });

    document.querySelectorAll('[data-action="open-demo-dashboard"]').forEach(btn => {
        btn.addEventListener('click', () => {
            sound.playCelebrationChime();
            switchView('dashboard');
        });
    });

    // 2. Persona Tabs on Landing Page
    const personaTabs = document.querySelectorAll('.home-persona-tab');
    personaTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            const key = e.currentTarget.dataset.personaKey;
            if (key && PERSONA_PREVIEWS[key]) {
                activePersonaTab = key;
                sound.playTap();
                updateHeroPreviewCard();
            }
        });
    });

    // 3. Interactive Hero Tablet Checkbox Demo
    const heroCheckBtn = document.getElementById('hero-demo-check-btn');
    if (heroCheckBtn) {
        heroCheckBtn.addEventListener('click', (e) => {
            const isDone = heroCheckBtn.classList.toggle('is-done');
            heroCheckBtn.innerHTML = isDone ? icons.check : '';
            
            const titleEl = document.getElementById('hero-preview-deliverable-title');
            if (titleEl) {
                titleEl.style.textDecoration = isDone ? 'line-through' : 'none';
                titleEl.style.opacity = isDone ? '0.6' : '1';
            }

            if (isDone) {
                const rect = heroCheckBtn.getBoundingClientRect();
                triggerTaskCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2);
                sound.playCelebrationChime();
                if (window.spawnNeonSparkles) {
                    window.spawnNeonSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
                }
            } else {
                sound.playTap();
            }
        });
    }

    // 4. In-Situ Studio Setup Configurator
    initLandingConfigurator();

    updateHeroPreviewCard();
}

let selectedLandingPersona = 'designer';

function initLandingConfigurator() {
    const personaBtns = document.querySelectorAll('.config-persona-btn');
    personaBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const persona = e.currentTarget.dataset.cfgPersona;
            if (persona) {
                selectedLandingPersona = persona;
                sound.playTap();
                personaBtns.forEach(b => b.classList.toggle('active', b === e.currentTarget));
            }
        });
    });

    const goalPills = document.querySelectorAll('.cfg-goal-pill');
    goalPills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            sound.playTap();
            e.currentTarget.classList.toggle('active');
        });
    });

    const launchBtn = document.getElementById('landing-setup-launch-btn');
    if (launchBtn) {
        launchBtn.addEventListener('click', (e) => {
            const nameInput = document.getElementById('landing-setup-business-name');
            const studioName = (nameInput?.value || '').trim() || 'My Studio';

            // Gather active goals
            const activeGoals = Array.from(document.querySelectorAll('.cfg-goal-pill.active'))
                .map(pill => pill.dataset.cfgGoal)
                .filter(Boolean);

            // Set state user
            store.setUser({
                name: 'Studio Lead',
                businessName: studioName,
                email: 'lead@lynk.studio',
                businessType: selectedLandingPersona,
                trackingGoals: activeGoals.length > 0 ? activeGoals : ['deliverables', 'design-rounds']
            });

            // Set workspace
            store.setWorkspace(selectedLandingPersona);

            // Celebration
            const rect = launchBtn.getBoundingClientRect();
            triggerTaskCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2);
            sound.playCelebrationChime();
            if (window.spawnNeonSparkles) {
                window.spawnNeonSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 28);
            }

            // Switch to Dashboard
            switchView('dashboard');
            showToast(`Workspace initialized for ${studioName}!`, 'success', 4500);
        });
    }
}

export function renderHome(state) {
    // Update logged in state on landing page CTA buttons
    const ctaText = document.getElementById('hero-primary-cta-text');
    const isLoggedIn = state.user?.isLoggedIn;

    if (ctaText) {
        ctaText.textContent = isLoggedIn ? `Open Workspace (${state.user.businessName || 'Active'})` : 'Start Free Workspace';
    }

    const heroPrimaryBtn = document.getElementById('hero-primary-cta-btn');
    if (heroPrimaryBtn) {
        heroPrimaryBtn.onclick = () => {
            if (isLoggedIn) {
                sound.playTap();
                switchView('dashboard');
            } else {
                window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'onboarding' } }));
            }
        };
    }
}

function updateHeroPreviewCard() {
    const data = PERSONA_PREVIEWS[activePersonaTab] || PERSONA_PREVIEWS.designer;

    // Update active tab buttons
    document.querySelectorAll('.home-persona-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.personaKey === activePersonaTab);
    });

    // Update hero preview elements
    const tagTitle = document.getElementById('hero-preview-persona-title');
    const tagDesc = document.getElementById('hero-preview-persona-desc');
    const stat1 = document.getElementById('hero-preview-stat1');
    const stat2 = document.getElementById('hero-preview-stat2');
    const client = document.getElementById('hero-preview-client');
    const deliverable = document.getElementById('hero-preview-deliverable-title');
    const status = document.getElementById('hero-preview-status');
    const deadline = document.getElementById('hero-preview-deadline');

    if (tagTitle) tagTitle.textContent = data.title;
    if (tagDesc) tagDesc.textContent = data.tagline;
    if (stat1) stat1.textContent = data.stat1;
    if (stat2) stat2.textContent = data.stat2;
    if (client) client.textContent = data.clientName;
    if (deliverable) {
        deliverable.textContent = data.deliverable;
        deliverable.style.textDecoration = 'none';
        deliverable.style.opacity = '1';
    }
    if (status) {
        status.textContent = data.status;
        status.className = `badge ${data.badgeClass}`;
    }
    if (deadline) deadline.textContent = `Deadline: ${data.deadline}`;

    const checkBtn = document.getElementById('hero-demo-check-btn');
    if (checkBtn) {
        checkBtn.classList.remove('is-done');
        checkBtn.innerHTML = '';
    }
}

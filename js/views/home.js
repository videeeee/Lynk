/**
 * js/views/home.js
 * Editorial Scroll-Driven Marketing Experience Controller.
 * Narrative: Scattered → Connected → Organized.
 * Integrates Lenis smooth scrolling, GSAP ScrollTrigger convergence choreography,
 * mouse 3D parallax, acoustic feedback, and workspace onboarding launch.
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
let selectedLandingPersona = 'designer';
let lenisInstance = null;

export function initHomeView() {
    // 1. Initialize Smooth Scroll Engine (Lenis) if available
    initSmoothScroll();

    // 2. Wire CTAs across marketing page
    initMarketingCTAs();

    // 3. Mouse-reactive 3D parallax on communication artifacts
    initArtifactParallax();

    // 4. GSAP ScrollTrigger convergence sequence
    initConvergenceScrollTrigger();

    // 5. Interactive HUD console & persona switcher
    initConsoleHUD();

    // 6. In-situ studio setup configurator
    initStudioConfigurator();

    // Initial sync
    updateHeroPreviewCard();
}

/**
 * Initializes Lenis smooth scrolling with GSAP ticker synchronization.
 */
function initSmoothScroll() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !window.Lenis) return;

    try {
        lenisInstance = new window.Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 1.0,
            touchMultiplier: 1.5,
        });

        function raf(time) {
            if (document.body.classList.contains('layout-marketing')) {
                lenisInstance.raf(time);
            }
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        if (window.ScrollTrigger && window.gsap) {
            lenisInstance.on('scroll', window.ScrollTrigger.update);
            window.gsap.ticker.add((time) => {
                lenisInstance.raf(time * 1000);
            });
            window.gsap.ticker.lagSmoothing(0);
        }
    } catch (e) {
        console.warn('[Lynk] Lenis smooth scroll init fallback:', e);
    }
}

/**
 * Wires action triggers (Sign in, sign up, demo, nav pills).
 */
function initMarketingCTAs() {
    document.querySelectorAll('[data-action="open-signup"]').forEach(btn => {
        btn.addEventListener('click', () => {
            sound.playTap();
            window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'onboarding' } }));
        });
    });

    document.querySelectorAll('[data-action="open-signin"]').forEach(btn => {
        btn.addEventListener('click', () => {
            sound.playTap();
            window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'login' } }));
        });
    });

    document.querySelectorAll('[data-action="open-demo-dashboard"]').forEach(btn => {
        btn.addEventListener('click', () => {
            sound.playCelebrationChime();
            switchView('dashboard');
        });
    });

    // Smooth scroll for in-page anchors
    document.querySelectorAll('.marketing-nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    sound.playTap();
                    if (lenisInstance) {
                        lenisInstance.scrollTo(target, { offset: -60, duration: 1.2 });
                    } else {
                        target.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            }
        });
    });
}

/**
 * 3D Parallax on mouse move for the floating communication cards.
 */
function initArtifactParallax() {
    const heroStage = document.getElementById('mkt-hero');
    const artifacts = document.querySelectorAll('.comm-artifact');
    if (!heroStage || !artifacts.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    heroStage.addEventListener('mousemove', (e) => {
        if (!document.body.classList.contains('layout-marketing')) return;
        const rect = heroStage.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width) - 0.5;
        const normY = ((e.clientY - rect.top) / rect.height) - 0.5;

        artifacts.forEach(artifact => {
            const depth = parseFloat(artifact.dataset.depth || 0.4);
            const moveX = normX * depth * 44;
            const moveY = normY * depth * 44;
            const rotX = -normY * depth * 14;
            const rotY = normX * depth * 14;

            artifact.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        });
    }, { passive: true });

    heroStage.addEventListener('mouseleave', () => {
        artifacts.forEach(artifact => {
            artifact.style.transform = `translate3d(0, 0, 0)`;
        });
    });
}

/**
 * GSAP ScrollTrigger: Convergence sequence and micro animations.
 */
function initConvergenceScrollTrigger() {
    if (!window.gsap || !window.ScrollTrigger) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    try {
        window.gsap.registerPlugin(window.ScrollTrigger);

        // Act I entrance animation
        window.gsap.from('#hero-title, .mkt-hero-subhead, .mkt-hero-cta-cluster, .mkt-hero-meta-badges', {
            y: 28,
            opacity: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out'
        });

        // Act II stats reveal
        window.gsap.from('.gravity-stat-card', {
            scrollTrigger: {
                trigger: '#mkt-gravity',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            y: 30,
            opacity: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power2.out'
        });

        // Act III: Convergence docking grid slots entrance with acoustic chime
        const slots = document.querySelectorAll('.dock-slot');
        if (slots.length) {
            window.gsap.from(slots, {
                scrollTrigger: {
                    trigger: '#convergence-board',
                    start: 'top 75%',
                    toggleActions: 'play none none none'
                },
                y: 35,
                scale: 0.96,
                opacity: 0,
                duration: 0.5,
                stagger: 0.08,
                ease: 'back.out(1.2)',
                onComplete: () => {
                    try { sound.playTap(); } catch (e) {}
                }
            });
        }
    } catch (e) {
        console.warn('[Lynk] ScrollTrigger choreography init:', e);
    }
}

/**
 * Interactive 3D Perspective Console HUD & Milestone Checkbox
 */
function initConsoleHUD() {
    // 1. Persona switcher buttons
    const personaBtns = document.querySelectorAll('.persona-switch-btn');
    personaBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const key = e.currentTarget.dataset.personaKey;
            if (key && PERSONA_PREVIEWS[key]) {
                activePersonaTab = key;
                sound.playTap();
                personaBtns.forEach(b => b.classList.toggle('active', b === e.currentTarget));
                updateHeroPreviewCard();
            }
        });
    });

    // 2. Interactive Deliverable Checkbox Demo
    const checkBtn = document.getElementById('hero-demo-check-btn');
    if (checkBtn) {
        checkBtn.addEventListener('click', () => {
            const isDone = checkBtn.classList.toggle('is-checked');
            checkBtn.innerHTML = isDone ? icons.check : '';

            const titleEl = document.getElementById('hero-preview-deliverable-title');
            if (titleEl) {
                titleEl.style.textDecoration = isDone ? 'line-through' : 'none';
                titleEl.style.opacity = isDone ? '0.6' : '1';
            }

            if (isDone) {
                const rect = checkBtn.getBoundingClientRect();
                triggerTaskCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2);
                sound.playCelebrationChime();
            } else {
                sound.playTap();
            }
        });
    }
}

/**
 * In-situ Studio Setup Configurator (Archetype selection, goals, launch)
 */
function initStudioConfigurator() {
    const personaBtns = document.querySelectorAll('.gw-persona-btn');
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

    const goalChips = document.querySelectorAll('.gw-goal-chip');
    goalChips.forEach(chip => {
        chip.addEventListener('click', (e) => {
            sound.playTap();
            e.currentTarget.classList.toggle('active');
        });
    });

    const launchBtn = document.getElementById('landing-setup-launch-btn');
    if (launchBtn) {
        launchBtn.addEventListener('click', () => {
            const nameInput = document.getElementById('landing-setup-business-name');
            const studioName = (nameInput?.value || '').trim() || 'My Studio';

            // Gather active goals
            const activeGoals = Array.from(document.querySelectorAll('.gw-goal-chip.active'))
                .map(chip => chip.dataset.cfgGoal)
                .filter(Boolean);

            // Persist user and tailored workspace
            store.setUser({
                name: 'Studio Lead',
                businessName: studioName,
                email: 'lead@lynk.studio',
                businessType: selectedLandingPersona,
                trackingGoals: activeGoals.length > 0 ? activeGoals : ['deliverables', 'design-rounds']
            });

            store.setWorkspace(selectedLandingPersona);

            // Audio & celebration
            const rect = launchBtn.getBoundingClientRect();
            triggerTaskCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2);
            sound.playCelebrationChime();

            // Smooth transition to Dashboard
            switchView('dashboard');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            showToast(`Workspace initialized for ${studioName}!`, 'success', 4500);
        });
    }
}

/**
 * Updates dynamic preview card in Act IV based on active archetype.
 */
function updateHeroPreviewCard() {
    const data = PERSONA_PREVIEWS[activePersonaTab] || PERSONA_PREVIEWS.designer;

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
    if (client) client.textContent = `Account: ${data.clientName}`;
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
        checkBtn.classList.remove('is-checked');
        checkBtn.innerHTML = '';
    }
}

/**
 * Master render function called when store state changes.
 */
export function renderHome(state) {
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

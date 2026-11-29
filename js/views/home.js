/**
 * js/views/home.js
 * Editorial Marketing Homepage Controller.
 * Narrative: Scattered → Connected → Organised → Get to Work.
 * Hardware-accelerated CSS 3D parallax, Lenis smooth scrolling,
 * and seamless transition into the real Lynk CRM workspace.
 */

import { store } from '../state.js';
import { icons } from '../components/icons.js';
import { sound } from '../components/sound.js';
import { switchView } from '../app.js';
import { triggerTaskCelebration } from '../components/confetti.js';

let lenisInstance = null;
let parallaxRaf = null;

export function initHomeView() {
    // 1. Initialize Smooth Scroll Engine (Lenis) if supported and not reduced-motion
    initSmoothScroll();

    // 2. Wire Marketing Header & In-page Navigation
    initMarketingNavigation();

    // 3. Tactile 3D Mouse Parallax for Physical Artifacts
    initPhysicalArtifactParallax();

    // 4. Interactive Scene 3 Workspace Deliverable Checkbox
    initRealAppPreviewControls();

    // 5. ScrollTrigger scene transitions
    initSceneScrollTransitions();
}

/**
 * Initializes Lenis smooth scrolling with GSAP ticker sync.
 * Guarded: only ticks when marketing layout is active on #home.
 */
function initSmoothScroll() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !window.Lenis) return;

    try {
        lenisInstance = new window.Lenis({
            duration: 1.1,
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
        console.warn('[Lynk] Smooth scroll init:', e);
    }
}

/**
 * Wires action triggers (Sign in, Enter workspace, smooth anchors).
 */
function initMarketingNavigation() {
    // Enter Workspace triggers (Header, Hero CTA, Card CTA)
    document.querySelectorAll('[data-action="open-demo-dashboard"]').forEach(btn => {
        btn.addEventListener('click', () => {
            sound.playCelebrationChime();
            switchView('dashboard');
            window.scrollTo({ top: 0, behavior: 'instant' });
        });
    });

    // Sign in trigger
    document.querySelectorAll('[data-action="open-signin"]').forEach(btn => {
        btn.addEventListener('click', () => {
            sound.playTap();
            window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'login' } }));
        });
    });

    // Smooth scroll for anchor navigation links
    document.querySelectorAll('.mkt-nav-link, .btn-hero-secondary').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    sound.playTap();
                    if (lenisInstance) {
                        lenisInstance.scrollTo(target, { offset: -70, duration: 1.0 });
                    } else {
                        target.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            }
        });
    });
}

/**
 * Tactile 3D Cursor Parallax for Physical Artifacts Stage.
 * Uses RAF throttling and lightweight CSS 3D transforms.
 */
function initPhysicalArtifactParallax() {
    const stage = document.getElementById('hero-artifacts-stage');
    const cluster = document.getElementById('artifact-cluster');
    const artifacts = document.querySelectorAll('.physical-artifact');
    if (!stage || !cluster || !artifacts.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;

    stage.addEventListener('mousemove', (e) => {
        if (!document.body.classList.contains('layout-marketing')) return;

        const rect = stage.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width) - 0.5;
        const normY = ((e.clientY - rect.top) / rect.height) - 0.5;

        // Subtle, physical tilt (max 4 degrees)
        targetRotX = -normY * 6;
        targetRotY = normX * 8;

        if (!parallaxRaf) {
            parallaxRaf = requestAnimationFrame(updateParallax);
        }
    }, { passive: true });

    function updateParallax() {
        parallaxRaf = null;
        // Smooth lerp
        currentRotX += (targetRotX - currentRotX) * 0.15;
        currentRotY += (targetRotY - currentRotY) * 0.15;

        cluster.style.transform = `rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg)`;

        // Individual artifact depth shift
        artifacts.forEach(card => {
            const depth = parseFloat(card.dataset.depth || 0.3);
            const moveX = currentRotY * depth * 3.5;
            const moveY = -currentRotX * depth * 3.5;
            card.style.transform = `translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, ${depth * 40}px)`;
        });

        if (Math.abs(targetRotX - currentRotX) > 0.05 || Math.abs(targetRotY - currentRotY) > 0.05) {
            parallaxRaf = requestAnimationFrame(updateParallax);
        }
    }

    stage.addEventListener('mouseleave', () => {
        targetRotX = 0;
        targetRotY = 0;
        if (!parallaxRaf) {
            parallaxRaf = requestAnimationFrame(updateParallax);
        }
    });
}

/**
 * Scene 3: Real Application Interface Embed Interactive Controls.
 * Clicking the deliverable checkbox demonstrates live state feedback and celebration chime.
 */
function initRealAppPreviewControls() {
    const checkBtn = document.getElementById('hero-demo-check-btn');
    if (checkBtn) {
        checkBtn.addEventListener('click', () => {
            const isDone = checkBtn.classList.toggle('is-checked');
            checkBtn.innerHTML = isDone ? icons.check : '';

            const titleEl = document.getElementById('hero-preview-deliverable-title');
            const statusEl = document.getElementById('hero-preview-status');

            if (titleEl) {
                titleEl.style.textDecoration = isDone ? 'line-through' : 'none';
                titleEl.style.opacity = isDone ? '0.6' : '1';
            }

            if (statusEl) {
                statusEl.textContent = isDone ? 'Delivered' : 'In Progress';
                statusEl.className = `badge ${isDone ? 'badge-completed' : 'badge-active'}`;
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
 * GSAP ScrollTrigger: Lightweight scene entrances.
 */
function initSceneScrollTransitions() {
    if (!window.gsap || !window.ScrollTrigger) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    try {
        window.gsap.registerPlugin(window.ScrollTrigger);

        // Scene 1 Problem rows reveal
        window.gsap.from('#scene-problem .alignment-row', {
            scrollTrigger: {
                trigger: '#scene-problem',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            y: 20,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power2.out'
        });

        // Scene 2 Solution Datum Rail reveal
        window.gsap.from('#scene-solution .alignment-row', {
            scrollTrigger: {
                trigger: '#scene-solution',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            x: -20,
            opacity: 0,
            duration: 0.6,
            stagger: 0.12,
            ease: 'power2.out'
        });

        // Scene 3 Real App Card entrance
        window.gsap.from('#real-app-preview-card', {
            scrollTrigger: {
                trigger: '#scene-workspace',
                start: 'top 75%',
                toggleActions: 'play none none none'
            },
            y: 30,
            opacity: 0,
            duration: 0.7,
            ease: 'power3.out'
        });
    } catch (e) {
        console.warn('[Lynk] Scene scroll trigger:', e);
    }
}

/**
 * Master render function called when store state changes.
 */
export function renderHome(state) {
    // If the active user has a custom workspace name, reflect it in the preview card
    const clientHeader = document.getElementById('hero-preview-client');
    if (clientHeader && state.user?.businessName) {
        clientHeader.textContent = state.user.businessName;
    }
}

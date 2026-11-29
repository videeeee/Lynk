/**
 * js/components/scrollExperience.js
 * Cinematic Scroll-Driven Experience & 3D Parallax Orchestrator.
 * Inspired by Thrillhikers and award-winning digital design studios.
 * Handles scroll stages, perspective tilting, floating prismatic artifacts, and momentum navigation.
 */

import { sound } from './sound.js';

let scrollStages = [];
let currentStageIndex = 0;
let ticking = false;

export function initScrollExperience() {
    init3DFloatingParallax();
    initScrollStagesTracker();
    initPerspectiveConsole();
    initMarqueeSpeedSync();
}

/**
 * Tracks scroll stages and updates the floating index indicator.
 */
function initScrollStagesTracker() {
    const stageElements = document.querySelectorAll('[data-scroll-stage]');
    const indicatorList = document.getElementById('scroll-stage-indicators');

    if (!stageElements.length || !indicatorList) return;

    scrollStages = Array.from(stageElements).map((el, i) => ({
        index: i,
        id: el.id,
        label: el.dataset.stageLabel || `0${i + 1}`,
        element: el
    }));

    // Build indicator pills
    indicatorList.innerHTML = scrollStages.map((stage, i) => `
        <button type="button" class="stage-nav-pill ${i === 0 ? 'active' : ''}" data-target-stage="${stage.id}" aria-label="Jump to stage ${stage.label}">
            <span class="stage-num">0${i + 1}</span>
            <span class="stage-name">${stage.label}</span>
        </button>
    `).join('');

    // Wire clicks on stage pills
    indicatorList.querySelectorAll('[data-target-stage]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.currentTarget.dataset.targetStage;
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
                sound.playTap();
                targetEl.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Scroll listener with requestAnimationFrame
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateScrollStages();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    updateScrollStages();
}

function updateScrollStages() {
    const scrollPos = window.scrollY + window.innerHeight * 0.35;
    let activeIndex = 0;

    scrollStages.forEach((stage, idx) => {
        const top = stage.element.offsetTop;
        const height = stage.element.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
            activeIndex = idx;
        }
    });

    if (activeIndex !== currentStageIndex) {
        currentStageIndex = activeIndex;
        document.querySelectorAll('.stage-nav-pill').forEach((pill, i) => {
            pill.classList.toggle('active', i === activeIndex);
        });
    }

    // Update global scroll progress bar
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
    const progressBar = document.getElementById('global-scroll-progress');
    if (progressBar) {
        progressBar.style.width = `${progress}%`;
    }
}

/**
 * 3D Parallax Tilt on mouse movement for floating crystal artifacts.
 */
function init3DFloatingParallax() {
    const artifacts = document.querySelectorAll('.prismatic-artifact');
    if (!artifacts.length) return;

    window.addEventListener('mousemove', (e) => {
        const normX = (e.clientX / window.innerWidth) - 0.5;
        const normY = (e.clientY / window.innerHeight) - 0.5;

        artifacts.forEach(artifact => {
            const depth = parseFloat(artifact.dataset.depth || 1);
            const moveX = normX * depth * 32;
            const moveY = normY * depth * 32;
            const rotX = -normY * depth * 18;
            const rotY = normX * depth * 18;

            artifact.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        });
    }, { passive: true });
}

/**
 * Dynamic 3D perspective tilt for the main hero tablet as user scrolls into view.
 */
function initPerspectiveConsole() {
    const tablet = document.querySelector('.hero-tablet-card');
    if (!tablet) return;

    window.addEventListener('scroll', () => {
        const rect = tablet.getBoundingClientRect();
        const winH = window.innerHeight;

        // Progress of tablet through viewport (-1 to 1)
        const progress = (rect.top + rect.height / 2 - winH / 2) / (winH / 2);
        const clamped = Math.max(-1, Math.min(1, progress));

        const rotX = clamped * 12; // Tilts forward when entering, flattens at center
        const rotY = -clamped * 4;
        const scale = 1 - Math.abs(clamped) * 0.04;

        tablet.style.setProperty('--scroll-rot-x', `${rotX}deg`);
        tablet.style.setProperty('--scroll-rot-y', `${rotY}deg`);
        tablet.style.setProperty('--scroll-scale', `${scale}`);
    }, { passive: true });
}

/**
 * Syncs marquee velocity with scroll speed for kinetic punch.
 */
function initMarqueeSpeedSync() {
    const track = document.querySelector('.marquee-track');
    if (!track) return;

    let baseSpeed = 1;
    let extraSpeed = 0;

    window.addEventListener('scroll', () => {
        extraSpeed = 2.5;
    }, { passive: true });

    setInterval(() => {
        if (extraSpeed > 0) {
            extraSpeed *= 0.85;
            if (extraSpeed < 0.05) extraSpeed = 0;
            track.style.animationDuration = `${Math.max(12, 28 - extraSpeed * 6)}s`;
        }
    }, 100);
}

/**
 * js/components/glassTilt.js
 * Liquid Glass Physics, Cursor Spotlight & Magnetic Engine.
 * Performance-optimized: single-initialization guard, RAF-debounced pointer movement.
 */

let isInitialized = false;

export function initLiquidGlassEffects() {
    if (isInitialized) return;
    isInitialized = true;

    let activeElement = null;
    let isCard = false;
    let isButton = false;
    let rect = null;
    let pendingRaf = null;
    let lastMouseEvent = null;

    function applyTilt() {
        pendingRaf = null;
        if (!lastMouseEvent) return;

        const e = lastMouseEvent;
        const target = e.target.closest('.stat-card, .widget-card, .panel, .doc-card, .btn, .theme-switch-pill, .pill-filter, .nav-item');

        if (!target) {
            if (activeElement) {
                resetElement(activeElement);
                activeElement = null;
            }
            return;
        }

        if (activeElement !== target) {
            if (activeElement) resetElement(activeElement);
            activeElement = target;
            rect = target.getBoundingClientRect();
            isCard = target.matches('.stat-card, .widget-card, .panel, .doc-card');
            isButton = target.matches('.btn, .theme-switch-pill, .pill-filter, .nav-item');
        }

        if (!rect) return;

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        target.style.setProperty('--mouse-x', `${x}px`);
        target.style.setProperty('--mouse-y', `${y}px`);

        if (isCard) {
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rx = ((y - centerY) / centerY) * -2.8;
            const ry = ((x - centerX) / centerX) * 2.8;

            target.style.setProperty('--rotate-x', `${rx.toFixed(2)}deg`);
            target.style.setProperty('--rotate-y', `${ry.toFixed(2)}deg`);
            target.style.setProperty('--lift-y', '-2px');
        } else if (isButton) {
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const magX = ((x - centerX) / centerX) * 2.5;
            const magY = ((y - centerY) / centerY) * 2.5;

            target.style.setProperty('--mag-x', `${magX.toFixed(2)}px`);
            target.style.setProperty('--mag-y', `${magY.toFixed(2)}px`);
        }
    }

    document.addEventListener('mousemove', (e) => {
        lastMouseEvent = e;
        if (!pendingRaf) {
            pendingRaf = requestAnimationFrame(applyTilt);
        }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
        if (activeElement) {
            resetElement(activeElement);
            activeElement = null;
        }
        if (pendingRaf) {
            cancelAnimationFrame(pendingRaf);
            pendingRaf = null;
        }
    });

    function resetElement(el) {
        if (!el) return;
        el.style.setProperty('--rotate-x', '0deg');
        el.style.setProperty('--rotate-y', '0deg');
        el.style.setProperty('--lift-y', '0px');
        el.style.setProperty('--mag-x', '0px');
        el.style.setProperty('--mag-y', '0px');
    }

    // Ripple effect on click
    document.addEventListener('pointerdown', (e) => {
        const btn = e.target.closest('.btn, .theme-switch-pill, .pill-filter');
        if (!btn) return;

        const bRect = btn.getBoundingClientRect();
        const rx = e.clientX - bRect.left;
        const ry = e.clientY - bRect.top;

        const ripple = document.createElement('span');
        ripple.className = 'liquid-ripple';
        ripple.style.left = `${rx}px`;
        ripple.style.top = `${ry}px`;

        btn.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 500);
    }, { passive: true });
}

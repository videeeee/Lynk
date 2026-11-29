/**
 * js/components/toast.js
 * High-performance Liquid Glass Toast Notification System.
 * Floating notifications with specular glass borders, vector icons,
 * subtle Web Audio feedback, and graceful entry/exit transitions.
 */

import { icons } from './icons.js';
import { sound } from './sound.js';

let container = null;

function ensureContainer() {
    if (!container || !document.body.contains(container)) {
        container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            container.setAttribute('aria-live', 'polite');
            container.setAttribute('aria-atomic', 'true');
            document.body.appendChild(container);
        }
    }
    return container;
}

/**
 * Display a floating liquid glass toast notification.
 * @param {string} message - Toast message text
 * @param {'success'|'error'|'info'} [type='info'] - Severity variant
 * @param {number} [duration=3400] - Duration in ms before auto-dismiss
 */
export function showToast(message, type = 'info', duration = 3400) {
    const parent = ensureContainer();

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type} glass`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

    let iconHtml = icons.infoCircle;
    if (type === 'success') {
        iconHtml = icons.checkCircle;
        sound.playCelebrationChime();
    } else if (type === 'error') {
        iconHtml = icons.alertTriangle;
        sound.playTap();
    } else {
        sound.playTap();
    }

    toast.innerHTML = `
        <span class="toast-icon toast-icon-${type}" aria-hidden="true">${iconHtml}</span>
        <div class="toast-message">${escapeHtml(message)}</div>
        <button type="button" class="toast-close-btn" aria-label="Dismiss notification">
            ${icons.close}
        </button>
    `;

    // Close button click
    const closeBtn = toast.querySelector('.toast-close-btn');
    const dismiss = () => {
        if (toast.classList.contains('toast-leaving')) return;
        toast.classList.add('toast-leaving');
        toast.addEventListener('animationend', () => {
            toast.remove();
        }, { once: true });
    };

    closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playTap();
        dismiss();
    });

    parent.appendChild(toast);

    // Auto dismiss timer
    if (duration > 0) {
        setTimeout(dismiss, duration);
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

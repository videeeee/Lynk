/**
 * js/components/authModal.js
 * Dynamic Liquid Glass Account Creation & Multi-Step Business Onboarding.
 * Guides users through credentials, business profile, and deliverable tracking preferences.
 */

import { store } from '../state.js';
import { icons } from './icons.js';
import { sound } from './sound.js';
import { showToast } from './toast.js';
import { triggerTaskCelebration } from './confetti.js';
import { switchView } from '../app.js';

let activeStep = 1;
const TOTAL_STEPS = 3;
let currentMode = 'onboarding'; // 'onboarding' | 'login'

// Temporary draft state during wizard
let draftProfile = {
    name: '',
    businessName: '',
    email: '',
    password: '',
    businessType: 'designer',
    trackingGoals: ['deliverables', 'design-rounds', 'contacts']
};

export function initAuthModal() {
    const modal = document.getElementById('auth-modal');
    const closeBtn = document.getElementById('auth-modal-close');
    const switchModeBtn = document.getElementById('auth-switch-mode-btn');

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => modal.close());
    }

    if (switchModeBtn) {
        switchModeBtn.addEventListener('click', () => {
            sound.playTap();
            currentMode = currentMode === 'onboarding' ? 'login' : 'onboarding';
            renderAuthView();
        });
    }

    // Global listener for opening auth modal from hero or topbar
    window.addEventListener('open-auth-modal', (e) => {
        const mode = e.detail?.mode || 'onboarding';
        openAuthModal(mode);
    });

    renderAuthView();
}

export function openAuthModal(mode = 'onboarding') {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;

    currentMode = mode;
    activeStep = 1;
    sound.playTap();
    renderAuthView();
    modal.showModal();
}

function renderAuthView() {
    const container = document.getElementById('auth-modal-body');
    const titleEl = document.getElementById('auth-modal-title');
    const subtitleEl = document.getElementById('auth-modal-subtitle');
    const switchModeBtn = document.getElementById('auth-switch-mode-btn');

    if (!container) return;

    if (currentMode === 'login') {
        if (titleEl) titleEl.textContent = 'Welcome Back to Lynk';
        if (subtitleEl) subtitleEl.textContent = 'Sign in to access your client command center';
        if (switchModeBtn) switchModeBtn.textContent = 'Need an account? Create one';

        container.innerHTML = `
            <form id="auth-login-form" class="auth-form" novalidate>
                <div class="field-group">
                    <label for="login-email">Email Address <span class="required" aria-hidden="true">*</span></label>
                    <input type="email" id="login-email" name="email" required placeholder="alex@twynestudio.io" value="alex@twynestudio.io">
                </div>

                <div class="field-group">
                    <label for="login-password">Password <span class="required" aria-hidden="true">*</span></label>
                    <input type="password" id="login-password" name="password" required placeholder="••••••••••••" value="demo123456">
                </div>

                <div class="auth-actions-stack">
                    <button type="submit" class="btn btn-primary full-width" id="btn-login-submit">
                        Sign In to Workspace
                    </button>
                    
                    <button type="button" class="btn btn-secondary full-width" id="btn-demo-login">
                        ⚡ Quick Demo Sign In (Alex Rivera — Twyne Studio)
                    </button>
                </div>
            </form>
        `;

        const form = document.getElementById('auth-login-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = (document.getElementById('login-email')?.value || '').trim();
            if (!email) {
                showToast('Please enter your email.', 'error');
                return;
            }
            performLogin({
                name: 'Alex Rivera',
                email: email,
                businessName: 'Twyne Studio',
                businessType: 'freelancer',
                trackingGoals: ['deliverables', 'contracts', 'invoices']
            });
        });

        const demoBtn = document.getElementById('btn-demo-login');
        if (demoBtn) {
            demoBtn.addEventListener('click', () => {
                performLogin({
                    name: 'Alex Rivera',
                    email: 'alex@twynestudio.io',
                    businessName: 'Twyne Studio',
                    businessType: 'freelancer',
                    trackingGoals: ['deliverables', 'contracts', 'invoices']
                });
            });
        }
        return;
    }

    // ONBOARDING WIZARD MODE
    if (titleEl) titleEl.textContent = 'Initialize Your Workspace';
    if (subtitleEl) subtitleEl.textContent = `Step ${activeStep} of ${TOTAL_STEPS} — Tailor Lynk to your business`;
    if (switchModeBtn) switchModeBtn.textContent = 'Already have an account? Sign In';

    let stepHtml = '';

    if (activeStep === 1) {
        stepHtml = `
            <div class="wizard-step">
                <div class="step-progress-indicator">
                    <span class="step-dot active">1</span>
                    <span class="step-line"></span>
                    <span class="step-dot">2</span>
                    <span class="step-line"></span>
                    <span class="step-dot">3</span>
                </div>

                <div class="field-group">
                    <label for="reg-name">Your Full Name <span class="required" aria-hidden="true">*</span></label>
                    <input type="text" id="reg-name" required placeholder="e.g. Elena Rostova" value="${escapeHtml(draftProfile.name)}">
                </div>

                <div class="field-group">
                    <label for="reg-business">Studio or Business Name <span class="required" aria-hidden="true">*</span></label>
                    <input type="text" id="reg-business" required placeholder="e.g. Apex Digital Design" value="${escapeHtml(draftProfile.businessName)}">
                </div>

                <div class="field-group">
                    <label for="reg-email">Work Email <span class="required" aria-hidden="true">*</span></label>
                    <input type="email" id="reg-email" required placeholder="elena@apex.design" value="${escapeHtml(draftProfile.email)}">
                </div>

                <div class="field-group">
                    <label for="reg-password">Password <span class="required" aria-hidden="true">*</span></label>
                    <input type="password" id="reg-password" required placeholder="Create a secure passphrase" value="${escapeHtml(draftProfile.password)}">
                </div>

                <div class="modal-actions full-width" style="margin-top: 18px;">
                    <div></div>
                    <button type="button" class="btn btn-primary" id="wizard-step-1-next">
                        Continue to Business Profile &rarr;
                    </button>
                </div>
            </div>
        `;
    } else if (activeStep === 2) {
        stepHtml = `
            <div class="wizard-step">
                <div class="step-progress-indicator">
                    <span class="step-dot completed">${icons.check}</span>
                    <span class="step-line active"></span>
                    <span class="step-dot active">2</span>
                    <span class="step-line"></span>
                    <span class="step-dot">3</span>
                </div>

                <div class="step-lead-text">
                    <h4 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 4px;">What category best describes your work?</h4>
                    <p style="color: var(--color-muted); font-size: 0.85rem; margin-bottom: 14px;">Lynk auto-configures your workspace fields and deliverable schemas to match.</p>
                </div>

                <div class="business-type-grid" id="business-type-selector">
                    <label class="business-choice-card ${draftProfile.businessType === 'designer' ? 'selected' : ''}">
                        <input type="radio" name="biz-type" value="designer" ${draftProfile.businessType === 'designer' ? 'checked' : ''}>
                        <div class="biz-card-content">
                            <span class="biz-title">Design & Creative Studio</span>
                            <span class="biz-desc">Figma links, revision rounds, brand design kits</span>
                        </div>
                    </label>

                    <label class="business-choice-card ${draftProfile.businessType === 'developer' ? 'selected' : ''}">
                        <input type="radio" name="biz-type" value="developer" ${draftProfile.businessType === 'developer' ? 'checked' : ''}>
                        <div class="biz-card-content">
                            <span class="biz-title">Software & Tech Agency</span>
                            <span class="biz-desc">GitHub repos, tech stacks, staging deployments</span>
                        </div>
                    </label>

                    <label class="business-choice-card ${draftProfile.businessType === 'freelancer' ? 'selected' : ''}">
                        <input type="radio" name="biz-type" value="freelancer" ${draftProfile.businessType === 'freelancer' ? 'checked' : ''}>
                        <div class="biz-card-content">
                            <span class="biz-title">Independent Consultant</span>
                            <span class="biz-desc">Client deliverables, hourly/fixed rates, invoicing</span>
                        </div>
                    </label>

                    <label class="business-choice-card ${draftProfile.businessType === 'enterprise' ? 'selected' : ''}">
                        <input type="radio" name="biz-type" value="enterprise" ${draftProfile.businessType === 'enterprise' ? 'checked' : ''}>
                        <div class="biz-card-content">
                            <span class="biz-title">Enterprise Operations</span>
                            <span class="biz-desc">Department units, SLAs, master service agreements</span>
                        </div>
                    </label>
                </div>

                <div class="modal-actions full-width" style="margin-top: 18px; display: flex; justify-content: space-between;">
                    <button type="button" class="btn btn-ghost" id="wizard-step-2-back">&larr; Back</button>
                    <button type="button" class="btn btn-primary" id="wizard-step-2-next">Configure Tracking &rarr;</button>
                </div>
            </div>
        `;
    } else if (activeStep === 3) {
        stepHtml = `
            <div class="wizard-step">
                <div class="step-progress-indicator">
                    <span class="step-dot completed">${icons.check}</span>
                    <span class="step-line active"></span>
                    <span class="step-dot completed">${icons.check}</span>
                    <span class="step-line active"></span>
                    <span class="step-dot active">3</span>
                </div>

                <div class="step-lead-text">
                    <h4 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 4px;">What exactly will you use Lynk to track?</h4>
                    <p style="color: var(--color-muted); font-size: 0.85rem; margin-bottom: 14px;">Select all that apply to tailor your active client dashboard.</p>
                </div>

                <div class="tracking-goals-grid">
                    ${renderGoalCheckbox('deliverables', 'Client Milestones & Handoffs', 'Track deliverables, completion dates, and approval status', true)}
                    ${renderGoalCheckbox('design-rounds', 'Design Revision Rounds & Figma Briefs', 'Track rounds of feedback and live canvas prototypes', draftProfile.businessType === 'designer')}
                    ${renderGoalCheckbox('staging-repos', 'GitHub Repos & Staging Deployments', 'Connect live PRs, tech stacks, and deployment links', draftProfile.businessType === 'developer')}
                    ${renderGoalCheckbox('contracts', 'Contracts, NDAs & Master Agreements', 'Organize signed client documents and legal resources', true)}
                    ${renderGoalCheckbox('invoices', 'Retainer Invoicing & Billable Rates', 'Track fixed project sums, rates, and renewal cycles', true)}
                    ${renderGoalCheckbox('contacts', 'Client Quick Dial & Email Communication', 'One-click call and compose with clipboard actions', true)}
                </div>

                <div class="modal-actions full-width" style="margin-top: 20px; display: flex; justify-content: space-between;">
                    <button type="button" class="btn btn-ghost" id="wizard-step-3-back">&larr; Back</button>
                    <button type="button" class="btn btn-primary" id="wizard-finish-btn" style="background: linear-gradient(135deg, var(--neon-cyan) 0%, #7000ff 100%);">
                        Launch My Workspace 🚀
                    </button>
                </div>
            </div>
        `;
    }

    container.innerHTML = stepHtml;
    attachStepListeners();
}

function renderGoalCheckbox(id, label, desc, defaultChecked) {
    const isChecked = draftProfile.trackingGoals.includes(id) || defaultChecked;
    return `
        <label class="tracking-goal-card ${isChecked ? 'selected' : ''}">
            <input type="checkbox" name="tracking-goal" value="${id}" ${isChecked ? 'checked' : ''}>
            <div class="goal-info">
                <span class="goal-title">${escapeHtml(label)}</span>
                <span class="goal-desc">${escapeHtml(desc)}</span>
            </div>
        </label>
    `;
}

function attachStepListeners() {
    if (activeStep === 1) {
        const nextBtn = document.getElementById('wizard-step-1-next');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const name = (document.getElementById('reg-name')?.value || '').trim();
                const business = (document.getElementById('reg-business')?.value || '').trim();
                const email = (document.getElementById('reg-email')?.value || '').trim();
                const password = (document.getElementById('reg-password')?.value || '').trim();

                if (!name || !business || !email) {
                    showToast('Please fill in your name, business name, and email.', 'error');
                    return;
                }

                draftProfile.name = name;
                draftProfile.businessName = business;
                draftProfile.email = email;
                draftProfile.password = password;

                sound.playTap();
                activeStep = 2;
                renderAuthView();
            });
        }
    } else if (activeStep === 2) {
        const backBtn = document.getElementById('wizard-step-2-back');
        const nextBtn = document.getElementById('wizard-step-2-next');
        const typeSelector = document.getElementById('business-type-selector');

        if (backBtn) {
            backBtn.addEventListener('click', () => {
                sound.playTap();
                activeStep = 1;
                renderAuthView();
            });
        }

        if (typeSelector) {
            typeSelector.addEventListener('change', (e) => {
                if (e.target.name === 'biz-type') {
                    draftProfile.businessType = e.target.value;
                    document.querySelectorAll('.business-choice-card').forEach(c => {
                        c.classList.toggle('selected', c.querySelector('input').checked);
                    });
                    sound.playTap();
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                sound.playTap();
                activeStep = 3;
                renderAuthView();
            });
        }
    } else if (activeStep === 3) {
        const backBtn = document.getElementById('wizard-step-3-back');
        const finishBtn = document.getElementById('wizard-finish-btn');
        const goalsContainer = document.querySelector('.tracking-goals-grid');

        if (backBtn) {
            backBtn.addEventListener('click', () => {
                sound.playTap();
                activeStep = 2;
                renderAuthView();
            });
        }

        if (goalsContainer) {
            goalsContainer.addEventListener('change', () => {
                const checked = Array.from(goalsContainer.querySelectorAll('input[type="checkbox"]:checked')).map(i => i.value);
                draftProfile.trackingGoals = checked;
                goalsContainer.querySelectorAll('.tracking-goal-card').forEach(card => {
                    card.classList.toggle('selected', card.querySelector('input').checked);
                });
                sound.playTap();
            });
        }

        if (finishBtn) {
            finishBtn.addEventListener('click', () => {
                completeOnboarding();
            });
        }
    }
}

function completeOnboarding() {
    const modal = document.getElementById('auth-modal');

    // 1. Save user state
    store.setUser({
        name: draftProfile.name || 'Creative Lead',
        businessName: draftProfile.businessName || 'Workspace',
        email: draftProfile.email || 'lead@lynk.studio',
        businessType: draftProfile.businessType || 'designer',
        trackingGoals: draftProfile.trackingGoals
    });

    // 2. Set active workspace persona to match their business
    store.setWorkspace(draftProfile.businessType);

    // 3. Play celebratory sounds and confetti
    const rect = modal?.getBoundingClientRect();
    if (rect) {
        triggerTaskCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
    sound.playCelebrationChime();

    // 4. Close modal and route to dashboard
    modal?.close();
    switchView('dashboard');

    showToast(`Workspace initialized for ${draftProfile.businessName || 'your team'}!`, 'success', 4500);
}

function performLogin(userData) {
    const modal = document.getElementById('auth-modal');
    store.setUser(userData);
    store.setWorkspace(userData.businessType || 'freelancer');
    sound.playTap();
    modal?.close();
    switchView('dashboard');
    showToast(`Welcome back, ${userData.name}!`, 'success');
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

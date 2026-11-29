/**
 * js/views/documents.js
 * Renders Documents Grid, External Links, Add & Delete.
 */

import { store } from '../state.js';
import { icons } from '../components/icons.js';
import { showToast } from '../components/toast.js';

export function initDocumentsView() {
    const modal = document.getElementById('doc-modal');
    const openBtn = document.getElementById('open-new-doc-btn');
    const emptyAddBtn = document.getElementById('empty-add-doc-btn');
    const closeBtn = document.getElementById('doc-modal-close');
    const cancelBtn = document.getElementById('doc-form-cancel');
    const docForm = document.getElementById('doc-form');

    const openModal = () => {
        populateDocClientsDropdown();
        docForm.reset();
        const err = document.getElementById('error-doc-name');
        if (err) err.textContent = '';
        modal.showModal();
    };

    if (openBtn && modal) openBtn.addEventListener('click', openModal);
    if (emptyAddBtn && modal) emptyAddBtn.addEventListener('click', openModal);

    if (closeBtn && modal) closeBtn.addEventListener('click', () => modal.close());
    if (cancelBtn && modal) cancelBtn.addEventListener('click', () => modal.close());

    if (docForm) {
        docForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(docForm);
            const name = (formData.get('name') || '').trim();
            const clientId = formData.get('clientId') || '';
            let rawUrl = (formData.get('url') || '').trim();

            const nameInput = document.getElementById('doc-name');
            const err = document.getElementById('error-doc-name');

            if (!name) {
                if (err) err.textContent = 'Please enter a document name.';
                if (nameInput) {
                    nameInput.classList.add('input-error');
                    nameInput.focus();
                }
                modal.classList.add('modal-shake');
                setTimeout(() => modal.classList.remove('modal-shake'), 450);
                showToast('Please provide a document title.', 'error');
                return;
            }

            if (err) err.textContent = '';
            if (nameInput) nameInput.classList.remove('input-error');

            // Normalize URL to prevent broken links
            let url = rawUrl;
            if (url && !/^https?:\/\//i.test(url)) {
                url = `https://${url}`;
            }

            store.addDocument({ name, clientId, url });
            modal.close();
            docForm.reset();
            showToast(`Document "${name}" attached to workspace.`, 'success');
        });
    }
}

export function renderDocuments(state) {
    const container = document.getElementById('documents-grid-container');
    const emptyState = document.getElementById('documents-empty-state');
    if (!container) return;

    if (state.documents.length === 0) {
        container.innerHTML = '';
        if (emptyState) emptyState.hidden = false;
        return;
    }

    if (emptyState) emptyState.hidden = true;

    container.innerHTML = state.documents.map(doc => {
        const client = state.clients.find(c => c.id === doc.clientId);
        const clientName = client ? client.name : 'General Document';

        return `
            <div class="doc-card" data-doc-id="${doc.id}">
                <div class="doc-header">
                    <span class="doc-icon" aria-hidden="true" style="display:inline-flex; align-items:center; color: var(--color-violet);">${icons.documents}</span>
                    <div>
                        <h4 class="doc-title">${escapeHtml(doc.name)}</h4>
                        <span class="doc-client" style="display:inline-flex; align-items:center; gap:4px; margin-top:2px;">${icons.user} ${escapeHtml(clientName)}</span>
                    </div>
                </div>

                <div class="flex-between">
                    ${doc.url ? `
                        <a href="${escapeHtml(doc.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary" style="gap:6px;">
                            Open Link ${icons.externalLink}
                        </a>
                    ` : '<span class="text-muted" style="font-size:0.8rem">No link attached</span>'}

                    <button type="button" class="btn btn-sm btn-ghost" data-action="delete-doc" data-id="${doc.id}" title="Delete document" aria-label="Delete document">
                        ${icons.close}
                    </button>
                </div>
            </div>
        `;
    }).join('');

    container.querySelectorAll('[data-action="delete-doc"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const docId = e.currentTarget.dataset.id;
            const doc = store.getState().documents.find(d => d.id === docId);
            store.deleteDocument(docId);
            showToast(`Document "${doc ? doc.name : ''}" removed.`, 'info');
        });
    });
}

function populateDocClientsDropdown() {
    const select = document.getElementById('doc-client-select');
    if (!select) return;
    const { clients } = store.getState();
    select.innerHTML = '<option value="">(None)</option>' +
        clients.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

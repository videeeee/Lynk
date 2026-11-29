/**
 * js/views/clients.js
 * Renders Clients Table, Filter Pills, Status Cycle, and Search.
 */

import { store } from '../state.js';
import { icons } from '../components/icons.js';
import { showToast } from '../components/toast.js';

let activeFilter = 'all';
let searchQuery = '';

export function initClientsView() {
    // 1. Setup Status Filter Pills
    const filterPills = document.querySelectorAll('.pill-filter');
    filterPills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            filterPills.forEach(p => p.classList.remove('active'));
            e.currentTarget.classList.add('active');
            activeFilter = e.currentTarget.dataset.status;
            renderClients(store.getState());
        });
    });

    // 2. Setup Clients Search Bar
    const searchInput = document.getElementById('clients-table-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            renderClients(store.getState());
        });
    }

    // 3. Global Search in Topbar sync
    const globalSearch = document.getElementById('global-search');
    if (globalSearch) {
        globalSearch.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            if (searchInput) searchInput.value = e.target.value;
            renderClients(store.getState());
        });
    }
}

export function renderClients(state) {
    const tableBody = document.getElementById('clients-table-body');
    const emptyState = document.getElementById('clients-empty-state');
    const table = document.getElementById('clients-table');
    if (!tableBody) return;

    let filtered = state.clients.filter(client => {
        // Status filter
        if (activeFilter !== 'all' && client.status !== activeFilter) {
            return false;
        }

        // Search query filter (search across name, deadline, and all extra custom fields)
        if (searchQuery) {
            const nameMatch = client.name.toLowerCase().includes(searchQuery);
            const deadlineMatch = (client.deadline || '').toLowerCase().includes(searchQuery);
            const extrasMatch = Object.values(client.extra || {}).some(val => 
                String(val).toLowerCase().includes(searchQuery)
            );
            return nameMatch || deadlineMatch || extrasMatch;
        }

        return true;
    });

    if (filtered.length === 0) {
        tableBody.innerHTML = '';
        if (table) table.hidden = true;
        if (emptyState) emptyState.hidden = false;
        return;
    }

    if (table) table.hidden = false;
    if (emptyState) emptyState.hidden = true;

    tableBody.innerHTML = filtered.map(client => {
        // Extra custom fields badges with clickable contacts
        const extrasHtml = Object.entries(client.extra || {})
            .filter(([_, val]) => val && String(val).trim() !== '')
            .map(([key, val]) => {
                const valStr = String(val).trim();
                const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(valStr) || /email|mail/i.test(key);
                const isPhone = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(valStr) || /phone|tel|mobile/i.test(key);
                const isUrl = /^https?:\/\//i.test(valStr) || /^(www\.|[a-z0-9\-]+\.(com|org|io|dev|app|net|co))/i.test(valStr) || /url|link|figma|repo/i.test(key);

                if (isEmail) {
                    return `<a href="mailto:${escapeHtml(valStr)}" class="extra-tag extra-tag-link" title="Email ${escapeHtml(valStr)}">${icons.mail} ${escapeHtml(valStr)}</a>`;
                } else if (isPhone) {
                    const cleanTel = valStr.replace(/[^\d+]/g, '');
                    return `<a href="tel:${escapeHtml(cleanTel)}" class="extra-tag extra-tag-link" title="Call ${escapeHtml(valStr)}">${icons.phone} ${escapeHtml(valStr)}</a>`;
                } else if (isUrl) {
                    const cleanHref = /^https?:\/\//i.test(valStr) ? valStr : `https://${valStr}`;
                    return `<a href="${escapeHtml(cleanHref)}" target="_blank" rel="noopener noreferrer" class="extra-tag extra-tag-link" title="Open ${escapeHtml(key)}">${escapeHtml(key)} ${icons.externalLink}</a>`;
                }

                return `<span class="extra-tag"><strong>${escapeHtml(key)}:</strong> ${escapeHtml(valStr)}</span>`;
            })
            .join(' ');

        return `
            <tr data-client-id="${client.id}">
                <td class="client-name-cell">
                    <button type="button" class="btn btn-sm btn-ghost" data-action="view-client" data-id="${client.id}" style="font-weight: 700; color: var(--color-ink); padding: 4px 8px; margin-left: -8px; gap: 6px;">
                        ${escapeHtml(client.name)} <span style="display:inline-flex; color: var(--color-violet);">${icons.externalLink}</span>
                    </button>
                </td>
                <td>
                    <button type="button" class="badge badge-${client.status} badge-clickable" title="Click to cycle status" data-action="cycle-status" data-id="${client.id}">
                        ${client.status}
                    </button>
                </td>
                <td>${client.deadline || '<span class="text-muted">None</span>'}</td>
                <td>
                    <div class="client-extras-list">${extrasHtml || '<span class="text-muted">—</span>'}</div>
                </td>
                <td class="text-right">
                    <div class="action-buttons-group">
                        <button type="button" class="btn btn-sm btn-secondary" data-action="edit-client" data-id="${client.id}">Edit</button>
                        <button type="button" class="btn btn-sm btn-danger" data-action="delete-client" data-id="${client.id}">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    // Attach Event Delegation for Table Actions
    tableBody.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', handleTableAction);
    });
}

function handleTableAction(e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;
    const clientId = btn.dataset.id;

    if (action === 'view-client') {
        window.dispatchEvent(new CustomEvent('view-client-details', { detail: { clientId } }));
    } else if (action === 'cycle-status') {
        store.cycleClientStatus(clientId);
        const updated = store.getState().clients.find(c => c.id === clientId);
        if (updated) {
            showToast(`Status updated to "${updated.status}"`, 'info', 2000);
        }
    } else if (action === 'delete-client') {
        const client = store.getState().clients.find(c => c.id === clientId);
        const name = client ? client.name : 'Client';
        if (confirm(`Are you sure you want to delete ${name}?`)) {
            store.deleteClient(clientId);
            showToast(`"${name}" removed from workspace`, 'info');
        }
    } else if (action === 'edit-client') {
        // Triggers the edit client modal
        window.dispatchEvent(new CustomEvent('edit-client', { detail: { clientId } }));
    }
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

(function () {
  'use strict';

  const STORAGE_KEY = 'investmentLoanTracker.entries.v1';

  const el = (id) => document.getElementById(id);

  const form = el('entryForm');
  const typeSelect = el('type');
  const loanSection = el('loanSection');
  const investmentSection = el('investmentSection');
  const securitySelect = el('security');
  const securityDetailsSection = el('securityDetailsSection');
  const entriesList = el('entriesList');
  const emptyState = el('emptyState');
  const formTitle = el('formTitle');
  const cancelEditBtn = el('cancelEditBtn');
  const saveBtn = el('saveBtn');
  const filterType = el('filterType');
  const filterStatus = el('filterStatus');
  const searchBox = el('searchBox');
  const exportBtn = el('exportBtn');
  const importBtn = el('importBtn');
  const importFile = el('importFile');

  let entries = loadEntries();

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Failed to load entries', e);
      return [];
    }
  }

  function saveEntries() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function fmtMoney(amount, currency) {
    if (amount == null || isNaN(amount)) return '-';
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currency || 'INR',
        maximumFractionDigits: 2,
      }).format(amount);
    } catch (e) {
      return (currency || '') + ' ' + Number(amount).toLocaleString();
    }
  }

  function fmtDate(d) {
    if (!d) return '-';
    const parsed = new Date(d);
    if (isNaN(parsed.getTime())) return d;
    return parsed.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  function statusLabel(s) {
    const map = {
      active: 'Active',
      partially_repaid: 'Partially Repaid',
      closed: 'Closed',
      overdue: 'Overdue',
      written_off: 'Written Off',
    };
    return map[s] || s;
  }

  function securityTypeLabel(s) {
    const map = {
      property: 'Property / Real Estate',
      gold: 'Gold / Jewellery',
      vehicle: 'Vehicle',
      shares: 'Shares / Securities',
      fixed_deposit: 'Fixed Deposit',
      cheque: 'Post-dated Cheque',
      guarantor: 'Personal Guarantor',
      other: 'Other',
    };
    return map[s] || s;
  }

  function investmentTypeLabel(s) {
    const map = {
      stocks: 'Stocks / Equity',
      mutual_fund: 'Mutual Fund',
      bond: 'Bond / Debenture',
      fd: 'Fixed Deposit',
      real_estate: 'Real Estate',
      business: 'Business Equity',
      crypto: 'Crypto',
      other: 'Other',
    };
    return map[s] || s;
  }

  function updateSectionsForType() {
    const t = typeSelect.value;
    loanSection.classList.toggle('hidden', t !== 'loan');
    investmentSection.classList.toggle('hidden', t !== 'investment');
    updateSecurityVisibility();
  }

  function updateSecurityVisibility() {
    const isLoan = typeSelect.value === 'loan';
    const isSecured = securitySelect.value === 'secured';
    securityDetailsSection.classList.toggle('hidden', !(isLoan && isSecured));
    const sd = el('securityDescription');
    const st = el('securityType');
    sd.required = isLoan && isSecured;
    st.required = isLoan && isSecured;
  }

  typeSelect.addEventListener('change', updateSectionsForType);
  securitySelect.addEventListener('change', updateSecurityVisibility);

  function resetForm() {
    form.reset();
    el('entryId').value = '';
    formTitle.textContent = 'Add New Entry';
    saveBtn.textContent = 'Save Entry';
    cancelEditBtn.classList.add('hidden');
    el('currency').value = 'INR';
    updateSectionsForType();
  }

  cancelEditBtn.addEventListener('click', resetForm);

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = el('entryId').value || uid();
    const type = typeSelect.value;
    const entry = {
      id,
      type,
      party: el('party').value.trim(),
      amount: parseFloat(el('amount').value) || 0,
      currency: el('currency').value,
      startDate: el('startDate').value,
      dueDate: el('dueDate').value || null,
      interestRate: el('interestRate').value ? parseFloat(el('interestRate').value) : null,
      status: el('status').value,
      notes: el('notes').value.trim(),
      updatedAt: new Date().toISOString(),
    };

    if (type === 'loan') {
      entry.security = securitySelect.value;
      if (entry.security === 'secured') {
        entry.securityDetails = {
          type: el('securityType').value,
          description: el('securityDescription').value.trim(),
          value: el('securityValue').value ? parseFloat(el('securityValue').value) : null,
          documents: el('securityDocuments').value.trim(),
        };
      } else {
        entry.securityDetails = null;
      }
    } else if (type === 'investment') {
      entry.investmentType = el('investmentType').value || null;
      entry.expectedReturn = el('expectedReturn').value ? parseFloat(el('expectedReturn').value) : null;
    }

    const existingIdx = entries.findIndex((x) => x.id === id);
    if (existingIdx >= 0) {
      entries[existingIdx] = { ...entries[existingIdx], ...entry };
    } else {
      entry.createdAt = new Date().toISOString();
      entries.push(entry);
    }

    saveEntries();
    resetForm();
    render();
  });

  function editEntry(id) {
    const entry = entries.find((x) => x.id === id);
    if (!entry) return;

    el('entryId').value = entry.id;
    typeSelect.value = entry.type;
    el('party').value = entry.party || '';
    el('amount').value = entry.amount || '';
    el('currency').value = entry.currency || 'INR';
    el('startDate').value = entry.startDate || '';
    el('dueDate').value = entry.dueDate || '';
    el('interestRate').value = entry.interestRate != null ? entry.interestRate : '';
    el('status').value = entry.status || 'active';
    el('notes').value = entry.notes || '';

    updateSectionsForType();

    if (entry.type === 'loan') {
      securitySelect.value = entry.security || 'unsecured';
      updateSecurityVisibility();
      if (entry.security === 'secured' && entry.securityDetails) {
        el('securityType').value = entry.securityDetails.type || '';
        el('securityDescription').value = entry.securityDetails.description || '';
        el('securityValue').value = entry.securityDetails.value != null ? entry.securityDetails.value : '';
        el('securityDocuments').value = entry.securityDetails.documents || '';
      }
    } else if (entry.type === 'investment') {
      el('investmentType').value = entry.investmentType || '';
      el('expectedReturn').value = entry.expectedReturn != null ? entry.expectedReturn : '';
    }

    formTitle.textContent = 'Edit Entry';
    saveBtn.textContent = 'Update Entry';
    cancelEditBtn.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteEntry(id) {
    const entry = entries.find((x) => x.id === id);
    if (!entry) return;
    if (!confirm(`Delete entry for "${entry.party}"? This cannot be undone.`)) return;
    entries = entries.filter((x) => x.id !== id);
    saveEntries();
    render();
  }

  function getFiltered() {
    const t = filterType.value;
    const s = filterStatus.value;
    const q = searchBox.value.trim().toLowerCase();
    return entries.filter((entry) => {
      if (t !== 'all' && entry.type !== t) return false;
      if (s !== 'all' && entry.status !== s) return false;
      if (q) {
        const hay = [
          entry.party,
          entry.notes,
          entry.securityDetails?.description,
          entry.securityDetails?.documents,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderSummary() {
    const totals = { investment: 0, loan: 0, secured: 0, unsecured: 0 };
    const currencies = { investment: new Set(), loan: new Set(), secured: new Set(), unsecured: new Set() };

    entries.forEach((e) => {
      if (e.status === 'closed' || e.status === 'written_off') return;
      if (e.type === 'investment') {
        totals.investment += e.amount || 0;
        currencies.investment.add(e.currency);
      } else if (e.type === 'loan') {
        totals.loan += e.amount || 0;
        currencies.loan.add(e.currency);
        if (e.security === 'secured') {
          totals.secured += e.amount || 0;
          currencies.secured.add(e.currency);
        } else {
          totals.unsecured += e.amount || 0;
          currencies.unsecured.add(e.currency);
        }
      }
    });

    const pickCurrency = (set) => (set.size === 1 ? Array.from(set)[0] : 'INR');
    el('totalInvested').textContent = fmtMoney(totals.investment, pickCurrency(currencies.investment));
    el('totalLent').textContent = fmtMoney(totals.loan, pickCurrency(currencies.loan));
    el('totalSecured').textContent = fmtMoney(totals.secured, pickCurrency(currencies.secured));
    el('totalUnsecured').textContent = fmtMoney(totals.unsecured, pickCurrency(currencies.unsecured));
  }

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderEntryCard(entry) {
    const isLoan = entry.type === 'loan';
    const isSecured = isLoan && entry.security === 'secured';
    const classes = ['entry-card', entry.type, isSecured ? 'secured' : ''].filter(Boolean).join(' ');

    const typeBadge = isLoan
      ? '<span class="badge badge-loan">Loan</span>'
      : '<span class="badge badge-investment">Investment</span>';

    const securityBadge = isLoan
      ? isSecured
        ? '<span class="badge badge-secured">Secured</span>'
        : '<span class="badge badge-unsecured">Unsecured</span>'
      : '';

    const statusBadge = `<span class="badge badge-status-${entry.status}">${escapeHtml(statusLabel(entry.status))}</span>`;

    let details = `
      <div><strong>Start:</strong> ${escapeHtml(fmtDate(entry.startDate))}</div>
      ${entry.dueDate ? `<div><strong>Due:</strong> ${escapeHtml(fmtDate(entry.dueDate))}</div>` : ''}
      ${entry.interestRate != null ? `<div><strong>Interest:</strong> ${escapeHtml(entry.interestRate)}% p.a.</div>` : ''}
    `;

    if (entry.type === 'investment') {
      if (entry.investmentType) {
        details += `<div><strong>Type:</strong> ${escapeHtml(investmentTypeLabel(entry.investmentType))}</div>`;
      }
      if (entry.expectedReturn != null) {
        details += `<div><strong>Expected Return:</strong> ${escapeHtml(entry.expectedReturn)}%</div>`;
      }
    }

    let securityHtml = '';
    if (isSecured && entry.securityDetails) {
      const sd = entry.securityDetails;
      securityHtml = `
        <div class="security-info">
          <h5>Security Details</h5>
          <div><strong>${escapeHtml(securityTypeLabel(sd.type))}</strong>${
        sd.value != null ? ` &middot; ${escapeHtml(fmtMoney(sd.value, entry.currency))}` : ''
      }</div>
          ${sd.description ? `<div>${escapeHtml(sd.description)}</div>` : ''}
          ${sd.documents ? `<div><em>Documents:</em> ${escapeHtml(sd.documents)}</div>` : ''}
        </div>
      `;
    }

    return `
      <div class="${classes}">
        <div class="entry-top">
          <div>
            <div class="entry-title">${escapeHtml(entry.party)}</div>
            <div class="badges">${typeBadge}${securityBadge}${statusBadge}</div>
          </div>
          <div class="entry-amount">${escapeHtml(fmtMoney(entry.amount, entry.currency))}</div>
        </div>
        <div class="entry-details">${details}</div>
        ${securityHtml}
        ${entry.notes ? `<div class="notes">${escapeHtml(entry.notes)}</div>` : ''}
        <div class="entry-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${entry.id}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${entry.id}">Delete</button>
        </div>
      </div>
    `;
  }

  function render() {
    renderSummary();
    const filtered = getFiltered();
    filtered.sort((a, b) => {
      const da = new Date(a.startDate || a.createdAt || 0).getTime();
      const db = new Date(b.startDate || b.createdAt || 0).getTime();
      return db - da;
    });

    if (entries.length === 0) {
      emptyState.textContent = 'No entries yet. Add your first investment or loan above.';
      emptyState.classList.remove('hidden');
      entriesList.innerHTML = '';
    } else if (filtered.length === 0) {
      emptyState.textContent = 'No entries match the current filters.';
      emptyState.classList.remove('hidden');
      entriesList.innerHTML = '';
    } else {
      emptyState.classList.add('hidden');
      entriesList.innerHTML = filtered.map(renderEntryCard).join('');
    }
  }

  entriesList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    if (action === 'edit') editEntry(id);
    else if (action === 'delete') deleteEntry(id);
  });

  filterType.addEventListener('change', render);
  filterStatus.addEventListener('change', render);
  searchBox.addEventListener('input', render);

  exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `investment-loan-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  importBtn.addEventListener('click', () => importFile.click());

  importFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (!Array.isArray(data)) throw new Error('Invalid file: expected an array.');
        if (!confirm(`Import ${data.length} entries? This will replace existing entries.`)) return;
        entries = data;
        saveEntries();
        render();
      } catch (err) {
        alert('Failed to import: ' + err.message);
      }
    };
    reader.readAsText(file);
    importFile.value = '';
  });

  el('startDate').value = new Date().toISOString().slice(0, 10);
  updateSectionsForType();
  render();
})();

// ═══════════════════════════════════════════════════════════════
// logs.js — log form population, rendering, history, edit, delete
// ═══════════════════════════════════════════════════════════════

function populateWeeks() {
  const select = document.getElementById('f-week');
  if (!select) return;
  if (select.tagName !== 'SELECT') {
    select.value = weekForDate(document.getElementById('f-date')?.value);
    return;
  }
  const totalWeeks = (state.journey && state.journey.configured) ? state.journey.total_weeks : 24;
  const currentVal = select.value;
  let html = '<option value="">Select week…</option>';
  for (let i = 1; i <= totalWeeks; i++) {
    html += `<option value="${i}">Week ${i}</option>`;
  }
  select.innerHTML = html;
  if (currentVal) select.value = currentVal;
}

function populateTopicOptions() {
  const select = document.getElementById('f-topic-id');
  const track  = document.getElementById('f-track')?.value;
  const week   = parseInt(document.getElementById('f-week')?.value);
  if (!select) return;
  const currentVal = select.value;
  let html = '<option value="">Link to curriculum topic…</option>';
  const weeks    = state.curriculum && state.curriculum[track] ? state.curriculum[track].weeks || [] : [];
  const weekData = weeks.find(w => w.week === week);
  if (weekData && weekData.topics) {
    html += weekData.topics.map(t => {
      const topic = typeof t === 'string' ? { id: '', title: t } : t;
      return `<option value="${topic.id}">${topic.title}</option>`;
    }).join('');
  }
  select.innerHTML = html;
  if (currentVal) select.value = currentVal;
}

let _historyFilter = 'all';
let _historySearch = '';
let _editingLogId = null;

const CONFIDENCE_LABELS = ['How well did you understand this topic?', 'Shaky', 'Getting there', 'Clear', 'Strong', 'Mastered'];


const LC_STATUS_ICON  = { solved: '✓', struggled: '~', revisit: '↩' };
const LC_STATUS_CLASS = { solved: 'lcp-solved', struggled: 'lcp-struggled', revisit: 'lcp-revisit' };
const LC_STATUS_LABEL = { solved: 'Solved', struggled: 'Struggled', revisit: 'Revisit' };

function toggleLcProblemsSection() {
  const track = document.getElementById('f-track')?.value;
  const section = document.getElementById('lc-problems-section');
  if (!section) return;
  const show = track === 'leetcode';
  section.style.display = show ? '' : 'none';
  // Auto-add one blank row the first time DSA is selected
  if (show && document.getElementById('lc-problem-rows')?.children.length === 0) {
    addProblemRow();
  }
}

function addProblemRow(problem = {}) {
  const container = document.getElementById('lc-problem-rows');
  if (!container) return;
  const div = document.createElement('div');
  div.className = 'lcp-row';
  const patternOpts = DSA_PATTERNS.map(p =>
    `<option value="${p}" ${problem.pattern === p ? 'selected' : ''}>${p}</option>`
  ).join('');
  div.innerHTML = `
    <div class="lcp-row-top">
      <input type="text" class="lcp-name" placeholder="Problem name or number e.g. Two Sum" value="${htmlEscape(problem.name || '')}" />
      <button type="button" class="lcp-remove-btn" onclick="this.closest('.lcp-row').remove()" title="Remove">✕</button>
    </div>
    <div class="lcp-row-fields">
      <div class="lcp-field">
        <span class="lcp-field-label">Pattern</span>
        <select class="lcp-pattern">
          <option value="">Select pattern…</option>
          ${patternOpts}
        </select>
      </div>
      <div class="lcp-field">
        <span class="lcp-field-label">Difficulty</span>
        <select class="lcp-diff">
          <option value="easy"   ${(problem.difficulty || '') === 'easy'   ? 'selected' : ''}>Easy</option>
          <option value="medium" ${(problem.difficulty || 'medium') === 'medium' ? 'selected' : ''}>Medium</option>
          <option value="hard"   ${(problem.difficulty || '') === 'hard'   ? 'selected' : ''}>Hard</option>
        </select>
      </div>
      <div class="lcp-field">
        <span class="lcp-field-label">Outcome</span>
        <select class="lcp-status">
          <option value="solved"    ${(problem.status || 'solved') === 'solved'    ? 'selected' : ''}>✓ Solved</option>
          <option value="struggled" ${(problem.status || '') === 'struggled' ? 'selected' : ''}>~ Struggled</option>
          <option value="revisit"   ${(problem.status || '') === 'revisit'   ? 'selected' : ''}>↩ Revisit</option>
        </select>
      </div>
    </div>
  `;
  container.appendChild(div);
}

function getProblemsFromForm() {
  return [...document.querySelectorAll('.lcp-row')].map(row => ({
    name:       row.querySelector('.lcp-name').value.trim(),
    difficulty: row.querySelector('.lcp-diff').value,
    pattern:    row.querySelector('.lcp-pattern').value,
    status:     row.querySelector('.lcp-status').value,
  })).filter(p => p.name);
}

function clearProblemRows() {
  const c = document.getElementById('lc-problem-rows');
  if (c) c.innerHTML = '';
}

function renderLogProblems(problems) {
  if (!problems || !problems.length) return '';
  return `
    <div class="log-section">
      <div class="log-section-label">Problems (${problems.length})</div>
      <div class="lcp-list">
        ${problems.map(p => `
          <div class="lcp-item ${LC_STATUS_CLASS[p.status] || ''}">
            <span class="lcp-status-icon">${LC_STATUS_ICON[p.status] || '?'}</span>
            <span class="lcp-name-text">${htmlEscape(p.name)}</span>
            <span class="lcp-diff-badge lcp-diff-${p.difficulty}">${p.difficulty || ''}</span>
            ${p.pattern ? `<span class="lcp-pattern-text">${htmlEscape(p.pattern)}</span>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderDsaStats(logs) {
  const el = document.getElementById('dsa-problem-stats');
  if (!el) return;

  const problems = logs.flatMap(l => l.lc_problems || []);
  if (!problems.length) { el.style.display = 'none'; return; }

  const byStatus = { solved: 0, struggled: 0, revisit: 0 };
  const byDiff   = { easy: 0, medium: 0, hard: 0 };
  const byPattern = {};
  problems.forEach(p => {
    if (p.status in byStatus) byStatus[p.status]++;
    if (p.difficulty in byDiff) byDiff[p.difficulty]++;
    if (p.pattern) byPattern[p.pattern] = (byPattern[p.pattern] || 0) + 1;
  });

  const topPatterns = Object.entries(byPattern)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => `<span class="dsa-pattern-tag">${htmlEscape(name)} <strong>${count}</strong></span>`)
    .join('');

  el.style.display = 'block';
  el.innerHTML = `
    <div class="dsa-stats-card">
      <div class="dsa-stats-row">
        <div class="dsa-stats-total"><strong>${problems.length}</strong><em>Problems</em></div>
        <div class="dsa-stat-pills">
          <span class="dsa-pill lcp-solved">✓ ${byStatus.solved} Solved</span>
          <span class="dsa-pill lcp-struggled">~ ${byStatus.struggled} Struggled</span>
          <span class="dsa-pill lcp-revisit">↩ ${byStatus.revisit} Revisit</span>
          <span class="dsa-pill lcp-diff-easy">Easy ${byDiff.easy}</span>
          <span class="dsa-pill lcp-diff-medium">Med ${byDiff.medium}</span>
          <span class="dsa-pill lcp-diff-hard">Hard ${byDiff.hard}</span>
        </div>
      </div>
      ${topPatterns ? `<div class="dsa-patterns">${topPatterns}</div>` : ''}
    </div>
  `;
}

function setMood(val) {
  document.getElementById('f-mood').value = val;
  document.querySelectorAll('#f-mood-btns .mood-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mood === val);
  });
}

function setConfidence(val) {
  const hidden = document.getElementById('f-confidence');
  if (hidden) hidden.value = val;
  document.querySelectorAll('#f-confidence-stars .star-btn').forEach((btn, i) => {
    btn.classList.toggle('filled', i < val);
  });
  const hint = document.getElementById('f-confidence-label');
  if (hint) hint.textContent = CONFIDENCE_LABELS[val] || CONFIDENCE_LABELS[0];
}

function renderRecentLogs() {
  const el = document.getElementById('recent-logs-list');
  if (!el || !state.stats || !state.stats.recent_logs) return;
  if (state.stats.recent_logs.length === 0) {
    el.innerHTML = '<div class="empty-state">No logs yet. Add today’s study session to start tracking progress.</div>';
    return;
  }
  el.innerHTML = state.stats.recent_logs.map(log => renderLogCard(log)).join('');
}

function renderHistory() {
  const el = document.getElementById('history-list');
  if (!el || !state.logs) return;

  const filtered = state.logs.filter(log => {
    const matchesTrack = _historyFilter === 'all' || log.track === _historyFilter;
    const matchesSearch = !_historySearch ||
      log.topic.toLowerCase().includes(_historySearch.toLowerCase()) ||
      log.learned.toLowerCase().includes(_historySearch.toLowerCase()) ||
      log.challenges.toLowerCase().includes(_historySearch.toLowerCase());
    return matchesTrack && matchesSearch;
  });

  const dsaEl = document.getElementById('dsa-problem-stats');
  if (_historyFilter === 'leetcode') {
    renderDsaStats(filtered);
  } else if (dsaEl) {
    dsaEl.style.display = 'none';
  }

  if (filtered.length === 0) {
    el.innerHTML = '<div class="empty-state">No logs found.</div>';
    return;
  }

  el.innerHTML = filtered.map(log => renderLogCard(log)).join('');
}

function filterLogs(track) {
  _historyFilter = track;
  document.querySelectorAll('#page-history .filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.track === track);
  });
  renderHistory();
}

function searchHistory(query) {
  _historySearch = query;
  renderHistory();
}

function _textToList(text) {
  const lines = (text || '').split('\n').map(l => l.trim()).filter(Boolean);
  if (!lines.length) return '<span style="color:var(--tx3);font-size:13px">—</span>';
  return `<ul class="log-list">${lines.map(l => `<li>${htmlEscape(l)}</li>`).join('')}</ul>`;
}

function renderLogCard(log) {
  const canEdit = canEditLog(log);
  const trackLabel = log.track === 'leetcode' ? 'DSA' : log.track.toUpperCase();
  const lcPill = log.leetcode_count
    ? `<span class="log-lc-pill">LC ${log.leetcode_count} · ${(log.leetcode_difficulty || '?').charAt(0).toUpperCase() + (log.leetcode_difficulty || '').slice(1)}</span>`
    : '';
  const conf = log.confidence || 0;
  const confBadge = conf
    ? `<span class="conf-badge conf-${conf}" title="${CONFIDENCE_LABELS[conf] || ''}">${'★'.repeat(conf)}${'☆'.repeat(5 - conf)}</span>`
    : '';
  const editBtn = canEdit
    ? `<button class="edit-btn" onclick="event.stopPropagation();startEditLog('${log.id}')">Edit</button>`
    : `<span class="edit-locked">Locked</span>`;
  const deleteWrap = `
    <div class="delete-confirm-wrap" id="del-wrap-${log.id}" onclick="event.stopPropagation()">
      <button class="delete-btn" onclick="showDeleteConfirm('${log.id}')">Delete</button>
    </div>`;
  const challengesSection = log.challenges
    ? `<div class="log-section">
        <div class="log-section-label">Challenges</div>
        ${_textToList(log.challenges)}
       </div>`
    : '';
  return `
    <details class="log-card ${log.track}" id="log-${log.id}">
      <summary class="log-summary">
        <div class="log-meta">
          <span class="track-badge ${log.track}">${trackLabel}</span>
          <span class="log-date">${fmtDateFull(log.date)}</span>
          <span class="week-tag">Wk ${log.week}</span>
        </div>
        <div class="log-title">${htmlEscape(log.topic)}</div>
        <div class="log-actions">
          ${lcPill}
          <span class="hours-pill">${log.hours}h</span>
          ${confBadge}
          ${editBtn}
          ${deleteWrap}
          <div class="log-toggle">▾</div>
        </div>
      </summary>
      <div class="log-body">
        <div class="log-section">
          <div class="log-section-label">What I Learned</div>
          ${_textToList(log.learned)}
        </div>
        ${challengesSection}
        ${renderLogProblems(log.lc_problems)}
      </div>
    </details>
  `;
}

function canEditLog(log) {
  if (!log || !log.date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const logDate = new Date(log.date + 'T00:00:00');
  const daysOld = Math.floor((today - logDate) / (1000 * 60 * 60 * 24));
  return daysOld <= 7;
}

function showDeleteConfirm(id) {
  const wrap = document.getElementById(`del-wrap-${id}`);
  if (!wrap) return;
  wrap.innerHTML = `
    <span class="del-confirm-msg">Delete?</span>
    <button class="confirm-btn yes" onclick="event.stopPropagation();deleteLog('${id}')">Yes</button>
    <button class="confirm-btn no" onclick="event.stopPropagation();cancelDeleteConfirm('${id}')">No</button>
  `;
}

function cancelDeleteConfirm(id) {
  const wrap = document.getElementById(`del-wrap-${id}`);
  if (!wrap) return;
  wrap.innerHTML = `<button class="delete-btn" onclick="showDeleteConfirm('${id}')">Delete</button>`;
}

async function deleteLog(id) {
  try {
    await apiFetch(`/logs/${id}`, { method: 'DELETE' });
    state.logs = state.logs.filter(l => l.id !== id);
    state.stats = await apiFetch('/stats');
    renderAll();
  } catch (err) {
    console.error('Failed to delete log:', err);
  }
}

function startEditLog(id) {
  const log = state.logs.find(l => l.id === id);
  if (!log) return;
  if (!canEditLog(log)) {
    showSnack('This log is older than 7 days, so editing is locked.', 'error');
    return;
  }

  _editingLogId = id;
  switchPage('addlog');
  
  // Fill form
  document.getElementById('f-date').value = log.date;
  document.getElementById('f-track').value = log.track;
  
  document.getElementById('f-week').value = log.week || weekForDate(log.date);
  
  document.getElementById('f-topic').value = log.topic;
  document.getElementById('f-leetcode-count').value = log.leetcode_count || 0;
  document.getElementById('f-leetcode-difficulty').value = log.leetcode_difficulty || '';
  document.getElementById('f-learned').value = log.learned;
  document.getElementById('f-challenges').value = log.challenges;
  document.getElementById('f-hours').value = log.hours;
  setMood(log.mood || '');
  setConfidence(log.confidence || 0);
  clearProblemRows();
  if (log.track === 'leetcode') {
    toggleLcProblemsSection();
    (log.lc_problems || []).forEach(p => addProblemRow(p));
  }
  
  // Update UI
  const formTitle = document.querySelector('#page-addlog h1');
  const submitBtn = document.querySelector('#page-addlog .submit-btn');
  if (formTitle) formTitle.textContent = 'Edit Study Log';
  if (submitBtn) submitBtn.textContent = 'Update Log Entry';
}

function resetLogForm() {
  _editingLogId = null;
  setConfidence(0);
  clearProblemRows();
  toggleLcProblemsSection();
  setMood('');
  ['f-track', 'f-week', 'f-topic', 'f-learned', 'f-challenges', 'f-hours', 'f-leetcode-count', 'f-leetcode-difficulty'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('f-date').value = new Date().toISOString().split('T')[0];
  updateLogWeekFromDate();
  
  const formTitle = document.querySelector('#page-addlog h1');
  const submitBtn = document.querySelector('#page-addlog .submit-btn');
  if (formTitle) formTitle.textContent = 'Add Study Log';
  if (submitBtn) submitBtn.textContent = 'Save Log Entry';
}

async function saveLog() {
  if (!state.journey || !state.journey.configured) {
    showSnack('Set up your journey in Settings before adding a log.', 'error');
    return;
  }
  updateLogWeekFromDate();

  const data = {
    date: document.getElementById('f-date').value,
    track: document.getElementById('f-track').value,
    week: parseInt(document.getElementById('f-week').value),
    topic: document.getElementById('f-topic').value,
    topic_id: null,
    learned: document.getElementById('f-learned').value,
    challenges: document.getElementById('f-challenges').value,
    mood: document.getElementById('f-mood')?.value || '',
    hours: parseFloat(document.getElementById('f-hours').value),
    leetcode_count: parseInt(document.getElementById('f-leetcode-count').value) || 0,
    leetcode_difficulty: document.getElementById('f-leetcode-difficulty').value,
    confidence: parseInt(document.getElementById('f-confidence').value) || 0,
    lc_problems: getProblemsFromForm(),
    resources: [],
  };

  if (!data.date || !data.track || isNaN(data.week) || !data.topic || !data.learned || isNaN(data.hours)) {
    showSnack('Please fill in all required fields.', 'error');
    return;
  }

  if (state.journey && state.journey.start_date) {
    const start = new Date(state.journey.start_date + 'T00:00:00');
    const logDay = new Date(data.date + 'T00:00:00');
    if (logDay < start) {
      showSnack(`Your journey starts on ${fmtDateFull(state.journey.start_date)}. You can't log before that date.`, 'error');
      return;
    }
  }

  if (data.leetcode_count > 0 && !data.leetcode_difficulty) {
    showSnack('Select a LeetCode difficulty for solved problems.', 'error');
    return;
  }

  try {
    if (_editingLogId) {
      const existing = state.logs.find(l => l.id === _editingLogId);
      if (!canEditLog(existing)) {
        showSnack('This log is older than 7 days, so editing is locked.', 'error');
        return;
      }
    }

    const url = _editingLogId ? `/logs/${_editingLogId}` : '/logs';
    const method = _editingLogId ? 'PATCH' : 'POST';

    await apiFetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    showSnack(_editingLogId ? 'Log updated.' : 'Log saved.', 'success');

    try {
      const [logs, stats, resources] = await Promise.all([
        apiFetch('/logs'),
        apiFetch('/stats'),
        apiFetch('/resources'),
      ]);
      state.logs = logs;
      state.stats = stats;
      state.resources = resources;
      renderAll();
    } catch (refreshErr) {
      console.error('Saved, but refresh failed:', refreshErr);
      showSnack('Log saved, but the dashboard refresh failed. Reload if numbers look stale.', 'info');
    }

    setTimeout(() => {
      if (_editingLogId) {
        resetLogForm();
        switchPage('history');
      } else {
        resetLogForm();
      }
    }, 1500);
  } catch (err) {
    console.error('Failed to save log:', err);
    showSnack(err.message || 'Error saving log. Check required fields and try again.', 'error');
  }
}

function updateLogWeekFromDate() {
  const dateEl = document.getElementById('f-date');
  const weekEl = document.getElementById('f-week');
  if (!dateEl || !weekEl) return;
  weekEl.value = weekForDate(dateEl.value);
}

// ═══════════════════════════════════════════════════════════════
// dsa.js — LeetCode Pattern Tracker (log-driven)
// ═══════════════════════════════════════════════════════════════


const DSA_DIFF_COLOR = { easy: 'var(--ai)', medium: 'var(--gold)', hard: 'var(--danger)' };

// Aggregate counts + problem list for every pattern from state.logs
function getDSACountsFromLogs() {
  const counts = {};
  DSA_PATTERNS.forEach(p => {
    counts[p] = { solved: 0, struggled: 0, revisit: 0, problems: [] };
  });

  (state.logs || []).forEach(log => {
    (log.lc_problems || []).forEach(p => {
      const pat = p.pattern || 'Other';
      if (!counts[pat]) counts[pat] = { solved: 0, struggled: 0, revisit: 0, problems: [] };
      const status = p.status || 'solved';
      counts[pat][status]++;
      if (p.name) {
        counts[pat].problems.push({
          name: p.name,
          difficulty: p.difficulty || 'medium',
          status,
          date: log.date,
        });
      }
    });
  });

  return counts;
}

function renderLCPatterns() {
  const counts = getDSACountsFromLogs();
  renderDSASummary(counts);
  renderRevisitQueue(counts);
  renderDSAPatternGrid(counts);
}

function renderRevisitQueue(counts) {
  const section  = document.getElementById('dsa-revisit-section');
  const listEl   = document.getElementById('dsa-revisit-list');
  const countEl  = document.getElementById('dsa-revisit-count');
  if (!listEl) return;

  const now = new Date();
  const REVISIT_DAYS = 7;

  const items = [];
  (state.logs || []).forEach(log => {
    (log.lc_problems || []).forEach(p => {
      if (p.status !== 'revisit' || !p.name) return;
      const logDate = new Date(log.date + 'T00:00:00');
      const daysSince = Math.floor((now - logDate) / 86400000);
      if (daysSince < REVISIT_DAYS) return;
      items.push({
        name:       p.name,
        difficulty: p.difficulty || 'medium',
        pattern:    p.pattern || 'Other',
        date:       log.date,
        daysSince,
        track:      log.track,
      });
    });
  });

  // Deduplicate by problem name (keep most recent)
  const seen = new Map();
  items.forEach(item => {
    if (!seen.has(item.name) || item.date > seen.get(item.name).date) {
      seen.set(item.name, item);
    }
  });
  const unique = [...seen.values()].sort((a, b) => b.daysSince - a.daysSince);

  if (section) section.style.display = unique.length ? '' : 'none';
  if (countEl) countEl.textContent = unique.length ? `${unique.length} due` : '';
  if (!unique.length) return;

  listEl.innerHTML = unique.slice(0, 10).map(item => `
    <div class="review-item">
      <div class="review-item-left">
        <span class="dsa-prob-diff" style="color:${DSA_DIFF_COLOR[item.difficulty] || 'var(--tx3)'};font-size:11px;font-weight:600">${item.difficulty}</span>
        <span class="review-track-tag">${htmlEscape(item.pattern)}</span>
      </div>
      <div class="review-item-title">${htmlEscape(item.name)}</div>
      <div class="review-item-right">
        <span class="review-days-overdue">${item.daysSince}d ago</span>
      </div>
    </div>
  `).join('');
}

function renderDSASummary(counts) {
  const el = document.getElementById('dsa-summary-row');
  if (!el) return;

  let totalSolved = 0, totalStruggled = 0, totalRevisit = 0;
  DSA_PATTERNS.forEach(p => {
    totalSolved    += counts[p].solved;
    totalStruggled += counts[p].struggled;
    totalRevisit   += counts[p].revisit;
  });
  const total    = totalSolved + totalStruggled + totalRevisit;
  const mastered = DSA_PATTERNS.filter(p => {
    const c = counts[p];
    return c.solved >= 5 && c.revisit === 0;
  }).length;

  el.innerHTML = `
    <div class="dsa-summary-card">
      <div class="dsa-summary-val" style="color:var(--py)">${total}</div>
      <div class="dsa-summary-label">Total Problems</div>
    </div>
    <div class="dsa-summary-card">
      <div class="dsa-summary-val" style="color:var(--ai)">&#10003; ${totalSolved}</div>
      <div class="dsa-summary-label">Solved</div>
    </div>
    <div class="dsa-summary-card">
      <div class="dsa-summary-val" style="color:var(--gold)">&sim; ${totalStruggled}</div>
      <div class="dsa-summary-label">Struggled</div>
    </div>
    <div class="dsa-summary-card">
      <div class="dsa-summary-val" style="color:var(--danger)">&#8629; ${totalRevisit}</div>
      <div class="dsa-summary-label">Revisit</div>
    </div>
    <div class="dsa-summary-card">
      <div class="dsa-summary-val" style="color:var(--sd)">${mastered}</div>
      <div class="dsa-summary-label">Patterns Mastered</div>
    </div>
  `;
}

function renderDSAPatternGrid(counts) {
  const el = document.getElementById('dsa-pattern-grid');
  if (!el) return;

  el.innerHTML = DSA_PATTERNS.map(name => {
    const c = counts[name];
    const total = c.solved + c.struggled + c.revisit;
    const masteryPct = total === 0 ? 0 : Math.min(100, Math.round((c.solved / total) * 100));
    const level = masteryPct >= 80 ? 'strong' : masteryPct >= 50 ? 'ok' : masteryPct >= 20 ? 'weak' : 'none';

    const storedNote = (state.lcPatterns || []).find(x => x.pattern === name);
    const notes = storedNote ? (storedNote.notes || '') : '';

    const recentProblems = c.problems
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);

    const problemsHtml = recentProblems.length ? `
      <div class="dsa-problem-list">
        ${recentProblems.map(p => `
          <div class="dsa-problem-row">
            <span class="dsa-prob-status dsa-${p.status}" title="${p.status}">
              ${p.status === 'solved' ? '✓' : p.status === 'struggled' ? '~' : '↩'}
            </span>
            <span class="dsa-prob-name">${htmlEscape(p.name)}</span>
            <span class="dsa-prob-diff" style="color:${DSA_DIFF_COLOR[p.difficulty] || 'var(--tx3)'}">${p.difficulty || ''}</span>
          </div>
        `).join('')}
        ${c.problems.length > 5 ? `<div class="dsa-prob-more">+${c.problems.length - 5} more</div>` : ''}
      </div>
    ` : '';

    return `
      <div class="dsa-pattern-card" id="dsa-card-${cssId(name)}">
        <div class="dsa-pattern-name">${htmlEscape(name)}</div>
        <div class="dsa-pattern-bar-bg">
          <div class="dsa-pattern-bar dsa-bar-${level}" style="width:${masteryPct}%"></div>
        </div>
        <div class="dsa-pattern-counts">
          <span class="dsa-solved" title="Solved">✓ ${c.solved}</span>
          <span class="dsa-struggled" title="Struggled">~ ${c.struggled}</span>
          <span class="dsa-revisit" title="Revisit">↩ ${c.revisit}</span>
          ${total === 0 ? '<span class="dsa-unstarted">Not started</span>' : ''}
        </div>
        ${problemsHtml}
        ${notes ? `<div class="dsa-pattern-notes">${htmlEscape(notes)}</div>` : ''}
        <button class="secondary-btn dsa-edit-btn" onclick="openDsaEdit('${htmlEscape(name)}')">
          ${notes ? 'Edit notes' : '+ Notes'}
        </button>
      </div>
    `;
  }).join('');
}

function openDsaEdit(name) {
  const storedNote = (state.lcPatterns || []).find(x => x.pattern === name);
  const notes = storedNote ? (storedNote.notes || '') : '';
  const cardEl = document.getElementById(`dsa-card-${cssId(name)}`);
  if (!cardEl) return;

  // Re-derive counts from logs for this pattern (card may have changed)
  const counts = getDSACountsFromLogs();
  const c = counts[name] || { solved: 0, struggled: 0, revisit: 0 };

  cardEl.innerHTML = `
    <div class="dsa-pattern-name">${htmlEscape(name)}</div>
    <div class="dsa-pattern-counts" style="margin-bottom:10px">
      <span class="dsa-solved">✓ ${c.solved} solved</span>
      <span class="dsa-struggled">~ ${c.struggled} struggled</span>
      <span class="dsa-revisit">↩ ${c.revisit} revisit</span>
    </div>
    <label class="form-label" style="margin-bottom:6px;display:block">Notes / Strategy</label>
    <textarea class="form-input dsa-notes-input" id="dsa-notes-${cssId(name)}" placeholder="Strategies, tips, key observations for this pattern…">${htmlEscape(notes)}</textarea>
    <div class="dsa-edit-btns">
      <button class="submit-btn" style="padding:7px 18px;font-size:12px" onclick="saveDsaPattern('${htmlEscape(name)}')">Save</button>
      <button class="secondary-btn" onclick="renderLCPatterns()">Cancel</button>
    </div>
  `;
}

async function saveDsaPattern(name) {
  const notes = document.getElementById(`dsa-notes-${cssId(name)}`)?.value.trim() || '';

  try {
    const saved = await apiFetch('/lc-patterns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pattern: name, notes }),
    });
    const idx = (state.lcPatterns || []).findIndex(x => x.pattern === name);
    if (idx >= 0) state.lcPatterns[idx] = saved;
    else (state.lcPatterns = state.lcPatterns || []).push(saved);
    renderLCPatterns();
    showSnack('Notes saved!', 'success');
  } catch (err) {
    console.error('Error saving pattern notes:', err);
    showSnack(err.message || 'Could not save notes.', 'error');
  }
}

function cssId(name) {
  return name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
}


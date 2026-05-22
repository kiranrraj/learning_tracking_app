// ═══════════════════════════════════════════════════════════════
// planner.js — weekly planner, daily focus, daily intent, milestones
// ═══════════════════════════════════════════════════════════════

let _plannerEditing = false;
let _plannerWeek    = null;

// ── Weekly planner ─────────────────────────────────────────────
function togglePlannerEdit() {
  _plannerEditing = !_plannerEditing;
  renderWeeklyPlanner();
}

function plannerNavPrev() {
  const j = state.journey;
  if (!j || !j.configured) return;
  if (_plannerWeek === null) _plannerWeek = j.current_week || 1;
  if (_plannerWeek > 1) { _plannerWeek--; _plannerEditing = false; renderWeeklyPlanner(); }
}

function plannerNavNext() {
  const j = state.journey;
  if (!j || !j.configured) return;
  const maxWeek = j.total_weeks || j.duration_weeks || 36;
  if (_plannerWeek === null) _plannerWeek = j.current_week || 1;
  if (_plannerWeek < maxWeek) { _plannerWeek++; _plannerEditing = false; renderWeeklyPlanner(); }
}

const _weeklyTargetsCache = {};

async function fetchWeeklyTargets(week) {
  if (_weeklyTargetsCache[week]) return _weeklyTargetsCache[week];
  try {
    const data = await apiFetch(`/journey/weekly-targets?week=${week}`);
    _weeklyTargetsCache[week] = data;
    return data;
  } catch (err) {
    console.error("Failed to fetch weekly targets:", err);
    return null;
  }
}

function getPlannerDeviations() {
  const targets = _weeklyTargetsCache[_plannerWeek];
  if (!targets || !targets.hours) return [];

  const warnings = [];
  let totalPlanned = 0;
  let totalRecommended = 0;

  DASHBOARD_TRACKS.forEach(t => {
    const targetKey = t.key === 'leetcode' ? 'dsa' : t.key;
    const recommended = targets.hours[targetKey] || 0;
    
    let planned = 0;
    if (_plannerEditing) {
      const inputEl = document.getElementById(`plan-${t.key}`);
      planned = parseFloat(inputEl?.value) || 0;
    } else {
      const plan = state.weeklyPlans.find(p => p.week === _plannerWeek) || {};
      planned = plan[t.key] || 0;
    }

    totalPlanned += planned;
    totalRecommended += recommended;

    if (recommended > 0) {
      const diff = planned - recommended;
      const pctDiff = diff / recommended;
      if (Math.abs(pctDiff) > 0.15 && Math.abs(diff) >= 0.5) {
        const direction = diff > 0 ? 'more' : 'fewer';
        warnings.push(`${t.label} is planned for ${planned}h, which is ${Math.round(Math.abs(pctDiff) * 100)}% ${direction} than the recommended ${recommended}h.`);
      }
    }
  });

  if (totalRecommended > 0) {
    const totalDiff = totalPlanned - totalRecommended;
    const totalPctDiff = totalDiff / totalRecommended;
    if (Math.abs(totalPctDiff) > 0.15 && Math.abs(totalDiff) >= 1.0) {
      const direction = totalDiff > 0 ? 'higher' : 'lower';
      warnings.push(`Total planned hours (${totalPlanned}h) is ${Math.round(Math.abs(totalPctDiff) * 100)}% ${direction} than the recommended weekly target of ${totalRecommended}h.`);
    }
  }

  return warnings;
}

function updatePlannerDeviations() {
  const warnings = getPlannerDeviations();
  const container = document.getElementById('planner-warning-panel');
  if (!container) return;

  if (warnings.length > 0) {
    container.innerHTML = `
      <div class="adv-pill" style="background:rgba(217,119,6,0.1);border:1px solid var(--gold);color:var(--gold);padding:12px 16px;border-radius:8px;margin-top:14px;display:flex;flex-direction:column;gap:6px;width:100%;box-sizing:border-box">
        <div style="font-weight:600;display:flex;align-items:center;gap:6px">
          <span>⚠️</span> <span>Weekly Plan Deviations</span>
        </div>
        <ul style="margin:0;padding-left:20px;font-size:12px;line-height:1.4">
          ${warnings.map(w => `<li>${htmlEscape(w)}</li>`).join('')}
        </ul>
      </div>
    `;
    container.style.display = '';
  } else {
    container.innerHTML = '';
    container.style.display = 'none';
  }
}

function renderWeeklyPlanner() {
  const section  = document.getElementById('weekly-planner-section');
  const el       = document.getElementById('weekly-planner');
  const pacingEl = document.getElementById('weekly-planner-pacing');
  const title    = document.getElementById('weekly-planner-title');
  const nextBtn  = document.getElementById('planner-nav-next');
  if (!el) return;

  const j = state.journey;
  if (!j || !j.configured) { if (section) section.style.display = 'none'; return; }
  if (section) section.style.display = '';

  const currentWeek = j.current_week || 1;
  const maxWeek = j.total_weeks || j.duration_weeks || 36;
  if (_plannerWeek === null) _plannerWeek = currentWeek;
  _plannerWeek = Math.max(1, Math.min(maxWeek, _plannerWeek));

  const viewingCurrent = _plannerWeek === currentWeek;
  const wkStart = new Date(new Date(j.start_date + 'T00:00:00').getTime() + (_plannerWeek - 1) * 7 * 86400000);
  const wkEnd   = new Date(wkStart.getTime() + 6 * 86400000);
  const fmtWkDate = d => `${MONTHS[d.getMonth()]} ${d.getDate()}`;
  const dateRange = `${fmtWkDate(wkStart)} – ${fmtWkDate(wkEnd)}`;
  if (title)   title.textContent    = `Week ${_plannerWeek} · ${dateRange}${viewingCurrent ? ' · now' : ''}`;
  if (nextBtn) nextBtn.disabled     = _plannerWeek >= maxWeek;

  const plan = state.weeklyPlans.find(p => p.week === _plannerWeek) || { week: _plannerWeek };
  const s = state.stats;

  if (pacingEl) {
    if (viewingCurrent && !_plannerEditing) {
      const totalPlanned = round1(DASHBOARD_TRACKS.reduce((sum, t) => sum + (plan[t.key] || 0), 0));
      const totalActual  = s && s.by_track
         ? round1(DASHBOARD_TRACKS.reduce((sum, t) => sum + (s.by_track[t.key]?.week_hours || 0), 0))
         : 0;
      const remaining = round1(Math.max(0, totalPlanned - totalActual));
      const dow = new Date().getDay();
      const daysLeft = dow === 0 ? 0 : Math.max(0, 7 - dow);
      if (totalPlanned > 0 && remaining > 0 && daysLeft > 0) {
        const pace = round1(remaining / daysLeft);
        const urgencyColor = pace > 4 ? 'var(--danger)' : pace > 2 ? 'var(--gold)' : 'var(--ai)';
        pacingEl.innerHTML = `<div class="planner-pacing" style="border-left-color:${urgencyColor}">
          <div class="planner-pacing-stat"><span class="planner-pacing-val" style="color:${urgencyColor}">${remaining}h</span><span class="planner-pacing-label">remaining</span></div>
          <div class="planner-pacing-stat"><span class="planner-pacing-val">${daysLeft}</span><span class="planner-pacing-label">days left</span></div>
          <div class="planner-pacing-stat"><span class="planner-pacing-val" style="color:${urgencyColor}">${pace}h/day</span><span class="planner-pacing-label">pace needed</span></div>
        </div>`;
      } else if (totalPlanned > 0 && remaining <= 0) {
        pacingEl.innerHTML = `<div class="planner-pacing" style="border-left-color:var(--ai)">
          <div class="planner-pacing-stat"><span class="planner-pacing-val" style="color:var(--ai)">Goal met</span><span class="planner-pacing-label">weekly target reached</span></div>
        </div>`;
      } else {
        pacingEl.innerHTML = '';
      }
    } else {
      pacingEl.innerHTML = '';
    }
  }

  // Pre-fetch weekly targets if not in cache
  if (!_weeklyTargetsCache[_plannerWeek]) {
    fetchWeeklyTargets(_plannerWeek).then(() => {
      renderWeeklyPlanner();
    });
  }
  const targets = _weeklyTargetsCache[_plannerWeek] || {};
  const hasSavedPlan = DASHBOARD_TRACKS.some(t => plan[t.key] !== undefined && plan[t.key] !== null && plan[t.key] > 0);

  if (_plannerEditing) {
    el.innerHTML = `
      <div class="planner-edit-grid">
        ${DASHBOARD_TRACKS.map(t => {
          const targetKey = t.key === 'leetcode' ? 'dsa' : t.key;
          const targetVal = targets.hours ? (targets.hours[targetKey] || 0) : 0;
          const inputVal = hasSavedPlan ? (plan[t.key] || '') : (targetVal || '');
          return `
            <div class="planner-edit-row">
              <span class="planner-track-label" style="color:${t.color}">
                ${t.label}
                ${targetVal ? `<span class="planner-rec-label" style="font-size:10px;opacity:0.8;font-weight:normal;display:block;margin-top:2px">(Recommended: ${targetVal}h)</span>` : ''}
              </span>
              <input class="planner-input" type="number" id="plan-${t.key}" min="0" max="40" step="0.5"
                value="${inputVal}" placeholder="0h" oninput="updatePlannerDeviations()" />
              <input class="planner-focus-input" type="text" id="plan-${t.key}-focus"
                value="${htmlEscape(plan[t.key + '_focus'] || '')}" placeholder="Focus topic…" />
            </div>
          `;
        }).join('')}
      </div>
      <div id="planner-warning-panel" style="display:none"></div>
      <div style="display:flex;gap:8px;margin-top:14px">
        <button class="submit-btn" style="padding:8px 20px;font-size:13px" onclick="saveWeeklyPlan(${_plannerWeek})">Save Plan</button>
        <button class="secondary-btn" onclick="togglePlannerEdit()">Cancel</button>
      </div>
    `;
    updatePlannerDeviations();
  } else {
    const rows = DASHBOARD_TRACKS.map(t => {
      const planned = plan[t.key] || 0;
      let actual = 0;
      if (viewingCurrent && s && s.by_track && s.by_track[t.key]) {
        actual = round1(s.by_track[t.key].week_hours || 0);
      } else {
        actual = round1((state.logs || [])
          .filter(l => l.track === t.key && Number(l.week) === _plannerWeek)
          .reduce((sum, l) => sum + (Number(l.hours) || 0), 0));
      }
      const gap   = round1(actual - planned);
      const pct   = planned > 0 ? Math.min(100, Math.round((actual / planned) * 100)) : (actual > 0 ? 100 : 0);
      const focus = plan[t.key + '_focus'] || '';
      return { ...t, planned, actual, gap, pct, focus };
    });

    const totalPlanned = round1(rows.reduce((s, r) => s + r.planned, 0));
    const totalActual  = round1(rows.reduce((s, r) => s + r.actual, 0));
    const totalGap     = round1(totalActual - totalPlanned);

    el.innerHTML = `
      <div class="planner-table">
        <div class="planner-header">
          <span>Track</span><span>Planned</span><span>Actual</span><span>Gap</span>
        </div>
        ${rows.map(r => {
          const targetKey = r.key === 'leetcode' ? 'dsa' : r.key;
          const targetVal = targets.hours ? (targets.hours[targetKey] || 0) : 0;
          return `
            <div class="planner-row">
              <div>
                <span class="planner-track-label" style="color:${r.color}">${r.label}</span>
                ${r.focus ? `<div class="planner-focus-tag">${htmlEscape(r.focus)}</div>` : ''}
              </div>
              <span class="planner-cell">
                ${r.planned}h
                ${targetVal ? `<small style="color:var(--tx3);display:block;font-size:10px;margin-top:2px">(Rec: ${targetVal}h)</small>` : ''}
              </span>
              <span class="planner-cell">${r.actual}h</span>
              <span class="planner-cell planner-gap ${r.gap >= 0 ? 'gap-ahead' : 'gap-behind'}">${r.gap >= 0 ? '+' : ''}${r.gap}h</span>
            </div>
            ${r.planned > 0 ? `<div class="planner-bar-bg"><div class="planner-bar" style="width:${r.pct}%;background:${r.color}"></div></div>` : ''}
          `;
        }).join('')}
        <div class="planner-total-row">
          <span>Total</span>
          <span>${totalPlanned}h</span>
          <span>${totalActual}h</span>
          <span class="${totalGap >= 0 ? 'gap-ahead' : 'gap-behind'}">${totalGap >= 0 ? '+' : ''}${totalGap}h</span>
        </div>
      </div>
      <div id="planner-warning-panel" style="display:none"></div>
    `;
    updatePlannerDeviations();
  }
}

async function saveWeeklyPlan(week) {
  const payload = { week };
  TRACK_ORDER.forEach(t => {
    payload[t]            = parseFloat(document.getElementById(`plan-${t}`)?.value) || 0;
    payload[t + '_focus'] = document.getElementById(`plan-${t}-focus`)?.value?.trim() || '';
  });
  try {
    const saved = await apiFetch('/weekly-plans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const idx = state.weeklyPlans.findIndex(p => p.week === week);
    if (idx >= 0) state.weeklyPlans[idx] = saved;
    else state.weeklyPlans.push(saved);
    _plannerEditing = false;
    renderWeeklyPlanner();
    showSnack('Week plan saved.', 'success');
  } catch (err) {
    console.error('Error saving plan:', err);
    showSnack(err.message || 'Could not save plan.', 'error');
  }
}

// ── Daily study plan recommendation ───────────────────────────
function renderDailyStudyPlan() {
  const el = document.getElementById('daily-study-plan');
  if (!el) return;

  const j = state.journey;
  const s = state.stats;
  if (!j || !j.configured || !s) { el.innerHTML = ''; return; }

  const currentWeek = j.current_week || 1;
  const plan = state.weeklyPlans.find(p => p.week === currentWeek);
  if (!plan || !DASHBOARD_TRACKS.some(t => (plan[t.key] || 0) > 0)) {
    el.innerHTML = `
      <div class="adv-card">
        <div class="adv-card-header">
          <div class="adv-card-title">Today's Study Plan</div>
        </div>
        <div class="empty-state" style="padding:16px 0">
          No plan for Week ${currentWeek} yet.
          <button class="secondary-btn" style="font-size:11px;padding:4px 10px;margin-left:8px" onclick="togglePlannerEdit()">Set Plan →</button>
        </div>
      </div>`;
    return;
  }

  const dow = new Date().getDay();
  const daysLeft = dow === 0 ? 0 : Math.max(0, 7 - dow); // days left incl today (Mon=6, Tue=5, …)

  const rows = DASHBOARD_TRACKS.map(t => {
    const planned = plan[t.key] || 0;
    const actual  = round1((s.by_track && s.by_track[t.key]?.week_hours) || 0);
    const remaining = round1(Math.max(0, planned - actual));
    const pace    = daysLeft > 0 ? round1(remaining / daysLeft) : 0;
    const pct     = planned > 0 ? Math.min(100, Math.round((actual / planned) * 100)) : (actual > 0 ? 100 : 0);
    return { ...t, planned, actual, remaining, pace, pct };
  }).filter(r => r.planned > 0);

  if (!rows.length) { el.innerHTML = ''; return; }

  const totalRemaining = round1(rows.reduce((s, r) => s + r.remaining, 0));
  const topRow = rows.filter(r => r.remaining > 0).sort((a, b) => b.remaining - a.remaining)[0];
  const allDone = totalRemaining <= 0;

  el.innerHTML = `
    <div class="adv-card">
      <div class="adv-card-header">
        <div class="adv-card-title">Today's Study Plan</div>
        <span style="font-size:11px;color:var(--tx3)">${daysLeft} day${daysLeft !== 1 ? 's' : ''} left this week</span>
      </div>
      ${allDone ? `<div class="planner-pacing" style="border-left-color:var(--ai)">
        <span class="planner-pacing-val" style="color:var(--ai)">🎯 Week goal met!</span>
        <span class="planner-pacing-label" style="margin-left:12px">All planned hours logged</span>
      </div>` : topRow && daysLeft > 0 ? `
      <div class="planner-pacing" style="border-left-color:${topRow.color}">
        <div class="planner-pacing-stat">
          <span class="planner-pacing-val" style="color:${topRow.color}">${topRow.remaining}h</span>
          <span class="planner-pacing-label">${topRow.label} left</span>
        </div>
        <div class="planner-pacing-stat">
          <span class="planner-pacing-val">${totalRemaining}h</span>
          <span class="planner-pacing-label">total remaining</span>
        </div>
        <div class="planner-pacing-stat">
          <span class="planner-pacing-val" style="color:${topRow.color}">${daysLeft > 0 ? round1(totalRemaining / daysLeft) : '—'}h/day</span>
          <span class="planner-pacing-label">pace needed</span>
        </div>
      </div>` : ''}
      <div class="daily-plan-tracks">
        ${rows.map(r => `
          <div class="daily-plan-row">
            <span class="daily-plan-label" style="color:${r.color}">${r.label}</span>
            <div class="track-stat-bar-bg daily-plan-bar-wrap">
              <div class="track-stat-bar" style="width:${r.pct}%;background:${r.color}"></div>
            </div>
            <span class="daily-plan-nums">${r.actual}h / ${r.planned}h</span>
            ${r.remaining > 0 && daysLeft > 0 ? `<span class="daily-plan-pace">${r.pace}h today</span>` : r.remaining <= 0 ? `<span class="daily-plan-done">✓</span>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ── Streak alert popup ─────────────────────────────────────────
function renderStreakAlert() {
  const el = document.getElementById('streak-popup');
  if (!el) return;
  const j = state.journey;
  if (!j || !j.configured) { el.classList.remove('show'); return; }
  if (sessionStorage.getItem('streak_alert_dismissed')) { el.classList.remove('show'); return; }
  if (new Date().getHours() < 17) { el.classList.remove('show'); return; }
  const todayStr = localDateString(new Date());
  const loggedToday = (state.logs || []).some(log => log.date === todayStr);
  if (loggedToday) { el.classList.remove('show'); return; }
  setTimeout(() => el.classList.add('show'), 600);
}

function dismissStreakAlert() {
  sessionStorage.setItem('streak_alert_dismissed', '1');
  const el = document.getElementById('streak-popup');
  if (el) el.classList.remove('show');
}


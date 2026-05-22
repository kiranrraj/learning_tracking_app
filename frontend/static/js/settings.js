// ═══════════════════════════════════════════════════════════════
// settings.js — journey configuration
// ═══════════════════════════════════════════════════════════════

let _durMode = 'hours';
let _activeFeasChart = 'dsa';
let _lastFeasData = null;
let _lastFeasDur = null;

function toggleFeasChart(chartType) {
  _activeFeasChart = chartType;
  if (_lastFeasData && _lastFeasDur) {
    _renderFeasibility(_lastFeasData, _lastFeasDur);
  }
}
window.toggleFeasChart = toggleFeasChart;

function setDurMode(mode) {
  _durMode = mode;
  ['hours', 'days', 'weeks', 'months'].forEach(m => {
    const btn  = document.getElementById('dur-btn-' + m);
    const wrap = document.getElementById('dur-' + m + '-wrap');
    if (btn)  btn.classList.toggle('active', m === mode);
    if (wrap) wrap.style.display = m === mode ? '' : 'none';
  });
  _updateCfgPreview();
}

function _calcDuration() {
  let days = null;
  if (_durMode === 'hours') {
    const totalHours   = parseFloat(document.getElementById('cfg-total-hours')?.value);
    const hoursPerWeek = parseFloat(document.getElementById('cfg-hours-goal')?.value);
    if (!isNaN(totalHours) && !isNaN(hoursPerWeek) && hoursPerWeek > 0) {
      const weeks = Math.round(totalHours / hoursPerWeek);
      days = weeks * 7;
    }
  } else if (_durMode === 'days') {
    const d = parseInt(document.getElementById('cfg-duration-days')?.value);
    if (!isNaN(d) && d > 0) days = d;
  } else if (_durMode === 'weeks') {
    const w = parseInt(document.getElementById('cfg-duration-weeks')?.value);
    if (!isNaN(w) && w > 0) days = w * 7;
  } else if (_durMode === 'months') {
    const m = parseInt(document.getElementById('cfg-duration-months')?.value);
    if (!isNaN(m) && m > 0) days = m * 30;
  }
  if (!days || days < 1) return null;
  return {
    days,
    weeks:  Math.max(1, Math.round(days / 7)),
    months: Math.max(1, Math.round(days / 30)),
  };
}

function _updateCfgPreview() {
  const calcEl    = document.getElementById('duration-calc');
  const previewEl = document.getElementById('cfg-preview');
  const startVal  = document.getElementById('cfg-start-date')?.value;
  const dur = _calcDuration();

  if (calcEl) {
    if (dur) {
      calcEl.textContent = `→ ${dur.days} days · ${dur.weeks} weeks · ${dur.months} months`;
      calcEl.style.display = 'block';
    } else {
      calcEl.style.display = 'none';
    }
  }

  if (!previewEl) return;
  if (!startVal || !dur) { previewEl.style.display = 'none'; return; }

  const start = new Date(startVal + 'T00:00:00');
  const end   = new Date(start);
  end.setDate(end.getDate() + dur.days);
  const endStr = `${MONTHS[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;

  previewEl.style.display = 'block';
  previewEl.innerHTML = `
    <div class="cfg-preview-row">
      <span class="cfg-preview-label">Journey</span>
      <span>${fmtDateFull(startVal)} → ${endStr}</span>
    </div>
    <div class="cfg-preview-row">
      <span class="cfg-preview-label">Duration</span>
      <span>${dur.weeks} weeks · ${dur.months} month${dur.months !== 1 ? 's' : ''} · ${dur.days} days</span>
    </div>
  `;
}

function populateSettingsForm(journey) {
  const summaryCard  = document.getElementById('journey-summary-card');
  const formCard     = document.getElementById('settings-form-card');
  const dangerZone   = document.getElementById('settings-danger-zone');
  const cancelBtn    = document.getElementById('settings-cancel-btn');

  const freezeCard   = document.getElementById('settings-streak-freeze-card');

  if (!journey || !journey.configured) {
    if (summaryCard) summaryCard.style.display = 'none';
    if (formCard)    formCard.style.display    = '';
    if (dangerZone)  dangerZone.style.display  = 'none';
    if (cancelBtn)   cancelBtn.style.display   = 'none';
    if (freezeCard)  freezeCard.style.display  = 'none';
    ['cfg-start-date', 'cfg-total-hours', 'cfg-duration-days',
     'cfg-duration-weeks', 'cfg-duration-months', 'cfg-hours-goal', 'cfg-leetcode-goal',
     'cfg-lc-easy', 'cfg-lc-medium', 'cfg-lc-hard']
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    const calcEl = document.getElementById('duration-calc');
    if (calcEl) calcEl.style.display = 'none';
    const previewEl = document.getElementById('cfg-preview');
    if (previewEl) previewEl.style.display = 'none';
    setDurMode('weeks');
    return;
  }

  // Populate summary card
  const startDate  = new Date(journey.start_date + 'T00:00:00');
  const endDate    = new Date(journey.course_end_date + 'T00:00:00');
  const _fmtJsDate = d => `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  const months     = Math.round((journey.duration_weeks || 0) * 7 / 30);
  const progressPct = Math.min(100, Math.round(((journey.current_week - 1) / journey.total_weeks) * 100));

  if (summaryCard) {
    const hoursGoal = journey.configured_weekly_hours_goal || journey.weekly_hours_goal;
    summaryCard.innerHTML = `
      <div class="js-progress-track"><div class="js-progress-bar" style="width:${progressPct}%"></div></div>
      <div class="js-body">
        <div class="js-header">
          <div>
            <div class="js-week-label">
              <strong>${journey.current_week}</strong>
              of ${journey.total_weeks} weeks
            </div>
            <div class="js-dates">${_fmtJsDate(startDate)} → ${_fmtJsDate(endDate)}</div>
          </div>
          <span class="js-pct-badge">${progressPct}% done</span>
        </div>
        <div class="js-chips">
          <div class="js-chip">
            <span class="js-chip-label">Duration</span>
            <span class="js-chip-val">${journey.duration_weeks}w</span>
            <span class="js-chip-label" style="margin-top:1px">${months} months</span>
          </div>
          <div class="js-chip">
            <span class="js-chip-label">Hours / week</span>
            <span class="js-chip-val">${hoursGoal}h</span>
          </div>
          <div class="js-chip">
            <span class="js-chip-label">LeetCode / wk</span>
            <span class="js-chip-val">${journey.weekly_leetcode_goal}</span>
          </div>
        </div>
        <button class="js-edit-btn" onclick="showSettingsEdit()">Edit Journey</button>
      </div>
    `;
    summaryCard.style.display = '';
  }
  if (freezeCard) {
    freezeCard.style.display = '';
    _renderFrozenDates(journey.streak_freeze || []);
  }
  if (formCard)    formCard.style.display    = 'none';
  if (dangerZone)  dangerZone.style.display  = '';
  if (cancelBtn)   cancelBtn.style.display   = 'none';

  // Pre-fill form for when user clicks Edit
  const sd = document.getElementById('cfg-start-date');
  const hg = document.getElementById('cfg-hours-goal');
  const lg = document.getElementById('cfg-leetcode-goal');
  if (sd) sd.value = journey.start_date || '';
  if (hg) hg.value = journey.configured_weekly_hours_goal || journey.weekly_hours_goal || '';
  if (lg) lg.value = journey.weekly_leetcode_goal || '';
  const wEl = document.getElementById('cfg-duration-weeks');
  if (wEl && journey.duration_weeks) wEl.value = journey.duration_weeks;
  const eEl = document.getElementById('cfg-lc-easy');
  const mEl = document.getElementById('cfg-lc-medium');
  const hEl = document.getElementById('cfg-lc-hard');
  if (eEl) eEl.value = journey.leetcode_easy_goal   || '';
  if (mEl) mEl.value = journey.leetcode_medium_goal || '';
  if (hEl) hEl.value = journey.leetcode_hard_goal   || '';
  setDurMode('weeks');

  const ratioEl = document.getElementById('cfg-dsa-ratio');
  if (ratioEl) {
    ratioEl.value = Math.round((journey.dsa_ratio ?? 0.40) * 100);
    _updateSplitBar();
  }
  _setStudyDays(journey.study_days || [1, 2, 3, 4, 5, 6]);
  _scheduleFeasibility();
}

function showSettingsEdit() {
  const summaryCard = document.getElementById('journey-summary-card');
  const formCard    = document.getElementById('settings-form-card');
  const cancelBtn   = document.getElementById('settings-cancel-btn');
  if (summaryCard) summaryCard.style.display = 'none';
  if (formCard)    formCard.style.display    = '';
  if (cancelBtn)   cancelBtn.style.display   = '';
}

async function saveConfig() {
  const startDate = document.getElementById('cfg-start-date')?.value;
  const hoursGoal = parseFloat(document.getElementById('cfg-hours-goal')?.value);
  const lcGoal    = parseInt(document.getElementById('cfg-leetcode-goal')?.value) || 0;
  const dur       = _calcDuration();

  if (!startDate || isNaN(hoursGoal) || hoursGoal <= 0 || !dur || dur.weeks < 1) {
    showSnack('Please fill in all required fields.', 'error');
    return;
  }

  const lcEasy    = parseInt(document.getElementById('cfg-lc-easy')?.value)   || 0;
  const lcMedium  = parseInt(document.getElementById('cfg-lc-medium')?.value) || 0;
  const lcHard    = parseInt(document.getElementById('cfg-lc-hard')?.value)   || 0;
  const dsaRatio  = _getDsaRatio();
  const studyDays = _getStudyDays();

  try {
    await apiFetch('/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        start_date:            startDate,
        weekly_hours_goal:     hoursGoal,
        duration_weeks:        dur.weeks,
        weekly_leetcode_goal:  lcGoal,
        leetcode_easy_goal:    lcEasy,
        leetcode_medium_goal:  lcMedium,
        leetcode_hard_goal:    lcHard,
        dsa_ratio:             dsaRatio,
        study_days:            studyDays,
        streak_freeze:         state.journey ? (state.journey.streak_freeze || []) : [],
      }),
    });
    state.journey = await apiFetch('/journey');
    state.stats   = await apiFetch('/stats');
    populateWeeks();
    renderAll();
    populateSettingsForm(state.journey);
    showSnack('Settings saved.', 'success');
  } catch (err) {
    console.error('Error saving settings:', err);
    showSnack(err.message || 'Error saving settings.', 'error');
  }
}

async function resetStartDate() {
  if (!window.confirm('Clear start date? Journey config will be removed. Logs and curriculum are kept.')) return;
  try {
    await apiFetch('/config/start-date', { method: 'DELETE' });
    await loadAll();
    showSnack('Start date cleared.', 'success');
  } catch (err) {
    console.error('Error resetting start date:', err);
    showSnack(err.message || 'Could not clear the start date.', 'error');
  }
}

async function clearAllData() {
  if (!window.confirm('Clear all journey data? Logs, settings, and progress will be deleted. Seeded curriculum stays.')) return;
  try {
    await apiFetch('/data', { method: 'DELETE' });
    await loadAll();
    showSnack('All user data cleared.', 'success');
  } catch (err) {
    console.error('Error clearing user data:', err);
    showSnack(err.message || 'Could not clear user data.', 'error');
  }
}

function initSettingsListeners() {
  ['cfg-start-date', 'cfg-total-hours',
   'cfg-duration-days', 'cfg-duration-weeks', 'cfg-duration-months',
   'cfg-hours-goal', 'cfg-leetcode-goal',
   'cfg-lc-easy', 'cfg-lc-medium', 'cfg-lc-hard']
    .forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', _onCfgChange);
    });

  const slider = document.getElementById('cfg-dsa-ratio');
  if (slider) slider.addEventListener('input', () => { _updateSplitBar(); _onCfgChange(); });

  document.querySelectorAll('.study-day-btn').forEach(btn => {
    btn.addEventListener('click', () => { btn.classList.toggle('active'); _scheduleFeasibility(); });
  });
}

// ── Shared change handler ───────────────────────────────────────
function _onCfgChange() {
  _updateCfgPreview();
  _scheduleFeasibility();
}

// ── DSA/SD ratio slider ─────────────────────────────────────────
function _getDsaRatio() {
  const el = document.getElementById('cfg-dsa-ratio');
  return el ? parseInt(el.value) / 100 : 0.40;
}

function _updateSplitBar() {
  const slider = document.getElementById('cfg-dsa-ratio');
  if (!slider) return;
  const dsaPct = parseInt(slider.value);
  const sdPct  = 100 - dsaPct;
  const dsaFill = document.getElementById('cfg-dsa-bar');
  const sdFill  = document.getElementById('cfg-sd-bar');
  if (dsaFill) dsaFill.style.width = dsaPct + '%';
  if (sdFill)  sdFill.style.width  = sdPct  + '%';
  // Convert to % of total hours (each pct point in slider = 0.5% of total)
  const dsaTotalPct = Math.round(dsaPct * 0.5);
  const sdTotalPct  = Math.round(sdPct  * 0.5);
  const dsaEl = document.getElementById('cfg-dsa-pct');
  const sdEl  = document.getElementById('cfg-sd-pct');
  if (dsaEl) dsaEl.textContent = dsaTotalPct + '% total';
  if (sdEl)  sdEl.textContent  = sdTotalPct  + '% total';
}

// ── Study days ──────────────────────────────────────────────────
function _getStudyDays() {
  return [...document.querySelectorAll('.study-day-btn.active')]
    .map(btn => parseInt(btn.dataset.day));
}

function _setStudyDays(days) {
  document.querySelectorAll('.study-day-btn').forEach(btn => {
    btn.classList.toggle('active', days.includes(parseInt(btn.dataset.day)));
  });
}

// ── Live feasibility panel ──────────────────────────────────────
let _feasTimer = null;

function _scheduleFeasibility() {
  clearTimeout(_feasTimer);
  _feasTimer = setTimeout(_fetchFeasibility, 350);
}

async function _fetchFeasibility() {
  const hoursGoal = parseFloat(document.getElementById('cfg-hours-goal')?.value);
  const dur = _calcDuration();
  if (!hoursGoal || hoursGoal <= 0 || !dur || dur.weeks < 1) {
    const panel = document.getElementById('cfg-feasibility');
    if (panel) panel.style.display = 'none';
    return;
  }
  const loadingEl = document.getElementById('feas-loading');
  if (loadingEl) loadingEl.style.display = '';
  try {
    const data = await apiFetch('/journey/feasibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        weekly_hours_goal: hoursGoal,
        duration_weeks:    dur.weeks,
        dsa_ratio:         _getDsaRatio(),
      }),
    });
    _renderFeasibility(data, dur);
  } catch { /* silently skip */ }
  finally {
    if (loadingEl) loadingEl.style.display = 'none';
  }
}

function _renderFeasibility(data, dur) {
  const panel     = document.getElementById('cfg-feasibility');
  const contentEl = document.getElementById('feas-content');
  if (!panel || !contentEl) return;

  const months = dur.months;  // use pre-computed value, not re-derived from weeks
  const days   = dur.days;

  // Date range header
  const startVal = document.getElementById('cfg-start-date')?.value;
  let datesHtml = '';
  if (startVal) {
    const start = new Date(startVal + 'T00:00:00');
    const end   = new Date(start);
    end.setDate(end.getDate() + days - 1);
    datesHtml =
      '<div class="feas-hero-dates">' + fmtDateFull(startVal) + ' → ' + fmtDateFull(localDateString(end)) + '</div>' +
      '<div class="feas-hero-meta">' + dur.weeks + ' weeks · ' + months + ' month' + (months !== 1 ? 's' : '') + ' · ' + days + ' days</div>';
  } else {
    datesHtml = '<div class="feas-hero-meta">' + dur.weeks + ' weeks · ' + months + ' month' + (months !== 1 ? 's' : '') + '</div>';
  }

  // Build track list sorted by allocation descending
  const lc    = data.counts.lc_problems;
  const lcCap = data.caps.lc;
  const sd    = data.counts.sd_designs;
  const sdCap = data.caps.sd;
  const tracks = [
    { label: 'System Design', color: '#a78bfa', hours: data.hours.sd,
      sub: sd.total + ' designs' + (sd.total >= sdCap - 1 ? ' · cap' : '') + ' · ' + sd.easy + 'E ' + sd.medium + 'M ' + sd.hard + 'H' },
    { label: 'AI / ML',       color: '#3ecf8e', hours: data.hours.ai,
      sub: data.counts.ai_topics + ' topics' },
    { label: 'DSA',           color: '#f0c040', hours: data.hours.dsa,
      sub: lc.total + ' problems' + (lc.total >= lcCap.total - 1 ? ' · cap' : '') + ' · ' + lc.easy + 'E ' + lc.medium + 'M ' + lc.hard + 'H' },
    { label: 'Projects',      color: '#4da3ff', hours: data.hours.projects,
      sub: data.counts.projects + ' projects' },
    { label: 'Python',        color: '#4da3ff', hours: data.hours.python,
      sub: data.counts.python_topics + ' topics' },
    { label: 'Behavioral',    color: '#b8c5d1', hours: data.hours.behavioral,
      sub: data.counts.behavioral_stories + ' stories' },
  ].map(t => ({ ...t, pct: Math.round(t.hours / data.hours.total * 100) }))
   .sort((a, b) => b.pct - a.pct);

  const maxPct = tracks[0].pct;

  const tracksHtml = tracks.map(t =>
    '<div class="feas-track-item">' +
      '<div class="feas-track-header">' +
        '<span class="feas-track-name" style="color:' + t.color + '">' + t.label + '</span>' +
        '<div class="feas-track-meta">' +
          '<span>' + t.hours + 'h</span>' +
          '<span class="feas-track-pct" style="color:' + t.color + '">' + t.pct + '%</span>' +
        '</div>' +
      '</div>' +
      '<div class="feas-track-bar-bg">' +
        '<div class="feas-track-bar-fill" style="width:' + Math.round(t.pct / maxPct * 100) + '%;background:' + t.color + '"></div>' +
      '</div>' +
      '<div class="feas-track-sub">' + t.sub + '</div>' +
    '</div>'
  ).join('');

  _lastFeasData = data;
  _lastFeasDur = dur;

  const chartType = _activeFeasChart || 'dsa';
  const diffSvg = _buildDiffChartSvg(Math.max(2, Math.min(months, 9)), chartType);
  const chartTitle = chartType === 'sd' ? 'System Design Difficulty · % by Month' : 'DSA Difficulty · % by Month';
  const isDsaActive = chartType === 'dsa';

  const toggleHtml =
    '<div class="feas-chart-toggle" style="display:flex; gap:8px; margin-bottom:14px; margin-top:14px;">' +
      '<button class="study-day-btn ' + (isDsaActive ? 'active' : '') + '" onclick="toggleFeasChart(\'dsa\')" style="flex:1; text-align:center;">DSA Curve</button>' +
      '<button class="study-day-btn ' + (!isDsaActive ? 'active' : '') + '" onclick="toggleFeasChart(\'sd\')" style="flex:1; text-align:center;">System Design</button>' +
    '</div>';

  contentEl.innerHTML =
    '<div class="feas-hero">' +
      '<div class="feas-hero-eyebrow">Projection</div>' +
      '<div class="feas-hero-num-row">' +
        '<span class="feas-hero-num">' + data.hours.total.toLocaleString() + '</span>' +
        '<span class="feas-hero-unit">total hours</span>' +
      '</div>' +
      datesHtml +
    '</div>' +
    '<div class="feas-body">' +
      '<div class="feas-section-title">Track Allocation</div>' +
      tracksHtml +
      '<div class="feas-section-title">' + chartTitle + '</div>' +
      toggleHtml +
      '<div class="feas-diff-chart-wrap">' + diffSvg + '</div>' +
      '<div class="diff-legend">' +
        '<div class="diff-legend-item"><div class="diff-legend-dot" style="background:#3ecf8e"></div>Easy</div>' +
        '<div class="diff-legend-item"><div class="diff-legend-dot" style="background:#f0c040"></div>Medium</div>' +
        '<div class="diff-legend-item"><div class="diff-legend-dot" style="background:#f87171"></div>Hard</div>' +
      '</div>' +
    '</div>';

  panel.style.display = '';
}

function _buildDiffChartSvg(totalMonths, chartType = 'dsa') {
  const easyPts = [], medPts = [], hardPts = [];
  for (let m = 1; m <= totalMonths; m++) {
    if (chartType === 'sd') {
      if (m <= 3) {
        easyPts.push(50);
        medPts.push(40);
        hardPts.push(10);
      } else if (m <= 6) {
        easyPts.push(30);
        medPts.push(50);
        hardPts.push(20);
      } else {
        easyPts.push(20);
        medPts.push(45);
        hardPts.push(35);
      }
    } else {
      const t = Math.min(1.0, (m - 1) / 5.0);
      easyPts.push(Math.round((0.60 - 0.40 * t) * 100));
      medPts.push(Math.round((0.35 + 0.15 * t) * 100));
      hardPts.push(Math.round((0.05 + 0.25 * t) * 100));
    }
  }

  const W = 340, H = 150;
  const pL = 26, pR = 10, pT = 12, pB = 26;
  const iW = W - pL - pR, iH = H - pT - pB;
  const yMax = 68, yMin = 0;

  const xp = i => pL + (totalMonths < 2 ? iW / 2 : i / (totalMonths - 1) * iW);
  const yp = v => pT + iH - ((v - yMin) / (yMax - yMin)) * iH;
  const pts = arr => arr.map((v, i) => xp(i) + ',' + yp(v)).join(' ');

  const gridLines = [0, 20, 40, 60].map(g =>
    '<line x1="' + pL + '" y1="' + yp(g) + '" x2="' + (W - pR) + '" y2="' + yp(g) + '" stroke="#232c3a" stroke-width="1"/>' +
    '<text x="' + (pL - 4) + '" y="' + (yp(g) + 4) + '" text-anchor="end" font-size="8" fill="#718096" font-family="JetBrains Mono,monospace">' + g + '</text>'
  ).join('');

  const monthLabels = Array.from({length: totalMonths}, (_, i) =>
    '<text x="' + xp(i) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="8" fill="#718096" font-family="JetBrains Mono,monospace">M' + (i + 1) + '</text>'
  ).join('');

  const area = (arr, color) =>
    '<polygon points="' + pts(arr) + ' ' + xp(totalMonths - 1) + ',' + (pT + iH) + ' ' + xp(0) + ',' + (pT + iH) + '" fill="' + color + '" opacity="0.10"/>';

  const line = (arr, color) =>
    '<polyline points="' + pts(arr) + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';

  const dots = (arr, color) => arr.map((v, i) =>
    '<circle cx="' + xp(i) + '" cy="' + yp(v) + '" r="3" fill="' + color + '" stroke="#141920" stroke-width="1.5"/>'
  ).join('');

  return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;overflow:visible">' +
    gridLines + monthLabels +
    area(easyPts, '#3ecf8e') + area(medPts, '#f0c040') + area(hardPts, '#f87171') +
    line(easyPts, '#3ecf8e') + line(medPts, '#f0c040') + line(hardPts, '#f87171') +
    dots(easyPts, '#3ecf8e') + dots(medPts, '#f0c040') + dots(hardPts, '#f87171') +
  '</svg>';
}

function _renderFrozenDates(dates) {
  const container = document.getElementById('frozen-dates-list');
  if (!container) return;

  if (dates.length === 0) {
    container.innerHTML = '<div style="font-size:12px;color:var(--tx3);font-style:italic">No frozen dates.</div>';
    return;
  }

  container.innerHTML = dates.map(d => {
    const parsed = new Date(d + 'T00:00:00');
    const label = `${MONTHS[parsed.getMonth()]} ${parsed.getDate()}`;
    return `
      <div class="adv-pill" style="display:flex;align-items:center;gap:6px;background:rgba(240,192,64,0.1);border:1px solid rgba(240,192,64,0.3);color:var(--gold);padding:4px 8px;border-radius:6px;font-size:11px">
        <span>❄️ ${label}</span>
        <button type="button" onclick="removeFreezeDate('${d}')" style="background:none;border:none;color:var(--danger);cursor:pointer;padding:0 2px;font-weight:bold;font-size:12px">✕</button>
      </div>
    `;
  }).join('');
}

async function freezeToday() {
  const todayStr = localDateString(new Date());
  await _updateStreakFreeze(todayStr, 'add');
}

async function addFreezeDate() {
  const input = document.getElementById('freeze-date-picker');
  if (!input || !input.value) return;
  await _updateStreakFreeze(input.value, 'add');
  input.value = '';
}

async function removeFreezeDate(dateStr) {
  await _updateStreakFreeze(dateStr, 'remove');
}

async function _updateStreakFreeze(dateStr, action) {
  const j = state.journey;
  if (!j || !j.configured) return;

  let currentFreeze = j.streak_freeze || [];
  if (action === 'add') {
    if (currentFreeze.includes(dateStr)) {
      showSnack('Date is already frozen.', 'warn');
      return;
    }
    currentFreeze = [...currentFreeze, dateStr];
  } else {
    currentFreeze = currentFreeze.filter(d => d !== dateStr);
  }

  try {
    const hoursGoal = parseFloat(document.getElementById('cfg-hours-goal')?.value) || j.configured_weekly_hours_goal || j.weekly_hours_goal;
    const durWeeks = parseInt(document.getElementById('cfg-duration-weeks')?.value) || j.duration_weeks;
    const lcGoal = parseInt(document.getElementById('cfg-leetcode-goal')?.value) || j.weekly_leetcode_goal;
    const lcEasy = parseInt(document.getElementById('cfg-lc-easy')?.value) || j.leetcode_easy_goal;
    const lcMedium = parseInt(document.getElementById('cfg-lc-medium')?.value) || j.leetcode_medium_goal;
    const lcHard = parseInt(document.getElementById('cfg-lc-hard')?.value) || j.leetcode_hard_goal;
    const dsaRatio = _getDsaRatio();
    const studyDays = _getStudyDays();

    await apiFetch('/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        start_date:            j.start_date,
        weekly_hours_goal:     hoursGoal,
        duration_weeks:        durWeeks,
        weekly_leetcode_goal:  lcGoal,
        leetcode_easy_goal:    lcEasy,
        leetcode_medium_goal:  lcMedium,
        leetcode_hard_goal:    lcHard,
        dsa_ratio:             dsaRatio,
        study_days:            studyDays,
        streak_freeze:         currentFreeze,
      }),
    });

    state.journey = await apiFetch('/journey');
    state.stats   = await apiFetch('/stats');
    populateSettingsForm(state.journey);
    renderAll();
    showSnack(action === 'add' ? 'Date frozen successfully!' : 'Freeze removed successfully!', 'success');
  } catch (err) {
    console.error('Failed to update streak freeze:', err);
    showSnack('Failed to update streak freeze.', 'error');
  }
}

window.freezeToday = freezeToday;
window.addFreezeDate = addFreezeDate;
window.removeFreezeDate = removeFreezeDate;

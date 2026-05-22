// ═══════════════════════════════════════════════════════════════
// dashboard.js — track stat cards, analytics pills, streak helpers
// ═══════════════════════════════════════════════════════════════

let _graphScopes = { bar: 'week', pie: 'week' };

const AREA_SERIES = [
  { key: 'total',    label: 'Total',         color: 'var(--tx)' },
  { key: 'sd',       label: 'System Design', color: 'var(--sd)' },
  { key: 'leetcode', label: 'DSA',           color: 'var(--gold)' },
  { key: 'python',   label: 'Python',        color: 'var(--py)' },
  { key: 'ai',       label: 'AI / ML',       color: 'var(--ai)' },
];

const DASHBOARD_TRACKS = [
  { key: 'python',   label: 'Python',        color: 'var(--py)' },
  { key: 'ai',       label: 'AI / ML',       color: 'var(--ai)' },
  { key: 'sd',       label: 'System Design', color: 'var(--sd)' },
  { key: 'leetcode', label: 'DSA',           color: 'var(--gold)' },
];

// ── Track stat cards ───────────────────────────────────────────
function renderStats() {
  const s = state.stats;
  if (!s) return;
  const grid = document.getElementById('topic-stats-grid');
  if (!grid) return;
  grid.innerHTML = DASHBOARD_TRACKS.map(track => renderTrackStatCard(track, s)).join('');
}

function renderTrackStatCard(track, stats) {
  const data = (stats.by_track && stats.by_track[track.key]) || {};
  const isDsa = track.key === 'leetcode';
  const lc = stats.leetcode || {};
  const sections = [
    {
      label: 'This Week',
      value: isDsa ? (lc.this_week || 0) : round1(data.week_hours || 0),
      target: isDsa ? (lc.weekly_goal || 0) : round1(data.week_target || 0),
      unit: isDsa ? 'problems' : 'hours',
      percent: isDsa ? (lc.week_percent || 0) : (data.week_percent || 0),
    },
    {
      label: 'This Month',
      value: isDsa ? (lc.this_month || 0) : round1(data.month_hours || 0),
      target: isDsa ? (lc.monthly_goal || 0) : round1(data.month_target || 0),
      unit: isDsa ? 'problems' : 'hours',
      percent: isDsa ? (lc.month_percent || 0) : (data.month_percent || 0),
    },
    {
      label: 'Total',
      value: isDsa ? (lc.total || 0) : round1(data.hours || 0),
      target: isDsa ? (lc.total_goal || 0) : round1(data.total_target || 0),
      unit: isDsa ? 'problems' : 'hours',
      percent: isDsa ? (lc.total_percent || 0) : (data.total_percent || 0),
    },
  ];
  const diffTargets = (stats.leetcode || {}).difficulty_targets || {};
  const subline = isDsa
    ? `${lc.easy || 0}${diffTargets.easy ? '/' + diffTargets.easy : ''} easy · ${lc.medium || 0}${diffTargets.medium ? '/' + diffTargets.medium : ''} med · ${lc.hard || 0}${diffTargets.hard ? '/' + diffTargets.hard : ''} hard`
    : `${round1(data.week_hours || 0)}h / ${round1(data.week_target || 0)}h this week`;

  return `
    <div class="track-stat-card ${track.key}" style="--track-color:${track.color}">
      <div class="track-stat-top">
        <div>
          <div class="track-stat-label">${track.label}</div>
          <div class="track-stat-subline">${subline}</div>
        </div>
        <div class="track-stat-percent">${sections[0].percent}%</div>
      </div>
      <div class="track-stat-sections">
        ${sections.map(section => `
          <div class="track-stat-section">
            <div class="track-stat-row">
              <span>${section.label}</span>
              <strong>${section.value} / ${section.target}</strong>
            </div>
            <div class="track-stat-bar-bg">
              <div class="track-stat-bar" style="width:${Math.min(100, section.percent)}%"></div>
            </div>
            <div class="track-stat-unit">${section.unit}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ── Advanced analytics ─────────────────────────────────────────
function setGraphScope(graph, scope) {
  _graphScopes[graph] = scope;
  renderAdvancedStats();
}

function renderAdvancedStats() {
  const s = state.stats;
  const j = state.journey;
  const advEl = document.getElementById('adv-analytics');
  if (!advEl || !s) return;

  advEl.style.display = 'block';
  renderInsightPills(s, j);
  renderGraphTitles();
  renderComparisonBarChart('chart-progress-bar', getBarData());
  renderPieChart('chart-area-pie', getPieData());
}

function renderInsightPills(s, j) {
  const pillsEl = document.getElementById('adv-pills');
  if (!pillsEl) return;
  const consistency = getDashboardConsistencyStats();
  const activity = getDashboardActivityStats();
  pillsEl.innerHTML = `
    <div class="adv-pill metric-tile" style="--pill-color:var(--gold)">
      <div class="adv-pill-heading">Streaks</div>
      <div class="adv-pill-metrics metric-grid">
        <span><strong>${consistency.currentStreak}</strong><em>Current</em></span>
        <span><strong>${consistency.bestStreak}</strong><em>Best</em></span>
        <span><strong>${consistency.totalLoggedDays}</strong><em>Logged Days</em></span>
        <span><strong>${consistency.loggedSundays}</strong><em>Sundays</em></span>
      </div>
    </div>
    <div class="adv-pill metric-tile" style="--pill-color:var(--danger)">
      <div class="adv-pill-heading">Missed Days</div>
      <div class="adv-pill-metrics metric-grid">
        <span><strong>${consistency.weekMissed}</strong><em>This Week</em></span>
        <span><strong>${consistency.monthMissed}</strong><em>This Month</em></span>
        <span><strong>${consistency.totalMissed}</strong><em>Total</em></span>
      </div>
    </div>
    <div class="adv-pill metric-tile" style="--pill-color:var(--py)">
      <div class="adv-pill-heading">Hours</div>
      ${renderMetricGrid(activity.hours, 'h')}
    </div>
    <div class="adv-pill metric-tile" style="--pill-color:var(--ai)">
      <div class="adv-pill-heading">Log Entries</div>
      ${renderMetricGrid(activity.logs)}
    </div>
    <div class="adv-pill metric-tile" style="--pill-color:var(--sd)">
      <div class="adv-pill-heading">Average Session</div>
      ${renderMetricGrid(activity.average, 'h')}
    </div>
  `;

  const rtEl = document.getElementById('remaining-time-card');
  if (rtEl) {
    if (j && j.configured) {
      const rt = getRemainingTime(j);
      const subCards = [
        { label: 'Days',   elapsed: rt.elapsedDays,   total: rt.totalDays,   remaining: rt.remainingDays,   unit: 'days' },
        { label: 'Weeks',  elapsed: rt.elapsedWeeks,  total: rt.totalWeeks,  remaining: rt.remainingWeeks,  unit: 'weeks' },
        { label: 'Months', elapsed: rt.elapsedMonths, total: rt.totalMonths, remaining: rt.remainingMonths, unit: 'months' },
      ];
      rtEl.innerHTML = `
        <div class="remaining-time-card">
          <div class="pacing-topic-header">
            <div>
              <div class="pacing-lhs-label remaining-time-label">Remaining Time</div>
              <div class="pacing-topic-total">${rt.pctRemaining}% remaining</div>
            </div>
            <div class="pacing-expected">${rt.remainingDays} days left</div>
          </div>
          <div class="pacing-topic-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
            ${subCards.map(c => `
              <div class="pacing-topic-card" style="--track-color:var(--ai)">
                <div class="pacing-topic-row">
                  <span>${c.label}</span>
                  <strong>${c.elapsed} / ${c.total}</strong>
                </div>
                <div class="track-stat-bar-bg">
                  <div class="track-stat-bar" style="width:${rt.pctElapsed}%"></div>
                </div>
                <div class="pacing-topic-foot">${c.remaining} ${c.unit} remaining</div>
              </div>
            `).join('')}
          </div>
        </div>`;
    } else {
      rtEl.innerHTML = '';
    }
  }
}

function getRemainingTime(j) {
  const totalWeeks = Number(j.total_weeks || j.duration_weeks) || 0;
  const totalDays = totalWeeks * 7;
  const totalMonths = Math.ceil(totalWeeks / 4);
  const remainingDays = Math.max(0, Number(j.total_days_remaining) || 0);
  const elapsedDays = Math.max(0, totalDays - remainingDays);
  const remainingWeeks = Math.ceil(remainingDays / 7);
  const elapsedWeeks = Math.max(0, totalWeeks - remainingWeeks);
  const remainingMonths = Math.ceil(remainingDays / 30);
  const elapsedMonths = Math.max(0, totalMonths - remainingMonths);
  const pctRemaining = totalDays > 0 ? Math.round((remainingDays / totalDays) * 100) : 0;
  const pctElapsed = 100 - pctRemaining;
  return {
    remainingDays, remainingWeeks, remainingMonths,
    elapsedDays, elapsedWeeks, elapsedMonths,
    totalDays, totalWeeks, totalMonths,
    pctRemaining, pctElapsed,
  };
}

function renderMetricGrid(values, suffix = '') {
  return `
    <div class="adv-pill-metrics metric-grid">
      <span><strong>${values.today}${suffix}</strong><em>Today</em></span>
      <span><strong>${values.week}${suffix}</strong><em>This Week</em></span>
      <span><strong>${values.month}${suffix}</strong><em>This Month</em></span>
      <span><strong>${values.total}${suffix}</strong><em>Total</em></span>
    </div>
  `;
}

// ── Activity & consistency stats ───────────────────────────────
function getDashboardActivityStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = localDateString(today);
  const journeyStart = state.journey && state.journey.start_date
    ? new Date(state.journey.start_date + 'T00:00:00')
    : new Date(today.getFullYear(), today.getMonth(), 1);
  const weekStart = getCurrentStudyWeekStart(today, journeyStart);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const periods = {
    today: { hours: 0, logs: 0 },
    week:  { hours: 0, logs: 0 },
    month: { hours: 0, logs: 0 },
    total: { hours: 0, logs: 0 },
  };

  (state.logs || []).forEach(log => {
    if (!log.date) return;
    const logDate = new Date(log.date + 'T00:00:00');
    const hours = Number(log.hours) || 0;
    addPeriod(periods.total, hours);
    if (log.date === todayStr) addPeriod(periods.today, hours);
    if (logDate >= weekStart && logDate <= today) addPeriod(periods.week, hours);
    if (logDate >= monthStart && logDate <= today) addPeriod(periods.month, hours);
  });

  return {
    hours:   mapPeriods(periods, p => round1(p.hours)),
    logs:    mapPeriods(periods, p => p.logs),
    average: mapPeriods(periods, p => p.logs ? round1(p.hours / p.logs) : 0),
  };
}

function addPeriod(period, hours) {
  period.hours = round1(period.hours + hours);
  period.logs += 1;
}

function mapPeriods(periods, mapper) {
  return {
    today: mapper(periods.today),
    week:  mapper(periods.week),
    month: mapper(periods.month),
    total: mapper(periods.total),
  };
}

function getDashboardConsistencyStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const journeyStart = state.journey && state.journey.start_date
    ? new Date(state.journey.start_date + 'T00:00:00')
    : new Date(today.getFullYear(), today.getMonth(), 1);
  const logsByDate = getLogsByDate();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const weekStart = getCurrentStudyWeekStart(today, journeyStart);
  const activeStart = journeyStart > today ? null : journeyStart;

  const loggedSundays = activeStart
    ? Object.keys(logsByDate).filter(dateStr => {
        const d = new Date(dateStr + 'T00:00:00');
        return d.getDay() === 0 && d >= activeStart && d <= today;
      }).length
    : 0;

  return {
    currentStreak:   activeStart ? countCurrentStreak(today, activeStart, logsByDate) : 0,
    bestStreak:      activeStart ? countBestStreak(activeStart, today, logsByDate) : 0,
    weekMissed:      activeStart ? countMissedDays(weekStart > activeStart ? weekStart : activeStart, today, logsByDate) : 0,
    monthMissed:     activeStart ? countMissedDays(monthStart > activeStart ? monthStart : activeStart, today, logsByDate) : 0,
    totalMissed:     activeStart ? countMissedDays(activeStart, today, logsByDate) : 0,
    totalLoggedDays: activeStart ? countLoggedDays(activeStart, today, logsByDate) : 0,
    loggedSundays,
  };
}

// ── Streak helpers ─────────────────────────────────────────────
function getCurrentStudyWeekStart(today, journeyStart) {
  if (!journeyStart || journeyStart > today) return new Date(today);
  const diff = Math.floor((today - journeyStart) / (1000 * 60 * 60 * 24));
  const weekStart = new Date(journeyStart);
  weekStart.setDate(journeyStart.getDate() + Math.floor(diff / 7) * 7);
  return weekStart;
}

function isRequiredStudyDay(date) {
  if (!state.journey || !state.journey.study_days) {
    return date.getDay() !== 0; // Fallback to Mon-Sat
  }
  const dayNum = date.getDay() === 0 ? 7 : date.getDay();
  return state.journey.study_days.includes(dayNum);
}

function isStreakFreezeDay(date) {
  if (!state.journey || !state.journey.streak_freeze) return false;
  const dateStr = localDateString(date);
  return state.journey.streak_freeze.includes(dateStr);
}

function countCurrentStreak(today, start, logsByDate) {
  let cursor = new Date(today);
  let count = 0;
  while (cursor >= start) {
    const isFreeze = isStreakFreezeDay(cursor);
    const isRequired = isRequiredStudyDay(cursor);
    const hasLog = !!logsByDate[localDateString(cursor)];
    
    if (hasLog) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      if (localDateString(cursor) === localDateString(today)) {
        // Today has no log yet, which is allowed without breaking
        cursor.setDate(cursor.getDate() - 1);
      } else if (isFreeze || !isRequired) {
        // Skip non-study/freeze days without breaking the streak
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break; // Break the streak
      }
    }
  }
  return count;
}

function countBestStreak(start, end, logsByDate) {
  let best = 0, current = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    const isFreeze = isStreakFreezeDay(cursor);
    const isRequired = isRequiredStudyDay(cursor);
    const hasLog = !!logsByDate[localDateString(cursor)];
    
    if (hasLog) {
      current += 1;
      best = Math.max(best, current);
    } else {
      if (isFreeze || !isRequired) {
        // Skip non-study/freeze days without resetting the current streak count
      } else {
        current = 0; // Reset streak
      }
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return best;
}

function countMissedDays(start, end, logsByDate) {
  let count = 0;
  const cursor = new Date(start);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  while (cursor <= end) {
    const isFreeze = isStreakFreezeDay(cursor);
    const isRequired = isRequiredStudyDay(cursor);
    const hasLog = !!logsByDate[localDateString(cursor)];
    const isToday = localDateString(cursor) === localDateString(today);
    
    if (isRequired && !isFreeze && !hasLog && !isToday) {
      count += 1;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

function countLoggedDays(start, end, logsByDate) {
  let count = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    if (logsByDate[localDateString(cursor)]) count += 1;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

// ── Graph titles ───────────────────────────────────────────────
function renderGraphTitles() {
  const s = state.stats;
  const j = state.journey;
  const weeks = (j && j.duration_weeks) || (s && s.weekly_breakdown ? s.weekly_breakdown.length : 0);
  const months = weeks ? Math.ceil(weeks / 4) : 0;
  const weeklyGoal = (s && s.weekly_goal) || (j && j.weekly_hours_goal) || 0;
  const totalTarget = s && s.total_target_hours ? s.total_target_hours : (weeks * weeklyGoal);

  const lineTitle = document.getElementById('title-progress-trend');
  const barTitle  = document.getElementById('title-progress-breakdown');
  const pieTitle  = document.getElementById('title-area-mix');

  if (lineTitle) lineTitle.textContent = `Progress trend · ${scopeTitle(_graphScopes.line, weeks, months)}`;
  if (barTitle)  barTitle.textContent  = `Progress breakdown · ${scopeTitle(_graphScopes.bar, weeks, months)}`;
  if (pieTitle)  pieTitle.textContent  = `Hours by track · ${scopeTitle(_graphScopes.pie, weeks, months)} · ${totalTarget}h target`;
}

function scopeTitle(scope, weeks, months) {
  if (scope === 'week')  return `${weeks}-week view`;
  if (scope === 'month') return `${months}-month view`;
  return 'total journey view';
}

// ── Track Neglect Alert ────────────────────────────────────────
function getTrackNeglectHTML() {
  const j = state.journey;
  if (!j || !j.configured || !j.has_started) return '';

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastLogByTrack = {};
  (state.logs || []).forEach(log => {
    if (!log.date || !log.track) return;
    if (!lastLogByTrack[log.track] || log.date > lastLogByTrack[log.track]) {
      lastLogByTrack[log.track] = log.date;
    }
  });

  const neglected = TRACK_ORDER.map(track => {
    const lastDate = lastLogByTrack[track];
    if (!lastDate) return { track, days: 999, label: 'never' };
    const last = new Date(lastDate + 'T00:00:00');
    const days = Math.floor((today - last) / 86400000);
    return { track, days, label: `${days}d ago` };
  }).filter(t => t.days >= 7);

  if (!neglected.length) return '';

  return `
    <div class="neglect-alert" style="margin-top: 16px;">
      <span class="neglect-alert-title">Track neglect:</span>
      ${neglected.map(t => `
        <span class="neglect-tag" style="--track-color:${TRACK_COLORS[t.track]}">
          ${TRACK_LABELS[t.track]}<em>${t.label}</em>
        </span>
      `).join('')}
      <span class="neglect-alert-hint">Log a session to clear</span>
    </div>
  `;
}

// ── Weekly Hit / Miss History ──────────────────────────────────
function renderWeeklyHitMiss() {
  const el = document.getElementById('weekly-hit-miss');
  if (!el) return;
  const s = state.stats;
  const j = state.journey;
  if (!s || !j || !j.configured) { el.style.display = 'none'; return; }

  const breakdown = (s.weekly_breakdown || []).filter(w => w.logs > 0);
  if (!breakdown.length) { el.style.display = 'none'; return; }

  const planByWeek = {};
  (state.weeklyPlans || []).forEach(p => { planByWeek[p.week] = p; });

  const shown = breakdown.slice(-8).reverse();
  const currentWeek = s.current_week || j.current_week;

  const HIT_THRESHOLD = 0.85;
  const tracks = [
    { key: 'python', label: 'Py', color: 'var(--py)' },
    { key: 'ai',     label: 'AI', color: 'var(--ai)' },
    { key: 'sd',     label: 'SD', color: 'var(--sd)' },
    { key: 'leetcode', label: 'DSA', color: 'var(--gold)' },
  ];

  el.style.display = 'block';
  const row = document.getElementById('hit-miss-pace-row');
  if (row) row.style.display = 'grid';
  el.innerHTML = `
    <div class="adv-card-header">
      <div class="adv-card-title">Weekly Hit / Miss</div>
      <span style="font-size:10px;color:var(--tx3);font-family:'JetBrains Mono',monospace">Last ${shown.length} active weeks · 85% threshold</span>
    </div>
    <div class="hm-table">
      <div class="hm-table-head">
        <div class="hm-col-week">Week</div>
        ${tracks.map(t => `<div class="hm-col-track" style="color:${t.color}">${t.label}</div>`).join('')}
        <div class="hm-col-total">Total</div>
        <div class="hm-col-hours">Hours</div>
      </div>
      ${shown.map(w => {
        const plan = planByWeek[w.week];
        const seeded = w.track_targets || {};
        const isCurrent = w.week === currentWeek;
        const cells = tracks.map(t => {
          const target = plan ? (Number(plan[t.key]) || 0) : (Number(seeded[t.key]) || 0);
          const actual = Number((w.by_track || {})[t.key] || 0);
          if (target <= 0) return `<div class="hm-cell hm-na" title="${t.label}: no target">—</div>`;
          const hit = actual >= target * HIT_THRESHOLD;
          return `<div class="hm-cell ${hit ? 'hm-hit' : 'hm-miss'}" title="${t.label}: ${round1(actual)}h / ${round1(target)}h">${hit ? '✓' : '✗'}</div>`;
        }).join('');
        const totalHit = w.hours >= w.target * HIT_THRESHOLD;
        return `
          <div class="hm-table-row${isCurrent ? ' hm-current' : ''}">
            <div class="hm-col-week">W${w.week}${isCurrent ? '<span class="hm-now">now</span>' : ''}</div>
            ${cells}
            <div class="hm-col-total ${totalHit ? 'hm-hit' : 'hm-miss'}">${totalHit ? '✓' : '✗'}</div>
            <div class="hm-col-hours">${round1(w.hours)}h</div>
          </div>
        `;
      }).join('')}
    </div>
    ${getTrackNeglectHTML()}
  `;
}

// ── Pace Projection ────────────────────────────────────────────
function renderPaceProjection() {
  const el = document.getElementById('pace-projection');
  if (!el) return;
  const s = state.stats;
  const j = state.journey;
  if (!s || !j || !j.configured || !j.has_started) { el.style.display = 'none'; return; }

  const totalHours  = s.total_hours || 0;
  const totalTarget = s.total_target_hours || 1750;
  const totalWeeks  = Number(j.total_weeks || j.duration_weeks) || 52;
  const remainingDays  = Math.max(1, Number(j.total_days_remaining) || 1);
  const remainingWeeks = Math.max(0.5, remainingDays / 7);
  const elapsedWeeks   = Math.max(0.5, totalWeeks - remainingWeeks);

  const currentPace = Math.round((totalHours / elapsedWeeks) * 10) / 10;
  const hoursLeft   = Math.max(0, totalTarget - totalHours);
  const neededPace  = Math.round((hoursLeft / remainingWeeks) * 10) / 10;

  const weeksToFinish = currentPace > 0 ? hoursLeft / currentPace : Infinity;
  const today = new Date();
  let projectedLabel = 'N/A';
  let onTrack = false;
  if (isFinite(weeksToFinish)) {
    const projEnd = new Date(today);
    projEnd.setDate(today.getDate() + Math.round(weeksToFinish * 7));
    projectedLabel = projEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const plannedEnd = j.course_end_date ? new Date(j.course_end_date + 'T00:00:00') : null;
    onTrack = plannedEnd ? projEnd <= plannedEnd : false;
  }

  const paceGap = Math.round((currentPace - neededPace) * 10) / 10;
  let statusLabel, statusColor;
  if (currentPace >= neededPace)        { statusLabel = 'On Track';        statusColor = 'var(--ai)'; }
  else if (currentPace >= neededPace * 0.85) { statusLabel = 'Slightly Behind'; statusColor = 'var(--gold)'; }
  else                                  { statusLabel = 'Off Track';        statusColor = 'var(--danger)'; }

  const pctComplete = Math.min(100, Math.round((totalHours / totalTarget) * 100));

  el.style.display = 'block';
  const row = document.getElementById('hit-miss-pace-row');
  if (row) row.style.display = 'grid';
  el.innerHTML = `
    <div class="adv-card-header">
      <div class="adv-card-title">Pace Projection</div>
      <span class="cum-badge ${onTrack ? 'cum-ahead' : 'cum-behind'}">${statusLabel}</span>
    </div>
    <div class="pace-proj-grid">
      <div class="pace-proj-stat">
        <div class="pace-proj-val" style="color:${statusColor}">${currentPace}h</div>
        <div class="pace-proj-label">Current pace / week</div>
      </div>
      <div class="pace-proj-stat">
        <div class="pace-proj-val" style="color:var(--tx2)">${neededPace}h</div>
        <div class="pace-proj-label">Needed pace / week</div>
      </div>
      <div class="pace-proj-stat">
        <div class="pace-proj-val">${Math.round(hoursLeft)}h</div>
        <div class="pace-proj-label">Hours remaining</div>
      </div>
      <div class="pace-proj-stat">
        <div class="pace-proj-val" style="font-size:13px;color:${onTrack ? 'var(--ai)' : 'var(--danger)'}">${projectedLabel}</div>
        <div class="pace-proj-label">Projected finish at current pace</div>
      </div>
    </div>
    <div style="margin-top:14px">
      <div class="pace-proj-footer">
        <span>${pctComplete}% complete · ${totalHours}h logged of ${totalTarget}h target</span>
        <span style="color:${paceGap >= 0 ? 'var(--ai)' : 'var(--danger)'}">${paceGap >= 0 ? '+' : ''}${paceGap}h/week vs needed</span>
      </div>
      <div class="track-stat-bar-bg" style="margin-top:6px;height:8px">
        <div class="track-stat-bar" style="width:${pctComplete}%;background:${statusColor}"></div>
      </div>
    </div>
  `;
}

// ── Achievements ───────────────────────────────────────────────
const ACHIEVEMENTS = [
  { id: 'first_log',    label: 'First Steps',      desc: 'Logged your first study session',       check: d => d.totalLogs > 0 },
  { id: 'h50',          label: '50 Hours',          desc: '50+ total hours logged',                check: d => d.totalHours >= 50 },
  { id: 'h100',         label: '100 Hours',         desc: '100+ total hours logged',               check: d => d.totalHours >= 100 },
  { id: 'h250',         label: '250 Hours',         desc: '250+ total hours logged',               check: d => d.totalHours >= 250 },
  { id: 'h500',         label: '500 Hours',         desc: '500+ total hours logged',               check: d => d.totalHours >= 500 },
  { id: 'h1000',        label: '1000 Hours',        desc: '1000+ total hours logged',              check: d => d.totalHours >= 1000 },
  { id: 'streak3',      label: '3-Day Streak',      desc: '3 consecutive study days',              check: d => d.bestStreak >= 3 },
  { id: 'streak7',      label: 'Week Warrior',      desc: '7 consecutive study days',              check: d => d.bestStreak >= 7 },
  { id: 'streak14',     label: 'Fortnight Focus',   desc: '14 consecutive study days',             check: d => d.bestStreak >= 14 },
  { id: 'streak30',     label: 'Month Strong',      desc: '30 consecutive study days',             check: d => d.bestStreak >= 30 },
  { id: 'lc10',         label: '10 Problems',       desc: 'Solved 10+ LeetCode problems',          check: d => d.lcTotal >= 10 },
  { id: 'lc50',         label: '50 Problems',       desc: 'Solved 50+ LeetCode problems',          check: d => d.lcTotal >= 50 },
  { id: 'lc100',        label: '100 Problems',      desc: 'Solved 100+ LeetCode problems',         check: d => d.lcTotal >= 100 },
  { id: 'lc250',        label: '250 Problems',      desc: 'Solved 250+ LeetCode problems',         check: d => d.lcTotal >= 250 },
  { id: 'mastery5',     label: 'Scholar',           desc: '5+ topics fully mastered (Can Explain)', check: d => d.masteredTopics >= 5 },
  { id: 'mastery20',    label: 'Expert',            desc: '20+ topics fully mastered',             check: d => d.masteredTopics >= 20 },
  { id: 'half_journey', label: 'Halfway There',     desc: '50% of total journey hours completed',  check: d => d.totalPct >= 50 },
  { id: 'all_tracks',   label: 'All-Rounder',       desc: 'Logged all 4 tracks in the same week',  check: d => d.hadAllTracksWeek },
  { id: 'perfect_week', label: 'Perfect Week',      desc: 'Hit 85%+ of every track target in one week', check: d => d.hadPerfectWeek },
  { id: 'full_journey', label: 'Journey Complete',  desc: '100% of journey hours completed',       check: d => d.totalPct >= 100 },
];

function computeAchievementData() {
  const s = state.stats || {};
  const cons = typeof getDashboardConsistencyStats === 'function' ? getDashboardConsistencyStats() : {};
  const notes = state.topicNotes || {};
  const breakdown = s.weekly_breakdown || [];

  const hadPerfectWeek = breakdown.some(w => {
    if (!w.logs || !w.track_targets) return false;
    const tracks = ['python', 'ai', 'sd', 'leetcode'];
    return tracks.every(t => {
      const actual = Number((w.by_track || {})[t] || 0);
      const target = Number((w.track_targets || {})[t] || 0);
      return target <= 0 || actual >= target * 0.85;
    }) && w.logs >= 3;
  });

  const hadAllTracksWeek = breakdown.some(w =>
    w.by_track && ['python', 'ai', 'sd', 'leetcode'].every(t => (w.by_track[t] || 0) > 0)
  );

  return {
    totalLogs:     s.total_logs || 0,
    totalHours:    s.total_hours || 0,
    totalPct:      s.total_percent || 0,
    lcTotal:       (s.leetcode || {}).total || 0,
    bestStreak:    cons.bestStreak || 0,
    masteredTopics: Object.values(notes).filter(n => n.mastery === 'can_explain').length,
    hadPerfectWeek,
    hadAllTracksWeek,
  };
}

function renderAchievements() {
  const el = document.getElementById('achievements-card');
  if (!el) return;
  const j = state.journey;
  if (!j || !j.configured) { el.style.display = 'none'; return; }

  el.style.display = 'block';
  const data = computeAchievementData();
  const unlocked = ACHIEVEMENTS.filter(a => a.check(data));
  const locked   = ACHIEVEMENTS.filter(a => !a.check(data));

  el.innerHTML = `
    <div class="adv-card-header">
      <div class="adv-card-title">Achievements</div>
      <span style="font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--tx3)">${unlocked.length} / ${ACHIEVEMENTS.length} unlocked</span>
    </div>
    <div class="ach-grid">
      ${unlocked.map(a => `
        <div class="ach-badge ach-unlocked" title="${a.desc}">
          <div class="ach-name">${a.label}</div>
          <div class="ach-desc">${a.desc}</div>
        </div>
      `).join('')}
      ${locked.slice(0, Math.max(4, 12 - unlocked.length)).map(a => `
        <div class="ach-badge ach-locked" title="${a.desc}">
          <div class="ach-name">${a.label}</div>
          <div class="ach-desc">${a.desc}</div>
        </div>
      `).join('')}
    </div>
    ${locked.length > 4 ? `<div style="font-size:11px;color:var(--tx3);margin-top:10px">${locked.length} more to unlock</div>` : ''}
  `;
}

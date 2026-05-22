// ═══════════════════════════════════════════════════════════════
// charts.js — chart renderers and data prep (bar, pie, line, heatmap)
// ═══════════════════════════════════════════════════════════════

// ── Data prep ─────────────────────────────────────────────────
function getMonthlyRowsFromWeeks() {
  const s = state.stats;
  const rows = {};
  (s.weekly_breakdown || []).forEach(week => {
    const month = week.month || Math.ceil(week.week / 4);
    if (!rows[month]) {
      rows[month] = { month, hours: 0, by_track: { sd: 0, leetcode: 0, python: 0, ai: 0 } };
    }
    rows[month].hours = round1(rows[month].hours + (week.hours || 0));
    ['sd', 'leetcode', 'python', 'ai'].forEach(track => {
      rows[month].by_track[track] = round1(
        rows[month].by_track[track] + ((week.by_track && week.by_track[track]) || 0)
      );
    });
  });
  return Object.values(rows).sort((a, b) => a.month - b.month);
}

function getStackedRows() {
  const s = state.stats;
  const scope = _graphScopes.line;
  if (!s) return { rows: [], labels: [] };
  if (scope === 'month') {
    const rows = getMonthlyRowsFromWeeks();
    return { rows, labels: rows.map(r => `M${r.month}`) };
  }
  const rows = s.weekly_breakdown || [];
  return { rows, labels: rows.map(r => `W${r.week}`) };
}

function getLineLabels() {
  const s = state.stats;
  const scope = _graphScopes.line;
  if (!s) return [];
  if (scope === 'month') return (s.monthly_breakdown || []).map(m => `M${m.month}`);
  return (s.weekly_breakdown || []).map(w => `W${w.week}`);
}

function getLineSeries() {
  const s = state.stats;
  const scope = _graphScopes.line;
  if (!s) return [];
  const rows = scope === 'month' ? getMonthlyRowsFromWeeks() : (s.weekly_breakdown || []);
  const cumulative = { total: 0, sd: 0, leetcode: 0, python: 0, ai: 0 };

  return AREA_SERIES.map(series => {
    const values = rows.map(row => {
      const raw = series.key === 'total' ? row.hours : ((row.by_track && row.by_track[series.key]) || 0);
      if (scope !== 'total') return raw;
      cumulative[series.key] = round1(cumulative[series.key] + raw);
      return cumulative[series.key];
    });
    return { ...series, values };
  });
}

function getBarData() {
  const s = state.stats;
  const scope = _graphScopes.bar;
  if (!s) return [];

  const currentWeek  = s.current_week  || 1;
  const currentMonth = s.current_month || 1;
  const weekRow  = (s.weekly_breakdown || []).find(w => w.week === currentWeek) || {};
  const monthRow = getMonthlyRowsFromWeeks().find(m => m.month === currentMonth) || {};

  return AREA_SERIES.map(series => {
    let value, target;
    if (series.key === 'total') {
      value  = scope === 'week' ? s.week_hours  : scope === 'month' ? s.month_hours  : s.total_hours;
      target = scope === 'week' ? s.weekly_goal : scope === 'month' ? s.month_target_hours : s.total_target_hours;
    } else {
      const data = s.by_track[series.key] || {};
      value  = scope === 'week'  ? ((weekRow.by_track  && weekRow.by_track[series.key])  || 0)
             : scope === 'month' ? ((monthRow.by_track && monthRow.by_track[series.key]) || 0)
             : data.hours || 0;
      target = scope === 'week' ? data.week_target : scope === 'month' ? data.month_target : data.total_target;
    }
    return { ...series, value: value || 0, target: target || 0, percent: target ? Math.min(100, Math.round((value / target) * 100)) : 0 };
  });
}

function getPieData() {
  const s = state.stats;
  const scope = _graphScopes.pie;
  if (!s) return [];
  const currentWeek  = s.current_week  || 1;
  const currentMonth = s.current_month || 1;
  const weekRow  = (s.weekly_breakdown || []).find(w => w.week === currentWeek) || {};
  const monthRow = getMonthlyRowsFromWeeks().find(m => m.month === currentMonth) || {};

  return AREA_SERIES.filter(s => s.key !== 'total').map(series => {
    const totalData = state.stats.by_track[series.key] || {};
    const value = scope === 'week'
      ? ((weekRow.by_track  && weekRow.by_track[series.key])  || 0)
      : scope === 'month'
        ? ((monthRow.by_track && monthRow.by_track[series.key]) || 0)
        : (totalData.hours || 0);
    return { ...series, value };
  });
}

// ── Chart renderers ────────────────────────────────────────────
function renderComparisonBarChart(containerId, data) {
  const el = document.getElementById(containerId);
  if (!el || !data.length) return;
  const maxVal = Math.max(...data.map(d => d.target || d.value), 1);
  el.innerHTML = data.map(d => {
    const height = Math.max(3, Math.round((d.value / maxVal) * 100));
    return `
      <div class="bar-col">
        <div class="bar-val">${d.value}h</div>
        <div class="bar-wrap">
          <div class="bar-fill" style="height:${height}%; background:${d.color}"></div>
        </div>
        <div class="bar-label">${d.label}</div>
      </div>`;
  }).join('');
}

function renderStackedBarChart(containerId, rows, labels) {
  const el = document.getElementById(containerId);
  if (!el) return;

  const hasData = rows.some(r => (r.hours || 0) > 0);
  if (!rows.length || !hasData) {
    el.innerHTML = '<div class="empty-state" style="padding:20px 0">No data logged yet.</div>';
    return;
  }

  const maxTotal = Math.max(...rows.map(r => r.hours || 0), 1);

  const bars = rows.map((row, i) => {
    const total = round1(row.hours || 0);
    const heightPct = total > 0 ? Math.max(3, Math.round((total / maxTotal) * 100)) : 0;
    const segs = DASHBOARD_TRACKS
      .filter(t => ((row.by_track || {})[t.key] || 0) > 0)
      .map(t => `<div style="flex:${row.by_track[t.key]};background:${t.color}"></div>`)
      .join('');
    return `<div class="sbc-col" style="height:${heightPct}%" title="${labels[i]}: ${total}h">${segs}</div>`;
  }).join('');

  const xlabels = labels.map(l => `<div class="sbc-lbl">${l}</div>`).join('');

  el.innerHTML = `
    <div class="sbc-bars">${bars}</div>
    <div class="sbc-xlabels">${xlabels}</div>
    <div class="chart-legend">
      ${DASHBOARD_TRACKS.map(t => `<span><i style="background:${t.color}"></i>${t.label}</span>`).join('')}
    </div>`;
}

function renderMultiLineChart(containerId, series, labels) {
  const el = document.getElementById(containerId);
  if (!el || !series.length || !labels.length) return;
  const n = labels.length;
  const maxVal = Math.max(...series.flatMap(s => s.values), 1);
  const xPct = i => n === 1 ? 50 : (i / (n - 1)) * 100;

  const step = Math.max(1, Math.ceil(n / 8));
  const tickIdx = [];
  for (let i = 0; i < n; i += step) tickIdx.push(i);
  if (tickIdx[tickIdx.length - 1] !== n - 1) tickIdx.push(n - 1);

  const polylines = series.map(s => {
    const pts = s.values.map((v, i) => `${xPct(i)},${100 - ((v / maxVal) * 86 + 7)}`).join(' ');
    return `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="${s.key === 'total' ? '3' : '2'}" vector-effect="non-scaling-stroke" />`;
  }).join('');

  const ticks = tickIdx.map(i => {
    const x = xPct(i);
    return `<line x1="${x}" y1="92" x2="${x}" y2="100" stroke="rgba(255,255,255,0.12)" stroke-width="0.8" vector-effect="non-scaling-stroke" />`;
  }).join('');

  const xLabels = tickIdx.map(i => {
    const pct = xPct(i);
    const style = i === 0 ? 'left:0;transform:none' : i === n - 1 ? 'right:0;left:auto;transform:none' : `left:${pct}%;transform:translateX(-50%)`;
    return `<span style="${style}">${labels[i]}</span>`;
  }).join('');

  el.innerHTML = `
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${polylines}${ticks}</svg>
    <div class="line-x-axis">${xLabels}</div>
    <div class="chart-legend">
      ${series.map(s => `<span><i style="background:${s.color}"></i>${s.label}</span>`).join('')}
    </div>
  `;
}

function renderPieChart(containerId, data) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const total = data.reduce((sum, item) => sum + (item.value || 0), 0);
  if (total <= 0) {
    el.innerHTML = '<div class="empty-state" style="padding:20px 0">No area mix yet.</div>';
    return;
  }
  let cursor = 0;
  const gradient = data.map(item => {
    const start = cursor;
    const end = cursor + ((item.value || 0) / total) * 100;
    cursor = end;
    return `${item.color} ${start}% ${end}%`;
  }).join(', ');
  el.innerHTML = `
    <div class="pie" style="background: conic-gradient(${gradient})"></div>
    <div class="pie-legend">
      ${data.map(item => `<span><i style="background:${item.color}"></i>${item.label} · ${item.value}h</span>`).join('')}
    </div>
  `;
}

// ── Journey heatmap ────────────────────────────────────────────
function renderJourneyHeatmap(elId = 'journey-heatmap') {
  const el = document.getElementById(elId);
  if (!el) return;
  const j = state.journey;
  if (!j || !j.configured) {
    el.innerHTML = '<div class="empty-state" style="padding:20px 0">Configure your journey to see the full heatmap.</div>';
    return;
  }

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const journeyStart = new Date(j.start_date + 'T00:00:00');
  const logsByDate = getLogsByDate();

  const gridStart = new Date(journeyStart);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const weeks = [];
  const cursor = new Date(gridStart);
  while (cursor <= today) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(cursor);
      date.setDate(cursor.getDate() + d);
      week.push(new Date(date));
    }
    weeks.push(week);
    cursor.setDate(cursor.getDate() + 7);
  }

  const monthMarkers = [];
  let lastMonth = -1;
  weeks.forEach((week, i) => {
    const m = week[0].getMonth();
    if (m !== lastMonth) { monthMarkers.push({ idx: i, label: MONTHS[m] }); lastMonth = m; }
  });

  const CELL_PX = 13;
  const DOW_W   = 20;

  const monthsHtml = monthMarkers.map(mm =>
    `<span style="left:${DOW_W + mm.idx * CELL_PX}px">${mm.label}</span>`
  ).join('');

  const dowHtml = ['S','M','T','W','T','F','S'].map(l => `<div class="hm-dow">${l}</div>`).join('');

  const weeksHtml = weeks.map(week => {
    const cells = week.map(date => {
      const dateStr  = localDateString(date);
      const before   = date < journeyStart;
      const future   = date > today;
      const isSunday = date.getDay() === 0;
      const dayLogs  = logsByDate[dateStr] || [];
      const hasLog   = dayLogs.length > 0;
      const hours    = hasLog ? round1(dayLogs.reduce((s, l) => s + (Number(l.hours) || 0), 0)) : 0;

      let cls, title;
      if (before) {
        cls = 'hm-pre'; title = '';
      } else if (hasLog) {
        cls   = hours >= 4 ? 'hm-logged hm-hot' : hours >= 2 ? 'hm-logged hm-warm' : 'hm-logged';
        title = `${dateStr} · ${hours}h`;
      } else if (isSunday) {
        cls = 'hm-free'; title = `${dateStr} · Sunday`;
      } else if (future) {
        cls = 'hm-future'; title = '';
      } else {
        cls = 'hm-missed'; title = `${dateStr} · missed`;
      }
      return `<div class="hm-cell ${cls}" title="${title}"></div>`;
    }).join('');
    return `<div class="hm-week">${cells}</div>`;
  }).join('');

  el.innerHTML = `
    <div class="heatmap-months">${monthsHtml}</div>
    <div class="heatmap-body">
      <div class="hm-dow-col">${dowHtml}</div>
      <div class="hm-grid">${weeksHtml}</div>
    </div>
    <div class="heatmap-legend">
      <span><i class="hm-swatch hm-logged hm-hot"></i>Logged (4h+)</span>
      <span><i class="hm-swatch hm-logged hm-warm"></i>2–4h</span>
      <span><i class="hm-swatch hm-logged"></i>&lt;2h</span>
      <span><i class="hm-swatch hm-missed"></i>Missed</span>
      <span><i class="hm-swatch hm-free"></i>Sunday</span>
    </div>
  `;
}

// ── Cumulative hours chart ─────────────────────────────────────
function renderCumulativeHoursChart(elId = 'cumulative-hours-chart') {
  const el = document.getElementById(elId);
  if (!el) return;
  const j = state.journey;
  const s = state.stats;
  if (!j || !j.configured || !s) {
    el.innerHTML = '<div class="empty-state" style="padding:20px 0">Configure your journey to see chart.</div>';
    return;
  }

  const weeklyGoal  = j.configured_weekly_hours_goal || j.weekly_hours_goal || 0;
  const currentWeek = j.current_week || 1;
  const allWeeks    = s.weekly_breakdown || [];

  if (!weeklyGoal) { el.innerHTML = '<div class="empty-state" style="padding:20px 0">No data yet.</div>'; return; }

  let cumActual = 0;
  const actualPts = [], plannedPts = [];
  for (let w = 1; w <= currentWeek; w++) {
    const row = allWeeks.find(r => r.week === w);
    cumActual = round1(cumActual + (row ? (row.hours || 0) : 0));
    actualPts.push(cumActual);
    plannedPts.push(round1(w * weeklyGoal));
  }

  const n = actualPts.length;
  if (!n) { el.innerHTML = '<div class="empty-state" style="padding:20px 0">Log study sessions to see progress.</div>'; return; }

  const maxVal = Math.max(...plannedPts, ...actualPts, 1);
  const xPct   = i => n === 1 ? 50 : (i / (n - 1)) * 100;
  const yPct   = v => 100 - ((v / maxVal) * 84 + 8);
  const toPts  = pts => pts.map((v, i) => `${xPct(i).toFixed(2)},${yPct(v).toFixed(2)}`).join(' ');

  const areaCoords = `${xPct(0).toFixed(2)},100 ${toPts(actualPts)} ${xPct(n-1).toFixed(2)},100`;

  const step = Math.max(1, Math.ceil(n / 8));
  const ticks = [];
  for (let i = 0; i < n; i += step) ticks.push(i);
  if (ticks[ticks.length - 1] !== n - 1) ticks.push(n - 1);

  const xLabels = ticks.map(i => {
    const pct = xPct(i);
    const style = i === 0 ? 'left:0;transform:none' : i === n - 1 ? 'right:0;left:auto;transform:none' : `left:${pct}%;transform:translateX(-50%)`;
    return `<span style="${style}">W${i + 1}</span>`;
  }).join('');

  const lastActual  = actualPts[n - 1];
  const lastPlanned = plannedPts[n - 1];
  const diff        = round1(lastActual - lastPlanned);
  const isAhead     = diff >= 0;

  el.innerHTML = `
    <div class="cumulative-summary">
      <span><em>Actual</em><strong style="color:var(--py)">${lastActual}h</strong></span>
      <span><em>Planned</em><strong style="color:var(--tx2)">${lastPlanned}h</strong></span>
      <span class="cum-badge ${isAhead ? 'cum-ahead' : 'cum-behind'}">${isAhead ? '▲' : '▼'} ${Math.abs(diff)}h ${isAhead ? 'ahead' : 'behind'}</span>
    </div>
    <div class="cum-chart-wrap">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="${areaCoords}" fill="var(--py)" opacity="0.07"/>
        <polyline points="${toPts(plannedPts)}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.5" stroke-dasharray="3,2" vector-effect="non-scaling-stroke"/>
        <polyline points="${toPts(actualPts)}" fill="none" stroke="var(--py)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
      </svg>
      <div class="line-x-axis">${xLabels}</div>
    </div>
    <div class="chart-legend">
      <span><i style="background:var(--py)"></i>Actual cumulative</span>
      <span><i style="background:rgba(255,255,255,0.2)"></i>Planned</span>
    </div>
  `;
}

// ── Confidence trend ───────────────────────────────────────────
function renderConfidenceTrend() {
  const el = document.getElementById('confidence-trend-chart');
  if (!el) return;

  const j = state.journey;
  if (!j || !j.configured || !j.start_date) {
    el.innerHTML = '<div class="empty-state" style="padding:20px 0">Configure your journey to see confidence trends.</div>';
    return;
  }

  const start = new Date(j.start_date + 'T00:00:00');

  const buckets = {};
  (state.logs || []).forEach(log => {
    if (!log.confidence) return;
    const d = new Date(log.date + 'T00:00:00');
    const w = Math.max(1, Math.floor((d - start) / 604800000) + 1);
    if (!buckets[w]) buckets[w] = {};
    if (!buckets[w][log.track]) buckets[w][log.track] = { sum: 0, n: 0 };
    buckets[w][log.track].sum += log.confidence;
    buckets[w][log.track].n  += 1;
  });

  const weekNums = Object.keys(buckets).map(Number).sort((a, b) => a - b);
  if (!weekNums.length) {
    el.innerHTML = '<div class="empty-state" style="padding:20px 0">Rate your confidence when logging to see trends here.</div>';
    return;
  }

  const maxW = weekNums[weekNums.length - 1];
  const allW = Array.from({ length: maxW }, (_, i) => i + 1);
  const n    = allW.length;
  const xPct = i => n === 1 ? 50 : (i / (n - 1)) * 100;
  const yPct = v => 100 - ((v / 5) * 80 + 10);

  const series = TRACK_ORDER.map(track => {
    const vals = allW.map(w => {
      const b = buckets[w] && buckets[w][track];
      return b ? round1(b.sum / b.n) : null;
    });
    return { track, label: TRACK_LABELS[track] || track, color: TRACK_COLORS[track], vals };
  }).filter(s => s.vals.some(v => v !== null));

  if (!series.length) {
    el.innerHTML = '<div class="empty-state" style="padding:20px 0">No confidence ratings found.</div>';
    return;
  }

  const paths = series.map(s => {
    let d = '';
    s.vals.forEach((v, i) => {
      if (v === null) return;
      const cmd = d === '' || s.vals[i - 1] === null ? 'M' : 'L';
      d += `${cmd}${xPct(i).toFixed(2)},${yPct(v).toFixed(2)} `;
    });
    return `<path d="${d.trim()}" fill="none" stroke="${s.color}" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  }).join('');

  const yLines = [1, 2, 3, 4, 5].map(v =>
    `<line x1="0" y1="${yPct(v).toFixed(2)}" x2="100" y2="${yPct(v).toFixed(2)}" stroke="rgba(255,255,255,0.06)" stroke-width="0.5" vector-effect="non-scaling-stroke"/>`
  ).join('');

  const step = Math.max(1, Math.ceil(n / 8));
  const ticks = [];
  for (let i = 0; i < n; i += step) ticks.push(i);
  if (ticks[ticks.length - 1] !== n - 1) ticks.push(n - 1);
  const xLabels = ticks.map(i => {
    const pct = xPct(i);
    const style = i === 0 ? 'left:0;transform:none' : i === n - 1 ? 'right:0;left:auto;transform:none' : `left:${pct}%;transform:translateX(-50%)`;
    return `<span style="${style}">W${allW[i]}</span>`;
  }).join('');

  el.innerHTML = `
    <div class="cum-chart-wrap">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${yLines}${paths}</svg>
      <div class="line-x-axis">${xLabels}</div>
    </div>
    <div class="chart-legend">
      ${series.map(s => `<span><i style="background:${s.color}"></i>${s.label}</span>`).join('')}
    </div>
    <div class="confidence-scale-hint">Scale: 1 (low confidence) → 5 (high)</div>
  `;
}

// ═══════════════════════════════════════════════════════════════
// journey.js — journey banner and pacing card
// ═══════════════════════════════════════════════════════════════


function renderJourney() {
  const j = state.journey;
  const bannerEl = document.getElementById('journey-banner');
  const setupEl  = document.getElementById('journey-setup');
  const pacingEl = document.getElementById('pacing-card');

  const rowEl = document.getElementById('pacing-remaining-row');

  if (!j || !j.configured) {
    bannerEl.style.display = 'none';
    pacingEl.style.display = 'none';
    if (rowEl) rowEl.style.display = 'none';
    setupEl.style.display  = 'flex';
    for (const t of ['python', 'ai', 'sd']) {
      const el = document.getElementById('status-' + t);
      if (el) el.className = 'track-status';
    }
    return;
  }

  setupEl.style.display  = 'none';
  bannerEl.style.display = 'block';
  pacingEl.style.display = 'block';
  if (rowEl) rowEl.style.display = 'grid';

  // Banner
  let weekStatusText = j.days_remaining_in_week === 1 ? '1 day left' : `${j.days_remaining_in_week} days left`;
  if (!j.has_started) {
    weekStatusText = j.starts_in_days === 1 ? 'Starts tomorrow' : `Starts in ${j.starts_in_days} days`;
  }
  const progressPct = Math.min(100, Math.round(((j.current_week - 1) / j.total_weeks) * 100));
  bannerEl.className = 'dashboard-journey-card';
  bannerEl.innerHTML = `
    <div class="dtc-label" style="text-align: center; color: var(--py);">Journey</div>
    <div style="flex: 1; display: flex; flex-direction: column; justify-content: center;">
      <div class="jc-center">
        <div class="jc-week-title">Week <strong>${j.current_week}</strong></div>
        <div class="jc-week-sub">of ${j.total_weeks} (${progressPct}% done)</div>
      </div>
      
      <div style="display: flex; justify-content: center; gap: 30px; margin: 10px 0;">
        <div style="text-align: center;">
          <div style="font-size: 20px; font-weight: 800; color: var(--gold); line-height: 1;">${Math.max(0, (j.target_hours || 0) - Object.values(state.stats?.by_track || {}).reduce((sum, t) => sum + (t.hours || 0), 0)).toFixed(0)}h</div>
          <div style="font-size: 9px; color: var(--tx3); text-transform: uppercase; margin-top: 4px; letter-spacing: 0.5px;">Remaining</div>
        </div>
        <div style="text-align: center;">
          <div style="font-size: 20px; font-weight: 800; color: var(--gold); line-height: 1;">${j.total_days_remaining}d</div>
          <div style="font-size: 9px; color: var(--tx3); text-transform: uppercase; margin-top: 4px; letter-spacing: 0.5px;">Remaining</div>
        </div>
      </div>

      <div class="jc-progress-wrap">
        <div class="jc-progress-track">
          <div class="jc-progress-bar" style="width: ${progressPct}%"></div>
        </div>
        <div class="jc-progress-labels">
          <span>${j.total_days_remaining}d left</span>
          <span>${fmtDateFull(j.course_end_date)}</span>
        </div>
      </div>
    </div>
    
    <div class="timer-btns">
      <button class="timer-start-btn" onclick="switchPage('settings')" style="flex:1">Edit Journey</button>
    </div>
  `;

  // Pacing card
  const s = state.stats || {};
  const trackRows = (typeof DASHBOARD_TRACKS !== 'undefined' ? DASHBOARD_TRACKS : []).map(track => {
    const data = (s.by_track && s.by_track[track.key]) || {};
    const isDsa = track.key === 'leetcode';
    const lc = s.leetcode || {};
    const value = isDsa ? (lc.this_week || 0) : round1(data.week_hours || 0);
    const target = isDsa ? (lc.weekly_goal || 0) : round1(data.week_target || 0);
    const percent = isDsa ? (lc.week_percent || 0) : (data.week_percent || 0);
    const unit = isDsa ? 'problems' : 'hours';
    const remaining = Math.max(0, round1(target - value));
    return { ...track, value, target, percent, unit, remaining };
  });

  pacingEl.innerHTML = `
    <div class="pacing-topic-header">
      <div>
        <div class="pacing-lhs-label">This Week's Pacing</div>
        <div class="pacing-topic-total">${j.hours_this_week}h / ${j.weekly_hours_goal}h total hours</div>
      </div>
      <div class="pacing-expected">${j.expected_hours_by_now}h expected by today</div>
    </div>
    <div class="pacing-topic-grid">
      ${trackRows.map(row => `
        <div class="pacing-topic-card ${row.key}" style="--track-color:${row.color}">
          <div class="pacing-topic-row">
            <span>${row.label}</span>
            <strong>${row.value} / ${row.target}</strong>
          </div>
          <div class="track-stat-bar-bg">
            <div class="track-stat-bar" style="width:${Math.min(100, row.percent)}%"></div>
          </div>
          <div class="pacing-topic-foot">${row.remaining} ${row.unit} left</div>
        </div>
      `).join('')}
    </div>
  `;

  for (const track of ['python', 'ai', 'sd']) {
    const el = document.getElementById('status-' + track);
    if (el) {
      el.className = 'track-status';
      el.textContent = '';
    }
  }
}

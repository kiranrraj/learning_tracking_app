// ═══════════════════════════════════════════════════════════════
// analytics.js — review queue, interview readiness, report card
// ═══════════════════════════════════════════════════════════════

// ── Spaced repetition review queue ────────────────────────────
function renderReviewQueue() {
  const section = document.getElementById('review-queue-section');
  const el      = document.getElementById('review-queue');
  const countEl = document.getElementById('review-queue-count');
  if (!el) return;

  const j = state.journey;
  if (!j || !j.configured) { if (section) section.style.display = 'none'; return; }

  const now   = new Date();
  const items = [];

  Object.entries(state.topicNotes).forEach(([topicId, note]) => {
    if (!note.mastery || note.mastery === 'can_explain') return;
    const threshold = note.mastery === 'draft' ? 7 : 14;
    const updatedAt = note.updated_at ? new Date(note.updated_at) : null;
    if (!updatedAt) return;
    const daysSince = Math.floor((now - updatedAt) / 86400000);
    if (daysSince < threshold) return;

    const track     = note.track;
    const week      = note.week;
    const trackData = state.curriculum[track] || {};
    const weeks     = Array.isArray(trackData) ? trackData : (trackData.weeks || []);
    const weekData  = weeks.find(w => w.week === week);
    if (!weekData) return;

    let title = topicId;
    (weekData.topics || []).forEach((t, i) => {
      const norm = typeof t === 'string' ? { id: `${track}-w${week}-t${i+1}`, title: t } : t;
      if (norm.id === topicId) title = norm.title;
    });

    items.push({ topicId, title, track, week, mastery: note.mastery, daysSince, overdue: daysSince - threshold });
  });

  items.sort((a, b) => b.overdue - a.overdue);

  if (section) section.style.display = items.length ? '' : 'none';
  if (countEl) countEl.textContent = items.length ? `${items.length} due` : '';
  if (!items.length) return;

  el.innerHTML = items.slice(0, 8).map(item => `
    <div class="review-item">
      <div class="review-item-left">
        <span class="mastery-badge mastery-${item.mastery}">${MASTERY_LABELS[item.mastery]}</span>
        <span class="review-track-tag">${TRACK_LABELS[item.track] || item.track} · Wk ${item.week}</span>
      </div>
      <div class="review-item-title">${htmlEscape(item.title)}</div>
      <div class="review-item-right">
        <span class="review-days-overdue">${item.daysSince}d ago</span>
        <button class="secondary-btn" style="font-size:10px;padding:4px 10px" onclick="goToReviewTopic('${item.track}',${item.week})">Review →</button>
      </div>
    </div>
  `).join('');
}

function goToReviewTopic(track, week) {
  switchPage('curriculum');
  switchTrack(track);
  switchMonth(Math.ceil(week / 4));
}

// ── Interview Readiness Score ──────────────────────────────────
function renderInterviewReadiness(elId = 'interview-readiness') {
  const el = document.getElementById(elId);
  if (!el) return;

  const j = state.journey;
  const s = state.stats;

  if (!j || !j.configured || !s) {
    el.innerHTML = `<div class="adv-card-header"><div class="adv-card-title">Interview Readiness</div></div>
      <div class="empty-state" style="padding:20px 0">Configure your journey to see readiness score.</div>`;
    return;
  }

  const logs       = state.logs || [];
  const topicNotes = state.topicNotes || {};
  const scores     = [];

  const totalHours  = s.total_hours || 0;
  const totalTarget = s.total_target_hours || 1;
  const hoursPct    = Math.min(100, Math.round((totalHours / totalTarget) * 100));
  scores.push({ label: 'Study Hours', score: hoursPct, color: 'var(--py)', detail: `${totalHours}h of ${totalTarget}h target` });

  const lcTotal  = (s.leetcode || {}).total || 0;
  const lcTarget = Math.max(1, (j.weekly_leetcode_goal || 7) * (j.current_week || 1));
  const lcPct    = Math.min(100, Math.round((lcTotal / lcTarget) * 100));
  scores.push({ label: 'DSA Practice', score: lcPct, color: 'var(--gold)', detail: `${lcTotal} problems solved` });

  const notesList     = Object.values(topicNotes);
  const masteredCount = notesList.filter(n => n.mastery === 'can_explain').length;
  const masteryPct    = notesList.length ? Math.min(100, Math.round((masteredCount / notesList.length) * 100)) : 0;
  scores.push({ label: 'Topic Mastery', score: masteryPct, color: 'var(--ai)', detail: `${masteredCount}/${notesList.length} topics can explain` });

  // Use log-derived pattern counts (not stored lc_patterns which has no counts)
  const dsaCounts      = typeof getDSACountsFromLogs === 'function' ? getDSACountsFromLogs() : {};
  const coveredPatterns = DSA_PATTERNS.filter(p => {
    const c = dsaCounts[p] || {};
    return (c.solved || 0) + (c.struggled || 0) + (c.revisit || 0) > 0;
  }).length;
  const totalPatterns  = DSA_PATTERNS.length;
  const patternPct     = Math.min(100, Math.round((coveredPatterns / totalPatterns) * 100));
  scores.push({ label: 'Pattern Coverage', score: patternPct, color: 'var(--sd)', detail: `${coveredPatterns}/${totalPatterns} patterns practiced` });

  const start = j.start_date ? new Date(j.start_date + 'T00:00:00') : null;
  let consistencyPct = 0;
  if (start) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const logDates = new Set(logs.map(l => l.date));
    let expected = 0, actual = 0;
    const cursor = new Date(start);
    while (cursor <= today) {
      if (cursor.getDay() !== 0) {
        expected++;
        if (logDates.has(localDateString(cursor))) actual++;
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    consistencyPct = expected ? Math.min(100, Math.round((actual / expected) * 100)) : 0;
  }
  scores.push({ label: 'Consistency', score: consistencyPct, color: 'var(--danger)', detail: `${consistencyPct}% days logged` });

  const overall        = Math.round(scores.reduce((s, x) => s + x.score, 0) / scores.length);
  const readinessLabel = overall >= 80 ? 'Interview Ready' : overall >= 60 ? 'Getting Close' : overall >= 40 ? 'In Progress' : 'Early Stage';
  const readinessColor = overall >= 80 ? 'var(--ai)' : overall >= 60 ? 'var(--py)' : overall >= 40 ? 'var(--gold)' : 'var(--tx2)';

  // Identify the weakest dimension for actionable recommendation
  const weakest = scores.slice().sort((a, b) => a.score - b.score)[0];
  const recommendations = {
    'Study Hours':      'Log more study sessions to close the hour gap.',
    'DSA Practice':     'Solve more LeetCode problems — aim for your weekly goal.',
    'Topic Mastery':    'Open the Curriculum page and advance topics from Understood → Can Explain.',
    'Pattern Coverage': 'Go to the DSA page and log problems for untouched patterns.',
    'Consistency':      'Log every study day, even short ones — consistency matters most.',
  };
  const focusHtml = weakest.score < 90 ? `
    <div class="readiness-focus">
      <span class="readiness-focus-label">Focus Area:</span>
      <strong style="color:${weakest.color}">${weakest.label} (${weakest.score}%)</strong>
      <span class="readiness-focus-tip">— ${recommendations[weakest.label] || ''}</span>
    </div>` : '';

  el.innerHTML = `
    <div class="adv-card-header"><div class="adv-card-title">Interview Readiness</div></div>
    <div class="readiness-score-wrap">
      <div class="readiness-circle" style="--score:${overall};border-color:${readinessColor}">
        <div class="readiness-num" style="color:${readinessColor}">${overall}</div>
        <div class="readiness-label-sm">${readinessLabel}</div>
      </div>
      <div class="readiness-bars">
        ${scores.map(c => `
          <div class="readiness-row">
            <span class="readiness-row-label">${c.label}</span>
            <div class="readiness-bar-bg">
              <div class="readiness-bar" style="width:${c.score}%;background:${c.color}"></div>
            </div>
            <span class="readiness-row-pct">${c.score}%</span>
          </div>
          <div class="readiness-row-detail">${c.detail}</div>
        `).join('')}
      </div>
    </div>
    ${focusHtml}
  `;
}

// ── Weekly Report Card ─────────────────────────────────────────
function renderWeeklyReportCard(elId = 'weekly-report-card') {
  const el = document.getElementById(elId);
  if (!el) return;

  const j = state.journey;
  const s = state.stats;

  if (!j || !j.configured || !s) {
    el.innerHTML = `<div class="adv-card-header"><div class="adv-card-title">This Week's Report Card</div></div>
      <div class="empty-state" style="padding:20px 0">Configure your journey to see your report card.</div>`;
    return;
  }

  const currentWeek = j.current_week || 1;
  const weekStart   = j.week_start;
  const weekEnd     = j.week_end;
  const weeklyGoal  = j.weekly_hours_goal || 0;
  const hoursThis   = s.week_hours || 0;
  const hoursPct    = weeklyGoal > 0 ? Math.min(100, Math.round((hoursThis / weeklyGoal) * 100)) : 0;

  const lc     = s.leetcode || {};
  const lcThis = lc.this_week || 0;
  const lcGoal = lc.weekly_goal || 0;
  const lcPct  = lcGoal > 0 ? Math.min(100, Math.round((lcThis / lcGoal) * 100)) : (lcThis > 0 ? 100 : 0);

  const weekLogs    = (state.logs || []).filter(l => l.date >= weekStart && l.date <= weekEnd);
  const daysWithLogs = new Set(weekLogs.map(l => l.date)).size;
  const confLogs    = weekLogs.filter(l => l.confidence);
  const avgConf     = confLogs.length ? round1(confLogs.reduce((s, l) => s + l.confidence, 0) / confLogs.length) : 0;

  const confStars = avgConf > 0
    ? Array.from({ length: 5 }, (_, i) => `<span class="${i < Math.round(avgConf) ? 'star-on' : 'star-off'}">★</span>`).join('')
    : '<span style="color:var(--tx3);font-size:11px">No ratings</span>';

  const grade      = pct => pct >= 90 ? 'A' : pct >= 75 ? 'B' : pct >= 50 ? 'C' : pct >= 25 ? 'D' : 'F';
  const gradeColor = g   => g === 'A' ? 'var(--ai)' : g === 'B' ? 'var(--py)' : g === 'C' ? 'var(--gold)' : 'var(--danger)';
  const gradeHours = grade(hoursPct);
  const gradeLC    = grade(lcPct);

  const weekReview = (state.weeklyReviews || []).find(r => r.week === currentWeek);

  el.innerHTML = `
    <div class="adv-card-header"><div class="adv-card-title">This Week's Report Card</div></div>
    <div class="report-card-week">Week ${currentWeek} · ${weekStart || ''} – ${weekEnd || ''}</div>
    <div class="report-card-grid">
      <div class="report-card-item">
        <div class="report-grade" style="color:${gradeColor(gradeHours)}">${gradeHours}</div>
        <div class="report-item-label">Study Hours</div>
        <div class="report-item-detail">${hoursThis}h / ${weeklyGoal}h</div>
        <div class="report-bar-bg"><div class="report-bar" style="width:${hoursPct}%;background:var(--py)"></div></div>
      </div>
      <div class="report-card-item">
        <div class="report-grade" style="color:${gradeColor(gradeLC)}">${gradeLC}</div>
        <div class="report-item-label">LeetCode</div>
        <div class="report-item-detail">${lcThis} / ${lcGoal || '?'} problems</div>
        <div class="report-bar-bg"><div class="report-bar" style="width:${lcPct}%;background:var(--gold)"></div></div>
      </div>
      <div class="report-card-item">
        <div class="report-grade" style="color:var(--sd)">${daysWithLogs}</div>
        <div class="report-item-label">Active Days</div>
        <div class="report-item-detail">out of 6 weekdays</div>
        <div class="report-bar-bg"><div class="report-bar" style="width:${Math.round((daysWithLogs/6)*100)}%;background:var(--sd)"></div></div>
      </div>
      <div class="report-card-item">
        <div class="report-stars">${confStars}</div>
        <div class="report-item-label">Avg Confidence</div>
        <div class="report-item-detail">${avgConf > 0 ? avgConf + ' / 5' : 'Rate sessions'}</div>
      </div>
    </div>
    ${weekReview ? `
      <div class="report-review-preview">
        <strong>Weekly Review written</strong>
        ${weekReview.went_well ? `<p>"${htmlEscape(weekReview.went_well.slice(0, 100))}${weekReview.went_well.length > 100 ? '…' : ''}"</p>` : ''}
      </div>
    ` : `
      <div class="report-no-review">
        No weekly review yet.
        <button class="secondary-btn" style="font-size:11px;padding:4px 10px;margin-left:8px" onclick="switchPage('weekly-review')">Write Review →</button>
      </div>
    `}
  `;
}

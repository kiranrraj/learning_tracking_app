// ═══════════════════════════════════════════════════════════════
// weekly-review.js — weekly reflection form and history
// ═══════════════════════════════════════════════════════════════

function initWeeklyReviewDate() {
  const dateEl = document.getElementById('wr-date');
  if (!dateEl || dateEl.value) return;
  dateEl.value = new Date().toISOString().split('T')[0];
  updateReviewWeek();
}

function updateReviewWeek() {
  const dateEl = document.getElementById('wr-date');
  const weekEl = document.getElementById('wr-week');
  if (!dateEl || !weekEl || !state.journey || !state.journey.start_date) return;
  const start = new Date(state.journey.start_date + 'T00:00:00');
  const day   = new Date(dateEl.value + 'T00:00:00');
  const diff  = Math.floor((day - start) / (1000 * 60 * 60 * 24));
  const total = state.journey.total_weeks || state.journey.duration_weeks || 36;
  const week  = Math.min(total, Math.max(1, Math.floor(diff / 7) + 1));
  weekEl.value = week;
  _loadWeekTargets(week + 1); // load next week's existing plan (if any)
}

function _loadWeekTargets(week) {
  if (!week) return;
  const plan = (state.weeklyPlans || []).find(p => p.week === week) || {};
  ['python', 'ai', 'sd', 'leetcode'].forEach(t => {
    const el = document.getElementById(`wr-${t}`);
    if (el) el.value = plan[t] || '';
  });
}

function renderWeeklyReviews() {
  initWeeklyReviewDate();
  _loadWeekTargets(parseInt(document.getElementById('wr-week')?.value) + 1);

  const el = document.getElementById('weekly-review-list');
  if (!el) return;
  const reviews = (state.weeklyReviews || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  const countEl = document.getElementById('wr-history-count');
  if (countEl) countEl.textContent = reviews.length ? `${reviews.length} review${reviews.length === 1 ? '' : 's'}` : '';
  if (!reviews.length) {
    el.innerHTML = '<div class="wr-empty-state">No reviews yet.<br>Write your first reflection on the left.</div>';
  } else {
    el.innerHTML = reviews.map(r => renderWeeklyReviewCard(r)).join('');
  }

}


function renderWeeklyReviewCard(r) {
  const sections = [
    { label: 'What went well', text: r.went_well },
    { label: 'Still unclear',  text: r.unclear   },
    { label: 'Goals next week', text: r.goals    },
  ].filter(s => s.text && s.text.trim());

  const plan = (state.weeklyPlans || []).find(p => p.week === r.week + 1);
  const hasTargets = plan && ['python', 'ai', 'sd', 'leetcode'].some(t => plan[t] > 0);
  const targetsHtml = hasTargets ? `
    <div class="wr-targets-chips">
      ${['python', 'ai', 'sd', 'leetcode'].filter(t => plan[t] > 0).map(t =>
        `<span class="wr-target-chip" style="color:${TRACK_COLORS[t]}">${TRACK_LABELS[t]} ${plan[t]}h</span>`
      ).join('')}
    </div>` : '';

  return `
    <div class="wr-card">
      <div class="wr-card-header">
        <div>
          <div class="wr-date-label">${fmtDateFull(r.date)}</div>
          ${r.week ? `<div class="wr-week-label">Week ${r.week}</div>` : ''}
        </div>
        <button class="delete-btn" onclick="deleteWeeklyReview('${r.id}')">Delete</button>
      </div>
      ${targetsHtml}
      ${sections.map(s => `
        <div class="wr-section">
          <div class="wr-section-label">${s.label}</div>
          <div class="wr-text">${htmlEscape(s.text)}</div>
        </div>
      `).join('')}
    </div>
  `;
}

async function saveWeeklyReview() {
  const date      = document.getElementById('wr-date')?.value;
  const went_well = document.getElementById('wr-went-well')?.value.trim();
  const unclear   = document.getElementById('wr-unclear')?.value.trim() || '';
  const goals     = document.getElementById('wr-goals')?.value.trim() || '';
  const week      = parseInt(document.getElementById('wr-week')?.value) || 0;

  if (!date || !went_well) {
    showSnack('Date and "What went well" are required.', 'error');
    return;
  }

  const TRACKS = ['python', 'ai', 'sd', 'leetcode'];
  const hasAnyTarget = TRACKS.some(t => parseFloat(document.getElementById(`wr-${t}`)?.value) > 0);

  try {
    await apiFetch('/weekly-reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, week, went_well, unclear, goals }),
    });

    if (week && hasAnyTarget) {
      const nextWeek = week + 1;
      const planPayload = { week: nextWeek };
      TRACKS.forEach(t => {
        planPayload[t] = parseFloat(document.getElementById(`wr-${t}`)?.value) || 0;
      });
      const saved = await apiFetch('/weekly-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planPayload),
      });
      const idx = (state.weeklyPlans || []).findIndex(p => p.week === week);
      if (idx >= 0) state.weeklyPlans[idx] = saved;
      else (state.weeklyPlans || (state.weeklyPlans = [])).push(saved);
    }

    state.weeklyReviews = await apiFetch('/weekly-reviews');
    ['wr-went-well', 'wr-unclear', 'wr-goals', 'wr-python', 'wr-ai', 'wr-sd', 'wr-leetcode'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    renderWeeklyReviews();
    showSnack('Review saved.', 'success');
  } catch (err) {
    console.error('Error saving weekly review:', err);
    showSnack(err.message || 'Could not save review.', 'error');
  }
}

async function deleteWeeklyReview(id) {
  if (!window.confirm('Delete this review?')) return;
  try {
    await apiFetch(`/weekly-reviews/${id}`, { method: 'DELETE' });
    state.weeklyReviews = (state.weeklyReviews || []).filter(r => r.id !== id);
    renderWeeklyReviews();
    showSnack('Review deleted.', 'success');
  } catch (err) {
    console.error('Error deleting weekly review:', err);
    showSnack(err.message || 'Could not delete review.', 'error');
  }
}

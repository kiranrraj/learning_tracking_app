// ═══════════════════════════════════════════════════════════════
// app.js — orchestrator: page loader, data loader, init
// ═══════════════════════════════════════════════════════════════

async function loadPages() {
  const container = document.getElementById('page-container');
  const htmls = await Promise.all(
    PAGES.map(name =>
      fetch('/static/pages/' + name + '.html', { cache: 'no-store' }).then(r => r.text())
    )
  );
  htmls.forEach(html => container.insertAdjacentHTML('beforeend', html));
}

async function loadAll() {
  clearSystemAlert();
  const [progress, stats, logs, curriculum, journey, resources, topicNotes, weeklyReviews, weeklyPlans, lcPatterns] = await Promise.all([
    apiFetch('/progress'),
    apiFetch('/stats'),
    apiFetch('/logs'),
    apiFetch('/curriculum'),
    apiFetch('/journey'),
    apiFetch('/resources'),
    apiFetch('/topic-notes'),
    apiFetch('/weekly-reviews'),
    apiFetch('/weekly-plans'),
    apiFetch('/lc-patterns'),
  ]);
  state.progress      = progress;
  state.stats         = stats;
  state.logs          = logs;
  state.curriculum    = curriculum;
  state.journey       = journey;
  state.resources     = resources;
  state.weeklyReviews = weeklyReviews || [];
  state.weeklyPlans   = weeklyPlans || [];
  state.lcPatterns    = lcPatterns || [];
  state.topicNotes    = Object.fromEntries((topicNotes || []).map(note => [note.topic_id, note]));
  if (typeof populateSettingsForm === 'function') populateSettingsForm(journey);

  populateWeeks();
  populateTopicOptions();
  renderShellLabels();
  renderAll();
}

function renderAll() {
  renderShellLabels();
  renderStats();
  renderAdvancedStats();
  renderRecentLogs();
  renderCurriculum();
  renderHistory();
  renderJourney();
  renderMonthBar();
  if (typeof renderWeeklyReviews === 'function') renderWeeklyReviews();
  renderSundayPrompt();
  renderDailyCalendar();
  renderReviewQueue();
  if (typeof renderResources === 'function') renderResources();
  renderStreakAlert();
  renderWeeklyPlanner();
  renderDailyStudyPlan();
  if (typeof renderLCPatterns === 'function') renderLCPatterns();
  if (typeof renderWeeklyHitMiss === 'function') renderWeeklyHitMiss();
  if (typeof renderPaceProjection === 'function') renderPaceProjection();
  if (typeof renderAchievements === 'function') renderAchievements();
  renderJourneyHeatmap('analytics-journey-heatmap');
  renderCumulativeHoursChart('analytics-cumulative-hours-chart');
  renderConfidenceTrend();
  renderInterviewReadiness('analytics-interview-readiness');
  renderWeeklyReportCard('analytics-weekly-report-card');
}

// ── Bootstrap ──────────────────────────────────────────────────
(async function init() {
  await loadPages();
  if (typeof initPomodoro === 'function') initPomodoro();
  if (typeof initSidebarQuote === 'function') initSidebarQuote();
  document.getElementById('f-date').value = new Date().toISOString().split('T')[0];
  initSettingsListeners();
  document.getElementById('f-track').addEventListener('change', () => {
    populateTopicOptions();
    if (typeof toggleLcProblemsSection === 'function') toggleLcProblemsSection();
  });
  document.getElementById('f-date').addEventListener('change', updateLogWeekFromDate);
  document.getElementById('f-week').addEventListener('change', populateTopicOptions);
  loadAll().catch(err => {
    console.error('Failed to load data:', err);
    const message = err && err.message
      ? err.message
      : 'The app is running, but data cannot be loaded right now.';
    showSystemAlert(message);
    showSnack(message, 'error');
  });
})();

// ═══════════════════════════════════════════════════════════════
// ui.js — shared UI helpers: snackbar, alerts, shell labels
// ═══════════════════════════════════════════════════════════════

function showSnack(message, type = 'info') {
  const el = document.getElementById('snackbar');
  if (!el) return;
  el.textContent = message;
  el.className = `snackbar ${type} show`;
  clearTimeout(showSnack._timer);
  showSnack._timer = setTimeout(() => {
    el.className = `snackbar ${type}`;
  }, 2800);
}

function showSystemAlert(message) {
  const container = document.getElementById('page-container');
  if (!container) return;
  clearSystemAlert();
  const alert = document.createElement('div');
  alert.id = 'system-alert';
  alert.className = 'system-alert';
  const title = document.createElement('strong');
  title.textContent = 'Database unavailable';
  const body = document.createElement('span');
  body.textContent = message;
  alert.append(title, body);
  container.prepend(alert);
}

function clearSystemAlert() {
  document.getElementById('system-alert')?.remove();
}

function renderShellLabels() {
  // Left intentionally blank as week info was moved to dashboard cards.
}

function renderSundayPrompt() {
  const el = document.getElementById('sunday-review-prompt');
  if (!el) return;
  const j = state.journey;
  const isSunday = new Date().getDay() === 0;
  if (isSunday && j && j.configured) {
    const alreadyReviewed = (state.weeklyReviews || []).some(r => {
      const d = new Date(r.date + 'T00:00:00');
      const today = new Date(); today.setHours(0, 0, 0, 0);
      return d.getTime() === today.getTime();
    });
    el.style.display = alreadyReviewed ? 'none' : 'flex';
  } else {
    el.style.display = 'none';
  }
}

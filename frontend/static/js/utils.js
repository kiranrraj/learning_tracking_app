// ═══════════════════════════════════════════════════════════════
// utils.js — shared utilities (loaded after state.js)
// ═══════════════════════════════════════════════════════════════

function htmlEscape(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

// Clamp value/target to a percentage, capped at `cap` (default 100)
function pct(value, target, cap = 100) {
  if (!target || target <= 0) return value > 0 ? cap : 0;
  return Math.min(cap, Math.round((value / target) * 100));
}

// Shared empty-state HTML for lists and charts
function emptyState(msg, style = '') {
  const s = style ? ` style="${style}"` : '';
  return `<div class="empty-state"${s}>${msg}</div>`;
}

// Format ISO date "YYYY-MM-DD" → "Jan 5" (no year)
function fmtDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

// Format ISO date "YYYY-MM-DD" → "Jan 5, 2026"
function fmtDateFull(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

// Convert a date string to its journey week number.
// Falls back to current_week (or 1) when journey is not yet configured.
function weekForDate(dateStr) {
  if (!dateStr || !state.journey || !state.journey.start_date) {
    return (state.journey && state.journey.current_week) || 1;
  }
  const start    = new Date(state.journey.start_date + 'T00:00:00');
  const day      = new Date(dateStr + 'T00:00:00');
  const diff     = Math.floor((day - start) / (1000 * 60 * 60 * 24));
  const duration = state.journey.total_weeks || state.journey.duration_weeks || 36;
  return Math.min(duration, Math.max(1, Math.floor(diff / 7) + 1));
}

function localDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getLogsByDate() {
  const map = {};
  (state.logs || []).forEach(log => {
    if (!map[log.date]) map[log.date] = [];
    map[log.date].push(log);
  });
  return map;
}

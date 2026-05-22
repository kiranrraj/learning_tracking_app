// ═══════════════════════════════════════════════════════════════
// calendar.js — daily calendar, streak display, day log panel
// ═══════════════════════════════════════════════════════════════

let _calYear  = new Date().getFullYear();
let _calMonth = new Date().getMonth();

function calNavPrev() {
  _calMonth--;
  if (_calMonth < 0) { _calMonth = 11; _calYear--; }
  renderDailyCalendar();
}

function calNavNext() {
  const now = new Date();
  if (_calYear === now.getFullYear() && _calMonth >= now.getMonth()) return;
  _calMonth++;
  if (_calMonth > 11) { _calMonth = 0; _calYear++; }
  renderDailyCalendar();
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

function calcStreak() {
  const logsByDate   = getLogsByDate();
  const journeyStart = state.journey && state.journey.start_date
    ? new Date(state.journey.start_date + 'T00:00:00') : null;
  if (!journeyStart) return { current: 0, best: 0 };

  const now = new Date(); now.setHours(0, 0, 0, 0);

  let current = 0;
  const cur = new Date(now);
  while (cur >= journeyStart) {
    const isFreeze = isStreakFreezeDay(cur);
    const isRequired = isRequiredStudyDay(cur);
    const hasLog = logsByDate[localDateString(cur)]?.length > 0;
    
    if (hasLog) {
      current++;
      cur.setDate(cur.getDate() - 1);
    } else {
      if (localDateString(cur) === localDateString(now)) {
        // Today has no log yet, which is allowed without breaking
        cur.setDate(cur.getDate() - 1);
      } else if (isFreeze || !isRequired) {
        // Skip non-study/freeze days
        cur.setDate(cur.getDate() - 1);
      } else {
        break; // Break the streak
      }
    }
  }

  let best = 0, run = 0;
  const c2 = new Date(journeyStart);
  while (c2 <= now) {
    const isFreeze = isStreakFreezeDay(c2);
    const isRequired = isRequiredStudyDay(c2);
    const hasLog = logsByDate[localDateString(c2)]?.length > 0;
    
    if (hasLog) {
      run++;
      best = Math.max(best, run);
    } else {
      if (isFreeze || !isRequired) {
        // Skip non-study/freeze days without resetting
      } else {
        run = 0;
      }
    }
    c2.setDate(c2.getDate() + 1);
  }

  return { current, best };
}

function renderDailyCalendar() {
  const el         = document.getElementById('daily-calendar');
  const title      = document.getElementById('daily-calendar-title');
  const statsEl    = document.getElementById('calendar-stats');
  const streakEl   = document.getElementById('cal-streak');
  const nextBtn    = document.getElementById('cal-nav-next');
  if (!el) return;

  const now = new Date(); now.setHours(0, 0, 0, 0);
  const isCurrentMonth = _calYear === now.getFullYear() && _calMonth === now.getMonth();
  if (nextBtn) nextBtn.disabled = isCurrentMonth;

  const displayDate = new Date(_calYear, _calMonth, 1);
  if (title) title.textContent = displayDate.toLocaleString(undefined, { month: 'long', year: 'numeric' });

  const journeyStart = state.journey && state.journey.start_date
    ? new Date(state.journey.start_date + 'T00:00:00') : null;

  const logsByDate  = getLogsByDate();
  const daysInMonth = new Date(_calYear, _calMonth + 1, 0).getDate();
  const blanks      = displayDate.getDay();
  const monthPrefix = `${_calYear}-${String(_calMonth + 1).padStart(2, '0')}`;

  if (streakEl) {
    const { current, best } = calcStreak();
    if (current > 0 || best > 0) {
      streakEl.innerHTML = `
        <div class="cal-streak-tiles">
          <div class="cal-streak-tile" style="border-color:color-mix(in srgb,var(--gold) 30%,var(--b1))">
            <span class="cal-streak-val" style="color:var(--gold)">${current}</span>
            <span class="cal-streak-label">day streak</span>
          </div>
          <div class="cal-streak-tile">
            <span class="cal-streak-val" style="color:var(--tx2)">${best}</span>
            <span class="cal-streak-label">personal best</span>
          </div>
        </div>`;
    } else {
      streakEl.innerHTML = '';
    }
  }

  const weeks = [];
  let week = Array.from({ length: blanks }, () => ({ blank: true }));

  let loggedDays = 0, missedDays = 0;
  let bestDayHours = 0, bestDayStr = '';
  const trackHours = { python: 0, ai: 0, sd: 0, leetcode: 0 };

  for (let day = 1; day <= daysInMonth; day++) {
    const date      = new Date(_calYear, _calMonth, day);
    const dateStr   = localDateString(date);
    const isToday   = isCurrentMonth && dateStr === localDateString(now);
    const isFuture  = date > now;
    const isRequired = isRequiredStudyDay(date);
    const isFreeze = isStreakFreezeDay(date);
    const isFree = !isRequired || isFreeze;
    const beforeStart = journeyStart && date < journeyStart;
    const dayLogs   = logsByDate[dateStr] || [];
    const totalHours = round1(dayLogs.reduce((s, l) => s + (Number(l.hours) || 0), 0));
    const hasLog    = dayLogs.length > 0;

    const afterStart = !journeyStart || date >= journeyStart;
    if (!isFree && afterStart && !isFuture) {
      if (hasLog) {
        loggedDays++;
        if (totalHours > bestDayHours) { bestDayHours = totalHours; bestDayStr = dateStr; }
        dayLogs.forEach(l => {
          if (Object.hasOwn(trackHours, l.track))
            trackHours[l.track] = round1(trackHours[l.track] + (Number(l.hours) || 0));
        });
      } else if (!isToday) {
        missedDays++;
      }
    }

    let cls = 'neutral', label = '';
    if (!journeyStart)    { cls = 'neutral'; }
    else if (beforeStart) { cls = 'neutral'; label = 'Before start'; }
    else if (hasLog) {
      cls   = totalHours >= 4 ? 'logged logged-hot' : totalHours >= 2 ? 'logged logged-warm' : 'logged';
      label = `Logged · ${totalHours}h`;
    }
    else if (isFuture)    { cls = 'neutral'; label = 'Future'; }
    else if (isFreeze)    { cls = 'free';    label = 'Streak Freeze'; }
    else if (isFree)      { cls = 'free';    label = 'Free Day'; }
    else if (isToday)     { cls = 'neutral'; label = 'Today'; }
    else                  { cls = 'missed';  label = 'Missed'; }

    const clickable = !!(journeyStart && !beforeStart);
    const tracksToday = TRACK_ORDER.filter(t => dayLogs.some(l => l.track === t));
    const dotsHtml = tracksToday.length
      ? `<div class="cal-dots">${tracksToday.map(t => `<i class="cal-dot" style="background:${TRACK_COLORS[t]}"></i>`).join('')}</div>`
      : '';

    week.push({ blank: false, day, dateStr, cls, label, isToday, totalHours, clickable, dotsHtml });
    if (week.length === 7) { weeks.push(week); week = []; }
  }
  if (week.length) {
    while (week.length < 7) week.push({ blank: true });
    weeks.push(week);
  }

  let html = `<div class="calendar-dow-row">
    ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => `<div class="calendar-dow">${d}</div>`).join('')}
    <div class="calendar-dow cal-wk-hdr">Wk</div>
  </div>`;

  weeks.forEach(wk => {
    const wkHours = round1(wk.filter(c => !c.blank).reduce((s, c) => s + (c.totalHours || 0), 0));
    html += '<div class="calendar-week-row">';
    wk.forEach(cell => {
      if (cell.blank) {
        html += '<div class="calendar-empty"></div>';
      } else {
        html += `<button class="calendar-day ${cell.cls}${cell.isToday ? ' today' : ''}" type="button"
          title="${cell.label}"
          ${cell.clickable ? `onclick="openCalendarDay('${cell.dateStr}')"` : 'disabled'}>
          <span>${cell.day}</span>
          ${cell.totalHours ? `<small>${cell.totalHours}h</small>` : ''}
          ${cell.dotsHtml}
        </button>`;
      }
    });
    html += `<div class="cal-week-total">${wkHours > 0 ? wkHours + 'h' : ''}</div>`;
    html += '</div>';
  });
  el.innerHTML = html;

  if (statsEl) {
    const total = loggedDays + missedDays;
    const pct   = total > 0 ? Math.round((loggedDays / total) * 100) : 0;
    const totalHrs = round1(Object.values(trackHours).reduce((s, h) => s + h, 0));
    const avgHrs = loggedDays > 0 ? round1(totalHrs / loggedDays) : 0;

    const topTrack = TRACK_ORDER
      .filter(t => trackHours[t] > 0)
      .sort((a, b) => trackHours[b] - trackHours[a])[0];

    const bestDayLabel = bestDayStr
      ? `${MONTHS[parseInt(bestDayStr.split('-')[1]) - 1]} ${parseInt(bestDayStr.split('-')[2])}`
      : '';

    statsEl.innerHTML = `<div class="cal-streak-tiles" style="flex-wrap:wrap">
      <div class="cal-streak-tile">
        <span class="cal-streak-val">${totalHrs}h</span>
        <span class="cal-streak-label">logged</span>
      </div>
      <div class="cal-streak-tile">
        <span class="cal-streak-val">${loggedDays}</span>
        <span class="cal-streak-label">active days</span>
      </div>
      <div class="cal-streak-tile">
        <span class="cal-streak-val" style="color:var(--danger)">${missedDays}</span>
        <span class="cal-streak-label">missed</span>
      </div>
      <div class="cal-streak-tile">
        <span class="cal-streak-val" style="color:var(--ai)">${pct}%</span>
        <span class="cal-streak-label">consistent</span>
      </div>
      ${avgHrs > 0 ? `
      <div class="cal-streak-tile">
        <span class="cal-streak-val">${avgHrs}h</span>
        <span class="cal-streak-label">avg / day</span>
      </div>` : ''}
      ${bestDayLabel ? `
      <div class="cal-streak-tile">
        <span class="cal-streak-val" style="font-size:20px">${bestDayHours}h</span>
        <span class="cal-streak-label">best · ${bestDayLabel}</span>
      </div>` : ''}
      ${topTrack ? `
      <div class="cal-streak-tile">
        <span class="cal-streak-val" style="color:${TRACK_COLORS[topTrack]};font-size:20px">${TRACK_LABELS[topTrack]}</span>
        <span class="cal-streak-label">top track</span>
      </div>` : ''}
    </div>`;
  }
}

function openCalendarDay(dateStr) {
  const logs = getLogsByDate()[dateStr] || [];
  if (!logs.length) { renderEmptyDayPanel(dateStr); return; }
  renderDayLogPanel(dateStr, logs);
}

function renderEmptyDayPanel(dateStr) {
  const el = document.getElementById('day-log-panel');
  if (!el) return;
  const date = new Date(dateStr + 'T00:00:00');
  const isRequired = isRequiredStudyDay(date);
  const isFreeze = isStreakFreezeDay(date);
  const isFree = !isRequired || isFreeze;
  const isFuture = date > new Date(new Date().toDateString());
  const dow = date.toLocaleDateString('en-US', { weekday: 'long' });
  const fullDate = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  let icon = '◎', msg = 'No log for this day.';
  if (isFuture) { icon = '◷'; msg = 'Future day — nothing logged yet.'; }
  else if (isFreeze) { icon = '🛡️'; msg = 'Streak Freeze active. Rest easy!'; }
  else if (isFree) { icon = '◉'; msg = 'Free day. No log required.'; }

  const canAdd = !isFuture && !isFree;
  el.innerHTML = `
    <header class="dpl-header">
      <div>
        <div class="dpl-dayofweek">${dow}</div>
        <h2 class="dpl-date">${fullDate}</h2>
      </div>
      ${canAdd ? `<button class="secondary-btn" type="button" onclick="openCalendarDayForAdd('${dateStr}')">+ Add Log</button>` : ''}
    </header>
    <div class="dpl-empty" role="status">
      <div class="dpl-empty-icon" aria-hidden="true">${icon}</div>
      <div class="dpl-empty-msg">${msg}</div>
      ${canAdd ? `<button class="submit-btn" type="button" style="margin-top:4px" onclick="openCalendarDayForAdd('${dateStr}')">Log this day →</button>` : ''}
    </div>
  `;
}


function renderDayLogPanel(dateStr, logs) {
  const el = document.getElementById('day-log-panel');
  if (!el) return;

  const total = round1(logs.reduce((sum, log) => sum + (Number(log.hours) || 0), 0));
  const byTrack = {};
  logs.forEach(log => {
    byTrack[log.track] = round1((byTrack[log.track] || 0) + (Number(log.hours) || 0));
  });

  const date = new Date(dateStr + 'T00:00:00');
  const dow = date.toLocaleDateString('en-US', { weekday: 'long' });
  const fullDate = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const trackBarSegs = TRACK_ORDER
    .filter(t => byTrack[t])
    .map(t => {
      const pct = total > 0 ? ((byTrack[t] / total) * 100).toFixed(1) : 0;
      return `<div class="dpl-track-seg" style="width:${pct}%;background:${TRACK_COLORS[t]}" title="${TRACK_LABELS[t]}: ${byTrack[t]}h"></div>`;
    }).join('');

  const trackChips = TRACK_ORDER
    .filter(t => byTrack[t])
    .map(t => `<span class="dpl-track-chip ${t}">${TRACK_LABELS[t]} · ${byTrack[t]}h</span>`)
    .join('');

  const LC_ST_ICON = { solved: '✓', struggled: '~', revisit: '↩' };

  const logCards = logs.map(log => {
    const trackClass = log.track || '';
    const trackLabel = TRACK_LABELS[log.track] || log.track;

    let starsHtml = '';
    const conf = Number(log.confidence);
    if (conf > 0) {
      const starRow = Array.from({ length: 5 }, (_, k) =>
        `<span class="${k < conf ? 'dpl-star-filled' : 'dpl-star-empty'}">${k < conf ? '★' : '☆'}</span>`
      ).join('');
      starsHtml = `<div class="dpl-section"><div class="dpl-section-label">Confidence</div><div class="dpl-stars">${starRow}</div></div>`;
    }

    let lcHtml = '';
    if (log.lc_problems && log.lc_problems.length) {
      const items = log.lc_problems.map(p => {
        const diff = (p.difficulty || '').toLowerCase();
        const icon = LC_ST_ICON[p.status] || '○';
        return `<li class="dpl-lc-item">
          <span class="dpl-lc-status">${icon}</span>
          ${diff ? `<span class="dpl-lc-difficulty ${diff}">${diff}</span>` : ''}
          <span>${htmlEscape(p.name || '')}</span>
        </li>`;
      }).join('');
      lcHtml = `<div class="dpl-section"><div class="dpl-section-label">LeetCode</div><ul class="dpl-lc-list">${items}</ul></div>`;
    }

    return `<article class="dpl-log-card ${trackClass}">
      <div class="dpl-log-header">
        <span class="dpl-track-badge ${trackClass}">${trackLabel}</span>
        <span class="dpl-hours-badge">${log.hours}h</span>
      </div>
      <h3 class="dpl-topic">${htmlEscape(log.topic)}</h3>
      ${log.learned    ? `<div class="dpl-section"><div class="dpl-section-label">Learned</div><p class="dpl-section-text">${htmlEscape(log.learned)}</p></div>` : ''}
      ${log.challenges ? `<div class="dpl-section"><div class="dpl-section-label">Challenges</div><p class="dpl-section-text">${htmlEscape(log.challenges)}</p></div>` : ''}
      ${starsHtml}
      ${lcHtml}
    </article>`;
  }).join('');

  el.innerHTML = `
    <header class="dpl-header">
      <div>
        <div class="dpl-dayofweek">${dow}</div>
        <h2 class="dpl-date">${fullDate}</h2>
      </div>
      <button class="secondary-btn" type="button" onclick="openCalendarDayForAdd('${dateStr}')">+ Add Log</button>
    </header>
    <div class="dpl-summary">
      <div class="dpl-total-hours">${total}h</div>
      <div class="dpl-total-label">logged today</div>
      <div class="dpl-track-bar">${trackBarSegs}</div>
      <div class="dpl-track-chips">${trackChips}</div>
    </div>
    <div class="dpl-logs" role="list">
      ${logCards}
    </div>
  `;
}

function openCalendarDayForAdd(dateStr) {
  switchPage('addlog');
  resetLogForm();
  document.getElementById('f-date').value = dateStr;
  const week = weekForDate(dateStr);
  if (week) document.getElementById('f-week').value = week;
}

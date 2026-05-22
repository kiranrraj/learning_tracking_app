// curriculum.js — track/month switching and note-first topics

let _currTrack = "python";
let _currMonth = 1;
let _openTopics = {};

const MASTERY_LEVELS = ["draft", "understood", "can_explain"];
const MASTERY_LABELS = {
  draft: "Draft",
  understood: "Understood",
  can_explain: "Can Explain",
};
const MASTERY_NEXT = {
  "": "draft",
  draft: "understood",
  understood: "can_explain",
  can_explain: "",
};

const BEHAVIORAL_COACH_TIPS = {
  'Conflict Resolution': "Highlight active listening, explaining trade-offs neutrally, compromise, and a positive team/architectural outcome.",
  'Technical Disagreement': "Highlight active listening, explaining trade-offs neutrally, compromise, and a positive team/architectural outcome.",
  'Technical Failure': "Own the mistake. Emphasize fast recovery, post-mortem, and preventive systems/processes installed.",
  'Technical Leadership': "Focus on scope, technical leadership, delegation, coordinating with stakeholders, and business metrics.",
  'Leading a Project Slice': "Focus on scope, technical leadership, delegation, coordinating with stakeholders, and business metrics.",
  'Managing Ambiguity': "Explain how you gathered requirements, made safe assumptions, and built a flexible architecture.",
  'Working with Ambiguity': "Explain how you gathered requirements, made safe assumptions, and built a flexible architecture.",
};

function parseStarStory(noteText) {
  const sections = { situation: '', task: '', action: '', result: '', rubrics: { min3: false, iCount: false, metrics: false, clear: false } };
  if (!noteText) return sections;
  const sitMatch = noteText.match(/### Situation\n([\s\S]*?)(?=### Task|$)/i);
  const taskMatch = noteText.match(/### Task\n([\s\S]*?)(?=### Action|$)/i);
  const actMatch = noteText.match(/### Action\n([\s\S]*?)(?=### Result|$)/i);
  const resMatch = noteText.match(/### Result\n([\s\S]*?)(?=<!--|$)/i);
  const rubMatch = noteText.match(/<!-- rubrics: min3=(\w+), iCount=(\w+), metrics=(\w+), clear=(\w+) -->/i);
  if (sitMatch) sections.situation = sitMatch[1].trim();
  if (taskMatch) sections.task = taskMatch[1].trim();
  if (actMatch) sections.action = actMatch[1].trim();
  if (resMatch) sections.result = resMatch[1].trim();
  if (rubMatch) {
    sections.rubrics.min3 = rubMatch[1] === 'true';
    sections.rubrics.iCount = rubMatch[2] === 'true';
    sections.rubrics.metrics = rubMatch[3] === 'true';
    sections.rubrics.clear = rubMatch[4] === 'true';
  }
  if (!sitMatch && !taskMatch && !actMatch && !resMatch && noteText.trim()) {
    sections.situation = noteText.trim();
  }
  return sections;
}

function buildStarStoryText(topicId) {
  const sit = document.getElementById(`star-situation-${topicId}`)?.value?.trim() || '';
  const task = document.getElementById(`star-task-${topicId}`)?.value?.trim() || '';
  const act = document.getElementById(`star-action-${topicId}`)?.value?.trim() || '';
  const res = document.getElementById(`star-result-${topicId}`)?.value?.trim() || '';
  const min3 = document.getElementById(`rubric-3min-${topicId}`)?.checked || false;
  const iCount = document.getElementById(`rubric-i-${topicId}`)?.checked || false;
  const metrics = document.getElementById(`rubric-metrics-${topicId}`)?.checked || false;
  const clear = document.getElementById(`rubric-clear-${topicId}`)?.checked || false;
  if (!sit && !task && !act && !res) return '';
  return `### Situation\n${sit}\n\n### Task\n${task}\n\n### Action\n${act}\n\n### Result\n${res}\n\n<!-- rubrics: min3=${min3}, iCount=${iCount}, metrics=${metrics}, clear=${clear} -->`;
}


async function setTopicFlag(topicId, track, week, flagged) {
  try {
    const saved = await apiFetch(
      `/topic-notes/${encodeURIComponent(topicId)}/flag`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flagged }),
      },
    );
    state.topicNotes[topicId] = {
      ...(state.topicNotes[topicId] || {}),
      ...saved,
    };
    renderCurriculum();
    renderFlaggedTopics();
    showSnack(
      flagged ? "Added to revision list." : "Removed from revision list.",
      "success",
    );
  } catch (err) {
    console.error("Error updating flag:", err);
    showSnack(err.message || "Could not update flag.", "error");
  }
}

function renderFlaggedTopics() {
  const section = document.getElementById("flagged-topics-section");
  const listEl = document.getElementById("flagged-topics-list");
  const countEl = document.getElementById("flagged-count");
  if (!listEl) return;

  const flagged = Object.entries(state.topicNotes)
    .filter(([, note]) => note.flagged)
    .map(([topicId, note]) => {
      const trackData = state.curriculum[note.track] || {};
      const weeks = Array.isArray(trackData)
        ? trackData
        : trackData.weeks || [];
      const weekData = weeks.find((w) => w.week === note.week);
      let title = topicId;
      if (weekData) {
        (weekData.topics || []).forEach((t, i) => {
          const norm =
            typeof t === "string"
              ? { id: `${note.track}-w${note.week}-t${i + 1}`, title: t }
              : t;
          if (norm.id === topicId) title = norm.title;
        });
      }
      return {
        topicId,
        title,
        track: note.track,
        week: note.week,
        mastery: note.mastery,
      };
    });

  if (section) section.style.display = flagged.length ? "" : "none";
  if (countEl)
    countEl.textContent = flagged.length ? `${flagged.length} flagged` : "";
  if (!flagged.length) return;

  listEl.innerHTML = flagged
    .map(
      (item) => `
    <div class="flagged-item">
      <div class="flagged-item-left">
        ${item.mastery ? `<span class="mastery-badge mastery-${item.mastery}">${MASTERY_LABELS[item.mastery]}</span>` : ""}
        <span class="review-track-tag">${TRACK_LABELS[item.track] || item.track} · Wk ${item.week}</span>
      </div>
      <span class="flagged-item-title">${htmlEscape(item.title)}</span>
      <div class="flagged-item-right">
        <button class="secondary-btn" style="font-size:10px;padding:4px 10px" onclick="goToReviewTopic('${item.track}',${item.week})">Go →</button>
        <button class="secondary-btn" style="font-size:10px;padding:4px 10px" onclick="setTopicFlag('${item.topicId}','${item.track}',${item.week},false)">Remove</button>
      </div>
    </div>
  `,
    )
    .join("");
}

async function setTopicMastery(topicId, track, week, mastery) {
  try {
    const saved = await apiFetch(
      `/topic-notes/${encodeURIComponent(topicId)}/mastery`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mastery }),
      },
    );
    state.topicNotes[topicId] = {
      ...(state.topicNotes[topicId] || {}),
      ...saved,
    };
    renderCurriculum();
    showSnack(
      mastery ? `Marked as ${MASTERY_LABELS[mastery]}.` : "Mastery cleared.",
      "success",
    );
  } catch (err) {
    console.error("Error updating mastery:", err);
    showSnack(err.message || "Could not update mastery.", "error");
  }
}

function renderCurriculumTabs() {
  const bar = document.getElementById("curriculum-tab-bar");
  if (!bar || !state.curriculum) return;

  const tracks = Object.keys(state.curriculum).filter((k) => {
    const d = state.curriculum[k];
    return (Array.isArray(d) ? d : (d && d.weeks) || []).length > 0;
  });

  if (!tracks.length) {
    bar.innerHTML = "";
    return;
  }
  if (!tracks.includes(_currTrack)) _currTrack = tracks[0];

  bar.innerHTML = tracks
    .map(t => {
      const trackData = state.curriculum[t] || {};
      const weeks = Array.isArray(trackData) ? trackData : (trackData.weeks || []);
      let totalTopics = 0, completedTopics = 0;
      weeks.forEach(wk => {
        (wk.topics || []).forEach((tp, i) => {
          const norm = typeof tp === 'string'
            ? { id: `${t}-w${wk.week}-t${i+1}` } : tp;
          totalTopics++;
          if (state.topicNotes[norm.id]?.mastery === 'can_explain') completedTopics++;
        });
      });
      const isComplete = totalTopics > 0 && completedTopics === totalTopics;
      const badge = isComplete ? ' <span class="track-complete-badge" title="All topics mastered">✓</span>' : '';
      return `<button class="tab-btn ${_currTrack === t ? `active-${t}` : ''}" id="ct-${t}" onclick="switchTrack('${t}')">${TRACK_LABELS[t] || t}${badge}</button>`;
    })
    .join('');
}

function switchTrack(track) {
  _currTrack = track;
  renderCurriculumTabs();
  renderCurriculum();
}

function switchMonth(month) {
  _currMonth = month;
  renderMonthBar();
  renderCurriculum();
}

function renderMonthBar() {
  const bar = document.getElementById("month-bar");
  if (!bar || !state.journey || !state.journey.configured) return;

  const totalWeeks = state.journey.total_weeks;
  const totalMonths = Math.ceil(totalWeeks / 4);
  let html = "";
  for (let m = 1; m <= totalMonths; m++) {
    const startWk = (m - 1) * 4 + 1;
    const endWk = Math.min(m * 4, totalWeeks);
    html += `<button class="month-btn ${_currMonth === m ? "active" : ""}" onclick="switchMonth(${m})">Month ${m} (Wk ${startWk}-${endWk})</button>`;
  }
  bar.innerHTML = html;
}

function normalizeTopic(topic, track, week, idx) {
  if (typeof topic === "string") {
    return {
      id: `${track}-w${week}-t${idx + 1}`,
      title: topic,
      description: topic,
      suggested_hours: 0,
    };
  }
  return topic;
}

function exportAllNotes() {
  const notes = Object.values(state.topicNotes).filter(
    (n) => n.note || n.mastery || n.flagged,
  );
  if (!notes.length) {
    showSnack("No notes to export yet.", "error");
    return;
  }

  let md = `# LearnTrack — Topic Notes\n\nExported: ${new Date().toLocaleDateString()}\n\n`;
  const byTrack = {};
  notes.forEach((note) => {
    if (!byTrack[note.track]) byTrack[note.track] = [];
    byTrack[note.track].push(note);
  });

  Object.entries(byTrack).forEach(([track, trackNotes]) => {
    md += `## ${TRACK_LABELS[track] || track}\n\n`;
    trackNotes
      .sort((a, b) => a.week - b.week)
      .forEach((note) => {
        const trackData = state.curriculum[note.track] || {};
        const weeks = Array.isArray(trackData)
          ? trackData
          : trackData.weeks || [];
        const weekData = weeks.find((w) => w.week === note.week);
        let title = note.topic_id;
        if (weekData) {
          (weekData.topics || []).forEach((t, i) => {
            const norm =
              typeof t === "string"
                ? { id: `${note.track}-w${note.week}-t${i + 1}`, title: t }
                : t;
            if (norm.id === note.topic_id) title = norm.title;
          });
        }
        md += `### Week ${note.week} — ${title}\n`;
        if (note.mastery)
          md += `**Mastery:** ${MASTERY_LABELS[note.mastery] || note.mastery}\n`;
        if (note.flagged) md += `**Flagged for revision**\n`;
        if (note.note) md += `\n${note.note}\n`;
        md += "\n";
      });
  });

  const blob = new Blob([md], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `learntrack-notes-${new Date().toISOString().split("T")[0]}.md`;
  a.click();
  URL.revokeObjectURL(url);
  showSnack("Notes exported!", "success");
}


function getWeeksForCurrentView() {
  const trackData = state.curriculum[_currTrack] || {};
  const data = Array.isArray(trackData) ? trackData : trackData.weeks || [];
  const totalWeeks = state.journey ? state.journey.total_weeks : 36;
  const startWk = (_currMonth - 1) * 4 + 1;
  const endWk = _currMonth * 4;
  return data.filter(
    (w) => w.week >= startWk && w.week <= endWk && w.week <= totalWeeks,
  );
}

function renderCurriculum() {
  renderFlaggedTopics();
  renderCurriculumTabs();
  const grid = document.getElementById("week-cards");
  if (!grid) return;

  if (!state.journey || !state.journey.configured) {
    grid.innerHTML = `
      <div class="curriculum-setup-card">
        <div class="curriculum-setup-icon">◉</div>
        <div class="curriculum-setup-text">
          <strong>Journey not configured</strong>
          Curriculum weeks are tied to your start date and duration. Configure your journey in Settings to unlock the full curriculum.
        </div>
        <button class="secondary-btn curriculum-setup-btn" onclick="switchPage('settings')">Go to Settings →</button>
      </div>`;
    return;
  }

  if (!state.curriculum) return;

  const trackData = state.curriculum[_currTrack] || {};
  const displayWeeks = getWeeksForCurrentView();
  if (displayWeeks.length === 0) {
    grid.innerHTML =
      '<div class="empty-state">No curriculum data for this period.</div>';
    return;
  }

  grid.innerHTML = displayWeeks.map((w) => renderWeekCard(w)).join("");
}

function renderWeekCard(w) {
  const topics = (w.topics || []).map((topic, idx) =>
    normalizeTopic(topic, _currTrack, w.week, idx),
  );
  const weekKey = `${_currTrack}-${w.week}`;
  if (!_openTopics[weekKey] && topics[0]) _openTopics[weekKey] = topics[0].id;
  const activeTopicId =
    _openTopics[weekKey] || (topics[0] && topics[0].id) || "";
  const activeTopic = topics.find((t) => t.id === activeTopicId) || topics[0];
  const notesCount = topics.filter((t) =>
    (state.topicNotes[t.id]?.note || "").trim(),
  ).length;
  const masteryCounts = {
    draft: topics.filter((t) => state.topicNotes[t.id]?.mastery === "draft")
      .length,
    understood: topics.filter(
      (t) => state.topicNotes[t.id]?.mastery === "understood",
    ).length,
    can_explain: topics.filter(
      (t) => state.topicNotes[t.id]?.mastery === "can_explain",
    ).length,
  };
  const masteryBadges = MASTERY_LEVELS.filter((m) => masteryCounts[m] > 0)
    .map(
      (m) =>
        `<span class="mastery-badge mastery-${m}">${MASTERY_LABELS[m]} ${masteryCounts[m]}</span>`,
    )
    .join("");
  const budgetParts = (w.time_budget || "")
    .split("|")
    .map((p) => p.trim())
    .filter(Boolean);

  return `
    <div class="week-card">
      <div class="week-card-header">
        <div>
          <div class="week-num">Month ${w.month || _currMonth} · Week ${w.week}</div>
          <div class="week-title">${htmlEscape(w.title)}</div>
        </div>
        <div class="topic-actions">
          <button class="secondary-btn" type="button" onclick="resetWeekNotes('${_currTrack}', ${w.week})">Reset</button>
          <button class="secondary-btn" type="button" onclick="saveActiveTopicNote('${_currTrack}', ${w.week})">Add Note</button>
          <button class="secondary-btn" type="button" onclick="downloadActiveTopic('${_currTrack}', ${w.week})">Download TXT</button>
        </div>
      </div>
      ${w.phase ? `<div class="phase-line">${htmlEscape(w.phase)}</div>` : ""}
      ${w.description ? `<p class="week-description">${htmlEscape(w.description)}</p>` : ""}
      <div class="topic-progress-summary">
        <span>Topics ${topics.length}</span>
        <span>Notes ${notesCount}</span>
        ${masteryBadges}
      </div>
      <div class="topic-accordion">
        ${topics.map((topic) => renderTopicDropdown(topic, _currTrack, w.week, topic.id === activeTopicId)).join("")}
      </div>
      ${
        w.time_budget
          ? `
        <div class="detail-box">
          <div class="detail-label">Time budget</div>
          <div class="budget-plan">${budgetParts.map((part) => `<span>${htmlEscape(part)}</span>`).join("")}</div>
        </div>
      `
          : ""
      }
      ${
        w.leetcode
          ? `
        <div class="detail-box">
          <div class="detail-label">Daily LeetCode</div>
          <div class="detail-text">${htmlEscape(w.leetcode)}</div>
        </div>
      `
          : ""
      }
      ${
        w.deliverable
          ? `
        <div class="detail-box">
          <div class="detail-label">Weekly deliverable</div>
          <div class="detail-text">${htmlEscape(w.deliverable)}</div>
        </div>
      `
          : ""
      }
      <div class="resource-box">
        <div class="resource-label">Resources</div>
        <div class="resource-text">${htmlEscape(w.resource || "")}</div>
      </div>
    </div>
  `;
}

function renderTopicDropdown(topic, track, week, isOpen) {
  const noteData = state.topicNotes[topic.id] || {};
  const note = noteData.note || "";
  const mastery = noteData.mastery || "";
  const flagged = !!noteData.flagged;
  const target = parseFloat(topic.suggested_hours) || 0;
  const masteryLabel = mastery
    ? `<span class="mastery-badge mastery-${mastery}">${MASTERY_LABELS[mastery]}</span>`
    : "";
  const masteryBtns = MASTERY_LEVELS.map(
    (m) => `
    <button class="mastery-btn ${m === mastery ? "active" : ""} mastery-color-${m}"
      onclick="event.stopPropagation();setTopicMastery('${topic.id}','${track}',${week},'${m === mastery ? "" : m}')"
    >${MASTERY_LABELS[m]}</button>
  `,
  ).join("");

  let noteBodyHtml = "";
  if (track === "behavioral") {
    const starData = parseStarStory(note);
    const coachTip = BEHAVIORAL_COACH_TIPS[topic.title] || "";
    const coachHtml = coachTip
      ? `
      <div class="star-coach-tip" style="background:rgba(167,139,250,0.1);border-left:4px solid var(--sd);padding:12px;border-radius:6px;margin-bottom:16px;font-size:12px;line-height:1.4">
        <strong style="color:var(--sd);display:block;margin-bottom:4px">💡 Coach Tip:</strong>
        <span>${coachTip}</span>
      </div>`
      : "";

    noteBodyHtml = `
      ${coachHtml}
      <div class="star-inputs-grid" style="display:grid;grid-template-columns:1fr;gap:12px;margin-bottom:16px">
        <div>
          <label class="topic-note-label" for="star-situation-${topic.id}">Situation (S) <span style="font-weight:normal;font-size:11px;color:var(--tx3)">— What was the context or problem?</span></label>
          <textarea id="star-situation-${topic.id}" class="topic-note-input" style="height:80px" placeholder="Set the scene, project scope, and background...">${htmlEscape(starData.situation)}</textarea>
        </div>
        <div>
          <label class="topic-note-label" for="star-task-${topic.id}">Task (T) <span style="font-weight:normal;font-size:11px;color:var(--tx3)">— What was your responsibility or goal?</span></label>
          <textarea id="star-task-${topic.id}" class="topic-note-input" style="height:80px" placeholder="What needed to be done and why was it challenging?">${htmlEscape(starData.task)}</textarea>
        </div>
        <div>
          <label class="topic-note-label" for="star-action-${topic.id}">Action (A) <span style="font-weight:normal;font-size:11px;color:var(--tx3)">— What actions did you personally take?</span></label>
          <textarea id="star-action-${topic.id}" class="topic-note-input" style="height:100px" placeholder="Explain your personal technical/collaborative steps in detail...">${htmlEscape(starData.action)}</textarea>
        </div>
        <div>
          <label class="topic-note-label" for="star-result-${topic.id}">Result (R) <span style="font-weight:normal;font-size:11px;color:var(--tx3)">— What was the outcome? Highlight metrics!</span></label>
          <textarea id="star-result-${topic.id}" class="topic-note-input" style="height:80px" placeholder="What was achieved, learned, or prevented? Add numbers if possible...">${htmlEscape(starData.result)}</textarea>
        </div>
      </div>
      <div class="star-rubrics-panel" style="background:var(--bg2);border:1px solid var(--border);padding:14px;border-radius:8px;margin-bottom:14px">
        <div style="font-weight:600;font-size:12px;margin-bottom:10px;color:var(--tx2)">✨ Self-Assessment Rubrics</div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;cursor:pointer;line-height:1.4">
            <input type="checkbox" id="rubric-3min-${topic.id}" ${starData.rubrics.min3 ? 'checked' : ''} style="margin-top:2px" />
            <span><strong>Mini 3-min pitch limit</strong> — The story can be spoken smoothly within 2-3 minutes.</span>
          </label>
          <label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;cursor:pointer;line-height:1.4">
            <input type="checkbox" id="rubric-i-${topic.id}" ${starData.rubrics.iCount ? 'checked' : ''} style="margin-top:2px" />
            <span><strong>Own the impact (&quot;I&quot; focus)</strong> — Highlights what *you* did, not just the team (&quot;I&quot; instead of &quot;we&quot;).</span>
          </label>
          <label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;cursor:pointer;line-height:1.4">
            <input type="checkbox" id="rubric-metrics-${topic.id}" ${starData.rubrics.metrics ? 'checked' : ''} style="margin-top:2px" />
            <span><strong>Clear metrics &amp; outcomes</strong> — Includes concrete architectural results, saved hours, or business metrics.</span>
          </label>
          <label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;cursor:pointer;line-height:1.4">
            <input type="checkbox" id="rubric-clear-${topic.id}" ${starData.rubrics.clear ? 'checked' : ''} style="margin-top:2px" />
            <span><strong>Structured &amp; concise</strong> — Free of rambling or excessive jargon, logical flow.</span>
          </label>
        </div>
      </div>
    `;
  } else {
    noteBodyHtml = `
      <label class="topic-note-label" for="note-${topic.id}">Note</label>
      <textarea id="note-${topic.id}" class="topic-note-input" placeholder="Add your understanding, doubts, examples, links, or interview explanation...">${htmlEscape(note)}</textarea>
    `;
  }

  return `
    <details class="topic-dropdown" ${isOpen ? "open" : ""} ontoggle="handleTopicToggle(event, '${track}', ${week}, '${topic.id}')">
      <summary>
        <span>${htmlEscape(topic.title)}</span>
        <div class="topic-summary-right">
          ${flagged ? '<span class="flag-indicator" title="Flagged for revision">⚑</span>' : ""}
          ${masteryLabel}
          <small>${target.toFixed(1)}h · ${note.trim() ? "note added" : "no note"}</small>
        </div>
      </summary>
      <div class="topic-dropdown-body">
        <p>${htmlEscape(topic.description || topic.title)}</p>
        <div class="mastery-row">
          <span class="mastery-row-label">Mastery</span>
          <div class="mastery-selector">${masteryBtns}</div>
          <button class="topic-flag-btn ${flagged ? "flagged" : ""}"
            onclick="setTopicFlag('${topic.id}','${track}',${week},${!flagged})"
            title="${flagged ? "Remove from revision list" : "Flag for revision"}"
          >⚑ ${flagged ? "Flagged" : "Flag for revision"}</button>
        </div>
        ${noteBodyHtml}
      </div>
    </details>
  `;
}

function handleTopicToggle(event, track, week, topicId) {
  if (!event.target.open) return;
  const weekKey = `${track}-${week}`;
  _openTopics[weekKey] = topicId;
  document.querySelectorAll(`#week-cards .topic-dropdown`).forEach((el) => {
    if (
      el !== event.target &&
      el.closest(".week-card") === event.target.closest(".week-card")
    ) {
      el.open = false;
    }
  });
}

function getWeekData(track, week) {
  const trackData = state.curriculum[track] || {};
  return (trackData.weeks || []).find((w) => w.week === week);
}

function getActiveTopic(track, week) {
  const weekData = getWeekData(track, week);
  if (!weekData) return null;
  const topics = (weekData.topics || []).map((topic, idx) =>
    normalizeTopic(topic, track, week, idx),
  );
  const activeId =
    _openTopics[`${track}-${week}`] || (topics[0] && topics[0].id);
  return topics.find((t) => t.id === activeId) || topics[0] || null;
}

async function saveActiveTopicNote(track, week) {
  const topic = getActiveTopic(track, week);
  if (!topic) return;
  
  let note = "";
  if (track === "behavioral") {
    note = buildStarStoryText(topic.id);
  } else {
    const input = document.getElementById(`note-${topic.id}`);
    note = input ? input.value.trim() : "";
  }

  try {
    const saved = await apiFetch("/topic-notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic_id: topic.id, track, week, note }),
    });
    state.topicNotes[topic.id] = saved;
    renderCurriculum();
    showSnack(note ? "Note saved." : "Empty note saved.", "success");
  } catch (err) {
    console.error("Failed to save topic note:", err);
    showSnack("Could not save note.", "error");
  }
}

async function resetWeekNotes(track, week) {
  const ok = window.confirm("Reset all notes for this week?");
  if (!ok) return;
  try {
    await apiFetch(
      `/topic-notes?track=${encodeURIComponent(track)}&week=${week}`,
      { method: "DELETE" },
    );
    Object.keys(state.topicNotes).forEach((topicId) => {
      const note = state.topicNotes[topicId];
      if (note.track === track && Number(note.week) === Number(week))
        delete state.topicNotes[topicId];
    });
    renderCurriculum();
    showSnack("Week notes reset.", "success");
  } catch (err) {
    console.error("Failed to reset notes:", err);
    showSnack("Could not reset notes.", "error");
  }
}

function downloadActiveTopic(track, week) {
  const weekData = getWeekData(track, week);
  const topic = getActiveTopic(track, week);
  if (!weekData || !topic) return;
  let note = "";
  if (track === "behavioral") {
    note = buildStarStoryText(topic.id);
  } else {
    note =
      document.getElementById(`note-${topic.id}`)?.value ||
      state.topicNotes[topic.id]?.note ||
      "";
  }
  const content = [
    `Track: ${TRACK_LABELS[track] || track}`,
    `Week: ${week}`,
    `Title: ${topic.title}`,
    "",
    "Description:",
    topic.description || topic.title,
    "",
    "Weekly Deliverable:",
    weekData.deliverable || "",
    "",
    "Resources:",
    weekData.resource || "",
    "",
    "Note:",
    note || "(no note yet)",
  ].join("\n");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeTitle =
    topic.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "topic";
  a.href = url;
  a.download = `week-${week}-${safeTitle}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

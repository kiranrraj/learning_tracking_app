// ═══════════════════════════════════════════════════════════════
// resources.js — resource library page
// ═══════════════════════════════════════════════════════════════

let _resTrack  = 'all';
let _resType   = 'all';
let _resSearch = '';

const RES_TYPE_META = {
  link:    { label: 'Link',    color: 'var(--tx2)' },
  video:   { label: 'Video',   color: 'var(--danger)' },
  book:    { label: 'Book',    color: 'var(--gold)' },
  course:  { label: 'Course',  color: 'var(--py)' },
  article: { label: 'Article', color: 'var(--ai)' },
  paper:   { label: 'Paper',   color: 'var(--sd)' },
  podcast: { label: 'Podcast', color: '#a78bfa' },
};

function renderResources() {
  renderResourceFilters();
  renderResourceList();
}

function renderResourceFilters() {
  const trackBar = document.getElementById('resource-track-bar');
  const typeBar  = document.getElementById('resource-type-bar');
  if (!trackBar || !typeBar) return;

  const tracks = ['all', 'python', 'ai', 'sd', 'leetcode'];
  const trackLabels = { all: 'All', python: 'Python', ai: 'AI / ML', sd: 'System Design', leetcode: 'DSA' };
  trackBar.innerHTML = tracks.map(t => `
    <button class="tab-btn ${_resTrack === t ? `active-${t === 'all' ? 'all' : t}` : ''}"
      onclick="setResTrack('${t}')">${trackLabels[t]}</button>
  `).join('');

  const types = ['all', 'link', 'video', 'book', 'course', 'article', 'paper', 'podcast'];
  typeBar.innerHTML = types.map(t => `
    <button class="res-type-btn ${_resType === t ? 'active' : ''}" onclick="setResType('${t}')">
      ${t === 'all' ? 'All types' : RES_TYPE_META[t]?.label || t}
    </button>
  `).join('');
}

function renderResourceList() {
  const el = document.getElementById('resource-list');
  if (!el) return;

  let resources = state.resources || [];

  if (_resTrack  !== 'all') resources = resources.filter(r => r.track === _resTrack);
  if (_resType   !== 'all') resources = resources.filter(r => r.type  === _resType);
  if (_resSearch) {
    const q = _resSearch.toLowerCase();
    resources = resources.filter(r =>
      (r.title  || '').toLowerCase().includes(q) ||
      (r.notes  || '').toLowerCase().includes(q) ||
      (r.url    || '').toLowerCase().includes(q)
    );
  }

  if (!resources.length) {
    el.innerHTML = `<div class="empty-state" style="padding:40px 0">
      ${state.resources.length ? 'No resources match the current filter.' : 'No resources yet. Add your first one above.'}
    </div>`;
    return;
  }

  // Group by track
  const grouped = {};
  resources.forEach(r => {
    const key = r.track || 'general';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(r);
  });

  const trackOrder = ['python', 'ai', 'sd', 'leetcode', 'general', ''];
  const sortedGroups = Object.keys(grouped).sort(
    (a, b) => (trackOrder.indexOf(a) + 1 || 99) - (trackOrder.indexOf(b) + 1 || 99)
  );

  el.innerHTML = sortedGroups.map(track => {
    const label = TRACK_LABELS[track] || (track ? track : 'General');
    const items = grouped[track];
    return `
      <div class="resource-group">
        <div class="resource-group-label">${label}</div>
        ${items.map(r => renderResourceCard(r)).join('')}
      </div>
    `;
  }).join('');
}

function renderResourceCard(r) {
  const meta   = RES_TYPE_META[r.type] || RES_TYPE_META.link;
  const isSeed = r.source === 'seed';
  const titleHtml = r.url
    ? `<a class="resource-card-title" href="${escapeAttr(r.url)}" target="_blank" rel="noopener">${htmlEscape(r.title)}</a>`
    : `<span class="resource-card-title">${htmlEscape(r.title)}</span>`;

  return `
    <div class="resource-card">
      <div class="resource-card-top">
        <span class="res-type-badge" style="color:${meta.color};border-color:${meta.color}">${meta.label}</span>
        ${titleHtml}
        ${!isSeed ? `<button class="resource-delete-btn" onclick="deleteResource('${r.id}')" title="Delete">✕</button>` : ''}
      </div>
      ${r.notes ? `<div class="resource-card-notes">${htmlEscape(r.notes)}</div>` : ''}
      ${r.url ? `<div class="resource-card-url">${htmlEscape(r.url)}</div>` : ''}
    </div>
  `;
}

function setResTrack(track) {
  _resTrack = track;
  renderResources();
}

function setResType(type) {
  _resType = type;
  renderResources();
}

function setResSearch(query) {
  _resSearch = query;
  renderResourceList();
}

function toggleResourceForm() {
  const card = document.getElementById('resource-form-card');
  if (!card) return;
  const isHidden = card.style.display === 'none';
  card.style.display = isHidden ? '' : 'none';
  if (isHidden) {
    clearResourceForm();
    document.getElementById('rf-title')?.focus();
  }
}

function clearResourceForm() {
  ['rf-title', 'rf-url', 'rf-notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const type = document.getElementById('rf-type');
  if (type) type.value = 'link';
  const track = document.getElementById('rf-track');
  if (track) track.value = '';
}

async function saveResource() {
  const title = document.getElementById('rf-title')?.value.trim();
  if (!title) { showSnack('Title is required.', 'error'); return; }

  const payload = {
    title,
    url:    document.getElementById('rf-url')?.value.trim() || '',
    type:   document.getElementById('rf-type')?.value || 'link',
    track:  document.getElementById('rf-track')?.value || '',
    notes:  document.getElementById('rf-notes')?.value.trim() || '',
    source: 'manual',
  };

  try {
    const saved = await apiFetch('/resources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    state.resources.push(saved);
    toggleResourceForm();
    renderResourceList();
    showSnack('Resource saved!', 'success');
  } catch (err) {
    console.error('Error saving resource:', err);
    showSnack(err.message || 'Could not save resource.', 'error');
  }
}

async function deleteResource(id) {
  if (!confirm('Delete this resource?')) return;
  try {
    await apiFetch(`/resources/${id}`, { method: 'DELETE' });
    state.resources = state.resources.filter(r => r.id !== id);
    renderResourceList();
    showSnack('Resource deleted.', 'success');
  } catch (err) {
    console.error('Error deleting resource:', err);
    showSnack(err.message || 'Could not delete resource.', 'error');
  }
}


function escapeAttr(value = '') {
  return String(value).replaceAll('"', '&quot;').replaceAll("'", '&#039;');
}

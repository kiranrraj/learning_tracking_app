// ═══════════════════════════════════════════════════════════════
// nav.js — page switching + collapsible sidebar sections
// ═══════════════════════════════════════════════════════════════

const _NAV_SECTION_PAGES = {
  overview: ['dashboard', 'analytics', 'calendar'],
  daily:    ['addlog', 'history'],
  learn:    ['curriculum', 'dsa', 'resources'],
  plan:     ['planner', 'weekly-review'],
};

function _getPageSection(pageName) {
  for (const [sec, pages] of Object.entries(_NAV_SECTION_PAGES)) {
    if (pages.includes(pageName)) return sec;
  }
  return null;
}

function toggleNavSection(sectionId) {
  const header = document.getElementById('nav-sec-' + sectionId);
  const items  = document.getElementById('nav-items-' + sectionId);
  if (!header || !items) return;
  const collapsed = items.classList.toggle('collapsed');
  header.classList.toggle('collapsed', collapsed);
  try {
    const stored = JSON.parse(localStorage.getItem('nav-collapsed') || '{}');
    stored[sectionId] = collapsed;
    localStorage.setItem('nav-collapsed', JSON.stringify(stored));
  } catch {}
}

function _expandNavSection(sectionId) {
  const header = document.getElementById('nav-sec-' + sectionId);
  const items  = document.getElementById('nav-items-' + sectionId);
  if (!items || !items.classList.contains('collapsed')) return;
  items.classList.remove('collapsed');
  if (header) header.classList.remove('collapsed');
  try {
    const stored = JSON.parse(localStorage.getItem('nav-collapsed') || '{}');
    stored[sectionId] = false;
    localStorage.setItem('nav-collapsed', JSON.stringify(stored));
  } catch {}
}

function _restoreNavSections() {
  try {
    const stored = JSON.parse(localStorage.getItem('nav-collapsed') || '{}');
    for (const [sectionId, collapsed] of Object.entries(stored)) {
      if (!collapsed) continue;
      const header = document.getElementById('nav-sec-' + sectionId);
      const items  = document.getElementById('nav-items-' + sectionId);
      if (header) header.classList.add('collapsed');
      if (items)  items.classList.add('collapsed');
    }
  } catch {}
}

function switchPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const activeBtn = document.getElementById('nav-' + name);
  if (activeBtn) activeBtn.classList.add('active');
  document.querySelectorAll('.mob-tab').forEach(b => b.classList.remove('active'));
  const activeMob = document.getElementById('mob-' + name);
  if (activeMob) activeMob.classList.add('active');

  // Auto-expand the section containing this page
  const section = _getPageSection(name);
  if (section) _expandNavSection(section);

  // Reset log form if navigating to addlog without editing, or away from edit
  if (typeof _editingLogId !== 'undefined') {
    if (name === 'addlog' && !_editingLogId) {
      resetLogForm();
    } else if (name !== 'addlog' && name !== 'history' && _editingLogId) {
      resetLogForm();
    }
  }

  if (name === 'settings' && typeof populateSettingsForm === 'function') {
    populateSettingsForm(state.journey);
  }

  renderAll();
}

// Restore collapsed state on load
_restoreNavSections();

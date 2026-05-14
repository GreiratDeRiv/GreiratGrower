// GrowMaster – Main App (Router + State)
'use strict';

// ── State ───────────────────────────────────────────────────────
const STATE = {
  plants: [],
  paramLogs: [],
  tasks: [],
  settings: {
    apiKey: '',
    unit: 'metric',
    language: 'fr',
    notifications: true,
    autoSave: true,
    theme: 'dark',
  },
  currentView: 'dashboard',
  selectedPlantId: null,
};

// ── LocalStorage helpers ─────────────────────────────────────────
function save(key, data) {
  try { localStorage.setItem('gm_' + key, JSON.stringify(data)); } catch(e) {}
}
function load(key, fallback = null) {
  try {
    const d = localStorage.getItem('gm_' + key);
    return d ? JSON.parse(d) : fallback;
  } catch(e) { return fallback; }
}
function loadState() {
  STATE.plants = load('plants', []);
  STATE.paramLogs = load('paramLogs', []);
  STATE.tasks = load('tasks', []);
  STATE.settings = { ...STATE.settings, ...load('settings', {}) };
}
function saveAll() {
  save('plants', STATE.plants);
  save('paramLogs', STATE.paramLogs);
  save('tasks', STATE.tasks);
  save('settings', STATE.settings);
}

// ── Utils ───────────────────────────────────────────────────────
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
function today() { return new Date().toISOString().slice(0, 10); }
function daysBetween(d1, d2) {
  return Math.round((new Date(d2) - new Date(d1)) / 86400000);
}
function addDays(dateStr, n) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}
function formatDateTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

// ── Toast ───────────────────────────────────────────────────────
function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  const icons = { success: '✓', error: '✗', info: 'ℹ' };
  el.innerHTML = `<span>${icons[type]||'ℹ'}</span><span>${msg}</span>`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ── Modal ───────────────────────────────────────────────────────
function openModal(html, title = '') {
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  content.innerHTML = `
    <div class="modal-header">
      <span class="modal-title">${title}</span>
      <button class="icon-btn" onclick="closeModal()">
        <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
      </button>
    </div>
    <div class="modal-body">${html}</div>
  `;
  overlay.classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

// ── Router ──────────────────────────────────────────────────────
const VIEWS = {};
function registerView(name, renderFn) { VIEWS[name] = renderFn; }

function navigate(view) {
  STATE.currentView = view;
  document.querySelectorAll('.nav-item, .bottom-item').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });
  document.getElementById('view-container').innerHTML = VIEWS[view] ? VIEWS[view]() : '<p>Vue introuvable</p>';
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('visible');
  window.scrollTo(0, 0);
  // Re-init view scripts
  if (window.initView) window.initView(view);
}

// ── Plant helpers ───────────────────────────────────────────────
function getPlant(id) { return STATE.plants.find(p => p.id === id); }
function savePlants() { save('plants', STATE.plants); }

function getPlantPhase(plant) {
  const phases = (GROWTH_PHASES || {})[plant.type] || [];
  const daysSinceStart = daysBetween(plant.startDate, today());
  let elapsed = 0;
  for (const ph of phases) {
    elapsed += (ph.durationMin + ph.durationMax) / 2;
    if (daysSinceStart <= elapsed) return ph;
  }
  return phases[phases.length - 1] || null;
}

function getPlantDayInPhase(plant) {
  const phases = (GROWTH_PHASES || {})[plant.type] || [];
  const daysSinceStart = daysBetween(plant.startDate, today());
  let elapsed = 0;
  for (const ph of phases) {
    const dur = (ph.durationMin + ph.durationMax) / 2;
    if (daysSinceStart <= elapsed + dur) return daysSinceStart - elapsed;
    elapsed += dur;
  }
  return daysSinceStart;
}

function getTotalGrowDays(type) {
  const phases = (GROWTH_PHASES || {})[type] || [];
  return phases.reduce((s, p) => s + (p.durationMin + p.durationMax) / 2, 0);
}

function getPlantProgressPct(plant) {
  const total = getTotalGrowDays(plant.type);
  const days = daysBetween(plant.startDate, today());
  return Math.min(100, Math.round((days / total) * 100));
}

// ── Param log helpers ───────────────────────────────────────────
function addParamLog(log) {
  STATE.paramLogs.unshift({ id: uid(), date: new Date().toISOString(), ...log });
  save('paramLogs', STATE.paramLogs);
}
function getLogsForPlant(plantId, limit = 20) {
  return STATE.paramLogs.filter(l => l.plantId === plantId).slice(0, limit);
}
function getLastLog(plantId) {
  return STATE.paramLogs.find(l => l.plantId === plantId) || null;
}

// ── Status helpers ──────────────────────────────────────────────
function phStatus(val, min, max) {
  if (!val) return 'ok';
  const n = parseFloat(val);
  if (n < min - 0.3 || n > max + 0.3) return 'bad';
  if (n < min || n > max) return 'warn';
  return 'ok';
}

// ── Env badge ───────────────────────────────────────────────────
function updateEnvBadge() {
  const badge = document.getElementById('env-badge');
  const plants = STATE.plants.filter(p => p.active !== false);
  if (plants.length === 0) { badge.textContent = ''; return; }
  badge.textContent = `🌿 ${plants.length} plante${plants.length > 1 ? 's' : ''}`;
}

// ── Sidebar ─────────────────────────────────────────────────────
function initNav() {
  document.getElementById('menu-toggle').onclick = () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebar-overlay').classList.toggle('visible');
  };
  document.getElementById('sidebar-close').onclick = () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('visible');
  };
  document.getElementById('sidebar-overlay').onclick = () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('visible');
  };
  document.querySelectorAll('.nav-item, .bottom-item').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      navigate(el.dataset.view);
    });
  });
  document.getElementById('settings-btn').onclick = () => navigate('settings');
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  });
}

// ── Global init view hook ───────────────────────────────────────
window.initView = function(view) {
  // Called after each view render to wire up events
};

// ── Boot ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  initNav();
  updateEnvBadge();

  // Load views (they register themselves)
  const scripts = [
    'src/views/dashboard.js',
    'src/views/plants.js',
    'src/views/scanner.js',
    'src/views/calendar.js',
    'src/views/parameters.js',
    'src/views/nutrients.js',
    'src/views/library.js',
    'src/views/settings.js',
  ];
  let loaded = 0;
  scripts.forEach(src => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => { loaded++; if (loaded === scripts.length) navigate('dashboard'); };
    s.onerror = () => { loaded++; if (loaded === scripts.length) navigate('dashboard'); };
    document.body.appendChild(s);
  });
});

// Expose globals
window.STATE = STATE;
window.navigate = navigate;
window.openModal = openModal;
window.closeModal = closeModal;
window.toast = toast;
window.uid = uid;
window.today = today;
window.daysBetween = daysBetween;
window.addDays = addDays;
window.formatDate = formatDate;
window.formatDateTime = formatDateTime;
window.getPlant = getPlant;
window.savePlants = savePlants;
window.getPlantPhase = getPlantPhase;
window.getPlantDayInPhase = getPlantDayInPhase;
window.getTotalGrowDays = getTotalGrowDays;
window.getPlantProgressPct = getPlantProgressPct;
window.addParamLog = addParamLog;
window.getLogsForPlant = getLogsForPlant;
window.getLastLog = getLastLog;
window.phStatus = phStatus;
window.registerView = registerView;
window.saveAll = saveAll;
window.save = save;
window.load = load;
window.updateEnvBadge = updateEnvBadge;

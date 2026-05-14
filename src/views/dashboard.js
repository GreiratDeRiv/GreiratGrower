// Dashboard view
registerView('dashboard', () => {
  const plants = STATE.plants.filter(p => p.active !== false);
  const alerts = buildAlerts(plants);
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';
  const today_tasks = STATE.tasks.filter(t => !t.done && t.due && t.due <= today());

  return `
    <div class="dashboard-welcome">
      <div class="welcome-greeting">${greeting}, Grower 🤙</div>
      <div class="welcome-title">GrowMaster</div>
      <div class="welcome-sub">${new Date().toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long'})}</div>
    </div>

    <!-- Quick stats -->
    <div class="grid-4 mb-12">
      ${statCard('🌿', plants.length, 'Plantes actives', plants.length > 0 ? 'badge-green' : '')}
      ${statCard('⚠️', alerts.length, 'Alertes', alerts.length > 0 ? 'badge-yellow' : 'badge-green')}
      ${statCard('📋', today_tasks.length, 'Tâches du jour', today_tasks.length > 0 ? 'badge-yellow' : 'badge-green')}
      ${statCard('📈', getActiveLogs(), 'Mesures totales', 'badge-blue')}
    </div>

    <!-- Alerts -->
    ${alerts.length > 0 ? `
    <div class="section-title">⚠️ Alertes</div>
    ${alerts.map(a => `
      <div class="alert-card alert-${a.level}">
        <span class="alert-icon">${a.icon}</span>
        <div class="alert-content">
          <div class="alert-title">${a.title}</div>
          <div class="alert-sub">${a.sub}</div>
        </div>
      </div>
    `).join('')}
    ` : ''}

    <!-- Active plants -->
    <div class="section-title">🪴 Mes Plantes</div>
    ${plants.length === 0 ? `
      <div class="empty-state">
        <div class="empty-icon">🌱</div>
        <div class="empty-title">Aucune plante en culture</div>
        <div class="empty-sub">Ajoute ta première plante pour commencer le suivi</div>
        <button class="btn btn-primary" onclick="navigate('plants')">+ Ajouter une plante</button>
      </div>
    ` : plants.slice(0,3).map(p => plantMiniCard(p)).join('') + (plants.length > 3 ? `
      <button class="btn btn-secondary btn-full mt-8" onclick="navigate('plants')">Voir toutes les plantes (${plants.length})</button>
    ` : '')}

    <!-- Quick actions -->
    <div class="section-title mt-16">⚡ Actions rapides</div>
    <div class="quick-actions">
      <button class="quick-action" onclick="navigate('scanner')">
        <span class="qa-icon">🔬</span>Scanner IA
      </button>
      <button class="quick-action" onclick="openLogModal()">
        <span class="qa-icon">📏</span>Logger mesures
      </button>
      <button class="quick-action" onclick="navigate('nutrients')">
        <span class="qa-icon">🧪</span>Dosages engrais
      </button>
      <button class="quick-action" onclick="navigate('library')">
        <span class="qa-icon">📚</span>Bibliothèque
      </button>
    </div>

    <!-- Today's tasks -->
    ${today_tasks.length > 0 ? `
    <div class="section-title mt-16">📋 Tâches du jour</div>
    <div class="task-list">
      ${today_tasks.slice(0,5).map(t => `
        <div class="task-item">
          <div class="task-check ${t.done ? 'done' : ''}" onclick="toggleTask('${t.id}')"></div>
          <div class="task-content">
            <div class="task-name">${t.icon || '📌'} ${t.name}</div>
            <div class="task-meta">${t.plantName || 'Général'}</div>
          </div>
          <div class="task-due">${t.due ? formatDate(t.due) : ''}</div>
        </div>
      `).join('')}
    </div>
    ` : ''}

    <!-- Last param readings -->
    ${STATE.paramLogs.length > 0 ? `
    <div class="section-title mt-16">📈 Dernières mesures</div>
    <div class="card">
      ${STATE.paramLogs.slice(0,3).map(l => `
        <div class="log-entry">
          <span class="log-date">${formatDateTime(l.date)}</span>
          <div class="log-values">
            ${l.ph ? `<span class="log-val"><span class="log-val-label">pH</span><span class="log-val-num ${getParamClass(l.ph,'ph')}">${l.ph}</span></span>` : ''}
            ${l.ec ? `<span class="log-val"><span class="log-val-label">EC</span><span class="log-val-num ${getParamClass(l.ec,'ec')}">${l.ec}</span></span>` : ''}
            ${l.temp ? `<span class="log-val"><span class="log-val-label">Temp</span><span class="log-val-num">${l.temp}°C</span></span>` : ''}
            ${l.humidity ? `<span class="log-val"><span class="log-val-label">HR</span><span class="log-val-num">${l.humidity}%</span></span>` : ''}
          </div>
          <span class="text-xs text-dim">${l.plantName||''}</span>
        </div>
      `).join('')}
    </div>
    ` : ''}
  `;
});

function statCard(icon, value, label, badgeClass) {
  return `
    <div class="stat-card">
      <span class="stat-icon">${icon}</span>
      <span class="stat-value">${value}</span>
      <span class="stat-label">${label}</span>
    </div>
  `;
}

function plantMiniCard(plant) {
  const phase = getPlantPhase(plant);
  const pct = getPlantProgressPct(plant);
  const days = daysBetween(plant.startDate, today());
  const type = (PLANT_TYPES||[]).find(t => t.id === plant.type) || {};
  return `
    <div class="card" style="cursor:pointer" onclick="STATE.selectedPlantId='${plant.id}'; navigate('plants')">
      <div class="flex-between mb-8">
        <div class="flex gap-8" style="align-items:center">
          <div class="plant-avatar" style="border-color:${type.color||'#4caf50'}">${type.icon || '🌿'}</div>
          <div>
            <div class="font-bold">${plant.name}</div>
            <div class="text-sm text-muted">${plant.strain || plant.type}</div>
          </div>
        </div>
        <span class="badge badge-green">${phase ? phase.name : '—'}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="flex-between mt-8 text-xs text-dim">
        <span>Jour ${days}</span>
        <span>${pct}% du cycle</span>
      </div>
    </div>
  `;
}

function buildAlerts(plants) {
  const alerts = [];
  plants.forEach(plant => {
    const log = getLastLog(plant.id);
    if (!log) return;
    const age = log.date ? daysBetween(log.date.slice(0,10), today()) : 99;
    if (age >= 3) alerts.push({ level: 'warning', icon: '📏', title: `${plant.name} : aucune mesure depuis ${age} jours`, sub: 'Pense à mesurer le pH et l\'EC' });
    if (log.ph) {
      const ph = parseFloat(log.ph);
      if (ph < 5.5 || ph > 7.0) alerts.push({ level: 'danger', icon: '⚗️', title: `${plant.name} : pH hors zone (${ph})`, sub: `Plage idéale : 5.8 – 6.5` });
    }
    if (log.ec) {
      const ec = parseFloat(log.ec);
      if (ec > 3.0) alerts.push({ level: 'danger', icon: '⚡', title: `${plant.name} : EC trop élevé (${ec} mS/cm)`, sub: 'Risque de brûlures. Flush recommandé.' });
    }
    if (log.humidity) {
      const phase = getPlantPhase(plant);
      const hr = parseFloat(log.humidity);
      if (phase && phase.id === 'flowering' && hr > 60) alerts.push({ level: 'danger', icon: '🌫️', title: `${plant.name} : humidité trop haute en floraison (${hr}%)`, sub: 'Risque de botrytis ! Baisser sous 55%.' });
    }
  });
  return alerts;
}

function getActiveLogs() { return STATE.paramLogs.length; }

function getParamClass(val, type) {
  const n = parseFloat(val);
  if (type === 'ph') return n < 5.5 || n > 7.0 ? 'log-bad' : n < 5.8 || n > 6.5 ? 'log-warn' : 'log-ok';
  if (type === 'ec') return n > 3.0 ? 'log-bad' : n > 2.5 ? 'log-warn' : 'log-ok';
  return '';
}

function toggleTask(id) {
  const t = STATE.tasks.find(t => t.id === id);
  if (t) { t.done = !t.done; save('tasks', STATE.tasks); navigate('dashboard'); }
}

function openLogModal() {
  const plants = STATE.plants.filter(p => p.active !== false);
  const plantOptions = plants.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
  openModal(`
    <div class="form-group">
      <label class="form-label">Plante</label>
      <select id="log-plant">${plantOptions || '<option value="">— Général —</option>'}</select>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">pH</label>
        <input type="number" id="log-ph" placeholder="6.0" step="0.1" min="0" max="14">
      </div>
      <div class="form-group">
        <label class="form-label">EC (mS/cm)</label>
        <input type="number" id="log-ec" placeholder="1.5" step="0.1" min="0" max="10">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Température (°C)</label>
        <input type="number" id="log-temp" placeholder="24" step="0.5">
      </div>
      <div class="form-group">
        <label class="form-label">Humidité (%)</label>
        <input type="number" id="log-humidity" placeholder="55" step="1" min="0" max="100">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">CO2 (ppm)</label>
        <input type="number" id="log-co2" placeholder="800" step="50">
      </div>
      <div class="form-group">
        <label class="form-label">Lumière (PPFD)</label>
        <input type="number" id="log-ppfd" placeholder="600" step="10">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Notes</label>
      <textarea id="log-notes" rows="2" placeholder="Observations..."></textarea>
    </div>
    <div class="modal-footer" style="padding:0;margin-top:12px">
      <button class="btn btn-primary btn-full" onclick="saveQuickLog()">💾 Enregistrer</button>
    </div>
  `, '📏 Logger des mesures');
}

window.openLogModal = openLogModal;
window.toggleTask = toggleTask;

window.saveQuickLog = function() {
  const plantId = document.getElementById('log-plant')?.value;
  const plant = STATE.plants.find(p => p.id === plantId);
  const log = {
    plantId: plantId || null,
    plantName: plant ? plant.name : 'Général',
    ph: document.getElementById('log-ph').value,
    ec: document.getElementById('log-ec').value,
    temp: document.getElementById('log-temp').value,
    humidity: document.getElementById('log-humidity').value,
    co2: document.getElementById('log-co2').value,
    ppfd: document.getElementById('log-ppfd').value,
    notes: document.getElementById('log-notes').value,
  };
  // Remove empty
  Object.keys(log).forEach(k => { if (log[k] === '' || log[k] === null) delete log[k]; });
  if (!log.plantId && !log.ph && !log.ec && !log.temp) { toast('Remplis au moins un paramètre', 'error'); return; }
  addParamLog(log);
  closeModal();
  toast('Mesures enregistrées ✓');
  navigate('dashboard');
};

// Settings view
registerView('settings', () => {
  const s = STATE.settings;
  return `
    <div class="section-title">⚙️ Paramètres</div>

    <!-- API Key -->
    <div class="settings-section">
      <div class="settings-title">🤖 Intelligence Artificielle</div>
      <div class="card">
        <div class="text-sm text-muted mb-10">La clé API Anthropic permet l'analyse IA des photos de tes plantes via Claude Vision. Elle est stockée uniquement sur ton appareil.</div>
        <div class="form-group">
          <label class="form-label">Clé API Anthropic</label>
          <div style="display:flex;gap:8px">
            <input type="password" id="api-key-input" placeholder="sk-ant-..." value="${s.apiKey || ''}" style="flex:1">
            <button class="btn btn-secondary" onclick="toggleApiKeyVisibility()">👁️</button>
          </div>
          <div class="form-hint">Obtenir une clé sur <strong>console.anthropic.com</strong></div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="saveApiKey()">💾 Sauvegarder la clé</button>
        ${s.apiKey ? `<span class="badge badge-green ml-8">✓ Configurée</span>` : ''}
      </div>
    </div>

    <!-- General settings -->
    <div class="settings-section">
      <div class="settings-title">🔧 Général</div>
      <div class="card">
        <div class="setting-row">
          <div>
            <div class="setting-label">Unités</div>
            <div class="setting-sub">Système de mesure</div>
          </div>
          <select style="width:auto;padding:6px 10px" onchange="saveSetting('unit', this.value)">
            <option value="metric" ${s.unit === 'metric' ? 'selected' : ''}>Métrique (°C, L)</option>
            <option value="imperial" ${s.unit === 'imperial' ? 'selected' : ''}>Impérial (°F, gal)</option>
          </select>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Notifications</div>
            <div class="setting-sub">Rappels de tâches</div>
          </div>
          <div class="toggle ${s.notifications ? 'on' : ''}" onclick="toggleSetting('notifications')"></div>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Sauvegarde auto</div>
            <div class="setting-sub">Sauvegarder automatiquement</div>
          </div>
          <div class="toggle ${s.autoSave !== false ? 'on' : ''}" onclick="toggleSetting('autoSave')"></div>
        </div>
      </div>
    </div>

    <!-- Data management -->
    <div class="settings-section">
      <div class="settings-title">💾 Données</div>
      <div class="card">
        <div class="setting-row">
          <div>
            <div class="setting-label">Plantes</div>
            <div class="setting-sub">${STATE.plants.length} plante(s) enregistrée(s)</div>
          </div>
          <span class="badge badge-blue">${STATE.plants.length}</span>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Mesures</div>
            <div class="setting-sub">${STATE.paramLogs.length} log(s)</div>
          </div>
          <span class="badge badge-blue">${STATE.paramLogs.length}</span>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Tâches</div>
            <div class="setting-sub">${STATE.tasks.length} tâche(s)</div>
          </div>
          <span class="badge badge-blue">${STATE.tasks.length}</span>
        </div>
        <div class="divider"></div>
        <div class="flex gap-8 mt-8">
          <button class="btn btn-secondary flex-1 btn-sm" onclick="exportData()">📤 Exporter</button>
          <button class="btn btn-secondary flex-1 btn-sm" onclick="importData()">📥 Importer</button>
        </div>
        <button class="btn btn-danger btn-full btn-sm mt-8" onclick="confirmClearData()">🗑️ Tout effacer</button>
      </div>
    </div>

    <!-- About -->
    <div class="settings-section">
      <div class="settings-title">ℹ️ À propos</div>
      <div class="card">
        <div class="flex-between mb-8">
          <span class="setting-label">GrowMaster</span>
          <span class="badge badge-green">v1.0.0</span>
        </div>
        <div class="text-sm text-muted mb-8">Application de gestion de culture intérieure. Supporte le cannabis CBD, les fleurs, plantes exotiques et légumes.</div>
        <div class="divider"></div>
        <div class="text-xs text-dim mt-8">
          ✓ Toutes les données sont stockées localement sur ton appareil<br>
          ✓ Aucune donnée envoyée sur internet (sauf analyse IA avec ta clé)<br>
          ✓ Fonctionne hors ligne
        </div>
      </div>
    </div>

    <!-- Feature tips -->
    <div class="settings-section">
      <div class="settings-title">💡 Guide rapide</div>
      <div class="card">
        ${[
          { icon: '🪴', title: 'Plantes', desc: 'Ajoute tes plantes, suis leur phase et cycle de vie' },
          { icon: '🔬', title: 'Scanner IA', desc: 'Prends une photo ou décris les symptômes pour diagnostiquer' },
          { icon: '📅', title: 'Agenda', desc: 'Génère automatiquement les tâches par phase' },
          { icon: '📈', title: 'Paramètres', desc: 'Logue pH, EC, température, humidité et calcule le VPD' },
          { icon: '🧪', title: 'Engrais', desc: 'Calcule les doses exactes selon ta gamme et le volume' },
          { icon: '📚', title: 'Bibliothèque', desc: '15 fiches de carences, maladies et nuisibles' },
        ].map(f => `
          <div class="flex gap-10 mb-10">
            <span style="font-size:1.4rem;flex-shrink:0">${f.icon}</span>
            <div>
              <div class="text-sm font-bold">${f.title}</div>
              <div class="text-xs text-muted">${f.desc}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
});

window.saveApiKey = function() {
  const key = document.getElementById('api-key-input')?.value?.trim();
  STATE.settings.apiKey = key;
  save('settings', STATE.settings);
  toast(key ? '✓ Clé API sauvegardée' : 'Clé API supprimée');
  navigate('settings');
};

window.toggleApiKeyVisibility = function() {
  const input = document.getElementById('api-key-input');
  if (input) input.type = input.type === 'password' ? 'text' : 'password';
};

window.saveSetting = function(key, value) {
  STATE.settings[key] = value;
  save('settings', STATE.settings);
  toast('Paramètre sauvegardé ✓');
};

window.toggleSetting = function(key) {
  STATE.settings[key] = !STATE.settings[key];
  save('settings', STATE.settings);
  navigate('settings');
};

window.exportData = function() {
  const data = { plants: STATE.plants, paramLogs: STATE.paramLogs, tasks: STATE.tasks, exportDate: new Date().toISOString(), version: '1.0' };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `growmaster_backup_${today()}.json`;
  a.click(); URL.revokeObjectURL(url);
  toast('Données exportées ✓');
};

window.importData = function() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.json';
  input.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.plants) STATE.plants = data.plants;
        if (data.paramLogs) STATE.paramLogs = data.paramLogs;
        if (data.tasks) STATE.tasks = data.tasks;
        saveAll();
        updateEnvBadge();
        toast(`Import réussi : ${STATE.plants.length} plante(s)`);
        navigate('dashboard');
      } catch(err) {
        toast('Fichier invalide', 'error');
      }
    };
    reader.readAsText(file);
  };
  input.click();
};

window.confirmClearData = function() {
  openModal(`
    <div class="text-center">
      <div style="font-size:3rem">⚠️</div>
      <div class="font-bold mt-8 mb-8">Effacer toutes les données ?</div>
      <p class="text-sm text-muted mb-16">Cette action supprimera définitivement toutes tes plantes, mesures et tâches. Cette action est irréversible.</p>
      <div class="flex gap-8">
        <button class="btn btn-secondary flex-1" onclick="closeModal()">Annuler</button>
        <button class="btn btn-danger flex-1" onclick="clearAllData()">Tout effacer</button>
      </div>
    </div>
  `, 'Confirmer la suppression');
};

window.clearAllData = function() {
  STATE.plants = []; STATE.paramLogs = []; STATE.tasks = [];
  saveAll(); updateEnvBadge(); closeModal();
  toast('Données effacées');
  navigate('dashboard');
};

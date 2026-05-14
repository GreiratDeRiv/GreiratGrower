// Plants manager view
registerView('plants', () => {
  const plants = STATE.plants;
  const selId = STATE.selectedPlantId;

  if (selId) {
    const plant = getPlant(selId);
    if (plant) return plantDetailHTML(plant);
  }

  return `
    <div class="flex-between mb-12">
      <div class="section-title" style="margin:0">🪴 Mes Plantes</div>
      <button class="btn btn-primary btn-sm" onclick="openAddPlant()">+ Ajouter</button>
    </div>

    ${plants.length === 0 ? `
      <div class="empty-state">
        <div class="empty-icon">🌱</div>
        <div class="empty-title">Pas encore de plantes</div>
        <div class="empty-sub">Lance ta première culture en ajoutant une plante. Cannabis CBD, fleurs, plantes exotiques — tout est supporté !</div>
        <button class="btn btn-primary" onclick="openAddPlant()">🌱 Ajouter ma première plante</button>
      </div>
    ` : plants.map(p => plantCardHTML(p)).join('')}
  `;
});

function plantCardHTML(plant) {
  const type = (PLANT_TYPES||[]).find(t => t.id === plant.type) || {};
  const phase = getPlantPhase(plant);
  const pct = getPlantProgressPct(plant);
  const days = daysBetween(plant.startDate, today());
  const log = getLastLog(plant.id);
  const phases = (GROWTH_PHASES||{})[plant.type] || [];

  return `
    <div class="plant-card">
      <div class="plant-card-header">
        <div class="plant-avatar" style="border-color:${type.color||'#4caf50'}">${type.icon||'🌿'}</div>
        <div class="plant-info">
          <div class="plant-name">${plant.name}</div>
          <div class="plant-strain">${plant.strain || type.label || plant.type} • Jour ${days}</div>
        </div>
        <div class="plant-actions">
          <button class="btn btn-secondary btn-sm" onclick="STATE.selectedPlantId='${plant.id}';navigate('plants')">Détails</button>
          <button class="btn btn-icon btn-ghost" onclick="deletePlantConfirm('${plant.id}')" title="Supprimer">🗑️</button>
        </div>
      </div>
      <div class="plant-card-body">
        <div class="plant-stats">
          <div class="plant-stat">
            <div class="plant-stat-value">${phase ? phase.icon + ' ' + phase.name : '—'}</div>
            <div class="plant-stat-label">Phase</div>
          </div>
          <div class="plant-stat">
            <div class="plant-stat-value">${log && log.ph ? log.ph : '—'}</div>
            <div class="plant-stat-label">Dernier pH</div>
          </div>
          <div class="plant-stat">
            <div class="plant-stat-value">${log && log.ec ? log.ec : '—'}</div>
            <div class="plant-stat-label">Dernier EC</div>
          </div>
        </div>
        <div style="margin-top:10px">
          <div class="flex-between text-xs text-dim mb-8">
            <span>Progression</span><span>${pct}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="phase-timeline mt-8">
          ${phases.map(ph => `<div class="phase-seg phase-${ph.id} ${phase && phase.id === ph.id ? 'active' : ''}" title="${ph.name}"></div>`).join('')}
        </div>
      </div>
    </div>
  `;
}

function plantDetailHTML(plant) {
  const type = (PLANT_TYPES||[]).find(t => t.id === plant.type) || {};
  const phase = getPlantPhase(plant);
  const phases = (GROWTH_PHASES||{})[plant.type] || [];
  const pct = getPlantProgressPct(plant);
  const days = daysBetween(plant.startDate, today());
  const logs = getLogsForPlant(plant.id, 5);
  const params = phase && phase.params ? phase.params : {};

  return `
    <div class="flex-between mb-16">
      <button class="btn btn-ghost btn-sm" onclick="STATE.selectedPlantId=null;navigate('plants')">← Retour</button>
      <div class="flex gap-8">
        <button class="btn btn-secondary btn-sm" onclick="openEditPlant('${plant.id}')">✏️ Modifier</button>
        <button class="btn btn-danger btn-sm" onclick="deletePlantConfirm('${plant.id}')">🗑️</button>
      </div>
    </div>

    <!-- Plant header -->
    <div class="card" style="margin-bottom:16px">
      <div class="flex gap-12" style="align-items:center;margin-bottom:14px">
        <div class="plant-avatar" style="width:64px;height:64px;font-size:2.2rem;border-color:${type.color||'#4caf50'}">${type.icon||'🌿'}</div>
        <div style="flex:1">
          <div style="font-size:1.3rem;font-weight:700">${plant.name}</div>
          <div class="text-muted text-sm">${plant.strain || type.label}</div>
          <div class="flex gap-8 mt-8">
            <span class="badge badge-green">${phase ? phase.name : '—'}</span>
            <span class="badge badge-blue">Jour ${days}</span>
            ${plant.medium ? `<span class="badge badge-purple">${plant.medium}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="flex-between text-xs text-dim mb-8">
        <span>Progression cycle</span><span>${pct}%</span>
      </div>
      <div class="progress-bar" style="height:10px">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="phase-timeline mt-8">
        ${phases.map(ph => `<div class="phase-seg phase-${ph.id} ${phase && phase.id === ph.id ? 'active' : ''}" title="${ph.name}"></div>`).join('')}
      </div>
    </div>

    <!-- Phase params -->
    ${phase && Object.keys(params).length > 0 ? `
    <div class="section-title">🎯 Paramètres cibles – ${phase.name}</div>
    <div class="param-grid mb-16">
      ${params.ph ? `
        <div class="param-card">
          <div class="param-header"><span class="param-name">⚗️ pH</span></div>
          <div><span class="param-value">${params.ph[0]}</span><span class="param-unit">–${params.ph[1]}</span></div>
          <div class="param-range">Idéal pour cette phase</div>
        </div>
      ` : ''}
      ${params.ec ? `
        <div class="param-card">
          <div class="param-header"><span class="param-name">⚡ EC</span></div>
          <div><span class="param-value">${params.ec[0]}</span><span class="param-unit">–${params.ec[1]} mS/cm</span></div>
          <div class="param-range">Conductivité cible</div>
        </div>
      ` : ''}
      ${params.temp ? `
        <div class="param-card">
          <div class="param-header"><span class="param-name">🌡️ Temp</span></div>
          <div><span class="param-value">${params.temp[0]}</span><span class="param-unit">–${params.temp[1]}°C</span></div>
          <div class="param-range">Température ambiante</div>
        </div>
      ` : ''}
      ${params.humidity ? `
        <div class="param-card">
          <div class="param-header"><span class="param-name">💧 HR</span></div>
          <div><span class="param-value">${params.humidity[0]}</span><span class="param-unit">–${params.humidity[1]}%</span></div>
          <div class="param-range">Humidité relative</div>
        </div>
      ` : ''}
      ${params.light !== undefined ? `
        <div class="param-card">
          <div class="param-header"><span class="param-name">💡 Lumière</span></div>
          <div><span class="param-value">${params.light}h</span><span class="param-unit">/jour</span></div>
          <div class="param-range">Photopériode</div>
        </div>
      ` : ''}
      ${params.vpd ? `
        <div class="param-card">
          <div class="param-header"><span class="param-name">🌬️ VPD</span></div>
          <div><span class="param-value">${params.vpd[0]}</span><span class="param-unit">–${params.vpd[1]} kPa</span></div>
          <div class="param-range">Déficit de pression de vapeur</div>
        </div>
      ` : ''}
    </div>
    ` : ''}

    <!-- Quick log -->
    <div class="flex-between mb-8">
      <div class="section-title" style="margin:0">📈 Historique mesures</div>
      <button class="btn btn-primary btn-sm" onclick="openLogForPlant('${plant.id}')">+ Logger</button>
    </div>
    ${logs.length === 0 ? `
      <div class="card text-center text-muted" style="padding:20px">Aucune mesure enregistrée pour cette plante</div>
    ` : `
      <div class="card">
        ${logs.map(l => `
          <div class="log-entry">
            <span class="log-date">${formatDateTime(l.date)}</span>
            <div class="log-values">
              ${l.ph ? `<span class="log-val"><span class="log-val-label">pH</span><span class="log-val-num">${l.ph}</span></span>` : ''}
              ${l.ec ? `<span class="log-val"><span class="log-val-label">EC</span><span class="log-val-num">${l.ec}</span></span>` : ''}
              ${l.temp ? `<span class="log-val"><span class="log-val-label">T°</span><span class="log-val-num">${l.temp}°C</span></span>` : ''}
              ${l.humidity ? `<span class="log-val"><span class="log-val-label">HR</span><span class="log-val-num">${l.humidity}%</span></span>` : ''}
            </div>
          </div>
        `).join('')}
        <button class="btn btn-ghost btn-sm mt-8" onclick="STATE.selectedPlantId='${plant.id}';navigate('parameters')">Voir tout →</button>
      </div>
    `}

    <!-- Plant notes -->
    ${plant.notes ? `
    <div class="section-title mt-16">📝 Notes</div>
    <div class="card"><p class="text-sm">${plant.notes}</p></div>
    ` : ''}

    <!-- Actions -->
    <div class="section-title mt-16">⚡ Actions</div>
    <div class="grid-2">
      <button class="btn btn-secondary" onclick="navigate('scanner')">🔬 Scanner</button>
      <button class="btn btn-secondary" onclick="STATE.selectedPlantId='${plant.id}';navigate('calendar')">📅 Agenda</button>
      <button class="btn btn-secondary" onclick="navigate('nutrients')">🧪 Dosages</button>
      <button class="btn btn-secondary" onclick="openLogForPlant('${plant.id}')">📏 Mesures</button>
    </div>
  `;
}

function openAddPlant() {
  let selectedType = 'cannabis_cbd';
  openModal(buildAddPlantForm(selectedType), '🌱 Ajouter une plante');
  setTimeout(() => {
    document.querySelectorAll('.plant-type-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.plant-type-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedType = btn.dataset.type;
        const strainsForType = (STRAINS||{})[selectedType] || [];
        const sel = document.getElementById('plant-strain-select');
        if (sel) sel.innerHTML = `<option value="">— Choisir (optionnel) —</option>` + strainsForType.map(s => `<option value="${s.name}">${s.name} ${s.thc ? `(THC:${s.thc}/CBD:${s.cbd})` : ''}</option>`).join('');
      };
    });
  }, 50);
}

window.openAddPlant = openAddPlant;

function buildAddPlantForm(type) {
  const strains = (STRAINS||{})[type] || [];
  const mediums = ['Terre', 'Coco', 'Hydro', 'Aéroponie', 'Sol', 'Autre'];
  return `
    <div class="form-group">
      <label class="form-label">Type de plante</label>
      <div class="plant-type-grid">
        ${(PLANT_TYPES||[]).map(t => `
          <div class="plant-type-btn ${t.id === type ? 'selected' : ''}" data-type="${t.id}">
            <span class="pt-icon">${t.icon}</span>
            <span class="pt-label">${t.label}</span>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Nom de ta plante *</label>
      <input type="text" id="plant-name" placeholder="Ex: White Widow #1" required>
    </div>
    <div class="form-group">
      <label class="form-label">Variété / Strain</label>
      <select id="plant-strain-select">
        <option value="">— Choisir (optionnel) —</option>
        ${strains.map(s => `<option value="${s.name}">${s.name}${s.thc ? ` (THC:${s.thc}/CBD:${s.cbd})` : ''}</option>`).join('')}
      </select>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Date de démarrage</label>
        <input type="date" id="plant-start" value="${today()}">
      </div>
      <div class="form-group">
        <label class="form-label">Milieu de culture</label>
        <select id="plant-medium">
          ${mediums.map(m => `<option value="${m}">${m}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Notes (optionnel)</label>
      <textarea id="plant-notes" rows="2" placeholder="Observations, caractéristiques..."></textarea>
    </div>
    <div class="modal-footer" style="padding:0;margin-top:12px">
      <button class="btn btn-secondary flex-1" onclick="closeModal()">Annuler</button>
      <button class="btn btn-primary flex-1" onclick="savePlant()">🌱 Créer</button>
    </div>
  `;
}

window.savePlant = function(editId = null) {
  const name = document.getElementById('plant-name')?.value?.trim();
  if (!name) { toast('Donne un nom à ta plante !', 'error'); return; }
  const typeBtn = document.querySelector('.plant-type-btn.selected');
  const type = typeBtn ? typeBtn.dataset.type : 'cannabis_cbd';
  const strain = document.getElementById('plant-strain-select')?.value || '';
  const start = document.getElementById('plant-start')?.value || today();
  const medium = document.getElementById('plant-medium')?.value || 'Terre';
  const notes = document.getElementById('plant-notes')?.value || '';

  if (editId) {
    const plant = STATE.plants.find(p => p.id === editId);
    if (plant) { Object.assign(plant, { name, type, strain, startDate: start, medium, notes }); }
  } else {
    STATE.plants.push({ id: uid(), name, type, strain, startDate: start, medium, notes, active: true, createdAt: new Date().toISOString() });
  }
  savePlants();
  updateEnvBadge();
  closeModal();
  toast(editId ? 'Plante mise à jour ✓' : `${name} ajoutée ✓`);
  STATE.selectedPlantId = null;
  navigate('plants');
};

function openEditPlant(id) {
  const plant = getPlant(id);
  if (!plant) return;
  openModal(buildAddPlantForm(plant.type), '✏️ Modifier la plante');
  setTimeout(() => {
    document.getElementById('plant-name').value = plant.name;
    const sel = document.querySelector(`.plant-type-btn[data-type="${plant.type}"]`);
    if (sel) { document.querySelectorAll('.plant-type-btn').forEach(b => b.classList.remove('selected')); sel.classList.add('selected'); }
    if (document.getElementById('plant-strain-select')) document.getElementById('plant-strain-select').value = plant.strain || '';
    if (document.getElementById('plant-start')) document.getElementById('plant-start').value = plant.startDate;
    if (document.getElementById('plant-medium')) document.getElementById('plant-medium').value = plant.medium || 'Terre';
    if (document.getElementById('plant-notes')) document.getElementById('plant-notes').value = plant.notes || '';
    // Replace save button
    const btn = document.querySelector('.modal-body .btn-primary');
    if (btn) btn.onclick = () => window.savePlant(id);
    document.querySelectorAll('.plant-type-btn').forEach(b => {
      b.onclick = () => {
        document.querySelectorAll('.plant-type-btn').forEach(x => x.classList.remove('selected'));
        b.classList.add('selected');
      };
    });
  }, 50);
}

window.openEditPlant = openEditPlant;

window.deletePlantConfirm = function(id) {
  const plant = getPlant(id);
  if (!plant) return;
  openModal(`
    <p>Es-tu sûr de vouloir supprimer <strong>${plant.name}</strong> ? Toutes les mesures associées seront perdues.</p>
    <div class="flex gap-8 mt-16">
      <button class="btn btn-secondary flex-1" onclick="closeModal()">Annuler</button>
      <button class="btn btn-danger flex-1" onclick="confirmDeletePlant('${id}')">🗑️ Supprimer</button>
    </div>
  `, 'Confirmer la suppression');
};

window.confirmDeletePlant = function(id) {
  const plant = getPlant(id);
  STATE.plants = STATE.plants.filter(p => p.id !== id);
  STATE.paramLogs = STATE.paramLogs.filter(l => l.plantId !== id);
  STATE.tasks = STATE.tasks.filter(t => t.plantId !== id);
  saveAll();
  updateEnvBadge();
  closeModal();
  toast(`${plant ? plant.name : 'Plante'} supprimée`);
  STATE.selectedPlantId = null;
  navigate('plants');
};

window.openLogForPlant = function(plantId) {
  const plant = getPlant(plantId);
  if (!plant) return;
  STATE.selectedPlantId = plantId;
  navigate('parameters');
};

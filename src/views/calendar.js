// Grow Calendar view
registerView('calendar', () => {
  const plants = STATE.plants.filter(p => p.active !== false);
  const selectedId = STATE.selectedPlantId || (plants[0] ? plants[0].id : null);

  if (plants.length === 0) {
    return `
      <div class="section-title">📅 Agenda de Culture</div>
      <div class="empty-state">
        <div class="empty-icon">🌱</div>
        <div class="empty-title">Aucune plante</div>
        <div class="empty-sub">Ajoute une plante pour voir son agenda de culture</div>
        <button class="btn btn-primary" onclick="navigate('plants')">+ Ajouter une plante</button>
      </div>
    `;
  }

  const plant = plants.find(p => p.id === selectedId) || plants[0];
  const phases = (GROWTH_PHASES||{})[plant.type] || [];
  const tasks = STATE.tasks.filter(t => t.plantId === plant.id).sort((a,b) => (a.due||'').localeCompare(b.due||''));
  const todayTasks = tasks.filter(t => !t.done && t.due === today());
  const upcoming = tasks.filter(t => !t.done && t.due > today()).slice(0,5);
  const done = tasks.filter(t => t.done).slice(0,5);

  return `
    <div class="flex-between mb-8">
      <div class="section-title" style="margin:0">📅 Agenda de Culture</div>
      <button class="btn btn-primary btn-sm" onclick="openAddTask('${plant.id}')">+ Tâche</button>
    </div>

    <!-- Plant selector -->
    <div class="calendar-plant-selector" id="cal-plant-selector">
      ${plants.map(p => {
        const type = (PLANT_TYPES||[]).find(t => t.id === p.type) || {};
        return `<div class="plant-pill ${p.id === plant.id ? 'active' : ''}" onclick="selectCalPlant('${p.id}')">
          ${type.icon||'🌿'} ${p.name}
        </div>`;
      }).join('')}
    </div>

    <!-- Phase timeline -->
    <div class="section-title">🌱 Cycle de culture – ${plant.name}</div>
    <div class="phase-cards">
      ${phases.map(ph => {
        const isActive = isCurrentPhase(plant, ph);
        return `
          <div class="phase-card ${isActive ? 'card' : ''}" style="${isActive ? 'border-color:'+ph.color : ''}">
            <div class="phase-card-glow" style="background:${ph.color}"></div>
            <div class="phase-card-name" style="color:${ph.color}">${ph.icon} ${ph.name}</div>
            <div class="phase-card-duration">${isActive ? '<span style="color:var(--accent)">EN COURS</span>' : ph.durationMin+'–'+ph.durationMax+'j'}</div>
            <div class="phase-card-range">${isActive ? 'Jour '+getPlantDayInPhase(plant)+' de la phase' : ph.durationMin+'–'+ph.durationMax+' jours'}</div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Grow timeline -->
    <div class="section-title mt-16">🗓️ Timeline</div>
    <div class="timeline">
      ${buildGrowTimeline(plant)}
    </div>

    <!-- Today tasks -->
    ${todayTasks.length > 0 ? `
    <div class="section-title mt-16">⚡ Aujourd'hui (${todayTasks.length})</div>
    <div class="task-list">
      ${todayTasks.map(t => taskItemHTML(t)).join('')}
    </div>
    ` : ''}

    <!-- Upcoming tasks -->
    <div class="section-title mt-16">📋 Tâches à venir</div>
    ${upcoming.length === 0 ? `
      <div class="card text-center text-muted" style="padding:20px">
        <div>Aucune tâche planifiée</div>
        <button class="btn btn-secondary btn-sm mt-8" onclick="generatePhaseTasks('${plant.id}')">🔄 Générer les tâches de la phase</button>
      </div>
    ` : `
      <div class="task-list">
        ${upcoming.map(t => taskItemHTML(t)).join('')}
      </div>
    `}

    <!-- Quick task generator -->
    <div class="card mt-12">
      <div class="text-sm font-bold mb-8">⚡ Générer automatiquement</div>
      <div class="text-xs text-muted mb-10">Génère les tâches récurrentes de la phase actuelle de ${plant.name}</div>
      <div class="flex gap-8">
        <button class="btn btn-secondary flex-1 btn-sm" onclick="generatePhaseTasks('${plant.id}')">🌱 Phase actuelle</button>
        <button class="btn btn-secondary flex-1 btn-sm" onclick="generateAllTasks('${plant.id}')">📋 Tout le cycle</button>
      </div>
    </div>

    <!-- Done tasks -->
    ${done.length > 0 ? `
    <div class="section-title mt-16">✅ Tâches terminées</div>
    <div class="task-list" style="opacity:0.6">
      ${done.map(t => taskItemHTML(t)).join('')}
    </div>
    ` : ''}
  `;
});

function isCurrentPhase(plant, phase) {
  const current = getPlantPhase(plant);
  return current && current.id === phase.id;
}

function buildGrowTimeline(plant) {
  const phases = (GROWTH_PHASES||{})[plant.type] || [];
  const start = new Date(plant.startDate);
  let entries = [];
  let elapsed = 0;

  phases.forEach(ph => {
    const dur = Math.round((ph.durationMin + ph.durationMax) / 2);
    const phStart = new Date(start); phStart.setDate(phStart.getDate() + elapsed);
    const phEnd = new Date(start); phEnd.setDate(phEnd.getDate() + elapsed + dur);
    const isActive = isCurrentPhase(plant, ph);
    const isPast = new Date() > phEnd;
    const status = isPast ? 'done' : isActive ? 'current' : 'upcoming';
    entries.push({ ph, phStart, phEnd, status, dur });
    elapsed += dur;
  });

  return entries.map(({ph, phStart, phEnd, status, dur}) => `
    <div class="timeline-entry">
      <div class="timeline-dot ${status}"></div>
      <div class="timeline-date">${formatDate(phStart.toISOString())} → ${formatDate(phEnd.toISOString())}</div>
      <div class="timeline-content" style="${status==='current' ? 'border-color:'+ph.color : ''}">
        <div class="timeline-phase" style="color:${ph.color}">${ph.icon} ${ph.name.toUpperCase()}</div>
        <div class="timeline-title">${dur} jours en moyenne</div>
        <div class="timeline-sub">
          ${ph.params && ph.params.ph ? `pH ${ph.params.ph[0]}–${ph.params.ph[1]} • ` : ''}
          ${ph.params && ph.params.ec ? `EC ${ph.params.ec[0]}–${ph.params.ec[1]} mS/cm • ` : ''}
          ${ph.params && ph.params.light !== undefined ? `💡 ${ph.params.light}h/j` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

function taskItemHTML(t) {
  const isOverdue = t.due && t.due < today() && !t.done;
  return `
    <div class="task-item">
      <div class="task-check ${t.done ? 'done' : ''}" onclick="toggleCalTask('${t.id}')"></div>
      <div class="task-content">
        <div class="task-name">${t.icon||'📌'} ${t.name}</div>
        <div class="task-meta">${t.freq || ''}</div>
      </div>
      <div style="display:flex;align-items:center;gap:6px">
        <div class="task-due ${isOverdue ? 'text-danger' : ''}">${t.due ? formatDate(t.due) : ''}</div>
        <button class="btn btn-icon btn-ghost" style="font-size:0.8rem" onclick="deleteCalTask('${t.id}')">×</button>
      </div>
    </div>
  `;
}

window.selectCalPlant = function(id) {
  STATE.selectedPlantId = id;
  navigate('calendar');
};

window.toggleCalTask = function(id) {
  const t = STATE.tasks.find(t => t.id === id);
  if (t) { t.done = !t.done; t.doneAt = t.done ? new Date().toISOString() : null; save('tasks', STATE.tasks); navigate('calendar'); }
};

window.deleteCalTask = function(id) {
  STATE.tasks = STATE.tasks.filter(t => t.id !== id);
  save('tasks', STATE.tasks);
  navigate('calendar');
};

window.generatePhaseTasks = function(plantId) {
  const plant = getPlant(plantId);
  if (!plant) return;
  const phase = getPlantPhase(plant);
  if (!phase) return;
  const templates = (PHASE_TASKS||{})[phase.id] || [];
  let added = 0;
  templates.forEach((tmpl, i) => {
    // Don't duplicate
    const exists = STATE.tasks.some(t => t.plantId === plantId && t.name === tmpl.name && !t.done);
    if (!exists) {
      STATE.tasks.push({ id: uid(), plantId, plantName: plant.name, name: tmpl.name, freq: tmpl.freq, icon: tmpl.icon, due: addDays(today(), i), done: false });
      added++;
    }
  });
  save('tasks', STATE.tasks);
  toast(`${added} tâche(s) générée(s) pour ${phase.name}`);
  navigate('calendar');
};

window.generateAllTasks = function(plantId) {
  const plant = getPlant(plantId);
  if (!plant) return;
  const phases = (GROWTH_PHASES||{})[plant.type] || [];
  let offset = 0;
  let added = 0;
  phases.forEach(phase => {
    const dur = Math.round((phase.durationMin + phase.durationMax) / 2);
    const templates = (PHASE_TASKS||{})[phase.id] || [];
    templates.forEach((tmpl, i) => {
      const due = addDays(plant.startDate, offset + Math.min(i * 7, dur - 1));
      const exists = STATE.tasks.some(t => t.plantId === plantId && t.name === tmpl.name && t.due === due);
      if (!exists) {
        STATE.tasks.push({ id: uid(), plantId, plantName: plant.name, name: tmpl.name, freq: tmpl.freq, icon: tmpl.icon, due, done: false, phase: phase.id });
        added++;
      }
    });
    offset += dur;
  });
  save('tasks', STATE.tasks);
  toast(`${added} tâches générées pour tout le cycle !`);
  navigate('calendar');
};

function openAddTask(plantId) {
  const plant = getPlant(plantId);
  openModal(`
    <div class="form-group">
      <label class="form-label">Nom de la tâche *</label>
      <input type="text" id="task-name" placeholder="Ex: Mesure pH + EC">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Icône</label>
        <select id="task-icon">
          <option value="💧">💧 Arrosage</option>
          <option value="📏">📏 Mesures</option>
          <option value="✂️">✂️ Training</option>
          <option value="🔍">🔍 Inspection</option>
          <option value="🌬️">🌬️ Ventilation</option>
          <option value="🧪">🧪 Engrais</option>
          <option value="🚿">🚿 Flush</option>
          <option value="📸">📸 Photo</option>
          <option value="📌">📌 Autre</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Date d'échéance</label>
        <input type="date" id="task-due" value="${today()}">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Fréquence</label>
      <select id="task-freq">
        <option value="unique">Une fois</option>
        <option value="quotidien">Quotidien</option>
        <option value="2x / semaine">2x / semaine</option>
        <option value="hebdomadaire">Hebdomadaire</option>
        <option value="au besoin">Au besoin</option>
      </select>
    </div>
    <div class="modal-footer" style="padding:0;margin-top:12px">
      <button class="btn btn-secondary flex-1" onclick="closeModal()">Annuler</button>
      <button class="btn btn-primary flex-1" onclick="saveTask('${plantId}')">+ Ajouter</button>
    </div>
  `, '📅 Nouvelle tâche');
}
window.openAddTask = openAddTask;

window.saveTask = function(plantId) {
  const name = document.getElementById('task-name')?.value?.trim();
  if (!name) { toast('Donne un nom à la tâche', 'error'); return; }
  const plant = getPlant(plantId);
  STATE.tasks.push({
    id: uid(), plantId, plantName: plant ? plant.name : '',
    name, icon: document.getElementById('task-icon')?.value || '📌',
    due: document.getElementById('task-due')?.value || today(),
    freq: document.getElementById('task-freq')?.value || 'unique',
    done: false,
  });
  save('tasks', STATE.tasks);
  closeModal();
  toast('Tâche ajoutée ✓');
  navigate('calendar');
};

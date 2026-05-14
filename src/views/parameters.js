// Parameters logger view
registerView('parameters', () => {
  const plants = STATE.plants.filter(p => p.active !== false);
  const selectedId = STATE.selectedPlantId || (plants[0] ? plants[0].id : null);
  const plant = plants.find(p => p.id === selectedId) || plants[0];
  const logs = plant ? getLogsForPlant(plant.id, 30) : STATE.paramLogs.slice(0,30);
  const lastLog = logs[0] || null;
  const phase = plant ? getPlantPhase(plant) : null;
  const params = phase && phase.params ? phase.params : {};

  return `
    <div class="flex-between mb-12">
      <div class="section-title" style="margin:0">📈 Paramètres</div>
      <button class="btn btn-primary btn-sm" onclick="openParamLogModal(${plant ? `'${plant.id}'` : 'null'})">+ Logger</button>
    </div>

    <!-- Plant selector -->
    ${plants.length > 0 ? `
    <div class="calendar-plant-selector mb-12">
      <div class="plant-pill ${!selectedId ? 'active' : ''}" onclick="selectParamPlant(null)">Tous</div>
      ${plants.map(p => {
        const type = (PLANT_TYPES||[]).find(t => t.id === p.type) || {};
        return `<div class="plant-pill ${p.id === selectedId ? 'active' : ''}" onclick="selectParamPlant('${p.id}')">${type.icon||'🌿'} ${p.name}</div>`;
      }).join('')}
    </div>
    ` : ''}

    <!-- Current readings -->
    ${lastLog ? `
    <div class="section-title">🎯 Dernière mesure</div>
    <div class="param-grid mb-16">
      ${lastLog.ph ? paramCard('⚗️', 'pH', lastLog.ph, params.ph ? `Cible: ${params.ph[0]}–${params.ph[1]}` : '5.8–6.5', getParamStatus(lastLog.ph, params.ph || [5.8, 6.5])) : ''}
      ${lastLog.ec ? paramCard('⚡', 'EC', lastLog.ec+' mS/cm', params.ec ? `Cible: ${params.ec[0]}–${params.ec[1]}` : '1.2–2.0', getParamStatus(lastLog.ec, params.ec || [1.0, 2.5])) : ''}
      ${lastLog.temp ? paramCard('🌡️', 'Température', lastLog.temp+'°C', params.temp ? `Cible: ${params.temp[0]}–${params.temp[1]}°C` : '20–26°C', getParamStatus(lastLog.temp, params.temp || [18, 28])) : ''}
      ${lastLog.humidity ? paramCard('💧', 'Humidité', lastLog.humidity+'%', params.humidity ? `Cible: ${params.humidity[0]}–${params.humidity[1]}%` : '40–70%', getParamStatus(lastLog.humidity, params.humidity || [40, 75])) : ''}
      ${lastLog.co2 ? paramCard('💨', 'CO2', lastLog.co2+' ppm', '800–1200 ppm', getParamStatus(lastLog.co2, [400, 1500])) : ''}
      ${lastLog.ppfd ? paramCard('☀️', 'PPFD', lastLog.ppfd+' μmol', '400–900 μmol', getParamStatus(lastLog.ppfd, [200, 1200])) : ''}
    </div>
    ` : `
    <div class="card text-center mb-16" style="padding:24px">
      <div style="font-size:2rem">📏</div>
      <div class="text-muted mt-8">Aucune mesure enregistrée${plant ? ' pour ' + plant.name : ''}</div>
      <button class="btn btn-primary btn-sm mt-12" onclick="openParamLogModal(${plant ? `'${plant.id}'` : 'null'})">+ Première mesure</button>
    </div>
    `}

    <!-- Phase targets reminder -->
    ${plant && phase && Object.keys(params).length > 0 ? `
    <div class="card mb-16" style="border-color:${phase.color||'var(--border)'}">
      <div class="text-xs font-bold text-muted mb-8">${phase.icon} CIBLES DE PHASE – ${phase.name.toUpperCase()}</div>
      <div style="display:flex;flex-wrap:wrap;gap:10px">
        ${params.ph ? `<span class="badge badge-blue">pH ${params.ph[0]}–${params.ph[1]}</span>` : ''}
        ${params.ec ? `<span class="badge badge-green">EC ${params.ec[0]}–${params.ec[1]}</span>` : ''}
        ${params.temp ? `<span class="badge badge-orange">🌡️ ${params.temp[0]}–${params.temp[1]}°C</span>` : ''}
        ${params.humidity ? `<span class="badge badge-blue">💧 ${params.humidity[0]}–${params.humidity[1]}%</span>` : ''}
        ${params.light !== undefined ? `<span class="badge badge-yellow">💡 ${params.light}h/j</span>` : ''}
        ${params.vpd ? `<span class="badge badge-purple">VPD ${params.vpd[0]}–${params.vpd[1]} kPa</span>` : ''}
      </div>
    </div>
    ` : ''}

    <!-- Mini charts -->
    ${logs.length >= 3 ? `
    <div class="section-title">📊 Graphiques (30 derniers)</div>
    <div class="grid-2 mb-16">
      ${miniChart(logs, 'ph', '⚗️ pH', [5.8, 6.5], '#29b6f6')}
      ${miniChart(logs, 'ec', '⚡ EC', [1.0, 2.5], '#4caf50')}
      ${miniChart(logs, 'temp', '🌡️ Temp°C', [18, 30], '#ff9800')}
      ${miniChart(logs, 'humidity', '💧 Humidité%', [40, 70], '#ab47bc')}
    </div>
    ` : ''}

    <!-- Log history -->
    <div class="section-title">📋 Historique</div>
    ${logs.length === 0 ? `<div class="card text-center text-muted" style="padding:20px">Aucun log</div>` : `
      <div class="card">
        ${logs.map(l => `
          <div class="log-entry">
            <span class="log-date">${formatDateTime(l.date)}</span>
            <div class="log-values">
              ${l.ph ? `<span class="log-val"><span class="log-val-label">pH</span><span class="log-val-num ${getLogClass(l.ph,'ph')}">${l.ph}</span></span>` : ''}
              ${l.ec ? `<span class="log-val"><span class="log-val-label">EC</span><span class="log-val-num ${getLogClass(l.ec,'ec')}">${l.ec}</span></span>` : ''}
              ${l.temp ? `<span class="log-val"><span class="log-val-label">T°</span><span class="log-val-num">${l.temp}°C</span></span>` : ''}
              ${l.humidity ? `<span class="log-val"><span class="log-val-label">HR</span><span class="log-val-num">${l.humidity}%</span></span>` : ''}
              ${l.co2 ? `<span class="log-val"><span class="log-val-label">CO2</span><span class="log-val-num">${l.co2}ppm</span></span>` : ''}
              ${l.ppfd ? `<span class="log-val"><span class="log-val-label">PPFD</span><span class="log-val-num">${l.ppfd}</span></span>` : ''}
            </div>
            <button class="btn btn-icon btn-ghost text-xs" onclick="deleteLog('${l.id}')" style="font-size:0.8rem;flex-shrink:0">×</button>
          </div>
        `).join('')}
        ${logs.length >= 20 ? `<div class="text-xs text-dim text-center mt-8">Affichage des 30 dernières mesures</div>` : ''}
      </div>
    `}

    <!-- VPD Calculator -->
    <div class="card mt-16">
      <div class="card-title mb-12">🌬️ Calculateur VPD</div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Température (°C)</label>
          <input type="number" id="vpd-temp" placeholder="24" step="0.5" oninput="calcVPD()">
        </div>
        <div class="form-group">
          <label class="form-label">Humidité (%)</label>
          <input type="number" id="vpd-rh" placeholder="60" step="1" oninput="calcVPD()">
        </div>
      </div>
      <div id="vpd-result" class="text-center mt-8"></div>
    </div>
  `;
});

function paramCard(icon, name, value, range, status) {
  return `
    <div class="param-card">
      <div class="param-header">
        <span class="param-name">${icon} ${name}</span>
        <span class="param-status ${status}"></span>
      </div>
      <div><span class="param-value">${value}</span></div>
      <div class="param-range">${range}</div>
    </div>
  `;
}

function getParamStatus(val, range) {
  const n = parseFloat(val);
  const [min, max] = range;
  if (n < min - (max-min)*0.1 || n > max + (max-min)*0.1) return 'bad';
  if (n < min || n > max) return 'warn';
  return 'ok';
}
function getLogClass(val, type) {
  if (type === 'ph') { const n=parseFloat(val); return n<5.5||n>7.0?'log-bad':n<5.8||n>6.5?'log-warn':'log-ok'; }
  if (type === 'ec') { const n=parseFloat(val); return n>3.0?'log-bad':n>2.5?'log-warn':'log-ok'; }
  return '';
}

function miniChart(logs, field, title, ideal, color) {
  const vals = logs.filter(l => l[field]).map(l => parseFloat(l[field])).slice(0,14).reverse();
  if (vals.length < 2) return '';
  const max = Math.max(...vals, ideal[1]) * 1.1;
  const min = Math.min(...vals, ideal[0]) * 0.9;
  const range = max - min || 1;
  const bars = vals.map(v => {
    const h = Math.max(4, Math.round(((v - min) / range) * 36));
    const inRange = v >= ideal[0] && v <= ideal[1];
    return `<div class="chart-bar" style="height:${h}px;background:${inRange ? color : 'var(--danger)'}" title="${v}"></div>`;
  }).join('');
  const last = vals[vals.length-1];
  return `
    <div class="card" style="padding:12px">
      <div class="flex-between mb-6">
        <span class="text-xs font-bold text-muted">${title}</span>
        <span class="text-xs" style="color:${color}">${last}</span>
      </div>
      <div class="mini-chart">${bars}</div>
      <div class="text-xs text-dim mt-4">Cible: ${ideal[0]}–${ideal[1]}</div>
    </div>
  `;
}

window.selectParamPlant = function(id) {
  STATE.selectedPlantId = id;
  navigate('parameters');
};

window.deleteLog = function(id) {
  STATE.paramLogs = STATE.paramLogs.filter(l => l.id !== id);
  save('paramLogs', STATE.paramLogs);
  navigate('parameters');
};

window.openParamLogModal = function(plantId) {
  const plants = STATE.plants.filter(p => p.active !== false);
  const plant = plantId ? getPlant(plantId) : null;
  openModal(`
    <div class="form-group">
      <label class="form-label">Plante</label>
      <select id="plog-plant">
        <option value="">— Général —</option>
        ${plants.map(p => `<option value="${p.id}" ${plantId === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}
      </select>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">pH</label>
        <input type="number" id="plog-ph" placeholder="6.0" step="0.1" min="0" max="14">
      </div>
      <div class="form-group">
        <label class="form-label">EC (mS/cm)</label>
        <input type="number" id="plog-ec" placeholder="1.5" step="0.1" min="0">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Température (°C)</label>
        <input type="number" id="plog-temp" placeholder="24" step="0.5">
      </div>
      <div class="form-group">
        <label class="form-label">Humidité (%)</label>
        <input type="number" id="plog-humidity" placeholder="55" step="1" min="0" max="100">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">CO2 (ppm)</label>
        <input type="number" id="plog-co2" placeholder="800" step="50">
      </div>
      <div class="form-group">
        <label class="form-label">PPFD (μmol/m²/s)</label>
        <input type="number" id="plog-ppfd" placeholder="600" step="10">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">pH eau d'entrée</label>
        <input type="number" id="plog-ph-in" placeholder="7.2" step="0.1">
      </div>
      <div class="form-group">
        <label class="form-label">Temp solution</label>
        <input type="number" id="plog-water-temp" placeholder="20" step="0.5">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Notes</label>
      <textarea id="plog-notes" rows="2" placeholder="Observations..."></textarea>
    </div>
    <div class="modal-footer" style="padding:0;margin-top:12px">
      <button class="btn btn-secondary flex-1" onclick="closeModal()">Annuler</button>
      <button class="btn btn-primary flex-1" onclick="saveParamLog()">💾 Enregistrer</button>
    </div>
  `, '📏 Nouvelles mesures');
};

window.saveParamLog = function() {
  const plantId = document.getElementById('plog-plant')?.value || null;
  const plant = plantId ? STATE.plants.find(p => p.id === plantId) : null;
  const log = {
    plantId: plantId || null,
    plantName: plant ? plant.name : 'Général',
    ph: document.getElementById('plog-ph')?.value,
    ec: document.getElementById('plog-ec')?.value,
    temp: document.getElementById('plog-temp')?.value,
    humidity: document.getElementById('plog-humidity')?.value,
    co2: document.getElementById('plog-co2')?.value,
    ppfd: document.getElementById('plog-ppfd')?.value,
    phIn: document.getElementById('plog-ph-in')?.value,
    waterTemp: document.getElementById('plog-water-temp')?.value,
    notes: document.getElementById('plog-notes')?.value,
  };
  Object.keys(log).forEach(k => { if (log[k] === '' || log[k] === null || log[k] === undefined) delete log[k]; });
  if (!log.ph && !log.ec && !log.temp) { toast('Remplis au moins un paramètre', 'error'); return; }
  addParamLog(log);
  closeModal();
  toast('Mesures enregistrées ✓');
  navigate('parameters');
};

// VPD Calculator
window.calcVPD = function() {
  const t = parseFloat(document.getElementById('vpd-temp')?.value);
  const rh = parseFloat(document.getElementById('vpd-rh')?.value);
  if (isNaN(t) || isNaN(rh)) return;
  // Tetens formula
  const es = 0.6108 * Math.exp((17.27 * t) / (t + 237.3));
  const ea = (rh / 100) * es;
  const vpd = es - ea;
  const vpdRound = vpd.toFixed(2);
  let status, color, advice;
  if (vpd < 0.4) { status = 'Trop bas – risque de moisissures'; color = 'var(--info)'; advice = 'Augmente la température ou baisse l\'humidité'; }
  else if (vpd < 0.8) { status = 'Idéal pour germination/plantule'; color = 'var(--primary)'; advice = 'Parfait pour les jeunes plantes'; }
  else if (vpd < 1.2) { status = 'Idéal pour croissance'; color = 'var(--primary)'; advice = 'Zone optimale de croissance'; }
  else if (vpd < 1.6) { status = 'Idéal pour floraison'; color = 'var(--secondary)'; advice = 'Zone optimale de floraison'; }
  else { status = 'Trop élevé – stress hydrique'; color = 'var(--danger)'; advice = 'Augmente l\'humidité ou baisse la température'; }

  document.getElementById('vpd-result').innerHTML = `
    <div style="font-size:1.8rem;font-weight:700;color:${color}">${vpdRound} kPa</div>
    <div class="text-sm font-bold" style="color:${color}">${status}</div>
    <div class="text-xs text-muted mt-4">${advice}</div>
  `;
};

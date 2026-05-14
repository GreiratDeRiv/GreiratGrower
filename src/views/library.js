// Deficiency Library view
registerView('library', () => {
  return `
    <div class="section-title">📚 Bibliothèque</div>

    <!-- Search -->
    <div class="library-search mb-12">
      <span class="library-search-icon">🔍</span>
      <input type="text" id="lib-search" placeholder="Rechercher : azote, taches, araignées..." oninput="filterLibrary()">
    </div>

    <!-- Filter tabs -->
    <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:16px;scrollbar-width:none">
      <button class="vol-btn active" id="filter-all" onclick="filterByTag('all')">Tout</button>
      <button class="vol-btn" id="filter-macronutrient" onclick="filterByTag('macronutrient')">Macro-nutriments</button>
      <button class="vol-btn" id="filter-micronutrient" onclick="filterByTag('micronutrient')">Oligo-éléments</button>
      <button class="vol-btn" id="filter-disease" onclick="filterByTag('disease')">Maladies</button>
      <button class="vol-btn" id="filter-pest" onclick="filterByTag('pest')">Nuisibles</button>
      <button class="vol-btn" id="filter-cultural" onclick="filterByTag('cultural')">Cultural</button>
      <button class="vol-btn" id="filter-environmental" onclick="filterByTag('environmental')">Environnement</button>
    </div>

    <!-- Grid -->
    <div class="deficiency-grid" id="def-grid">
      ${(DEFICIENCIES||[]).map(def => defCardHTML(def)).join('')}
    </div>

    <!-- Detail panel (hidden by default) -->
    <div id="def-detail-panel" style="display:none"></div>
  `;
});

function defCardHTML(def) {
  return `
    <div class="deficiency-card" onclick="showDefDetail('${def.id}')" data-tags="${(def.tags||[]).join(',')}" data-name="${def.name.toLowerCase()}" data-type="${(def.type||'').toLowerCase()}">
      <div class="deficiency-banner" style="background:${def.banner||def.color}"></div>
      <div class="deficiency-body">
        <div class="deficiency-name">${def.emoji} ${def.name}</div>
        <div class="deficiency-type">${def.type}</div>
        <div class="deficiency-symptoms">
          ${(def.symptoms||[]).slice(0,3).map(s => `<span class="symptom-chip">${s}</span>`).join('')}
        </div>
      </div>
    </div>
  `;
}

window.filterByTag = function(tag) {
  document.querySelectorAll('[id^="filter-"]').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(`filter-${tag}`);
  if (btn) btn.classList.add('active');

  document.querySelectorAll('#def-grid .deficiency-card').forEach(card => {
    const tags = card.dataset.tags || '';
    if (tag === 'all' || tags.includes(tag)) card.style.display = '';
    else card.style.display = 'none';
  });
  // Hide detail
  document.getElementById('def-detail-panel').style.display = 'none';
};

window.filterLibrary = function() {
  const q = (document.getElementById('lib-search')?.value || '').toLowerCase().trim();
  document.querySelectorAll('#def-grid .deficiency-card').forEach(card => {
    const searchable = (card.dataset.name || '') + ' ' + (card.dataset.type || '') + ' ' + (card.dataset.tags || '');
    card.style.display = !q || searchable.includes(q) ? '' : 'none';
  });
};

window.showDefDetail = function(id) {
  const def = (DEFICIENCIES||[]).find(d => d.id === id);
  if (!def) return;
  const panel = document.getElementById('def-detail-panel');
  const grid = document.getElementById('def-grid');
  if (!panel) return;

  grid.style.display = 'none';
  panel.style.display = 'block';
  panel.innerHTML = `
    <button class="btn btn-ghost btn-sm mb-16" onclick="closeDefDetail()">← Retour</button>

    <div class="def-detail-header">
      <div class="def-emoji">${def.emoji}</div>
      <div>
        <div style="font-size:1.2rem;font-weight:700">${def.name}</div>
        <div class="text-muted">${def.type}</div>
        <div class="flex gap-8 mt-8">
          ${(def.tags||[]).map(t => `<span class="badge badge-green">${t}</span>`).join('')}
          <span class="badge badge-${def.severity === 'critical' ? 'red' : def.severity === 'high' ? 'orange' : 'yellow'}">${def.severity||'moyen'}</span>
        </div>
      </div>
    </div>

    <!-- Symptoms -->
    <div class="card mb-12">
      <div class="text-xs font-bold text-muted mb-8">🔍 SYMPTÔMES VISIBLES</div>
      <ul class="def-causes">
        ${(def.symptoms||[]).map(s => `<li><span>${s}</span></li>`).join('')}
      </ul>
    </div>

    <!-- Visual description -->
    ${def.visual ? `
    <div class="card mb-12" style="background:rgba(76,175,80,0.05)">
      <div class="text-xs font-bold text-muted mb-8">👁️ ASPECT VISUEL</div>
      <div class="text-sm">${def.visual}</div>
    </div>
    ` : ''}

    <!-- Parts affected -->
    ${(def.affects||[]).length > 0 ? `
    <div class="card mb-12">
      <div class="text-xs font-bold text-muted mb-8">🎯 PARTIES AFFECTÉES</div>
      ${def.affects.map(a => `<div class="text-sm mb-4">• ${a}</div>`).join('')}
    </div>
    ` : ''}

    <!-- Causes -->
    <div class="card mb-12">
      <div class="text-xs font-bold text-muted mb-8">⚠️ CAUSES PROBABLES</div>
      <ul class="def-causes">
        ${(def.causes||[]).map(c => `<li><span>${c}</span></li>`).join('')}
      </ul>
    </div>

    <!-- Fix steps -->
    <div class="card mb-12" style="border-color:var(--primary)">
      <div class="text-xs font-bold mb-8" style="color:var(--primary-light)">✅ SOLUTION ÉTAPE PAR ÉTAPE</div>
      ${(def.fix_steps||[def.fix||'Voir description']).map((step, i) => `
        <div style="display:flex;gap:10px;margin-bottom:8px">
          <div style="width:22px;height:22px;border-radius:50%;background:var(--primary);color:#000;display:flex;align-items:center;justify-content:center;font-size:0.72rem;font-weight:700;flex-shrink:0">${i+1}</div>
          <div class="text-sm">${step}</div>
        </div>
      `).join('')}
    </div>

    <!-- Phases concerned -->
    ${(def.phase||[]).length > 0 && def.phase[0] !== 'all' ? `
    <div class="card mb-12">
      <div class="text-xs font-bold text-muted mb-8">🗓️ PHASES CONCERNÉES</div>
      <div class="flex gap-8">
        ${def.phase.map(p => {
          const phases = ['germination','seedling','vegetation','early_flowering','flowering'];
          const labels = {'germination':'Germination','seedling':'Plantule','vegetation':'Croissance','early_flowering':'Début floraison','flowering':'Floraison','all':'Toutes'};
          return `<span class="badge badge-purple">${labels[p]||p}</span>`;
        }).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Quick actions -->
    <div class="grid-2">
      <button class="btn btn-secondary" onclick="navigate('scanner')">🔬 Scanner plante</button>
      <button class="btn btn-secondary" onclick="navigate('nutrients')">🧪 Ajuster engrais</button>
    </div>
  `;
};

window.closeDefDetail = function() {
  document.getElementById('def-detail-panel').style.display = 'none';
  document.getElementById('def-grid').style.display = 'grid';
};

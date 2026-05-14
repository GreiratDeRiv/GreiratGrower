// Nutrient Calculator view
registerView('nutrients', () => {
  const savedBrandId = load('selectedBrand', 'biobizz');
  const savedPhase = load('selectedNutPhase', 'vegetation');
  const savedVolume = load('selectedVolume', 10);
  const brand = (NUTRIENT_BRANDS||[]).find(b => b.id === savedBrandId) || (NUTRIENT_BRANDS||[])[0];

  return `
    <div class="section-title">🧪 Calculateur d'Engrais</div>

    <!-- Brand selector -->
    <div class="section-title" style="font-size:0.82rem">Choisir ta gamme</div>
    <div class="nutrient-brand-grid mb-16">
      ${(NUTRIENT_BRANDS||[]).map(b => `
        <div class="brand-card ${b.id === savedBrandId ? 'selected' : ''}" onclick="selectNutBrand('${b.id}')">
          <div class="brand-logo">${b.logo}</div>
          <div class="brand-name">${b.name}</div>
          <div class="brand-type">${b.type}</div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;margin-top:6px">
            ${(b.medium||[]).map(m => `<span class="badge badge-green" style="font-size:0.62rem">${m}</span>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>

    ${brand && !brand.custom ? `
    <!-- Phase selector -->
    <div class="section-title" style="font-size:0.82rem">Phase de culture</div>
    <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;margin-bottom:16px;scrollbar-width:none">
      ${(NUTRIENT_PHASES||[]).map(ph => `
        <button class="vol-btn ${ph.id === savedPhase ? 'active' : ''}" onclick="selectNutPhase('${ph.id}')" style="flex-shrink:0">
          ${ph.icon} ${ph.label}
        </button>
      `).join('')}
    </div>

    <!-- Volume selector -->
    <div class="flex-between mb-4">
      <div class="section-title" style="font-size:0.82rem;margin:0">Volume (litres)</div>
      <input type="number" id="nut-volume-input" value="${savedVolume}" min="1" max="1000" step="1"
        style="width:80px;text-align:center;font-weight:700;font-size:1rem"
        onchange="updateNutVolume(this.value)">
    </div>
    <div class="volume-selector mb-16">
      ${[1,5,10,20,50,100].map(v => `<button class="vol-btn ${v === savedVolume ? 'active' : ''}" onclick="setNutVolume(${v})">${v}L</button>`).join('')}
    </div>

    <!-- EC target -->
    ${savedPhase && (EC_TARGETS||{})[savedPhase] ? `
    <div class="card mb-12" style="border-color:var(--primary)">
      <div class="flex-between">
        <div>
          <div class="text-xs font-bold text-muted">⚡ EC CIBLE – ${savedPhase.toUpperCase()}</div>
          <div style="font-size:1.2rem;font-weight:700;color:var(--primary-light)">
            ${EC_TARGETS[savedPhase].min} – ${EC_TARGETS[savedPhase].max} mS/cm
          </div>
          <div class="text-xs text-dim">Objectif : ${EC_TARGETS[savedPhase].target} mS/cm</div>
        </div>
        <div style="font-size:2rem">⚡</div>
      </div>
    </div>
    ` : ''}

    <!-- Dosage table -->
    <div class="section-title" style="font-size:0.82rem">📋 Dosages pour ${savedVolume}L – ${(NUTRIENT_PHASES||[]).find(p=>p.id===savedPhase)?.label||''}</div>
    ${renderDosageTable(brand, savedPhase, savedVolume)}

    <!-- Tips -->
    <div class="card mt-12" style="background:rgba(76,175,80,0.05)">
      <div class="text-xs font-bold text-muted mb-8">💡 CONSEILS DE PRÉPARATION</div>
      <div class="text-sm" style="line-height:1.8">
        1. Commencer avec de l'eau à pH neutre (7.0)<br>
        2. Ajouter les engrais dans l'ordre indiqué ci-dessus<br>
        3. Mélanger entre chaque ajout<br>
        4. Vérifier l'EC<br>
        5. Corriger le pH (cible : 5.8–6.5 selon le milieu)<br>
        6. Arroser jusqu'à 10–20% de ruissellement
      </div>
    </div>

    <!-- pH targets by medium -->
    <div class="card mt-12">
      <div class="text-xs font-bold text-muted mb-10">⚗️ CIBLES DE pH PAR MILIEU</div>
      <div class="grid-2">
        ${[
          {name:'Terre', range:'6.0–7.0', ideal:'6.5'},
          {name:'Coco', range:'5.8–6.3', ideal:'6.0'},
          {name:'Hydro', range:'5.5–6.2', ideal:'5.8'},
          {name:'Aéroponie', range:'5.5–6.0', ideal:'5.8'},
        ].map(m => `
          <div style="padding:8px;background:var(--card2);border-radius:8px;text-align:center">
            <div class="text-sm font-bold">${m.name}</div>
            <div style="font-size:1.1rem;font-weight:700;color:var(--primary-light)">${m.range}</div>
            <div class="text-xs text-dim">Idéal : ${m.ideal}</div>
          </div>
        `).join('')}
      </div>
    </div>

    ` : brand && brand.custom ? `
    <!-- Custom brand builder -->
    <div class="card" style="margin-top:8px">
      <div class="text-sm text-muted mb-12">Configure ta propre gamme d'engrais avec les dosages sur mesure</div>
      <button class="btn btn-primary btn-full" onclick="openCustomBrandBuilder()">✏️ Configurer ma gamme</button>
    </div>
    ` : ''}
  `;
});

function renderDosageTable(brand, phaseId, volume) {
  if (!brand || !brand.schedule || !brand.schedule[phaseId]) {
    return `<div class="card text-center text-muted" style="padding:20px">Pas de programme pour cette phase</div>`;
  }
  const schedule = brand.schedule[phaseId];
  const products = brand.products || [];
  const rows = products.map(prod => {
    const dosePer = schedule[prod.id] || 0;
    const doseTotal = (dosePer * volume).toFixed(1);
    if (dosePer === 0) return null;
    return { prod, dosePer, doseTotal };
  }).filter(Boolean);

  if (rows.length === 0) return `<div class="card text-center text-muted" style="padding:16px">Eau seule (flush)</div>`;

  return `
    <div class="card" style="padding:0;overflow:hidden">
      ${rows.map(({prod, dosePer, doseTotal}) => `
        <div class="nutrient-product">
          <div class="product-color" style="background:${prod.color}"></div>
          <div style="flex:1">
            <div class="product-name">${prod.name}</div>
            <div class="product-role">${prod.role}</div>
          </div>
          <div style="text-align:right">
            <div class="dose-ml">${doseTotal} ml</div>
            <div class="text-xs text-dim">${dosePer} ml/L</div>
          </div>
        </div>
      `).join('')}
      <div style="padding:12px;background:var(--card2);border-top:1px solid var(--border)">
        <div class="flex-between text-sm">
          <span class="text-muted">Volume total :</span>
          <span class="font-bold">${volume} L</span>
        </div>
        <div class="flex-between text-sm mt-4">
          <span class="text-muted">Produits :</span>
          <span class="font-bold">${rows.length}</span>
        </div>
      </div>
    </div>
  `;
}

window.selectNutBrand = function(id) {
  save('selectedBrand', id);
  navigate('nutrients');
};

window.selectNutPhase = function(id) {
  save('selectedNutPhase', id);
  navigate('nutrients');
};

window.setNutVolume = function(v) {
  save('selectedVolume', v);
  navigate('nutrients');
};

window.updateNutVolume = function(v) {
  const n = parseInt(v);
  if (n > 0) { save('selectedVolume', n); navigate('nutrients'); }
};

window.openCustomBrandBuilder = function() {
  openModal(`
    <p class="text-sm text-muted mb-12">Fonctionnalité en cours de développement. Tu pourras bientôt créer ta propre gamme d'engrais avec des dosages personnalisés.</p>
    <div class="text-center" style="font-size:3rem">🚧</div>
    <button class="btn btn-secondary btn-full mt-12" onclick="closeModal()">Fermer</button>
  `, '🔧 Gamme personnalisée');
};

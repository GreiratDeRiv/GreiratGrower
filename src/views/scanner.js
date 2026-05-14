// Scanner IA view – Camera + Claude Vision + Symptom checker
registerView('scanner', () => {
  return `
    <div class="section-title">🔬 Scanner IA</div>

    <!-- Mode tabs -->
    <div class="flex gap-8 mb-16" id="scanner-tabs">
      <button class="btn btn-primary" id="tab-camera" onclick="switchScannerTab('camera')">📷 Camera</button>
      <button class="btn btn-secondary" id="tab-symptoms" onclick="switchScannerTab('symptoms')">🩺 Symptômes</button>
      <button class="btn btn-secondary" id="tab-gallery" onclick="switchScannerTab('gallery')">🖼️ Galerie</button>
    </div>

    <!-- Camera tab -->
    <div id="scanner-camera-tab">
      <div class="scanner-container">
        <div class="camera-preview" id="camera-preview-box">
          <video id="camera-video" autoplay playsinline style="display:none;width:100%;max-height:340px;object-fit:cover"></video>
          <canvas id="camera-canvas" style="display:none"></canvas>
          <img id="camera-capture" style="display:none;width:100%;max-height:340px;object-fit:cover" alt="Capture">
          <div id="camera-placeholder" style="padding:48px;text-align:center;background:#000">
            <div style="font-size:3rem">📷</div>
            <div class="text-muted mt-8">Caméra non démarrée</div>
          </div>
          <div class="camera-overlay" id="scan-overlay" style="display:none">
            <div class="scan-frame">
              <div class="scan-line"></div>
            </div>
          </div>
        </div>

        <div class="scanner-actions">
          <button class="btn btn-secondary" id="btn-start-camera" onclick="startCamera()">📷 Démarrer</button>
          <button class="capture-btn" id="btn-capture" onclick="capturePhoto()" style="display:none" title="Capturer">📸</button>
          <button class="btn btn-secondary" id="btn-retake" onclick="retakePhoto()" style="display:none">🔄 Reprendre</button>
          <button class="btn btn-primary" id="btn-analyze" onclick="analyzePhoto()" style="display:none">🔬 Analyser</button>
        </div>

        <!-- AI toggle -->
        <div class="card mt-12" id="ai-toggle-card">
          <div class="setting-row" style="padding:0">
            <div>
              <div class="setting-label">🤖 Analyse IA (Claude Vision)</div>
              <div class="setting-sub">Nécessite une clé API Anthropic dans les paramètres</div>
            </div>
            <div class="toggle ${STATE.settings.apiKey ? 'on' : ''}" id="ai-toggle" onclick="toggleAI()"></div>
          </div>
          ${!STATE.settings.apiKey ? `<div class="text-xs text-dim mt-8">→ <span style="color:var(--primary);cursor:pointer" onclick="navigate('settings')">Configurer la clé API</span> pour l'analyse IA, ou utilise le checker de symptômes.</div>` : `<div class="text-xs text-primary mt-8">✓ Clé API configurée</div>`}
        </div>
      </div>

      <!-- Results -->
      <div id="diagnosis-result" style="display:none" class="mt-12"></div>
    </div>

    <!-- Symptoms tab -->
    <div id="scanner-symptoms-tab" style="display:none">
      <div class="card mb-12">
        <div class="card-title mb-8">🩺 Checker de symptômes</div>
        <p class="text-sm text-muted mb-12">Sélectionne tous les symptômes observés sur ta plante pour obtenir un diagnostic</p>
        <div class="symptom-list" id="symptom-list">
          ${(SYMPTOM_TAGS||[]).map(s => `
            <div class="symptom-tag" data-id="${s.id}" onclick="toggleSymptom('${s.id}')">${s.label}</div>
          `).join('')}
        </div>
      </div>
      <div class="flex gap-8">
        <button class="btn btn-secondary flex-1" onclick="clearSymptoms()">Effacer</button>
        <button class="btn btn-primary flex-1" onclick="runSymptomDiagnosis()">🔬 Diagnostiquer</button>
      </div>
      <div id="symptom-diagnosis-result" class="mt-12"></div>
    </div>

    <!-- Gallery tab -->
    <div id="scanner-gallery-tab" style="display:none">
      <div class="card">
        <div class="card-title mb-8">🖼️ Importer une photo</div>
        <p class="text-sm text-muted mb-12">Importe une photo depuis ta galerie pour l'analyser</p>
        <label class="btn btn-secondary btn-full" style="cursor:pointer">
          <input type="file" accept="image/*" onchange="loadFromGallery(event)" style="display:none">
          📁 Choisir une photo
        </label>
      </div>
      <div id="gallery-preview" style="display:none;margin-top:12px">
        <img id="gallery-img" style="width:100%;border-radius:12px;max-height:340px;object-fit:cover" alt="Aperçu">
        <div class="flex gap-8 mt-8">
          <button class="btn btn-secondary flex-1" onclick="document.getElementById('gallery-preview').style.display='none'">Annuler</button>
          <button class="btn btn-primary flex-1" onclick="analyzeGalleryPhoto()">🔬 Analyser</button>
        </div>
      </div>
      <div id="gallery-diagnosis-result" class="mt-12"></div>
    </div>
  `;
});

// ── Tab switching ────────────────────────────────────────────────
window.switchScannerTab = function(tab) {
  ['camera','symptoms','gallery'].forEach(t => {
    document.getElementById(`scanner-${t}-tab`).style.display = t === tab ? '' : 'none';
    const btn = document.getElementById(`tab-${t}`);
    if (btn) { btn.className = t === tab ? 'btn btn-primary' : 'btn btn-secondary'; }
  });
  if (tab !== 'camera') stopCamera();
};

// ── Camera ───────────────────────────────────────────────────────
let stream = null;
let capturedDataUrl = null;

window.startCamera = async function() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
    const video = document.getElementById('camera-video');
    video.srcObject = stream;
    video.style.display = 'block';
    document.getElementById('camera-placeholder').style.display = 'none';
    document.getElementById('scan-overlay').style.display = 'flex';
    document.getElementById('btn-start-camera').style.display = 'none';
    document.getElementById('btn-capture').style.display = 'flex';
    capturedDataUrl = null;
  } catch(e) {
    toast('Impossible d\'accéder à la caméra. Vérifie les permissions.', 'error');
    console.error(e);
  }
};

window.capturePhoto = function() {
  const video = document.getElementById('camera-video');
  const canvas = document.getElementById('camera-canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  capturedDataUrl = canvas.toDataURL('image/jpeg', 0.85);

  const captureImg = document.getElementById('camera-capture');
  captureImg.src = capturedDataUrl;
  captureImg.style.display = 'block';
  video.style.display = 'none';
  document.getElementById('scan-overlay').style.display = 'none';
  document.getElementById('btn-capture').style.display = 'none';
  document.getElementById('btn-retake').style.display = 'flex';
  document.getElementById('btn-analyze').style.display = 'flex';
  stopCamera();
};

window.retakePhoto = function() {
  document.getElementById('camera-capture').style.display = 'none';
  document.getElementById('btn-retake').style.display = 'none';
  document.getElementById('btn-analyze').style.display = 'none';
  document.getElementById('btn-start-camera').style.display = 'flex';
  capturedDataUrl = null;
  document.getElementById('diagnosis-result').style.display = 'none';
};

function stopCamera() {
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
}

window.toggleAI = function() {
  const tog = document.getElementById('ai-toggle');
  if (tog) tog.classList.toggle('on');
};

// ── Photo Analysis ───────────────────────────────────────────────
window.analyzePhoto = async function() {
  if (!capturedDataUrl) return;
  const aiOn = document.getElementById('ai-toggle')?.classList.contains('on');
  const resultDiv = document.getElementById('diagnosis-result');
  resultDiv.style.display = 'block';
  resultDiv.innerHTML = `<div class="card text-center" style="padding:30px"><div class="spinner"></div><div class="text-muted mt-12">Analyse en cours...</div></div>`;

  if (aiOn && STATE.settings.apiKey) {
    try {
      const result = await analyzeWithClaude(capturedDataUrl);
      resultDiv.innerHTML = renderAIDiagnosis(result);
    } catch(e) {
      console.error(e);
      resultDiv.innerHTML = `<div class="card"><div class="text-danger">Erreur lors de l'analyse IA : ${e.message}</div><div class="text-sm text-muted mt-8">Utilise le checker de symptômes à la place.</div></div>`;
    }
  } else {
    // Simulated local analysis based on image hue (demo)
    await new Promise(r => setTimeout(r, 1200));
    resultDiv.innerHTML = renderLocalDiagnosis();
  }
};

async function analyzeWithClaude(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const mediaType = dataUrl.split(';')[0].split(':')[1] || 'image/jpeg';

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': STATE.settings.apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'anthropic-dangerous-direct-browser-calls': 'true',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-7',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
          { type: 'text', text: `Tu es un expert en horticulture et culture de plantes d'intérieur. Analyse cette photo de plante et donne un diagnostic en JSON avec cette structure exacte:
{
  "healthy": boolean,
  "confidence": 0-100,
  "summary": "résumé en 1 phrase",
  "issues": [
    {
      "name": "nom du problème",
      "type": "carence|maladie|nuisible|stress",
      "severity": "faible|moyen|élevé|critique",
      "description": "description courte",
      "fix": "solution concrète"
    }
  ],
  "tips": ["conseil 1", "conseil 2"]
}
Sois concis et pratique. Réponds uniquement en JSON valide.` }
        ]
      }]
    })
  });
  if (!response.ok) { const err = await response.json(); throw new Error(err.error?.message || 'API error'); }
  const data = await response.json();
  const text = data.content[0].text;
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Format de réponse inattendu');
  return JSON.parse(jsonMatch[0]);
}

function renderAIDiagnosis(result) {
  const statusIcon = result.healthy ? '✅' : '⚠️';
  const statusColor = result.healthy ? 'badge-green' : 'badge-yellow';
  return `
    <div class="diagnosis-card">
      <div class="diagnosis-header">
        <span class="diagnosis-icon">${statusIcon}</span>
        <div>
          <div class="diagnosis-title">Analyse IA – ${result.healthy ? 'Plante en bonne santé' : 'Problèmes détectés'}</div>
          <div class="diagnosis-confidence">Confiance : ${result.confidence}% • ${result.summary}</div>
        </div>
      </div>
      ${(result.issues||[]).length === 0 ? `<div class="badge badge-green">✓ Aucun problème détecté</div>` : ''}
      ${(result.issues||[]).map(issue => `
        <div class="diagnosis-item">
          <span class="diagnosis-item-icon">${issueIcon(issue.type)}</span>
          <div class="diagnosis-item-text">
            <div class="diagnosis-item-name">${issue.name} <span class="badge badge-${severityBadge(issue.severity)}" style="font-size:0.68rem">${issue.severity}</span></div>
            <div class="diagnosis-item-desc">${issue.description}</div>
            <div class="diagnosis-item-fix">→ ${issue.fix}</div>
          </div>
        </div>
      `).join('')}
      ${(result.tips||[]).length > 0 ? `
        <div class="divider"></div>
        <div class="text-xs text-muted font-bold mb-8">💡 CONSEILS</div>
        ${result.tips.map(tip => `<div class="text-sm mb-4">• ${tip}</div>`).join('')}
      ` : ''}
    </div>
  `;
}

function renderLocalDiagnosis() {
  // Suggest using symptom checker
  return `
    <div class="diagnosis-card">
      <div class="diagnosis-header">
        <span class="diagnosis-icon">🔍</span>
        <div>
          <div class="diagnosis-title">Analyse locale</div>
          <div class="diagnosis-confidence">Ajoute une clé API pour l'analyse IA complète</div>
        </div>
      </div>
      <div class="text-sm text-muted mb-12">Pour un diagnostic précis sans IA, décris les symptômes que tu observes :</div>
      <button class="btn btn-primary btn-full" onclick="switchScannerTab('symptoms')">🩺 Utiliser le checker de symptômes</button>
    </div>
  `;
}

function issueIcon(type) {
  const icons = { carence: '⚗️', maladie: '🦠', nuisible: '🐛', stress: '🌡️' };
  return icons[type] || '⚠️';
}
function severityBadge(sev) {
  const map = { faible: 'blue', moyen: 'yellow', élevé: 'orange', critique: 'red' };
  return map[sev] || 'yellow';
}

// ── Symptom checker ───────────────────────────────────────────────
const selectedSymptoms = new Set();

window.toggleSymptom = function(id) {
  const el = document.querySelector(`.symptom-tag[data-id="${id}"]`);
  if (selectedSymptoms.has(id)) {
    selectedSymptoms.delete(id);
    el && el.classList.remove('selected', 'selected-danger');
  } else {
    selectedSymptoms.add(id);
    const tag = (SYMPTOM_TAGS||[]).find(t => t.id === id);
    el && el.classList.add(tag && tag.color === 'red' ? 'selected-danger' : 'selected');
  }
};

window.clearSymptoms = function() {
  selectedSymptoms.clear();
  document.querySelectorAll('.symptom-tag').forEach(el => el.classList.remove('selected','selected-danger'));
  document.getElementById('symptom-diagnosis-result').innerHTML = '';
};

window.runSymptomDiagnosis = function() {
  if (selectedSymptoms.size === 0) { toast('Sélectionne au moins un symptôme', 'error'); return; }
  const scores = {};
  selectedSymptoms.forEach(symId => {
    const tag = (SYMPTOM_TAGS||[]).find(t => t.id === symId);
    if (!tag) return;
    tag.deficiencies.forEach(defId => { scores[defId] = (scores[defId] || 0) + 1; });
  });
  const sorted = Object.entries(scores).sort((a,b) => b[1]-a[1]).slice(0,4);
  const results = sorted.map(([id, score]) => {
    const def = (DEFICIENCIES||[]).find(d => d.id === id);
    if (!def) return null;
    const pct = Math.min(100, Math.round((score / selectedSymptoms.size) * 100));
    return { def, score, pct };
  }).filter(Boolean);

  const resultDiv = document.getElementById('symptom-diagnosis-result');
  if (results.length === 0) {
    resultDiv.innerHTML = `<div class="card text-center text-muted">Aucun problème correspondant trouvé</div>`;
    return;
  }
  resultDiv.innerHTML = `
    <div class="diagnosis-card">
      <div class="diagnosis-header">
        <span class="diagnosis-icon">🩺</span>
        <div>
          <div class="diagnosis-title">Diagnostic par symptômes</div>
          <div class="diagnosis-confidence">${results.length} cause(s) probable(s) identifiée(s)</div>
        </div>
      </div>
      ${results.map(({def, pct}) => `
        <div class="diagnosis-item" onclick="showDeficiencyDetail('${def.id}')" style="cursor:pointer">
          <span class="diagnosis-item-icon">${def.emoji}</span>
          <div class="diagnosis-item-text" style="flex:1">
            <div class="diagnosis-item-name">${def.name}</div>
            <div class="diagnosis-item-desc">${def.type}</div>
            <div style="display:flex;align-items:center;gap:8px;margin-top:6px">
              <div class="progress-bar" style="flex:1;height:4px"><div class="progress-fill" style="width:${pct}%"></div></div>
              <span class="text-xs text-primary">${pct}%</span>
            </div>
          </div>
          <span class="text-xs text-muted">→</span>
        </div>
      `).join('')}
      <div class="divider"></div>
      <button class="btn btn-secondary btn-full btn-sm" onclick="navigate('library')">📚 Voir la bibliothèque complète</button>
    </div>
  `;
};

// ── Gallery photo ─────────────────────────────────────────────────
window.loadFromGallery = function(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    capturedDataUrl = ev.target.result;
    document.getElementById('gallery-img').src = capturedDataUrl;
    document.getElementById('gallery-preview').style.display = 'block';
  };
  reader.readAsDataURL(file);
};

window.analyzeGalleryPhoto = async function() {
  if (!capturedDataUrl) return;
  const aiOn = STATE.settings.apiKey;
  const resultDiv = document.getElementById('gallery-diagnosis-result');
  resultDiv.innerHTML = `<div class="card text-center" style="padding:30px"><div class="spinner"></div><div class="text-muted mt-12">Analyse en cours...</div></div>`;

  if (aiOn) {
    try {
      const result = await analyzeWithClaude(capturedDataUrl);
      resultDiv.innerHTML = renderAIDiagnosis(result);
    } catch(e) {
      resultDiv.innerHTML = `<div class="card"><div class="text-danger">Erreur : ${e.message}</div></div>`;
    }
  } else {
    await new Promise(r => setTimeout(r, 800));
    resultDiv.innerHTML = renderLocalDiagnosis();
  }
};

window.showDeficiencyDetail = function(id) {
  const def = (DEFICIENCIES||[]).find(d => d.id === id);
  if (!def) return;
  navigate('library');
  setTimeout(() => showDefDetail(id), 100);
};

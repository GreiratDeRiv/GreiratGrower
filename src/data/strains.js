// Plant types and strain database
window.PLANT_TYPES = [
  { id: 'cannabis_cbd', label: 'Cannabis CBD', icon: '🌿', color: '#4caf50' },
  { id: 'cannabis_thc', label: 'Cannabis (médical)', icon: '🍃', color: '#8bc34a' },
  { id: 'flower', label: 'Fleur intérieure', icon: '🌸', color: '#e91e63' },
  { id: 'exotic', label: 'Plante exotique', icon: '🌴', color: '#ff9800' },
  { id: 'vegetable', label: 'Légume / Herbe', icon: '🥬', color: '#26a69a' },
  { id: 'succulent', label: 'Succulente / Cactus', icon: '🌵', color: '#8d6e63' },
];

window.STRAINS = {
  cannabis_cbd: [
    { name: 'Charlotte\'s Web', type: 'CBD dominant', thc: '<0.3%', cbd: '15-20%', flowering: 70, yield: 'medium' },
    { name: 'Cannatonic', type: 'CBD hybrid', thc: '<0.3%', cbd: '12-17%', flowering: 63, yield: 'high' },
    { name: 'ACDC', type: 'CBD dominant', thc: '<0.3%', cbd: '19-24%', flowering: 70, yield: 'medium' },
    { name: 'Harlequin', type: 'CBD hybrid', thc: '<0.3%', cbd: '10-15%', flowering: 60, yield: 'high' },
    { name: 'Sour Tsunami', type: 'CBD dominant', thc: '<0.3%', cbd: '11-13%', flowering: 67, yield: 'medium' },
    { name: 'Remedy', type: 'CBD dominant', thc: '<0.3%', cbd: '14-15%', flowering: 63, yield: 'high' },
    { name: 'Otto', type: 'Auto CBD', thc: '<0.3%', cbd: '12-16%', flowering: 60, yield: 'medium', auto: true },
    { name: 'CBDream', type: 'CBD hybrid', thc: '<0.3%', cbd: '15-18%', flowering: 65, yield: 'high' },
    { name: 'Dinamed CBD', type: 'CBD feminized', thc: '<0.3%', cbd: '18-22%', flowering: 63, yield: 'medium' },
    { name: 'Strawberry CBD', type: 'Auto CBD', thc: '<0.3%', cbd: '10-15%', flowering: 56, yield: 'medium', auto: true },
  ],
  cannabis_thc: [
    { name: 'White Widow', type: 'Hybrid', thc: '18-25%', cbd: '<1%', flowering: 63, yield: 'high' },
    { name: 'Northern Lights', type: 'Indica', thc: '16-21%', cbd: '<1%', flowering: 56, yield: 'very high' },
    { name: 'OG Kush', type: 'Indica hybrid', thc: '20-26%', cbd: '<1%', flowering: 63, yield: 'medium' },
    { name: 'Blue Dream', type: 'Sativa hybrid', thc: '17-24%', cbd: '2%', flowering: 67, yield: 'very high' },
    { name: 'Girl Scout Cookies', type: 'Hybrid', thc: '19-28%', cbd: '<1%', flowering: 63, yield: 'medium' },
  ],
  flower: [
    { name: 'Orchidée', type: 'Orchidaceae', flowering: 90, notes: 'Lumière indirecte, arrosage modéré' },
    { name: 'Anthurium', type: 'Araceae', flowering: 60, notes: 'Humidité élevée, lumière diffuse' },
    { name: 'Spathiphyllum', type: 'Araceae', flowering: 45, notes: 'Peu de lumière, arrosage régulier' },
    { name: 'Kalanchoe', type: 'Crassulaceae', flowering: 30, notes: 'Soleil direct, peu d\'eau' },
    { name: 'Broméliacée', type: 'Bromeliaceae', flowering: 120, notes: 'Lumière vive, réservoir d\'eau' },
  ],
  exotic: [
    { name: 'Monstera Deliciosa', type: 'Araceae', notes: 'Lumière indirecte vive, arrosage hebdomadaire' },
    { name: 'Ficus Lyrata', type: 'Moraceae', notes: 'Lumière vive, arrosage modéré' },
    { name: 'Strelitzia', type: 'Strelitziaceae', notes: 'Plein soleil, arrosage régulier' },
    { name: 'Dracaena', type: 'Asparagaceae', notes: 'Lumière moyenne, peu d\'eau' },
    { name: 'Heliconia', type: 'Heliconiaceae', notes: 'Lumière vive, humidité élevée' },
    { name: 'Calathea', type: 'Marantaceae', notes: 'Lumière tamisée, humidité élevée' },
  ],
  vegetable: [
    { name: 'Basilic', type: 'Herbe aromatique', notes: 'Plein soleil, arrosage régulier' },
    { name: 'Menthe', type: 'Herbe aromatique', notes: 'Lumière vive, sol humide' },
    { name: 'Tomate cerise', type: 'Légume fruit', notes: 'Plein soleil, tuteur nécessaire' },
    { name: 'Laitue', type: 'Légume feuille', notes: 'Lumière modérée, arrosage fréquent' },
    { name: 'Persil', type: 'Herbe aromatique', notes: 'Mi-ombre, arrosage modéré' },
  ],
  succulent: [
    { name: 'Aloe Vera', type: 'Asphodelaceae', notes: 'Plein soleil, arrosage très espacé' },
    { name: 'Echeveria', type: 'Crassulaceae', notes: 'Soleil direct, sol drainant' },
    { name: 'Haworthia', type: 'Asphodelaceae', notes: 'Lumière indirecte, arrosage rare' },
    { name: 'Sempervivum', type: 'Crassulaceae', notes: 'Tout soleil, très rustique' },
    { name: 'Cactus Saguaro', type: 'Cactaceae', notes: 'Plein soleil, arrosage rare' },
  ],
};

// Growth phase definitions per plant type
window.GROWTH_PHASES = {
  cannabis_cbd: [
    { id: 'germination', name: 'Germination', icon: '🌱', color: '#8bc34a', durationMin: 3, durationMax: 7, unit: 'jours',
      params: { pH: [5.8, 6.2], ec: [0.4, 0.8], temp: [22, 26], humidity: [70, 90], light: 18, vpd: [0.4, 0.8] } },
    { id: 'seedling', name: 'Plantule', icon: '🌿', color: '#4caf50', durationMin: 7, durationMax: 14, unit: 'jours',
      params: { pH: [5.8, 6.2], ec: [0.6, 1.0], temp: [22, 26], humidity: [65, 80], light: 18, vpd: [0.6, 1.0] } },
    { id: 'vegetation', name: 'Croissance', icon: '🌲', color: '#26a69a', durationMin: 21, durationMax: 60, unit: 'jours',
      params: { pH: [5.8, 6.5], ec: [1.2, 2.0], temp: [20, 28], humidity: [50, 70], light: 18, vpd: [0.8, 1.2] } },
    { id: 'flowering', name: 'Floraison', icon: '🌸', color: '#ab47bc', durationMin: 56, durationMax: 77, unit: 'jours',
      params: { pH: [5.8, 6.5], ec: [1.4, 2.2], temp: [18, 26], humidity: [40, 60], light: 12, vpd: [1.0, 1.5] } },
    { id: 'harvest', name: 'Récolte', icon: '✂️', color: '#ffd600', durationMin: 1, durationMax: 3, unit: 'jours',
      params: {} },
  ],
  cannabis_thc: [
    { id: 'germination', name: 'Germination', icon: '🌱', color: '#8bc34a', durationMin: 3, durationMax: 7, unit: 'jours',
      params: { pH: [5.8, 6.2], ec: [0.4, 0.8], temp: [22, 26], humidity: [70, 90], light: 18, vpd: [0.4, 0.8] } },
    { id: 'seedling', name: 'Plantule', icon: '🌿', color: '#4caf50', durationMin: 7, durationMax: 14, unit: 'jours',
      params: { pH: [5.8, 6.2], ec: [0.6, 1.0], temp: [22, 26], humidity: [65, 80], light: 18, vpd: [0.6, 1.0] } },
    { id: 'vegetation', name: 'Croissance', icon: '🌲', color: '#26a69a', durationMin: 28, durationMax: 70, unit: 'jours',
      params: { pH: [5.8, 6.5], ec: [1.2, 2.0], temp: [20, 28], humidity: [50, 70], light: 18, vpd: [0.8, 1.2] } },
    { id: 'flowering', name: 'Floraison', icon: '🌸', color: '#ab47bc', durationMin: 56, durationMax: 84, unit: 'jours',
      params: { pH: [5.8, 6.5], ec: [1.4, 2.4], temp: [18, 26], humidity: [40, 60], light: 12, vpd: [1.0, 1.6] } },
    { id: 'harvest', name: 'Récolte', icon: '✂️', color: '#ffd600', durationMin: 1, durationMax: 3, unit: 'jours',
      params: {} },
  ],
  flower: [
    { id: 'propagation', name: 'Propagation', icon: '🌱', color: '#8bc34a', durationMin: 7, durationMax: 21, unit: 'jours',
      params: { pH: [6.0, 7.0], ec: [0.5, 1.0], temp: [18, 24], humidity: [60, 80], light: 14 } },
    { id: 'growth', name: 'Croissance', icon: '🌿', color: '#4caf50', durationMin: 30, durationMax: 90, unit: 'jours',
      params: { pH: [6.0, 7.0], ec: [1.0, 1.8], temp: [18, 26], humidity: [50, 70], light: 14 } },
    { id: 'flowering', name: 'Floraison', icon: '🌸', color: '#e91e63', durationMin: 30, durationMax: 120, unit: 'jours',
      params: { pH: [6.0, 7.0], ec: [1.2, 2.0], temp: [16, 24], humidity: [40, 60], light: 12 } },
  ],
  exotic: [
    { id: 'acclimatation', name: 'Acclimatation', icon: '🌱', color: '#ff9800', durationMin: 14, durationMax: 30, unit: 'jours',
      params: { pH: [6.0, 7.0], ec: [0.8, 1.4], temp: [20, 28], humidity: [60, 80], light: 14 } },
    { id: 'growth', name: 'Croissance', icon: '🌴', color: '#ff9800', durationMin: 60, durationMax: 365, unit: 'jours',
      params: { pH: [6.0, 7.0], ec: [1.0, 2.0], temp: [18, 30], humidity: [50, 80], light: 12 } },
  ],
  vegetable: [
    { id: 'germination', name: 'Germination', icon: '🌱', color: '#8bc34a', durationMin: 5, durationMax: 14, unit: 'jours',
      params: { pH: [5.8, 7.0], ec: [0.4, 0.8], temp: [18, 24], humidity: [70, 90], light: 16 } },
    { id: 'seedling', name: 'Plantule', icon: '🌿', color: '#4caf50', durationMin: 14, durationMax: 28, unit: 'jours',
      params: { pH: [5.8, 6.8], ec: [0.8, 1.4], temp: [18, 24], humidity: [60, 80], light: 16 } },
    { id: 'production', name: 'Production', icon: '🥬', color: '#26a69a', durationMin: 21, durationMax: 90, unit: 'jours',
      params: { pH: [5.8, 6.8], ec: [1.2, 2.2], temp: [16, 26], humidity: [50, 70], light: 14 } },
  ],
  succulent: [
    { id: 'growth', name: 'Croissance', icon: '🌵', color: '#8d6e63', durationMin: 30, durationMax: 365, unit: 'jours',
      params: { pH: [6.0, 7.0], ec: [0.5, 1.0], temp: [15, 35], humidity: [20, 50], light: 12 } },
  ],
};

// Weekly care tasks per phase
window.PHASE_TASKS = {
  germination: [
    { name: 'Vérifier humidité', freq: 'quotidien', icon: '💧' },
    { name: 'Surveiller germination', freq: 'quotidien', icon: '👀' },
    { name: 'Température 22-26°C', freq: 'quotidien', icon: '🌡️' },
  ],
  seedling: [
    { name: 'Arrosage léger', freq: '2x / semaine', icon: '💧' },
    { name: 'Ajuster lumière', freq: 'hebdomadaire', icon: '💡' },
    { name: 'Vérifier pH solution', freq: '2x / semaine', icon: '🧪' },
  ],
  vegetation: [
    { name: 'Arrosage / nourrissage', freq: '2-3x / semaine', icon: '💧' },
    { name: 'Mesure pH + EC', freq: '2x / semaine', icon: '📏' },
    { name: 'Training / LST', freq: 'hebdomadaire', icon: '🪢' },
    { name: 'Contrôle parasites', freq: 'hebdomadaire', icon: '🔍' },
    { name: 'Défoliation si nécessaire', freq: 'au besoin', icon: '✂️' },
  ],
  flowering: [
    { name: 'Arrosage / nourrissage', freq: '2-3x / semaine', icon: '💧' },
    { name: 'Mesure pH + EC', freq: '2x / semaine', icon: '📏' },
    { name: 'Contrôle humidité (Botrytis)', freq: 'quotidien', icon: '🌫️' },
    { name: 'Inspection trichomes', freq: 'hebdomadaire', icon: '🔬' },
    { name: 'Flush 2 semaines avant récolte', freq: 'unique', icon: '🚿' },
  ],
  harvest: [
    { name: 'Couper les plantes', freq: 'unique', icon: '✂️' },
    { name: 'Séchage (7-14 jours)', freq: 'quotidien', icon: '🌬️' },
    { name: 'Cure en bocaux', freq: 'quotidien', icon: '🫙' },
  ],
};

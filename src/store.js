const fs = require('fs');
const path = require('path');
const FILE = path.join(__dirname, '..', 'data', 'db.json');

function seed() {
  const stations = [
    { id: 'nsk', name: 'Nashik Central', location: 'Nashik, Maharashtra', latitude: 19.9975, longitude: 73.7898, elevation: 565 },
    { id: 'pun', name: 'Pune Hills', location: 'Pune, Maharashtra', latitude: 18.5204, longitude: 73.8567, elevation: 560 },
    { id: 'mum', name: 'Mumbai Coast', location: 'Mumbai, Maharashtra', latitude: 19.076, longitude: 72.8777, elevation: 14 },
    { id: 'nag', name: 'Nagpur Central', location: 'Nagpur, Maharashtra', latitude: 21.1458, longitude: 79.0882, elevation: 310 },
    { id: 'mhb', name: 'Mahabaleshwar Ridge', location: 'Mahabaleshwar, Maharashtra', latitude: 17.9237, longitude: 73.6586, elevation: 1353 },
    { id: 'blr', name: 'Bengaluru Plateau', location: 'Bengaluru, Karnataka', latitude: 12.9716, longitude: 77.5946, elevation: 920 },
    { id: 'koc', name: 'Kochi Harbour', location: 'Kochi, Kerala', latitude: 9.9312, longitude: 76.2673, elevation: 4 },
    { id: 'leh', name: 'Leh High Altitude', location: 'Leh, Ladakh', latitude: 34.1526, longitude: 77.5771, elevation: 3500 }
  ];
  const base = {
    nsk: [27, 55, 1012],
    pun: [25, 60, 1010],
    mum: [31, 78, 1008],
    nag: [29, 44, 1012],
    mhb: [19, 82, 1014],
    blr: [23, 62, 1013],
    koc: [30, 80, 1009],
    leh: [2, 38, 1018]
  };
  const rainMap = { mum: 2.4, mhb: 6.2, koc: 4.8 };
  const readings = [];
  const now = Date.now();
  stations.forEach((s) => {
    for (let h = 23; h >= 0; h--) {
      const wave = Math.sin(((24 - h) / 24) * Math.PI * 2);
      readings.push({
        id: `${s.id}-${h}`, stationId: s.id,
        temperature: +(base[s.id][0] + wave * 4).toFixed(1),
        humidity: Math.round(base[s.id][1] - wave * 8),
        pressure: +(base[s.id][2] + wave).toFixed(1),
        windSpeed: +(8 + Math.abs(wave) * 10).toFixed(1),
        rainfall: rainMap[s.id] && h % 6 === 0 ? rainMap[s.id] : 0,
        recordedAt: new Date(now - h * 3600000).toISOString()
      });
    }
  });
  return { stations, readings };
}

function load() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); }
  catch { const d = seed(); save(d); return d; }
}
function save(db) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

// Alert rules for a reading
function alertsFor(r) {
  if (!r) return [];
  const a = [];
  if (r.temperature >= 40) a.push('Extreme heat');
  if (r.temperature <= 5) a.push('Cold');
  if (r.windSpeed >= 60) a.push('Strong wind');
  if (r.rainfall >= 20) a.push('Heavy rain');
  if (r.pressure <= 990) a.push('Low pressure');
  return a;
}

module.exports = {
  alertsFor,
  stations: () => load().stations,
  station: (id) => load().stations.find((s) => s.id === id),
  addStation(data) { const db = load(); const s = { id: uid(), ...data }; db.stations.push(s); save(db); return s; },
  removeStation(id) {
    const db = load(); const n = db.stations.length;
    db.stations = db.stations.filter((s) => s.id !== id);
    db.readings = db.readings.filter((r) => r.stationId !== id);
    save(db); return db.stations.length !== n;
  },
  readings(stationId) {
    return load().readings.filter((r) => !stationId || r.stationId === stationId)
      .sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt));
  },
  addReading(data) { const db = load(); const r = { id: uid(), ...data }; db.readings.push(r); save(db); return r; },
  // latest reading + 24h summary for one station
  summary(stationId) {
    const rows = this.readings(stationId);
    const latest = rows[rows.length - 1] || null;
    const day = rows.filter((r) => Date.now() - new Date(r.recordedAt) <= 86400000);
    const temps = day.map((r) => r.temperature);
    return {
      latest, count: rows.length,
      min: temps.length ? Math.min(...temps) : null,
      max: temps.length ? Math.max(...temps) : null,
      avg: temps.length ? +(temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1) : null,
      rain: +day.reduce((a, r) => a + r.rainfall, 0).toFixed(1),
      alerts: alertsFor(latest),
      series: day.map((r) => r.temperature)
    };
  }
};

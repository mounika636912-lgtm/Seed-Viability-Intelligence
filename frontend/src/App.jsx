import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid
} from 'recharts';
import {
  Sprout, AlertTriangle, CheckCircle, XCircle, Thermometer,
  Droplets, Search, Download, LayoutDashboard, Sliders,
  Database, RefreshCw, ShieldAlert, Plus, X
} from 'lucide-react';
import './App.css';

const API_BASE = 'http://localhost:5000/api';
const PIE_COLORS = ['#10b981', '#f59e0b', '#ef4444'];

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [storageRisk, setStorageRisk] = useState([]);
  const [seeds, setSeeds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  // Add Seed Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newSeed, setNewSeed] = useState({
    Seed_Weight_mg: 3.6,
    Seed_Size_mm: 2.8,
    Seed_Color: 'Black',
    Moisture_Content: 8.0,
    Genetic_Marker_1: 1,
    Genetic_Marker_2: 1,
    Soil_pH: 6.5,
    Temperature_C: 25,
    Humidity: 55,
    Germination_Rate: 88,
    Seed_Quality: 'High'
  });

  // Simulator States
  const [simTemp, setSimTemp] = useState(26);
  const [simHumidity, setSimHumidity] = useState(58);
  const [simMoisture, setSimMoisture] = useState(8.2);
  const [simGerm, setSimGerm] = useState(86);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      fetch(`${API_BASE}/summary`).then(res => res.json()),
      fetch(`${API_BASE}/storage-risk`).then(res => res.json()),
      fetch(`${API_BASE}/seeds`).then(res => res.json())
    ])
      .then(([summaryData, riskData, seedsData]) => {
        setSummary(summaryData);
        setStorageRisk(riskData);
        setSeeds(seedsData);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching dashboard data:', err);
        setLoading(false);

      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddSeed = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE}/seeds`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSeed)
      });
      const data = await response.json();
      if (response.ok) {
        alert(`Saved to SQL Server! New Seed ID: #${data.Seed_ID}`);
        setShowAddModal(false);
        fetchData();
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error('POST error:', err);
      alert(`Network Error: ${err.message}`)
    }
    setSaving(false);
  };

  if (loading) {
    return <div className="loading-screen">Connecting to SeedViabilityDB & Loading Analytics...</div>;
  }

  if (!summary) {
    return <div className="loading-screen">Backend API offline. Ensure `node server.js` is running on port 5000.</div>;
  }

  const viabilityPieData = [
    { name: 'Healthy (≥85%)', value: summary.HealthyCount },
    { name: 'Warning (70–84%)', value: summary.WarningCount },
    { name: 'Critical (<70%)', value: summary.CriticalCount }
  ];

  const getBarColor = (riskName) => {
    if (riskName.includes('High')) return '#ef4444';
    if (riskName.includes('Moderate')) return '#f59e0b';
    return '#10b981';
  };

  const filteredSeeds = seeds.filter(seed => {
    const matchesStatus = statusFilter === 'All' || seed.ViabilityStatus === statusFilter;
    const matchesRisk = riskFilter === 'All' || seed.StorageRisk === riskFilter;
    const matchesSearch =
      String(seed.Seed_ID).includes(searchTerm) ||
      seed.Seed_Color.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seed.Recommendation.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesRisk && matchesSearch;
  });

  const exportCSV = () => {
    const headers = ['Seed_ID', 'Color', 'Moisture_%', 'Temp_C', 'Humidity_%', 'Germination_%', 'Viability_Status', 'Storage_Risk', 'Recommendation'];
    const rows = filteredSeeds.map(s => [
      s.Seed_ID, s.Seed_Color, s.Moisture_Content, s.Temperature_C,
      s.Humidity, s.Germination_Rate, s.ViabilityStatus, s.StorageRisk, `"${s.Recommendation}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'seed_viability_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

 const pageHeader = {
    overview: {
      title: 'Executive Overview',
      subtitle: 'Real-time germination intelligence, storage risk exposure, and automated quality compliance'
    },
    inspector: {
      title: 'Seed Lot Inspector',
      subtitle: 'Search, filter, and audit individual seed lots with automated SQL decision recommendations'
    },
    simulator: {
      title: 'Risk & Viability Simulator',
      subtitle: 'Simulate storage temperature, humidity, and moisture conditions to forecast seed viability'
    }
  }[activeTab];

  const simStatus = simGerm < 70 ? 'Critical' : simGerm < 85 ? 'Warning' : 'Healthy';
  const simRisk = (simTemp >= 30 && simHumidity >= 60)
    ? 'High Storage Risk'
    : (simTemp >= 30 || simHumidity >= 60)
      ? 'Moderate Storage Risk'
      : 'Low Storage Risk';
  const simAction = simGerm < 70
    ? 'Retest and assess seed quality immediately'
    : (simTemp >= 30 && simHumidity >= 60)
      ? 'Reduce storage temperature and humidity immediately'
      : simMoisture > 9.0
        ? 'Dry seeds to safe moisture level (<8.5%)'
        : simGerm < 85
          ? 'Monitor seed viability regularly'
          : 'Continue standard storage monitoring';

  return (
    <div className="app-layout">
      {/* Left Sidebar */}
      <aside className="sidebar">
        <div>
          <div className="brand">
            <img
              className="brand-icon"
              src="/onion-seed-photo.jpg"
              alt="Onion seeds"
              title="Onion seed photo by Planteur — CC BY-SA 3.0"
            />
            <div>
              <h2>SeedSure</h2>
              <span>Seed Quality Intelligence</span>
            </div>
          </div>

          <div className="nav-label">Workspace</div>
          <nav className="nav-menu">
            <button
              className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard size={18} /> Executive Overview
            </button>
            <button
              className={`nav-item ${activeTab === 'inspector' ? 'active' : ''}`}
              onClick={() => setActiveTab('inspector')}
            >
              <Database size={18} /> Seed Lot Inspector
            </button>
            <button
              className={`nav-item ${activeTab === 'simulator' ? 'active' : ''}`}
              onClick={() => setActiveTab('simulator')}
            >
              <Sliders size={18} /> Viability Simulator
            </button>
          </nav>
        </div>
<div className="db-status-box">
          <div><span className="db-status-dot"></span><strong>SQL Server Connected</strong></div>
          <div style={{ marginTop: '6px', color: '#94a3b8' }}>Database: SeedViabilityDB</div>
          <div style={{ color: '#94a3b8' }}>Total Lots: {summary.TotalSeeds.toLocaleString()}</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div className="topbar">
          <div>
            <h1>{pageHeader.title}</h1>
            <p>{pageHeader.subtitle}</p>
          </div>
          <div className="topbar-actions">
            <button className="btn" onClick={fetchData}><RefreshCw size={15} /> Sync Database</button>
            {activeTab === 'inspector' && (
              <button className="btn" onClick={exportCSV}><Download size={15} /> Export CSV</button>
            )}
            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
              <Plus size={16} /> Add Seed Lot
            </button>
          </div>
        </div>

        {/* VIEW 1: EXECUTIVE OVERVIEW */}
        {activeTab === 'overview' && (
          <>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-header">
                  <span className="kpi-title">Total Seed Lots</span>
                  <div className="kpi-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}><Sprout size={18} /></div>
                </div>
                <div className="kpi-value">{summary.TotalSeeds.toLocaleString()}</div>
                <div className="kpi-sub">Mean Germination: <strong>{summary.AvgGermination}%</strong></div>
              </div>

              <div className="kpi-card">
                <div className="kpi-header">
                  <span className="kpi-title">Healthy Lots</span>
                  <div className="kpi-icon-wrap" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e' }}><CheckCircle size={18} /></div>
                </div>
                <div className="kpi-value">{summary.HealthyCount.toLocaleString()}</div>
                <div className="kpi-sub">Viability ≥ 85% ({((summary.HealthyCount / summary.TotalSeeds) * 100).toFixed(1)}%)</div>
              </div>

              <div className="kpi-card">
                <div className="kpi-header">
                  <span className="kpi-title">Warning Lots</span>
                  <div className="kpi-icon-wrap" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}><AlertTriangle size={18} /></div>
                </div>
                <div className="kpi-value">{summary.WarningCount.toLocaleString()}</div>
                <div className="kpi-sub">Viability 70–84% ({((summary.WarningCount / summary.TotalSeeds) * 100).toFixed(1)}%)</div>
              </div>

              <div className="kpi-card">
                <div className="kpi-header">
                  <span className="kpi-title">Critical Lots</span>
                  <div className="kpi-icon-wrap" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}><XCircle size={18} /></div>
                </div>
                <div className="kpi-value">{summary.CriticalCount.toLocaleString()}</div>
                <div className="kpi-sub">Retest Required ({((summary.CriticalCount / summary.TotalSeeds) * 100).toFixed(1)}%)</div>
              </div>

              <div className="kpi-card">
                <div className="kpi-header">
                  <span className="kpi-title">Avg Storage Env</span>
                  <div className="kpi-icon-wrap" style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#a78bfa' }}><Thermometer size={18} /></div>
                </div>
                <div className="kpi-value">{summary.AvgTemp}°C</div>
                <div className="kpi-sub"><Droplets size={12} style={{ verticalAlign: 'middle' }} /> Mean Humidity: <strong>{summary.AvgHumidity}%</strong></div>
              </div>
            </div>

            <div className="charts-grid">
              <div className="card">
                <div className="card-header">
                  <div>
                    <h2>Viability Status Distribution</h2>
                    <p>Classification breakdown across all {summary.TotalSeeds.toLocaleString()} seed records</p>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={330}>
                  <PieChart>
                    <Pie
                      data={viabilityPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={75}
                      outerRadius={115}
                      paddingAngle={4}
                      label
                    >
                      {viabilityPieData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="card">
                <div className="card-header">
                  <div>
                    <h2>Storage Risk Exposure Analysis</h2>
                    <p>Seed lot count segmented by temperature & humidity thresholds</p>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={330}>
                  <BarChart data={storageRisk} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                    <XAxis dataKey="StorageRisk" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                    <Bar dataKey="TotalSeeds" name="Seed Lots" radius={[8, 8, 0, 0]} maxBarSize={75}>
                      {storageRisk.map((entry, index) => (
                        <Cell key={`bar-${index}`} fill={getBarColor(entry.StorageRisk)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {/* VIEW 2: SEED LOT INSPECTOR */}
        {activeTab === 'inspector' && (
          <div className="card">
            <div className="card-header">
              <div>
                <h2>Seed Lot Audit & Recommendations</h2>
                <p>Showing {filteredSeeds.length} matching records from SQL Server</p>
              </div>
              <div className="controls-group">
                <div className="search-box">
                  <Search size={15} style={{ position: 'absolute', left: '12px', top: '11px', color: '#94a3b8' }} />
                  <input
                    type="text"
                    placeholder="Search Seed ID, color, action..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="All">All Viability</option>
                  <option value="Healthy">Healthy</option>
                  <option value="Warning">Warning</option>
                  <option value="Critical">Critical</option>
                </select>
                <select className="filter-select" value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)}>
                  <option value="All">All Storage Risks</option>
                  <option value="High Storage Risk">High Risk</option>
                  <option value="Moderate Storage Risk">Moderate Risk</option>
                  <option value="Low Storage Risk">Low Risk</option>
                </select>
              </div>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Seed ID</th>
                    <th>Seed Color</th>
                    <th>Moisture</th>
                    <th>Temp</th>
                    <th>Humidity</th>
                    <th>Germination</th>
                    <th>Viability</th>
                    <th>Storage Risk</th>
                    <th>Recommended Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSeeds.map((seed) => (
                    <tr key={seed.Seed_ID}>
                      <td><strong>#{seed.Seed_ID}</strong></td>
                      <td>{seed.Seed_Color}</td>
                      <td>{Number(seed.Moisture_Content).toFixed(2)}%</td>
                      <td>{seed.Temperature_C}°C</td>
                      <td>{seed.Humidity}%</td>
                      <td><strong>{seed.Germination_Rate}%</strong></td>
                      <td><span className={`badge ${seed.ViabilityStatus}`}>{seed.ViabilityStatus}</span></td>
                      <td><span className={`badge ${seed.StorageRisk.split(' ')[0]}`}>{seed.StorageRisk}</span></td>
                      <td>{seed.Recommendation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 3: VIABILITY SIMULATOR */}
        {activeTab === 'simulator' && (
          <div className="card">
            <div className="card-header">
              <div>
                <h2>Interactive Storage & Viability Simulator</h2>
                <p>Adjust environmental parameters to test automated seed quality classification rules</p>
              </div>
            </div>
            <div className="simulator-grid">
              <div>
                <div className="slider-group">
                  <label><span>Storage Temperature</span><span className="slider-val">{simTemp}°C</span></label>
                  <input type="range" min="10" max="45" value={simTemp} onChange={(e) => setSimTemp(Number(e.target.value))} />
                </div>
                <div className="slider-group">
                  <label><span>Relative Humidity</span><span className="slider-val">{simHumidity}%</span></label>
                  <input type="range" min="30" max="95" value={simHumidity} onChange={(e) => setSimHumidity(Number(e.target.value))} />
                </div>
                <div className="slider-group">
                  <label><span>Seed Moisture Content</span><span className="slider-val">{simMoisture}%</span></label>
                  <input type="range" min="5" max="15" step="0.1" value={simMoisture} onChange={(e) => setSimMoisture(Number(e.target.value))} />
                </div>
                <div className="slider-group">
                  <label><span>Observed Germination Rate</span><span className="slider-val">{simGerm}%</span></label>
                  <input type="range" min="40" max="100" value={simGerm} onChange={(e) => setSimGerm(Number(e.target.value))} />
                </div>
              </div>

              <div className="sim-result-box">
                <div className="sim-metric">
                  <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, letterSpacing: '0.5px' }}>PREDICTED VIABILITY STATUS</span>
                  <div style={{ marginTop: '8px' }}><span className={`badge ${simStatus}`} style={{ fontSize: '13px', padding: '6px 14px' }}>{simStatus}</span></div>
                </div>
                <div className="sim-metric">
                  <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, letterSpacing: '0.5px' }}>STORAGE RISK EXPOSURE</span>
                  <div style={{ marginTop: '8px' }}><span className={`badge ${simRisk.split(' ')[0]}`} style={{ fontSize: '13px', padding: '6px 14px' }}>{simRisk}</span></div>
                </div>
                <div className="sim-metric">
                  <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, letterSpacing: '0.5px' }}>AUTOMATED DECISION ACTION</span>
                  <p style={{ marginTop: '8px', fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldAlert size={20} color="#10b981" /> {simAction}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* DARK ADD SEED LOT MODAL */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(2, 6, 23, 0.78)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '20px' }}>
          <div style={{ background: '#0f172a', border: '1px solid #1e293b', color: '#f8fafc', borderRadius: '16px', width: '100%', maxWidth: '540px', padding: '26px', boxShadow: '0 24px 48px rgba(0, 0, 0, 0.5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '14px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Log New Onion Seed Sample</h2>
                <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Insert live sample parameters directly into SeedViabilityDB</p>
              </div>
              <button onClick={() => setShowAddModal(false)} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', padding: '6px', color: '#94a3b8', cursor: 'pointer', display: 'flex' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddSeed}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Seed Color</label>
                  <select value={newSeed.Seed_Color} onChange={(e) => setNewSeed({ ...newSeed, Seed_Color: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1e293b', color: '#f8fafc', border: '1px solid #334155', outline: 'none' }}>
                    <option value="Black">Black</option>
                    <option value="Dark Brown">Dark Brown</option>
                    <option value="Brown">Brown</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Germination Rate (%)</label>
                  <input type="number" min="0" max="100" required value={newSeed.Germination_Rate} onChange={(e) => setNewSeed({ ...newSeed, Germination_Rate: Number(e.target.value) })} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1e293b', color: '#f8fafc', border: '1px solid #334155', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Storage Temp (°C)</label>
                  <input type="number" min="0" max="60" required value={newSeed.Temperature_C} onChange={(e) => setNewSeed({ ...newSeed, Temperature_C: Number(e.target.value) })} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1e293b', color: '#f8fafc', border: '1px solid #334155', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Relative Humidity (%)</label>
                  <input type="number" min="0" max="100" required value={newSeed.Humidity} onChange={(e) => setNewSeed({ ...newSeed, Humidity: Number(e.target.value) })} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1e293b', color: '#f8fafc', border: '1px solid #334155', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Moisture Content (%)</label>
                  <input type="number" step="0.1" required value={newSeed.Moisture_Content} onChange={(e) => setNewSeed({ ...newSeed, Moisture_Content: Number(e.target.value) })} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1e293b', color: '#f8fafc', border: '1px solid #334155', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Seed Weight (mg)</label>
                  <input type="number" step="0.1" required value={newSeed.Seed_Weight_mg} onChange={(e) => setNewSeed({ ...newSeed, Seed_Weight_mg: Number(e.target.value) })} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1e293b', color: '#f8fafc', border: '1px solid #334155', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Seed Size (mm)</label>
                  <input type="number" step="0.1" required value={newSeed.Seed_Size_mm} onChange={(e) => setNewSeed({ ...newSeed, Seed_Size_mm: Number(e.target.value) })} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1e293b', color: '#f8fafc', border: '1px solid #334155', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Soil pH</label>
                  <input type="number" step="0.1" required value={newSeed.Soil_pH} onChange={(e) => setNewSeed({ ...newSeed, Soil_pH: Number(e.target.value) })} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1e293b', color: '#f8fafc', border: '1px solid #334155', outline: 'none' }} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #1e293b' }}>
                <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: '10px 16px', borderRadius: '10px', background: '#1e293b', color: '#cbd5e1', border: '1px solid #334155', fontWeight: 600, cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} style={{ padding: '10px 18px', borderRadius: '10px', background: '#10b981', color: '#ffffff', border: 'none', fontWeight: 600, cursor: 'pointer' }}>
                  {saving ? 'Saving to SQL...' : 'Save to Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
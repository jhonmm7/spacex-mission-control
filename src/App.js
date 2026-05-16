import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import LaunchList from './components/LaunchList';
import LaunchForm from './components/LaunchForm';
import LaunchModal from './components/LaunchModal';
import Stats from './components/Stats';
import './App.css';
 
const STORAGE_KEY = 'spacex_launches_data';
const FAVORITES_KEY = 'spacex_favorites';
const COMMENTS_KEY = 'spacex_comments';
 
function sanitizeInput(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim();
}
 
function validateLaunch(data) {
  const errors = {};
  if (!data.name || data.name.trim().length < 2) errors.name = 'El nombre debe tener al menos 2 caracteres.';
  if (!data.date_utc) errors.date_utc = 'La fecha es requerida.';
  if (!data.details || data.details.trim().length < 5) errors.details = 'Los detalles deben tener al menos 5 caracteres.';
  if (!data.rocket) errors.rocket = 'El cohete es requerido.';
  return errors;
}
 
export default function App() {
  const [launches, setLaunches] = useState([]);
  const [customLaunches, setCustomLaunches] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedLaunch, setSelectedLaunch] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingLaunch, setEditingLaunch] = useState(null);
  const [activeTab, setActiveTab] = useState('launches');
 
  useEffect(() => {
    const savedCustom = localStorage.getItem(STORAGE_KEY);
    const savedFavs = localStorage.getItem(FAVORITES_KEY);
    const savedComments = localStorage.getItem(COMMENTS_KEY);
    if (savedCustom) setCustomLaunches(JSON.parse(savedCustom));
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    if (savedComments) setComments(JSON.parse(savedComments));
  }, []);
 
  useEffect(() => {
    const fetchLaunches = async () => {
      setLoading(true);
      setError(null);
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        const response = await fetch('https://api.spacexdata.com/v4/launches', {
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (!response.ok) throw new Error(`Error ${response.status}: No se pudo cargar la API.`);
        const data = await response.json();
        const mapped = data.slice(0, 60).map(l => ({
          id: l.id,
          name: l.name,
          date_utc: l.date_utc,
          details: l.details || 'Sin detalles disponibles.',
          success: l.success,
          rocket: l.rocket,
          flight_number: l.flight_number,
          isCustom: false,
          links: l.links,
          cores: l.cores,
        }));
        setLaunches(mapped);
      } catch (err) {
        if (err.name === 'AbortError') {
          setError('La solicitud tardó demasiado. Verifica tu conexión.');
        } else {
          setError('No se pudo conectar con la API de SpaceX. Intenta más tarde.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchLaunches();
  }, []);
 
  const saveCustom = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };
  const saveFavs = (data) => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(data));
  };
  const saveComments = (data) => {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(data));
  };
 
  const handleAdd = (formData) => {
    const errors = validateLaunch(formData);
    if (Object.keys(errors).length > 0) return errors;
    const newLaunch = {
      id: 'custom_' + Date.now(),
      name: sanitizeInput(formData.name),
      date_utc: formData.date_utc,
      details: sanitizeInput(formData.details),
      rocket: sanitizeInput(formData.rocket),
      success: formData.success === 'true' || formData.success === true,
      flight_number: customLaunches.length + 1000,
      isCustom: true,
    };
    const updated = [...customLaunches, newLaunch];
    setCustomLaunches(updated);
    saveCustom(updated);
    setShowForm(false);
    return null;
  };
 
  const handleEdit = (formData) => {
    const errors = validateLaunch(formData);
    if (Object.keys(errors).length > 0) return errors;
    const updated = customLaunches.map(l =>
      l.id === editingLaunch.id
        ? { ...l, name: sanitizeInput(formData.name), date_utc: formData.date_utc, details: sanitizeInput(formData.details), rocket: sanitizeInput(formData.rocket), success: formData.success === 'true' || formData.success === true }
        : l
    );
    setCustomLaunches(updated);
    saveCustom(updated);
    setEditingLaunch(null);
    setShowForm(false);
    return null;
  };
 
  const handleDelete = (id) => {
    const updated = customLaunches.filter(l => l.id !== id);
    setCustomLaunches(updated);
    saveCustom(updated);
    if (selectedLaunch && selectedLaunch.id === id) setSelectedLaunch(null);
  };
 
  const toggleFavorite = (id) => {
    const updated = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
    setFavorites(updated);
    saveFavs(updated);
  };
 
  const handleComment = (id, comment) => {
    const clean = sanitizeInput(comment);
    if (!clean) return;
    const updated = { ...comments, [id]: [...(comments[id] || []), { text: clean, date: new Date().toISOString() }] };
    setComments(updated);
    saveComments(updated);
  };
 
  const allLaunches = [...launches, ...customLaunches];
 
  const filtered = allLaunches.filter(l => {
    const matchSearch = l.name.toLowerCase().includes(search.toLowerCase());
    if (filter === 'all') return matchSearch;
    if (filter === 'success') return matchSearch && l.success === true;
    if (filter === 'failed') return matchSearch && l.success === false;
    if (filter === 'favorites') return matchSearch && favorites.includes(l.id);
    if (filter === 'custom') return matchSearch && l.isCustom;
    return matchSearch;
  });
 
  const stats = {
    total: allLaunches.length,
    success: allLaunches.filter(l => l.success === true).length,
    failed: allLaunches.filter(l => l.success === false).length,
    favorites: favorites.length,
    custom: customLaunches.length,
  };
 
  return (
    <div className="app">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="main-content">
        {activeTab === 'launches' && (
          <>
            <Stats stats={stats} />
            <div className="controls-bar">
              <div className="search-box">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  placeholder="Buscar lanzamiento..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  maxLength={100}
                  className="search-input"
                />
              </div>
              <div className="filter-tabs">
                {['all', 'success', 'failed', 'favorites', 'custom'].map(f => (
                  <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                    {f === 'all' ? 'Todos' : f === 'success' ? '✅ Éxito' : f === 'failed' ? '❌ Fallidos' : f === 'favorites' ? '⭐ Favoritos' : '✏️ Personalizados'}
                  </button>
                ))}
              </div>
              <button className="btn-add" onClick={() => { setEditingLaunch(null); setShowForm(true); }}>
                + Agregar Lanzamiento
              </button>
            </div>
 
            {loading && (
              <div className="loading-state">
                <div className="rocket-loader">🚀</div>
                <p>Cargando datos de la API SpaceX...</p>
              </div>
            )}
            {error && (
              <div className="error-banner">
                <span>⚠️ {error}</span>
              </div>
            )}
            {!loading && (
              <LaunchList
                launches={filtered}
                favorites={favorites}
                comments={comments}
                onSelect={setSelectedLaunch}
                onToggleFavorite={toggleFavorite}
                onEdit={l => { setEditingLaunch(l); setShowForm(true); }}
                onDelete={handleDelete}
              />
            )}
          </>
        )}
 
        {activeTab === 'about' && (
          <div className="about-page">
            <h2>Acerca del Proyecto</h2>
            <div className="about-card">
              <h3>🚀 SpaceX Launch Tracker</h3>
              <p>Aplicación SPA en React que consume la API oficial de SpaceX para mostrar lanzamientos históricos y permitir gestión CRUD personalizada.</p>
              <ul>
  <li><strong>API:</strong> https://api.spacexdata.com/v4/launches</li>
  <li><strong>Tecnologías:</strong> React + Hooks, LocalStorage, Fetch API</li>
  <li><strong>Seguridad:</strong> Sanitización XSS, validación de inputs, timeouts en fetch</li>
  <li><strong>CRUD:</strong> Crear, leer, actualizar y eliminar lanzamientos</li>
  <li><strong>Persistencia:</strong> LocalStorage para favoritos, comentarios y datos personalizados</li>
</ul>

<div className="tech-list">
  <div className="tech-list-title">🛠️ Tecnologías utilizadas</div>
  <div className="tech-list-items">
    <span className="tech-badge">⚛️ React</span>
    <span className="tech-badge">🟨 JavaScript</span>
    <span className="tech-badge">🎨 CSS3</span>
    <span className="tech-badge">🌐 Axios</span>
    <span className="tech-badge">🚀 SpaceX API</span>
  </div>
</div>

<div className="frase-espacial">
  "Explorando el futuro de la humanidad,<br/>un lanzamiento a la vez."
</div>
            </div>
          </div>
        )}
      </main>
 
      {showForm && (
        <LaunchForm
          launch={editingLaunch}
          onSubmit={editingLaunch ? handleEdit : handleAdd}
          onClose={() => { setShowForm(false); setEditingLaunch(null); }}
        />
      )}
 
      {selectedLaunch && (
        <LaunchModal
          launch={selectedLaunch}
          comments={comments[selectedLaunch.id] || []}
          isFavorite={favorites.includes(selectedLaunch.id)}
          onClose={() => setSelectedLaunch(null)}
          onToggleFavorite={toggleFavorite}
          onComment={handleComment}
        />
      )}
    </div>
  );
}
import React from 'react';

function getStatus(launch) {
  if (launch.isCustom) return { label: '✏️ Custom', cls: 'status-custom' };
  if (launch.success === true) return { label: '✅ Éxito', cls: 'status-success' };
  if (launch.success === false) return { label: '❌ Fallido', cls: 'status-failed' };
  return { label: '❓ Desconocido', cls: 'status-unknown' };
}

export default function LaunchList({ launches, favorites, comments, onSelect, onToggleFavorite, onEdit, onDelete }) {
  if (!launches || launches.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🛸</div>
        <p>No se encontraron lanzamientos con los filtros seleccionados.</p>
      </div>
    );
  }
  return (
    <div className="launches-grid">
      {launches.map(launch => {
        const status = getStatus(launch);
        const isFav = favorites.includes(launch.id);
        const commentCount = (comments[launch.id] || []).length;
        const date = launch.date_utc
          ? new Date(launch.date_utc).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' })
          : 'Fecha desconocida';
        return (
          <div key={launch.id} className={`launch-card ${launch.isCustom ? 'custom-card' : ''}`}>
            <div className="card-top">
              <span className="flight-badge">Vuelo #{launch.flight_number || '?'}</span>
              <span className={`status-badge ${status.cls}`}>{status.label}</span>
            </div>
            <div className="launch-name">{launch.name}</div>
            <div className="launch-date">📅 {date}</div>
            <div className="launch-details">{launch.details}</div>
            <div className="card-actions">
              <button className={`btn-icon ${isFav ? 'fav-active' : ''}`} onClick={e => { e.stopPropagation(); onToggleFavorite(launch.id); }} title="Favorito">
                {isFav ? '⭐' : '☆'}
              </button>
              {commentCount > 0 && (
                <span className="btn-icon" style={{ cursor: 'default' }}>💬 {commentCount}</span>
              )}
              {launch.isCustom && (
                <>
                  <button className="btn-icon" onClick={e => { e.stopPropagation(); onEdit(launch); }} title="Editar">✏️</button>
                  <button className="btn-icon btn-danger" onClick={e => { e.stopPropagation(); if (window.confirm('¿Eliminar este lanzamiento?')) onDelete(launch.id); }} title="Eliminar">🗑️</button>
                </>
              )}
              <button className="btn-details" onClick={() => onSelect(launch)}>Ver más →</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
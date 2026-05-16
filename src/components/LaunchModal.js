import React, { useState } from 'react';

export default function LaunchModal({ launch, comments, isFavorite, onClose, onToggleFavorite, onComment }) {
  const [newComment, setNewComment] = useState('');

  const date = launch.date_utc
    ? new Date(launch.date_utc).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Fecha desconocida';

  const handleCommentSubmit = () => {
    if (newComment.trim().length < 2) return;
    onComment(launch.id, newComment);
    setNewComment('');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🚀 {launch.name}</h2>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="modal-info-grid">
            <div className="info-item">
              <div className="info-label">Fecha</div>
              <div className="info-value">{date}</div>
            </div>
            <div className="info-item">
              <div className="info-label">N° de vuelo</div>
              <div className="info-value">#{launch.flight_number || '?'}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Estado</div>
              <div className="info-value">
                {launch.success === true ? '✅ Exitoso' : launch.success === false ? '❌ Fallido' : '❓ Desconocido'}
              </div>
            </div>
            <div className="info-item">
              <div className="info-label">Tipo</div>
              <div className="info-value">{launch.isCustom ? '✏️ Personalizado' : '🛰️ API SpaceX'}</div>
            </div>
          </div>
          <div className="modal-details">{launch.details}</div>
          {launch.links && launch.links.article && (
            <p style={{ marginBottom: '1rem', fontSize: '0.85rem' }}>
              <a href={launch.links.article} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--magenta-light)' }}>
                📰 Leer artículo completo →
              </a>
            </p>
          )}
          <div className="modal-section-title">💬 Comentarios</div>
          {comments.length > 0 ? (
            <div className="comments-list">
              {comments.map((c, i) => (
                <div key={i} className="comment-item">
                  <div>{c.text}</div>
                  <div className="comment-date">{new Date(c.date).toLocaleDateString('es-ES')}</div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.8rem' }}>No hay comentarios aún.</p>
          )}
          <div className="comment-input-row">
            <input
              className="comment-input"
              type="text"
              placeholder="Escribe un comentario..."
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleCommentSubmit(); }}
              maxLength={300}
            />
            <button className="btn-comment" onClick={handleCommentSubmit}>Enviar</button>
          </div>
          <div className="modal-actions">
            <button className={`btn-icon ${isFavorite ? 'fav-active' : ''}`} style={{ padding: '0.6rem 1.2rem' }} onClick={() => onToggleFavorite(launch.id)}>
              {isFavorite ? '⭐ En favoritos' : '☆ Agregar favorito'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';

export default function LaunchForm({ launch, onSubmit, onClose }) {
  const [form, setForm] = useState({ name: '', date_utc: '', details: '', rocket: '', success: 'true' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (launch) {
      setForm({
        name: launch.name || '',
        date_utc: launch.date_utc ? launch.date_utc.slice(0, 16) : '',
        details: launch.details || '',
        rocket: launch.rocket || '',
        success: launch.success === true ? 'true' : 'false',
      });
    }
  }, [launch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const handleSubmit = () => {
    const result = onSubmit(form);
    if (result) setErrors(result);
  };

  return (
    <div className="form-overlay" onClick={onClose}>
      <div className="form-box" onClick={e => e.stopPropagation()}>
        <div className="form-header">
          <h2>{launch ? '✏️ Editar Lanzamiento' : '🚀 Nuevo Lanzamiento'}</h2>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-body">
          <div className="form-group">
            <label className="form-label">Nombre de la misión *</label>
            <input className="form-input" type="text" name="name" value={form.name} onChange={handleChange} placeholder="Ej: Starlink Mission 99" maxLength={100} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Fecha de lanzamiento *</label>
            <input className="form-input" type="datetime-local" name="date_utc" value={form.date_utc} onChange={handleChange} />
            {errors.date_utc && <span className="form-error">{errors.date_utc}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Cohete / Vehículo *</label>
            <input className="form-input" type="text" name="rocket" value={form.rocket} onChange={handleChange} placeholder="Ej: Falcon 9" maxLength={80} />
            {errors.rocket && <span className="form-error">{errors.rocket}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Estado</label>
            <select className="form-select" name="success" value={form.success} onChange={handleChange}>
              <option value="true">✅ Exitoso</option>
              <option value="false">❌ Fallido</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Detalles de la misión *</label>
            <textarea className="form-textarea" name="details" value={form.details} onChange={handleChange} placeholder="Describe los objetivos..." maxLength={1000} />
            {errors.details && <span className="form-error">{errors.details}</span>}
          </div>
          <div className="form-actions">
            <button className="btn-cancel" onClick={onClose}>Cancelar</button>
            <button className="btn-submit" onClick={handleSubmit}>{launch ? 'Guardar cambios' : 'Crear lanzamiento'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
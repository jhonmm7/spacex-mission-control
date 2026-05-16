import React from 'react';

export default function Stats({ stats }) {
  const items = [
    { value: stats.total, label: 'Total Misiones' },
    { value: stats.success, label: 'Exitosos' },
    { value: stats.failed, label: 'Fallidos' },
    { value: stats.favorites, label: 'Favoritos' },
    { value: stats.custom, label: 'Personalizados' },
  ];
  return (
    <div className="stats-grid">
      {items.map((item, i) => (
        <div className="stat-card" key={i}>
          <div className="stat-value">{item.value}</div>
          <div className="stat-label">{item.label}</div>
        </div>
      ))}
    </div>
  );
}
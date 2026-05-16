import React from 'react';

export default function Header({ activeTab, setActiveTab }) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="logo">
          <span className="logo-icon">🚀</span>
          <div className="logo-text">
            <h1>SpaceX Tracker</h1>
            <span>Launch Command Center</span>
          </div>
        </div>
        <nav className="nav-tabs">
          <button className={`nav-tab ${activeTab === 'launches' ? 'active' : ''}`} onClick={() => setActiveTab('launches')}>
            Lanzamientos
          </button>
          <button className={`nav-tab ${activeTab === 'about' ? 'active' : ''}`} onClick={() => setActiveTab('about')}>
            Acerca de
          </button>
        </nav>
      </div>
    </header>
  );
}
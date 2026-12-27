import React from 'react';
import { CATEGORIES, ALGORITHMS } from '../algorithms/registry';

export default function Sidebar({ selectedId, onSelect, isOpen, onClose }) {
  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Algoritma listesi">
        <div className="sidebar-brand">
          <div className="brand-badge">VYA</div>
          <div>
            <div className="brand-title">Veri Yapıları &amp; Algoritma</div>
            <div className="brand-sub">Ders Sunumu Örnekleri (12 Modül)</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {CATEGORIES.map((cat) => {
            const items = ALGORITHMS.filter((a) => a.category === cat.id);
            return (
              <div className="nav-group" key={cat.id}>
                <div className="nav-group-title">{cat.label}</div>
                <ul className="nav-list">
                  {items.map((item) => {
                    const active = item.id === selectedId;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`nav-item ${active ? 'active' : ''}`}
                          onClick={() => {
                            onSelect(item.id);
                            onClose();
                          }}
                        >
                          <span className="nav-item-name">{item.shortTitle}</span>
                          <span className="nav-item-ref">{item.pdfRef}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

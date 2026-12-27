import React, { useState } from 'react';

export default function HashTableVisualizer({
  step,
  onCustomOp,
  onResetDefault,
}) {
  const [keyInput, setKeyInput] = useState('');
  const [valInput, setValInput] = useState('');

  const { table, size, badge, formula, probed = [], collision = [], active, success, message } = step;

  const probedSet = new Set(probed);
  const collisionSet = new Set(collision);

  function handleInsert(e) {
    e.preventDefault();
    const k = Number(keyInput.trim());
    const v = valInput.trim() === '' ? k * 2 : Number(valInput.trim());
    if (!Number.isFinite(k) || k < 0 || !Number.isFinite(v)) return;
    onCustomOp({ type: 'insert', key: Math.trunc(k), value: Math.trunc(v) });
    setKeyInput('');
    setValInput('');
  }

  function handleSearch() {
    const k = Number(keyInput.trim());
    if (!Number.isFinite(k) || k < 0) return;
    onCustomOp({ type: 'search', key: Math.trunc(k) });
  }

  function handleDelete() {
    const k = Number(keyInput.trim());
    if (!Number.isFinite(k) || k < 0) return;
    onCustomOp({ type: 'delete', key: Math.trunc(k) });
  }

  return (
    <div className="visualizer-shell">
      <div className="stage-header">
        <div className="status-badge">{badge}</div>
        <div className="stage-subinfo">
          Tablo boyutu: <strong>{size}</strong> • Mod: <code>key % {size}</code>
        </div>
      </div>

      {formula && (
        <div className="formula-banner">
          <span className="formula-tag">Hash Hesabı</span>
          <code>{formula}</code>
        </div>
      )}

      {/* 20 Hücreli Hash Tablosu Izgarası */}
      <div className="hash-grid" role="region" aria-label="Hash tablosu hücreleri">
        {table.map((cell, idx) => {
          let stateClass = 'hash-cell-empty';
          if (success === idx) {
            stateClass = 'hash-cell-green';
          } else if (collisionSet.has(idx) && active === idx) {
            stateClass = 'hash-cell-red';
          } else if (active === idx) {
            stateClass = 'hash-cell-yellow';
          } else if (probedSet.has(idx)) {
            stateClass = 'hash-cell-probed';
          } else if (cell?.dummy) {
            stateClass = 'hash-cell-dummy';
          } else if (cell) {
            stateClass = 'hash-cell-filled';
          }

          return (
            <div className={`hash-cell ${stateClass}`} key={idx}>
              <div className="hash-cell-idx">{idx}</div>
              <div className="hash-cell-body">
                {cell === null ? (
                  <span className="hash-empty-text">boş</span>
                ) : cell.dummy ? (
                  <span className="hash-dummy-text">Kukla (-1)</span>
                ) : (
                  <>
                    <span className="hash-key">k:{cell.key}</span>
                    <span className="hash-val">v:{cell.value}</span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Açıklama */}
      <div className="explanation-box" aria-live="polite">
        <span className="explanation-dot" aria-hidden="true" />
        <p>{message}</p>
      </div>

      {/* Renk Açıklaması */}
      <div className="legend-row" aria-label="Renk açıklaması">
        <div className="legend-item">
          <span className="legend-swatch swatch-green" />
          <span>Eklendi / Bulundu</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-red" />
          <span>Çakışma (hücre dolu)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-yellow" />
          <span>İncelenen hücre</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-purple" />
          <span>Kukla öğe (silinmiş)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-blue" />
          <span>Dolu hücre</span>
        </div>
      </div>

      {/* Canlı Deneme */}
      <form className="custom-data-bar" onSubmit={handleInsert}>
        <label htmlFor="hash-key-input" className="custom-data-label">
          Canlı Dene:
        </label>
        <input
          id="hash-key-input"
          type="number"
          min={0}
          className="text-input text-input-sm"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          placeholder="Anahtar (22)"
        />
        <input
          type="number"
          className="text-input text-input-sm"
          value={valInput}
          onChange={(e) => setValInput(e.target.value)}
          placeholder="Değer (55)"
          aria-label="Değer"
        />
        <button type="submit" className="btn btn-primary btn-sm">
          Ekle
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleSearch}>
          Ara
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleDelete}>
          Sil
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onResetDefault}>
          PDF Örneği
        </button>
      </form>
    </div>
  );
}

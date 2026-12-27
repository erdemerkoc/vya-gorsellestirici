import React, { useState } from 'react';
import { STACK_SCENARIOS } from '../algorithms/dataStructures';

export default function StackVisualizer({
  step,
  scenarioId,
  onSelectScenario,
  onCustomOp,
}) {
  const [pushInput, setPushInput] = useState('');
  const { items, top, maxSize, badge, action, highlightIndex, poppedValue, status, message, log } = step;

  const isEmpty = top < 0;
  const isFull = top >= maxSize - 1;
  const peekVal = isEmpty ? '—' : items[top];

  function handlePushSubmit(e) {
    e.preventDefault();
    const val = pushInput.trim();
    if (!val) return;
    const parsed = Number.isFinite(Number(val)) ? Number(val) : val;
    onCustomOp({ type: 'push', value: parsed });
    setPushInput('');
  }

  // Yuvaları üstten alta (maxSize-1 .. 0) çiz
  const slotIndices = Array.from({ length: maxSize }, (_, k) => maxSize - 1 - k);

  return (
    <div className="visualizer-shell">
      {/* Senaryo Seçici */}
      <div className="scenario-tabs">
        {Object.values(STACK_SCENARIOS).map((sc) => (
          <button
            key={sc.id}
            type="button"
            className={`scenario-tab ${scenarioId === sc.id ? 'active' : ''}`}
            onClick={() => onSelectScenario(sc.id)}
          >
            {sc.label}
          </button>
        ))}
      </div>

      <div className="stage-header">
        <div className={`status-badge ${status === 'error' ? 'badge-danger' : ''}`}>
          {badge}
        </div>
        <div className="ds-badges">
          <span className="ds-pill">top = <strong>{top}</strong></span>
          <span className="ds-pill">peek() = <strong>{peekVal}</strong></span>
          <span className={`ds-pill ${isEmpty ? 'pill-warn' : ''}`}>
            isEmpty: <strong>{isEmpty ? 'Evet' : 'Hayır'}</strong>
          </span>
          <span className={`ds-pill ${isFull ? 'pill-warn' : ''}`}>
            isFull: <strong>{isFull ? 'Evet' : 'Hayır'}</strong>
          </span>
        </div>
      </div>

      {/* Yığın Görseli + Dizi Temsili */}
      <div className="stack-layout">
        <div className="stack-visual-col">
          <div className="stack-top-indicator">
            {action === 'pop' && poppedValue !== null && (
              <div className="floating-badge floating-pop">↑ Çekildi: {poppedValue}</div>
            )}
            {action === 'push' && (
              <div className="floating-badge floating-push">↓ İtildi: {items[top]}</div>
            )}
            {action === 'overflow' && (
              <div className="floating-badge floating-error">✕ Taşma (Yığın Dolu)</div>
            )}
            {action === 'underflow' && (
              <div className="floating-badge floating-error">✕ Alt Akış (Yığın Boş)</div>
            )}
          </div>

          <div className="stack-bucket" aria-label="Yığın görünümü">
            {slotIndices.map((idx) => {
              const hasValue = idx < items.length;
              const val = hasValue ? items[idx] : null;
              const isTop = idx === top;
              const isHighlighted =
                (action === 'push' && idx === highlightIndex) ||
                (action === 'peek' && idx === highlightIndex);

              let cellClass = 'stack-slot-empty';
              if (hasValue) {
                cellClass = isHighlighted
                  ? action === 'peek'
                    ? 'stack-slot-yellow'
                    : 'stack-slot-green'
                  : isTop
                  ? 'stack-slot-blue'
                  : 'stack-slot-filled';
              } else if (action === 'pop' && idx === highlightIndex) {
                cellClass = 'stack-slot-popped';
              }

              return (
                <div className="stack-row" key={idx}>
                  <span className="stack-idx">[{idx}]</span>
                  <div className={`stack-cell ${cellClass}`}>
                    {hasValue ? val : 'boş'}
                  </div>
                  <div className="stack-ptr-col">
                    {isTop && <span className="top-arrow">← top</span>}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="stack-base-label">Yığın Tabanı (LIFO)</div>
        </div>

        {/* Sağ Taraf: Dizi Gösterimi & İşlem Günlüğü */}
        <div className="ds-side-col">
          <div className="ds-subpanel">
            <h4 className="ds-subpanel-title">Dizi Temsili (yığın[0..{maxSize - 1}])</h4>
            <div className="mini-array-row">
              {Array.from({ length: maxSize }, (_, idx) => {
                const hasVal = idx < items.length;
                const isTop = idx === top;
                return (
                  <div className="mini-array-item" key={idx}>
                    <div
                      className={`mini-array-box ${
                        isTop ? 'box-blue' : hasVal ? 'box-filled' : 'box-empty'
                      }`}
                    >
                      {hasVal ? items[idx] : '·'}
                    </div>
                    <span className="mini-array-idx">{idx}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ds-subpanel">
            <h4 className="ds-subpanel-title">İşlem Geçmişi</h4>
            {log.length === 0 ? (
              <p className="empty-log-text">Henüz işlem yapılmadı. İleri veya Oynat ile başlayın.</p>
            ) : (
              <ol className="op-log-list">
                {log.map((entry, i) => (
                  <li key={i} className={i === log.length - 1 ? 'is-latest' : ''}>
                    {entry}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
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
          <span>Yeni itilen (push)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-blue" />
          <span>Tepe eleman (top)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-yellow" />
          <span>Gözetlenen (peek) / çekilen konum</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-gray" />
          <span>Yığındaki diğer elemanlar</span>
        </div>
      </div>

      {/* Etkileşimli Ekle / Çıkar Barı */}
      <form className="custom-data-bar" onSubmit={handlePushSubmit}>
        <label htmlFor="stack-push-input" className="custom-data-label">
          Canlı Dene:
        </label>
        <input
          id="stack-push-input"
          type="text"
          maxLength={6}
          className="text-input text-input-sm"
          value={pushInput}
          onChange={(e) => setPushInput(e.target.value)}
          placeholder="Değer (örn. 75)"
        />
        <button type="submit" className="btn btn-primary btn-sm">
          Push (İt)
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onCustomOp({ type: 'pop' })}
        >
          Pop (Çek)
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onCustomOp({ type: 'peek' })}
        >
          Peek
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onSelectScenario(scenarioId)}
        >
          Senaryoyu Sıfırla
        </button>
      </form>
    </div>
  );
}

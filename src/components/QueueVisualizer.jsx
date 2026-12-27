import React, { useState } from 'react';
import { QUEUE_SCENARIOS } from '../algorithms/dataStructures';

export default function QueueVisualizer({
  step,
  scenarioId,
  onSelectScenario,
  onCustomOp,
}) {
  const [enqueueInput, setEnqueueInput] = useState('');
  const {
    slots,
    front,
    rear,
    itemCount,
    maxSize,
    mode,
    badge,
    action,
    highlightIndex,
    removedValue,
    status,
    message,
    log,
  } = step;

  const isEmpty = itemCount === 0;
  const isFull = itemCount === maxSize;

  function handleEnqueueSubmit(e) {
    e.preventDefault();
    const val = enqueueInput.trim();
    if (!val) return;
    const parsed = Number.isFinite(Number(val)) ? Number(val) : val;
    onCustomOp({ type: 'enqueue', value: parsed });
    setEnqueueInput('');
  }

  return (
    <div className="visualizer-shell">
      {/* Senaryo Seçici */}
      <div className="scenario-tabs">
        {Object.values(QUEUE_SCENARIOS).map((sc) => (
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
          <span className="ds-pill">ön (front) = <strong>{front}</strong></span>
          <span className="ds-pill">arka (rear) = <strong>{rear}</strong></span>
          <span className="ds-pill">
            eleman = <strong>{itemCount}/{maxSize}</strong>
          </span>
          <span className={`ds-pill ${isFull ? 'pill-warn' : ''}`}>
            isFull: <strong>{isFull ? 'Evet' : 'Hayır'}</strong>
          </span>
        </div>
      </div>

      {/* Kuyruk Görseli */}
      <div className="queue-layout">
        <div className="queue-main-col">
          {action === 'dequeue' && removedValue !== null && (
            <div className="queue-event-banner event-dequeue">
              ← Çıkarılan ilk eleman (FIFO): <strong>{removedValue}</strong>
            </div>
          )}
          {action === 'overflow' && (
            <div className="queue-event-banner event-error">
              ✕ Kuyruk dolu! Yeni eleman eklenemedi.
            </div>
          )}

          {/* Doğrusal Dizi Görünümü */}
          <div className="queue-cells-wrap">
            {slots.map((val, idx) => {
              const isFront = !isEmpty && idx === front;
              const isRear = !isEmpty && idx === rear;
              const isHL = idx === highlightIndex;

              let cellClass = 'queue-cell-empty';
              if (val !== null) {
                if (isHL && action === 'enqueue') cellClass = 'queue-cell-green';
                else if (isHL && action === 'peek') cellClass = 'queue-cell-yellow';
                else if (isFront) cellClass = 'queue-cell-blue';
                else cellClass = 'queue-cell-filled';
              } else if (isHL && action === 'dequeue') {
                cellClass = 'queue-cell-removed';
              }

              return (
                <div className="queue-col" key={idx}>
                  <div className="search-ptr-top">
                    {isFront && <span className="pointer-chip chip-blue">ön</span>}
                    {isRear && <span className="pointer-chip chip-purple">arka</span>}
                  </div>
                  <div className={`queue-cell ${cellClass}`}>
                    {val !== null ? val : '·'}
                  </div>
                  <div className="bar-index">K[{idx}]</div>
                </div>
              );
            })}
          </div>

          {/* Çevrimsel Dizi Halka Diyagramı (PDF 2 Slayt 3) */}
          {mode === 'circular' && (
            <div className="circular-ring-card">
              <div className="circular-ring-title">Çevrimsel Dizi Görünümü (Mod {maxSize})</div>
              <svg viewBox="0 0 300 244" className="circular-svg" aria-label="Çevrimsel kuyruk halkası">
                <circle cx="150" cy="122" r="66" className="ring-track" />
                <text x="150" y="118" textAnchor="middle" className="ring-center-title">
                  Çevrimsel
                </text>
                <text x="150" y="135" textAnchor="middle" className="ring-center-sub">
                  {itemCount}/{maxSize} dolu
                </text>

                {slots.map((val, idx) => {
                  const angle = (idx / maxSize) * 2 * Math.PI - Math.PI / 2;
                  const cx = 150 + Math.cos(angle) * 66;
                  const cy = 122 + Math.sin(angle) * 66;
                  const lx = 150 + Math.cos(angle) * 106;
                  const ly = 122 + Math.sin(angle) * 102;

                  const isFront = !isEmpty && idx === front;
                  const isRear = !isEmpty && idx === rear;
                  const isHL = idx === highlightIndex;

                  let nodeClass = 'ring-node-empty';
                  if (val !== null) {
                    if (isHL && action === 'enqueue') nodeClass = 'ring-node-green';
                    else if (isHL && action === 'peek') nodeClass = 'ring-node-yellow';
                    else if (isFront) nodeClass = 'ring-node-blue';
                    else nodeClass = 'ring-node-filled';
                  }

                  return (
                    <g key={idx}>
                      <circle cx={cx} cy={cy} r="20" className={`ring-node ${nodeClass}`} />
                      <text x={cx} y={cy + 4} textAnchor="middle" className="ring-node-val">
                        {val !== null ? val : '·'}
                      </text>
                      <text x={lx} y={ly + 4} textAnchor="middle" className="ring-node-idx">
                        {idx}
                        {isFront ? ' ön' : ''}
                        {isRear ? ' arka' : ''}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Sağ Taraf: İşlem Geçmişi */}
        <div className="ds-side-col">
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
          <span>Yeni eklenen</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-blue" />
          <span>Kuyruğun önü (sıradaki çıkacak)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-yellow" />
          <span>Gözetlenen (peek) / çıkarılan konum</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-gray" />
          <span>Kuyruktaki diğer elemanlar</span>
        </div>
      </div>

      {/* Canlı Deneme */}
      <form className="custom-data-bar" onSubmit={handleEnqueueSubmit}>
        <label htmlFor="queue-enqueue-input" className="custom-data-label">
          Canlı Dene:
        </label>
        <input
          id="queue-enqueue-input"
          type="text"
          maxLength={6}
          className="text-input text-input-sm"
          value={enqueueInput}
          onChange={(e) => setEnqueueInput(e.target.value)}
          placeholder="Değer (örn. 42)"
        />
        <button type="submit" className="btn btn-primary btn-sm">
          Ekle (Enqueue)
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onCustomOp({ type: 'dequeue' })}
        >
          Çıkar (Dequeue)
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

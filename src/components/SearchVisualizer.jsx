import React, { useState, useEffect } from 'react';

export default function SearchVisualizer({
  algorithmId,
  step,
  defaultTarget,
  onChangeTarget,
  onResetDefault,
}) {
  const {
    array,
    target,
    badge,
    message,
    range,
    current,
    checked = [],
    found,
    notFound,
    formula,
    pointers = {},
  } = step;

  const [targetInput, setTargetInput] = useState(String(target));

  useEffect(() => {
    setTargetInput(String(target));
  }, [target]);

  const checkedSet = new Set(checked);

  function getCellState(idx) {
    if (found === idx) return 'search-found';
    if (current === idx) return 'search-current';
    if (notFound) return 'search-dimmed';
    if (range && (idx < range[0] || idx > range[1])) return 'search-dimmed';
    if (checkedSet.has(idx)) return 'search-checked';
    if (range && idx >= range[0] && idx <= range[1]) return 'search-in-range';
    return 'search-neutral';
  }

  function handleTargetSubmit(e) {
    e.preventDefault();
    const num = Number(targetInput.trim());
    if (!Number.isFinite(num)) return;
    onChangeTarget(num);
  }

  return (
    <div className="visualizer-shell">
      <div className="stage-header">
        <div className="status-badge">{badge}</div>
        <div className="stage-subinfo">
          Aranan değer: <strong>{target}</strong>
        </div>
      </div>

      {formula && (
        <div className="formula-banner">
          <span className="formula-tag">Formül / Kontrol</span>
          <code>{formula}</code>
        </div>
      )}

      {/* Arama Kutuları */}
      <div className="search-stage">
        <div className="search-cells-grid">
          {array.map((val, idx) => {
            const stateClass = getCellState(idx);
            const ptrs = pointers[idx] || [];
            return (
              <div className="search-col" key={idx}>
                <div className="search-ptr-top">
                  {ptrs.map((p, i) => (
                    <span
                      key={i}
                      className={`pointer-chip ${
                        p.includes('bulundu') ? 'chip-green' : p === 'orta' ? 'chip-yellow' : ''
                      }`}
                    >
                      {p}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className={`search-cell ${stateClass}`}
                  onClick={() => onChangeTarget(val)}
                  title={`${val} değerini ara`}
                >
                  {val}
                </button>
                <div className="bar-index">{idx}</div>
              </div>
            );
          })}
        </div>
        <p className="search-hint">
          İpucu: Farklı bir sayıyı aramak için herhangi bir kutuya tıklayabilir veya aşağıdan değer girebilirsiniz.
        </p>
      </div>

      {/* Adım Açıklaması */}
      <div className="explanation-box" aria-live="polite">
        <span className="explanation-dot" aria-hidden="true" />
        <p>{message}</p>
      </div>

      {/* Renk Açıklaması */}
      <div className="legend-row" aria-label="Renk açıklaması">
        <div className="legend-item">
          <span className="legend-swatch swatch-blue" />
          <span>Aktif arama aralığı</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-yellow" />
          <span>Kontrol edilen eleman</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-green" />
          <span>Bulundu</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-gray" />
          <span>Elenen / bakılmış</span>
        </div>
      </div>

      {/* Aranan Değer Seçici */}
      <form className="custom-data-bar" onSubmit={handleTargetSubmit}>
        <label htmlFor="search-target-input" className="custom-data-label">
          Aranan Sayı:
        </label>
        <input
          id="search-target-input"
          type="number"
          className="text-input text-input-sm"
          value={targetInput}
          onChange={(e) => setTargetInput(e.target.value)}
        />
        <button type="submit" className="btn btn-secondary btn-sm">
          Ara
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onResetDefault}
          disabled={target === defaultTarget}
        >
          PDF Örneği ({defaultTarget})
        </button>
        {algorithmId === 'interpolation' && (
          <span className="input-note">PDF Slayt 11 eşit dağılımlı dizi: 1–10</span>
        )}
      </form>
    </div>
  );
}

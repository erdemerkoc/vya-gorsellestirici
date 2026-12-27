import React, { useState, useEffect } from 'react';

export default function BarVisualizer({
  algorithmId,
  step,
  initialArray,
  defaultArray,
  onApplyArray,
  onResetDefault,
}) {
  const [inputText, setInputText] = useState(initialArray.join(', '));
  const [inputError, setInputError] = useState('');

  useEffect(() => {
    setInputText(initialArray.join(', '));
    setInputError('');
  }, [initialArray]);

  const { array, badge, message, sublist = [], active = [], sorted = [], pivot = null, pointers = {}, mergeInfo = null } = step;

  const maxVal = Math.max(...array, 1);
  const sublistSet = new Set(sublist);
  const activeSet = new Set(active);
  const sortedSet = new Set(sorted);

  function getBarColorClass(idx) {
    if (sortedSet.has(idx) && activeSet.size === 0 && sublistSet.size === 0) {
      return 'bar-green';
    }
    if (activeSet.has(idx)) return 'bar-yellow';
    if (pivot === idx) return 'bar-purple';
    if (sortedSet.has(idx)) return 'bar-green';
    if (sublistSet.has(idx)) return 'bar-blue';
    return 'bar-gray';
  }

  function handleApply(e) {
    e.preventDefault();
    const parts = inputText
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const nums = parts.map(Number);

    if (nums.length < 3 || nums.length > 14 || nums.some((n) => !Number.isFinite(n) || n <= 0 || n > 999)) {
      setInputError('Lütfen 3 ile 14 arasında pozitif sayı (1–999) girin.');
      return;
    }
    setInputError('');
    onApplyArray(nums);
  }

  const showPivotLegend = algorithmId === 'quick' || algorithmId === 'selection';
  const sublistLegendLabel =
    algorithmId === 'shell'
      ? 'Aynı alt liste'
      : algorithmId === 'merge'
      ? 'Aktif bölme/birleştirme aralığı'
      : algorithmId === 'quick'
      ? 'Aktif bölme aralığı'
      : 'Aktif aralık';

  return (
    <div className="visualizer-shell">
      <div className="stage-header">
        <div className="status-badge">{badge}</div>
        <div className="stage-subinfo">
          Dizi boyutu: <strong>{array.length}</strong> eleman
        </div>
      </div>

      {/* Dikey Çubuk Alanı */}
      <div className="bars-stage" role="img" aria-label={`Dizi durumu: ${array.join(', ')}`}>
        <div className="bars-container">
          {array.map((val, idx) => {
            const pct = Math.max(12, Math.round((val / maxVal) * 100));
            const colorClass = getBarColorClass(idx);
            const ptrTags = pointers[idx] || [];

            return (
              <div className="bar-column" key={idx}>
                <div className={`bar-value ${activeSet.has(idx) ? 'is-active' : ''}`}>
                  {val}
                </div>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${colorClass}`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <div className="bar-index">{idx}</div>
                <div className="bar-pointer-slot">
                  {ptrTags.map((tag, tIdx) => (
                    <span key={tIdx} className="pointer-chip">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Merge Sort için Alt Dizi Görünümü */}
      {mergeInfo && (
        <div className="merge-panel">
          <div className="merge-group">
            <span className="merge-label">Sol Alt Dizi</span>
            <div className="merge-cells">
              {mergeInfo.left.map((v, i) => (
                <span
                  key={i}
                  className={`merge-cell ${
                    mergeInfo.phase === 'merge' && mergeInfo.leftIdx === i ? 'is-comparing' : ''
                  }`}
                >
                  {v}
                </span>
              ))}
            </div>
          </div>

          <div className="merge-group">
            <span className="merge-label">Sağ Alt Dizi</span>
            <div className="merge-cells">
              {mergeInfo.right.map((v, i) => (
                <span
                  key={i}
                  className={`merge-cell ${
                    mergeInfo.phase === 'merge' && mergeInfo.rightIdx === i ? 'is-comparing' : ''
                  }`}
                >
                  {v}
                </span>
              ))}
            </div>
          </div>

          {mergeInfo.merged.length > 0 && (
            <div className="merge-group">
              <span className="merge-label">Birleşik Sıralı Liste</span>
              <div className="merge-cells">
                {mergeInfo.merged.map((v, i) => (
                  <span key={i} className="merge-cell is-merged">
                    {v}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Adım Açıklaması */}
      <div className="explanation-box" aria-live="polite">
        <span className="explanation-dot" aria-hidden="true" />
        <p>{message}</p>
      </div>

      {/* Renk Açıklaması */}
      <div className="legend-row" aria-label="Renk açıklaması">
        <div className="legend-item">
          <span className="legend-swatch swatch-blue" />
          <span>{sublistLegendLabel}</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-yellow" />
          <span>Karşılaştırılan / taşınan</span>
        </div>
        {showPivotLegend && (
          <div className="legend-item">
            <span className="legend-swatch swatch-purple" />
            <span>{algorithmId === 'quick' ? 'Pivot' : 'Mevcut min adayı'}</span>
          </div>
        )}
        <div className="legend-item">
          <span className="legend-swatch swatch-green" />
          <span>Sıralandı / tamamlandı</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-gray" />
          <span>Diğer elemanlar</span>
        </div>
      </div>

      {/* Özel Dizi Girişi */}
      <form className="custom-data-bar" onSubmit={handleApply}>
        <label htmlFor="custom-array-input" className="custom-data-label">
          Dizi:
        </label>
        <input
          id="custom-array-input"
          type="text"
          className="text-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Örn: 35, 33, 42, 10, 14, 19, 27, 44"
        />
        <button type="submit" className="btn btn-secondary btn-sm">
          Uygula
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onResetDefault}
          disabled={initialArray.join(',') === defaultArray.join(',')}
        >
          PDF Örneği
        </button>
        {inputError && <span className="input-error">{inputError}</span>}
      </form>
    </div>
  );
}

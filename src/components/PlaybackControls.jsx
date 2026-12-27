import React, { useEffect } from 'react';

export default function PlaybackControls({
  currentStep,
  totalSteps,
  isPlaying,
  speedMs,
  onPrev,
  onNext,
  onTogglePlay,
  onReset,
  onSeek,
  onSpeedChange,
}) {
  const isAtStart = currentStep <= 0;
  const isAtEnd = currentStep >= totalSteps - 1;

  // Klavye kısayolları: Sol/Sağ ok, Boşluk, Home
  useEffect(() => {
    function handleKeyDown(e) {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        onTogglePlay();
      } else if (e.key === 'Home') {
        e.preventDefault();
        onReset();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNext, onPrev, onTogglePlay, onReset]);

  return (
    <div className="controls-card">
      <div className="controls-top-row">
        <div className="controls-buttons">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onReset}
            disabled={isAtStart && !isPlaying}
            title="Başa dön (Home)"
          >
            <span aria-hidden="true">⏮</span>
            <span>Başa Dön</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onPrev}
            disabled={isAtStart}
            title="Önceki adım (←)"
          >
            <span aria-hidden="true">◀</span>
            <span>Geri</span>
          </button>

          <button
            type="button"
            className={`btn ${isPlaying ? 'btn-warning' : 'btn-primary'}`}
            onClick={onTogglePlay}
            title="Oynat / Duraklat (Boşluk)"
          >
            <span aria-hidden="true">{isPlaying ? '⏸' : '▶'}</span>
            <span>{isPlaying ? 'Duraklat' : isAtEnd ? 'Tekrar Oynat' : 'Oynat'}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onNext}
            disabled={isAtEnd}
            title="Sonraki adım (→)"
          >
            <span>İleri</span>
            <span aria-hidden="true">▶</span>
          </button>
        </div>

        <div className="controls-meta">
          <div className="step-counter" aria-live="polite">
            Adım <strong>{currentStep + 1}</strong> / {totalSteps}
          </div>

          <div className="speed-selector" role="group" aria-label="Oynatma hızı">
            {[
              { label: '0.5x', ms: 1600 },
              { label: '1 sn', ms: 1000 },
              { label: '2x', ms: 500 },
            ].map((opt) => (
              <button
                key={opt.ms}
                type="button"
                className={`speed-pill ${speedMs === opt.ms ? 'active' : ''}`}
                onClick={() => onSpeedChange(opt.ms)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="timeline-row">
        <input
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={currentStep}
          onChange={(e) => onSeek(Number(e.target.value))}
          className="timeline-slider"
          aria-label="Adım konumu"
        />
      </div>
    </div>
  );
}

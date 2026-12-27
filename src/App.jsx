import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { ALGORITHMS } from './algorithms/registry';
import {
  DEFAULT_ARRAYS,
  DEFAULT_SHELL_GAPS,
  generateShellSortSteps,
  generateBubbleSortSteps,
  generateInsertionSortSteps,
  generateSelectionSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
} from './algorithms/sorting';
import {
  DEFAULT_SEARCH_DATA,
  generateLinearSearchSteps,
  generateBinarySearchSteps,
  generateInterpolationSearchSteps,
} from './algorithms/searching';
import {
  STACK_SCENARIOS,
  QUEUE_SCENARIOS,
  DEFAULT_HASH_OPS,
  HASH_TABLE_SIZE,
  generateStackSteps,
  generateQueueSteps,
  generateHashTableSteps,
} from './algorithms/dataStructures';

import Sidebar from './components/Sidebar';
import PlaybackControls from './components/PlaybackControls';
import BarVisualizer from './components/BarVisualizer';
import SearchVisualizer from './components/SearchVisualizer';
import StackVisualizer from './components/StackVisualizer';
import QueueVisualizer from './components/QueueVisualizer';
import HashTableVisualizer from './components/HashTableVisualizer';

export default function App() {
  const [selectedId, setSelectedId] = useState('shell');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCode, setShowCode] = useState(false);

  // Tema: sistem tercihinden başlar, kullanıcı değiştirebilir
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Özelleştirilebilir veri durumları (tüm PDF varsayılanları ile başlar)
  const [sortArrays, setSortArrays] = useState(() => ({ ...DEFAULT_ARRAYS }));
  const [searchTargets, setSearchTargets] = useState(() => ({
    linear: DEFAULT_SEARCH_DATA.linear.target,
    binary: DEFAULT_SEARCH_DATA.binary.target,
    interpolation: DEFAULT_SEARCH_DATA.interpolation.target,
  }));

  const [stackScenarioId, setStackScenarioId] = useState('slide4');
  const [stackOps, setStackOps] = useState(() => [...STACK_SCENARIOS.slide4.ops]);

  const [queueScenarioId, setQueueScenarioId] = useState('circular');
  const [queueOps, setQueueOps] = useState(() => [...QUEUE_SCENARIOS.circular.ops]);

  const [hashOps, setHashOps] = useState(() => [...DEFAULT_HASH_OPS]);

  // Oynatma durumu
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1000); // Adım başı 1 saniye

  const algoMeta = useMemo(
    () => ALGORITHMS.find((a) => a.id === selectedId) || ALGORITHMS[0],
    [selectedId]
  );

  // Tüm adımları baştan hesapla ve listede tut
  const steps = useMemo(() => {
    switch (selectedId) {
      case 'shell':
        return generateShellSortSteps(
          sortArrays.shell,
          sortArrays.shell.length === 8 ? DEFAULT_SHELL_GAPS : null
        );
      case 'bubble':
        return generateBubbleSortSteps(sortArrays.bubble);
      case 'insertion':
        return generateInsertionSortSteps(sortArrays.insertion);
      case 'selection':
        return generateSelectionSortSteps(sortArrays.selection);
      case 'merge':
        return generateMergeSortSteps(sortArrays.merge);
      case 'quick':
        return generateQuickSortSteps(sortArrays.quick);
      case 'linear':
        return generateLinearSearchSteps(DEFAULT_SEARCH_DATA.linear.array, searchTargets.linear);
      case 'binary':
        return generateBinarySearchSteps(DEFAULT_SEARCH_DATA.binary.array, searchTargets.binary);
      case 'interpolation':
        return generateInterpolationSearchSteps(
          DEFAULT_SEARCH_DATA.interpolation.array,
          searchTargets.interpolation
        );
      case 'stack': {
        const sc = STACK_SCENARIOS[stackScenarioId];
        return generateStackSteps(stackOps, sc.maxSize);
      }
      case 'queue': {
        const sc = QUEUE_SCENARIOS[queueScenarioId];
        return generateQueueSteps(queueOps, sc.mode, sc.maxSize);
      }
      case 'hashtable':
        return generateHashTableSteps(hashOps, HASH_TABLE_SIZE);
      default:
        return generateShellSortSteps(sortArrays.shell, DEFAULT_SHELL_GAPS);
    }
  }, [
    selectedId,
    sortArrays,
    searchTargets,
    stackScenarioId,
    stackOps,
    queueScenarioId,
    queueOps,
    hashOps,
  ]);

  const safeStepIndex = Math.min(currentStep, Math.max(0, steps.length - 1));
  const activeStep = steps[safeStepIndex];

  // Algoritma değiştiğinde sıfırla
  const handleSelectAlgorithm = useCallback((id) => {
    setSelectedId(id);
    setCurrentStep(0);
    setIsPlaying(false);
  }, []);

  // Otomatik oynatma zamanlayıcısı
  useEffect(() => {
    if (!isPlaying) return;
    if (safeStepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setCurrentStep((prev) => {
        if (prev + 1 >= steps.length - 1) {
          setIsPlaying(false);
          return steps.length - 1;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => clearTimeout(timer);
  }, [isPlaying, safeStepIndex, steps.length, speedMs]);

  // Kontroller
  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1));
  }, [steps.length]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((playing) => {
      if (playing) return false;
      if (safeStepIndex >= steps.length - 1) {
        setCurrentStep(0);
      }
      return true;
    });
  }, [safeStepIndex, steps.length]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(0);
  }, []);

  const handleSeek = useCallback((idx) => {
    setIsPlaying(false);
    setCurrentStep(idx);
  }, []);

  // Sıralama özel veri
  const handleApplySortArray = (nums) => {
    setIsPlaying(false);
    setSortArrays((prev) => ({ ...prev, [selectedId]: nums }));
    setCurrentStep(0);
  };

  const handleResetSortArray = () => {
    setIsPlaying(false);
    setSortArrays((prev) => ({ ...prev, [selectedId]: [...DEFAULT_ARRAYS[selectedId]] }));
    setCurrentStep(0);
  };

  // Arama özel hedef
  const handleChangeSearchTarget = (target) => {
    setIsPlaying(false);
    setSearchTargets((prev) => ({ ...prev, [selectedId]: target }));
    setCurrentStep(0);
  };

  const handleResetSearchTarget = () => {
    setIsPlaying(false);
    setSearchTargets((prev) => ({
      ...prev,
      [selectedId]: DEFAULT_SEARCH_DATA[selectedId].target,
    }));
    setCurrentStep(0);
  };

  // Yığın senaryo ve canlı işlem
  const handleSelectStackScenario = (scId) => {
    setIsPlaying(false);
    setStackScenarioId(scId);
    setStackOps([...STACK_SCENARIOS[scId].ops]);
    setCurrentStep(0);
  };

  const handleStackCustomOp = (op) => {
    setIsPlaying(false);
    // Mevcut adımdan sonrasını kesip yeni işlemi ekleyelim ki anında görünsün
    const activeOpsCount = safeStepIndex; // Her işlem 1 adım üretiyor (0 = başlangıç)
    const nextOps = [...stackOps.slice(0, activeOpsCount), op];
    setStackOps(nextOps);
    setCurrentStep(nextOps.length);
  };

  // Kuyruk senaryo ve canlı işlem
  const handleSelectQueueScenario = (scId) => {
    setIsPlaying(false);
    setQueueScenarioId(scId);
    setQueueOps([...QUEUE_SCENARIOS[scId].ops]);
    setCurrentStep(0);
  };

  const handleQueueCustomOp = (op) => {
    setIsPlaying(false);
    const activeOpsCount = safeStepIndex;
    const nextOps = [...queueOps.slice(0, activeOpsCount), op];
    setQueueOps(nextOps);
    setCurrentStep(nextOps.length);
  };

  // Hash tablosu canlı işlem
  const handleHashCustomOp = (op) => {
    setIsPlaying(false);
    const nextOps = [...hashOps, op];
    const nextSteps = generateHashTableSteps(nextOps, HASH_TABLE_SIZE);
    setHashOps(nextOps);
    setCurrentStep(nextSteps.length - 1);
  };

  const handleResetHashOps = () => {
    setIsPlaying(false);
    setHashOps([...DEFAULT_HASH_OPS]);
    setCurrentStep(0);
  };

  // Önceki / sonraki örnek kısayolu
  const currentAlgoIdx = ALGORITHMS.findIndex((a) => a.id === selectedId);
  const prevAlgo = currentAlgoIdx > 0 ? ALGORITHMS[currentAlgoIdx - 1] : null;
  const nextAlgo =
    currentAlgoIdx < ALGORITHMS.length - 1 ? ALGORITHMS[currentAlgoIdx + 1] : null;

  return (
    <div className="app-layout">
      <Sidebar
        selectedId={selectedId}
        onSelect={handleSelectAlgorithm}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        {/* Üst Çubuk */}
        <header className="top-bar">
          <div className="top-bar-left">
            <button
              type="button"
              className="menu-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Menüyü aç"
            >
              ☰
            </button>
            <div>
              <h1 className="page-title">{algoMeta.title}</h1>
              <div className="page-meta">
                <span className="pdf-chip">{algoMeta.pdfRef}</span>
                <span className="complexity-text">{algoMeta.complexity}</span>
              </div>
            </div>
          </div>

          <div className="top-bar-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowCode((v) => !v)}
            >
              {showCode ? 'Sözde Kodu Gizle' : 'Sözde Kod'}
            </button>
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Temayı değiştir"
              title={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
            >
              {theme === 'dark' ? '☀ Açık' : '☾ Koyu'}
            </button>
          </div>
        </header>

        {/* Ana İçerik */}
        <main className="content-container">
          <p className="algo-summary">{algoMeta.summary}</p>

          {/* Görselleştirici Kartı */}
          <section className="stage-card">
            {algoMeta.category === 'sorting' && (
              <BarVisualizer
                algorithmId={selectedId}
                step={activeStep}
                initialArray={sortArrays[selectedId]}
                defaultArray={DEFAULT_ARRAYS[selectedId]}
                onApplyArray={handleApplySortArray}
                onResetDefault={handleResetSortArray}
              />
            )}

            {algoMeta.category === 'searching' && (
              <SearchVisualizer
                algorithmId={selectedId}
                step={activeStep}
                defaultTarget={DEFAULT_SEARCH_DATA[selectedId].target}
                onChangeTarget={handleChangeSearchTarget}
                onResetDefault={handleResetSearchTarget}
              />
            )}

            {selectedId === 'stack' && (
              <StackVisualizer
                step={activeStep}
                scenarioId={stackScenarioId}
                onSelectScenario={handleSelectStackScenario}
                onCustomOp={handleStackCustomOp}
              />
            )}

            {selectedId === 'queue' && (
              <QueueVisualizer
                step={activeStep}
                scenarioId={queueScenarioId}
                onSelectScenario={handleSelectQueueScenario}
                onCustomOp={handleQueueCustomOp}
              />
            )}

            {selectedId === 'hashtable' && (
              <HashTableVisualizer
                step={activeStep}
                onCustomOp={handleHashCustomOp}
                onResetDefault={handleResetHashOps}
              />
            )}
          </section>

          {/* Ortak Oynatma Kontrolleri */}
          <PlaybackControls
            currentStep={safeStepIndex}
            totalSteps={steps.length}
            isPlaying={isPlaying}
            speedMs={speedMs}
            onPrev={handlePrev}
            onNext={handleNext}
            onTogglePlay={handleTogglePlay}
            onReset={handleReset}
            onSeek={handleSeek}
            onSpeedChange={setSpeedMs}
          />

          {/* Sözde Kod Kartı (İsteğe Bağlı) */}
          {showCode && (
            <section className="code-card">
              <div className="code-card-header">
                <h3>Algoritma Sözde Kodu ({algoMeta.pdfRef})</h3>
              </div>
              <pre className="pseudocode-block">
                <code>{algoMeta.pseudocode}</code>
              </pre>
            </section>
          )}

          {/* Sıralı Örnekler Arası Hızlı Geçiş */}
          <footer className="example-pager">
            {prevAlgo ? (
              <button
                type="button"
                className="pager-btn"
                onClick={() => handleSelectAlgorithm(prevAlgo.id)}
              >
                <span className="pager-dir">← Önceki Örnek</span>
                <span className="pager-title">{prevAlgo.shortTitle}</span>
              </button>
            ) : (
              <div />
            )}

            {nextAlgo ? (
              <button
                type="button"
                className="pager-btn pager-next"
                onClick={() => handleSelectAlgorithm(nextAlgo.id)}
              >
                <span className="pager-dir">Sonraki Örnek →</span>
                <span className="pager-title">{nextAlgo.shortTitle}</span>
              </button>
            ) : (
              <div />
            )}
          </footer>
        </main>
      </div>
    </div>
  );
}

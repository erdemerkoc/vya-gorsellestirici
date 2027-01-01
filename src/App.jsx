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
import {
  BST_SCENARIOS,
  AVL_SCENARIOS,
  generateBstSteps,
  generateAvlSteps,
} from './algorithms/trees';

import Sidebar from './components/Sidebar';
import PlaybackControls from './components/PlaybackControls';
import BarVisualizer from './components/BarVisualizer';
import SearchVisualizer from './components/SearchVisualizer';
import StackVisualizer from './components/StackVisualizer';
import QueueVisualizer from './components/QueueVisualizer';
import HashTableVisualizer from './components/HashTableVisualizer';
import TreeVisualizer from './components/TreeVisualizer';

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

  // Ağaç durumları (BST & AVL)
  const [bstScenarioId, setBstScenarioId] = useState('insert23');
  const [bstInitialKeys, setBstInitialKeys] = useState(() => [...BST_SCENARIOS.insert23.initialKeys]);
  const [bstOps, setBstOps] = useState(() => [...BST_SCENARIOS.insert23.ops]);

  const [avlScenarioId, setAvlScenarioId] = useState('srr39');
  const [avlInitialKeys, setAvlInitialKeys] = useState(() => [...AVL_SCENARIOS.srr39.initialKeys]);
  const [avlOps, setAvlOps] = useState(() => [...AVL_SCENARIOS.srr39.ops]);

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
      case 'bst':
        return generateBstSteps(bstInitialKeys, bstOps);
      case 'avl':
        return generateAvlSteps(avlInitialKeys, avlOps);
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
    bstInitialKeys,
    bstOps,
    avlInitialKeys,
    avlOps,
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

  // BST senaryo ve canlı işlem
  const handleSelectBstScenario = (scId) => {
    setIsPlaying(false);
    setBstScenarioId(scId);
    setBstInitialKeys([...BST_SCENARIOS[scId].initialKeys]);
    setBstOps([...BST_SCENARIOS[scId].ops]);
    setCurrentStep(0);
  };

  const handleBstCustomOp = (newOpsList) => {
    setIsPlaying(false);
    const prevSteps = generateBstSteps(bstInitialKeys, bstOps);
    const nextOps = [...bstOps, ...newOpsList];
    setBstOps(nextOps);
    setCurrentStep(bstOps.length === 0 ? 0 : prevSteps.length);
  };

  const handleBstStartEmpty = () => {
    setIsPlaying(false);
    setBstInitialKeys([]);
    setBstOps([]);
    setCurrentStep(0);
  };

  // AVL senaryo ve canlı işlem
  const handleSelectAvlScenario = (scId) => {
    setIsPlaying(false);
    setAvlScenarioId(scId);
    setAvlInitialKeys([...AVL_SCENARIOS[scId].initialKeys]);
    setAvlOps([...AVL_SCENARIOS[scId].ops]);
    setCurrentStep(0);
  };

  const handleAvlCustomOp = (newOpsList) => {
    setIsPlaying(false);
    const prevSteps = generateAvlSteps(avlInitialKeys, avlOps);
    const nextOps = [...avlOps, ...newOpsList];
    setAvlOps(nextOps);
    setCurrentStep(avlOps.length === 0 ? 0 : prevSteps.length);
  };

  const handleAvlStartEmpty = () => {
    setIsPlaying(false);
    setAvlInitialKeys([]);
    setAvlOps([]);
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

            {algoMeta.category === 'trees' && (
              <TreeVisualizer
                mode={selectedId}
                step={activeStep}
                allSteps={steps}
                scenarioKey={`${selectedId}-${
                  selectedId === 'bst' ? bstScenarioId : avlScenarioId
                }-${selectedId === 'bst' ? bstInitialKeys.join(',') : avlInitialKeys.join(',')}`}
                scenarioId={selectedId === 'bst' ? bstScenarioId : avlScenarioId}
                onSelectScenario={
                  selectedId === 'bst' ? handleSelectBstScenario : handleSelectAvlScenario
                }
                onCustomOp={selectedId === 'bst' ? handleBstCustomOp : handleAvlCustomOp}
                onStartEmpty={selectedId === 'bst' ? handleBstStartEmpty : handleAvlStartEmpty}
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
          <nav className="example-pager" aria-label="Örnekler arası geçiş">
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
          </nav>

          {/* Alt Bilgi & GitHub Bağlantısı */}
          <footer className="site-footer">
            <a
              href="https://github.com/erdemerkoc"
              target="_blank"
              rel="noopener noreferrer"
              className="github-link"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0.297C5.37 0.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297 24 5.67 18.627.297 12 .297z" />
              </svg>
              <span>github.com/erdemerkoc</span>
            </a>
            <span className="footer-sep" aria-hidden="true">•</span>
            <a
              href="https://github.com/erdemerkoc/vya-gorsellestirici"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-repo-link"
            >
              Kaynak Kodu
            </a>
          </footer>
        </main>
      </div>
    </div>
  );
}

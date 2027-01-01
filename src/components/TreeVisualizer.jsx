import React, { useState, useMemo, useEffect, useRef, useId } from 'react';
import {
  BST_SCENARIOS,
  AVL_SCENARIOS,
  getBalanceFactor,
  computeTreeMetrics,
} from '../algorithms/trees';

const NODE_R = 22;

/**
 * In-order yatay konumlandırma ile çakışmasız düğüm koordinatları hesaplar.
 */
function computeRawLayout(root) {
  if (!root) {
    return { nodes: [], edges: [], byId: {}, width: 320, height: 190 };
  }

  const colGap = 54;
  const rowGap = 72;
  const padX = 48;
  const padTop = 52;
  const padBottom = 40;

  const nodes = [];
  const edges = [];
  const byId = {};
  let rank = 0;
  let maxDepth = 0;

  function assign(node, depth, parentId) {
    if (!node) return null;
    if (depth > maxDepth) maxDepth = depth;

    const leftCoord = assign(node.left, depth + 1, node.id);
    const x = padX + rank * colGap;
    const y = padTop + depth * rowGap;
    rank += 1;

    const bf = getBalanceFactor(node);
    const coord = { id: node.id, val: node.val, x, y, depth, bf, parentId };
    nodes.push(coord);
    byId[node.id] = coord;

    const rightCoord = assign(node.right, depth + 1, node.id);

    if (leftCoord) edges.push({ fromId: coord.id, toId: leftCoord.id });
    if (rightCoord) edges.push({ fromId: coord.id, toId: rightCoord.id });

    return coord;
  }

  assign(root, 0, null);

  const width = Math.max(360, padX * 2 + Math.max(0, rank - 1) * colGap);
  const height = Math.max(210, padTop + maxDepth * rowGap + padBottom);
  return { nodes, edges, byId, width, height };
}

function centerLayout(raw, canvasWidth) {
  const offsetX = (canvasWidth - raw.width) / 2;
  const byId = {};
  const nodes = raw.nodes.map((n) => {
    const shifted = { ...n, x: n.x + offsetX };
    byId[shifted.id] = shifted;
    return shifted;
  });
  return { nodes, edges: raw.edges, byId };
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function TreeVisualizer({
  mode, // 'bst' | 'avl'
  step,
  allSteps,
  scenarioKey,
  scenarioId,
  onSelectScenario,
  onCustomOp,
  onStartEmpty,
}) {
  const uid = useId().replace(/:/g, '');
  const [valInput, setValInput] = useState('');

  const {
    root,
    badge,
    message,
    showBF = false,
    pathIds = [],
    activeId = null,
    unbalancedIds = [],
    successIds = [],
    rotationArc = null,
    extraArrow = null,
  } = step;

  // Tüm senaryo adımları boyunca sabit viewBox boyutu (ani yakınlaşma/uzaklaşma olmasın)
  const canvasSize = useMemo(() => {
    let maxW = 460;
    let maxH = 250;
    for (const st of allSteps) {
      const r = computeRawLayout(st.root);
      if (r.width > maxW) maxW = r.width;
      if (r.height > maxH) maxH = r.height;
    }
    return { width: maxW, height: maxH };
  }, [allSteps]);

  const targetLayout = useMemo(
    () => centerLayout(computeRawLayout(root), canvasSize.width),
    [root, canvasSize.width]
  );

  // 60fps SVG düğüm + ok + hayalet (silinen) düğüm interpolasyonu
  const [renderState, setRenderState] = useState(() => ({
    nodes: targetLayout.nodes.map((n) => ({ ...n, scale: 1, opacity: 1 })),
    byId: Object.fromEntries(
      targetLayout.nodes.map((n) => [n.id, { ...n, scale: 1, opacity: 1 }])
    ),
    ghosts: [],
    edges: targetLayout.edges,
  }));

  const currentPosRef = useRef(renderState.byId);
  const lastScenarioKeyRef = useRef(scenarioKey);

  useEffect(() => {
    const scenarioChanged = lastScenarioKeyRef.current !== scenarioKey;
    lastScenarioKeyRef.current = scenarioKey;

    if (scenarioChanged) {
      const snapNodes = targetLayout.nodes.map((n) => ({ ...n, scale: 1, opacity: 1 }));
      const snapById = Object.fromEntries(snapNodes.map((n) => [n.id, n]));
      currentPosRef.current = snapById;
      setRenderState({
        nodes: snapNodes,
        byId: snapById,
        ghosts: [],
        edges: targetLayout.edges,
      });
      return;
    }

    const prevMap = currentPosRef.current || {};
    const targetMap = targetLayout.byId;

    // Silinen düğümleri tespit et (hayalet olarak küçülüp kaybolacaklar)
    const removedNodes = Object.values(prevMap).filter((n) => !targetMap[n.id]);

    // Her hedef düğüm için başlangıç konumu belirle
    const startMap = {};
    for (const node of targetLayout.nodes) {
      if (prevMap[node.id]) {
        startMap[node.id] = {
          x: prevMap[node.id].x,
          y: prevMap[node.id].y,
          scale: 1,
          opacity: 1,
        };
      } else {
        // Yeni eklenen düğüm: atasının konumundan doğup aşağı kayar!
        const parentPos =
          (node.parentId && (prevMap[node.parentId] || targetMap[node.parentId])) || null;
        startMap[node.id] = {
          x: parentPos ? parentPos.x : node.x,
          y: parentPos ? parentPos.y : node.y - 26,
          scale: 0.25,
          opacity: 0.15,
        };
      }
    }

    const duration = 520;
    const startTime = performance.now();
    let rafId = 0;

    function tick(now) {
      const rawT = Math.min(1, (now - startTime) / duration);
      const t = easeInOutCubic(rawT);

      const frameNodes = targetLayout.nodes.map((node) => {
        const s = startMap[node.id];
        return {
          ...node,
          x: s.x + (node.x - s.x) * t,
          y: s.y + (node.y - s.y) * t,
          scale: s.scale + (1 - s.scale) * t,
          opacity: s.opacity + (1 - s.opacity) * t,
        };
      });

      const frameById = Object.fromEntries(frameNodes.map((n) => [n.id, n]));
      currentPosRef.current = frameById;

      const frameGhosts =
        rawT < 1
          ? removedNodes.map((g) => ({
              ...g,
              y: g.y + 14 * t,
              scale: Math.max(0.2, 1 - 0.75 * t),
              opacity: Math.max(0, 1 - t),
            }))
          : [];

      setRenderState({
        nodes: frameNodes,
        byId: frameById,
        ghosts: frameGhosts,
        edges: targetLayout.edges,
      });

      if (rawT < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [targetLayout, scenarioKey]);

  const metrics = useMemo(() => computeTreeMetrics(root), [root]);
  const pathSet = useMemo(() => new Set(pathIds), [pathIds]);
  const unbalancedSet = useMemo(() => new Set(unbalancedIds), [unbalancedIds]);
  const successSet = useMemo(() => new Set(successIds), [successIds]);

  function getNodeTone(id) {
    if (unbalancedSet.has(id)) return 'tree-node-red';
    if (successSet.has(id)) return 'tree-node-green';
    if (id === activeId) return 'tree-node-yellow';
    if (pathSet.has(id)) return 'tree-node-blue';
    return 'tree-node-default';
  }

  function trimEdge(from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy);
    if (len < NODE_R * 1.4) return null;
    const startOff = NODE_R;
    const endOff = NODE_R + 6;
    return {
      x1: from.x + (dx / len) * startOff,
      y1: from.y + (dy / len) * startOff,
      x2: to.x - (dx / len) * endOff,
      y2: to.y - (dy / len) * endOff,
    };
  }

  function parseList() {
    const parts = valInput
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const nums = parts.map(Number);
    if (nums.length === 0 || nums.some((n) => !Number.isFinite(n))) return [];
    return nums.map((n) => Math.trunc(n));
  }

  function handleInsertSubmit(e) {
    e.preventDefault();
    const list = parseList();
    if (list.length === 0) return;
    onCustomOp(list.map((value) => ({ type: 'insert', value })));
    setValInput('');
  }

  function handleDeleteClick() {
    const list = parseList();
    if (list.length === 0) return;
    onCustomOp([{ type: 'delete', value: list[0] }]);
    setValInput('');
  }

  const scenarios = mode === 'bst' ? BST_SCENARIOS : AVL_SCENARIOS;
  const rotTarget = rotationArc ? renderState.byId[rotationArc.nodeId] : null;
  const extraFrom = extraArrow ? renderState.byId[extraArrow.fromId] : null;
  const extraTo = extraArrow ? renderState.byId[extraArrow.toId] : null;

  return (
    <div className="visualizer-shell">
      {/* Senaryo Sekmeleri */}
      <div className="scenario-tabs" role="group" aria-label="PDF örnekleri">
        {Object.values(scenarios).map((sc) => (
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

      {/* Üst Durum & Metrikler */}
      <div className="stage-header">
        <div className={`status-badge ${unbalancedIds.length > 0 ? 'badge-danger' : ''}`}>
          {badge}
        </div>
        <div className="ds-badges">
          <span className="ds-pill">
            Düğüm: <strong>{metrics.count}</strong>
          </span>
          <span className="ds-pill">
            Yükseklik: <strong>{metrics.height}</strong>
          </span>
          {showBF && (
            <span className={`ds-pill ${metrics.isBalanced ? 'pill-ok' : 'pill-danger'}`}>
              {metrics.isBalanced ? 'Dengeli (AVL ✓)' : 'Dengesiz (|BF| = 2)'}
            </span>
          )}
        </div>
      </div>

      {/* Tek Tuval Canlı Animasyonlu Ağaç Sahnesi */}
      <div className="tree-single-stage">
        {!root && renderState.ghosts.length === 0 ? (
          <div className="tree-empty-mini">
            Ağaç şu anda boş. Oynat / İleri ile adımları izleyin veya aşağıdan sayı ekleyin.
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`}
            style={{ maxWidth: `${Math.max(canvasSize.width, 540)}px` }}
            className="tree-svg"
            role="img"
            aria-label="Animasyonlu ikili ağaç görünümü"
          >
            <defs>
              <marker
                id={`arr-def-${uid}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" className="svg-arrow-default" />
              </marker>
              <marker
                id={`arr-act-${uid}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" className="svg-arrow-active" />
              </marker>
              <marker
                id={`arr-rot-${uid}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7.5"
                markerHeight="7.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" className="svg-arrow-rot" />
              </marker>
            </defs>

            {/* Canlı Takip Eden Yönlü Ok Kenarları */}
            {renderState.edges.map((edge) => {
              const from = renderState.byId[edge.fromId];
              const to = renderState.byId[edge.toId];
              if (!from || !to) return null;
              const pts = trimEdge(from, to);
              if (!pts) return null;
              const hl = pathSet.has(edge.fromId) && pathSet.has(edge.toId);
              return (
                <line
                  key={`${edge.fromId}-${edge.toId}`}
                  x1={pts.x1}
                  y1={pts.y1}
                  x2={pts.x2}
                  y2={pts.y2}
                  className={`tree-edge ${hl ? 'tree-edge-active' : ''}`}
                  markerEnd={`url(#${hl ? `arr-act-${uid}` : `arr-def-${uid}`})`}
                />
              );
            })}

            {/* BST Silme İçin Akan Kavisli Taşıma / Bağlantı Oku */}
            {extraFrom && extraTo && (
              <g>
                <path
                  d={`M ${extraFrom.x - 4} ${extraFrom.y - NODE_R - 2} Q ${
                    (extraFrom.x + extraTo.x) / 2 - 42
                  } ${(extraFrom.y + extraTo.y) / 2} ${extraTo.x - 6} ${extraTo.y + NODE_R + 5}`}
                  className="tree-rot-arc"
                  markerEnd={`url(#arr-rot-${uid})`}
                />
                {extraArrow.label && (
                  <text
                    x={(extraFrom.x + extraTo.x) / 2 - 44}
                    y={(extraFrom.y + extraTo.y) / 2}
                    textAnchor="middle"
                    className="tree-rot-label"
                  >
                    {extraArrow.label}
                  </text>
                )}
              </g>
            )}

            {/* AVL Döndürme İçin Akan Kavisli Döndürme Oku */}
            {rotTarget && (
              <g>
                {rotationArc.dir === 'right' ? (
                  <path
                    d={`M ${rotTarget.x - 30} ${rotTarget.y - 8} A 32 32 0 0 1 ${
                      rotTarget.x + 26
                    } ${rotTarget.y - 14}`}
                    className="tree-rot-arc"
                    markerEnd={`url(#arr-rot-${uid})`}
                  />
                ) : (
                  <path
                    d={`M ${rotTarget.x + 30} ${rotTarget.y - 8} A 32 32 0 0 0 ${
                      rotTarget.x - 26
                    } ${rotTarget.y - 14}`}
                    className="tree-rot-arc"
                    markerEnd={`url(#arr-rot-${uid})`}
                  />
                )}
                <text
                  x={rotTarget.x - 10}
                  y={rotTarget.y - 34}
                  textAnchor="middle"
                  className="tree-rot-label"
                >
                  {rotationArc.label}
                </text>
              </g>
            )}

            {/* Silinen Hayalet Düğümler (Küçülüp Kaybolur) */}
            {renderState.ghosts.map((g) => (
              <g
                key={`ghost-${g.id}`}
                transform={`translate(${g.x}, ${g.y}) scale(${g.scale})`}
                opacity={g.opacity}
              >
                <circle cx={0} cy={0} r={NODE_R} className="tree-node-shape tree-node-red" />
                <text x={0} y={5} textAnchor="middle" className="tree-node-label">
                  {g.val}
                </text>
              </g>
            ))}

            {/* Canlı Kayarak Hareket Eden Ağaç Düğümleri */}
            {renderState.nodes.map((node) => {
              const tone = getNodeTone(node.id);
              const bfText = node.bf > 0 ? `+${node.bf}` : String(node.bf);
              const isUnb = Math.abs(node.bf) > 1;
              const isRed = tone === 'tree-node-red';
              const isYellow = tone === 'tree-node-yellow';

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y}) scale(${node.scale})`}
                  opacity={node.opacity}
                >
                  <g
                    className={`tree-node-inner ${isRed ? 'anim-danger-pulse' : ''} ${
                      isYellow ? 'anim-active-pulse' : ''
                    }`}
                  >
                    <circle
                      cx={0}
                      cy={0}
                      r={NODE_R}
                      className={`tree-node-shape ${tone}`}
                    />
                    <text
                      x={0}
                      y={5}
                      textAnchor="middle"
                      className={`tree-node-label ${
                        tone === 'tree-node-yellow' ? 'label-dark' : ''
                      } ${tone === 'tree-node-default' ? 'label-default' : ''}`}
                    >
                      {node.val}
                    </text>

                    {showBF && (
                      <g transform="translate(19, -18)">
                        <rect
                          x={-13}
                          y={-9}
                          width={26}
                          height={17}
                          rx={8.5}
                          className={`bf-badge-bg ${isUnb ? 'bf-bad' : 'bf-ok'}`}
                        />
                        <text
                          x={0}
                          y={3}
                          textAnchor="middle"
                          className={`bf-badge-text ${isUnb ? 'bf-bad' : 'bf-ok'}`}
                        >
                          {bfText}
                        </text>
                      </g>
                    )}
                  </g>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Açıklama */}
      <div className="explanation-box" aria-live="polite">
        <span className="explanation-dot" aria-hidden="true" />
        <p>{message}</p>
      </div>

      {/* Renk Açıklaması */}
      <div className="legend-row" aria-label="Renk açıklaması">
        <div className="legend-item">
          <span className="legend-swatch swatch-red" />
          <span>{mode === 'avl' ? 'Dengesiz düğüm (|BF| = 2)' : 'Silinecek düğüm'}</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-yellow" />
          <span>Aktif / taşınan düğüm</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-blue" />
          <span>İzlenen yol (akan oklar)</span>
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-green" />
          <span>{mode === 'avl' ? 'Dengelenmiş / eklendi' : 'Eklendi / yerleşti'}</span>
        </div>
        {showBF && (
          <div className="legend-item">
            <span className="bf-legend-pill">BF</span>
            <span>Denge Faktörü = h(sağ) − h(sol)</span>
          </div>
        )}
      </div>

      {/* Canlı Anahtar Ekleme & Silme */}
      <form className="custom-data-bar" onSubmit={handleInsertSubmit}>
        <label htmlFor="tree-val-input" className="custom-data-label">
          Anahtar Ekle / Sil:
        </label>
        <input
          id="tree-val-input"
          type="text"
          className="text-input"
          value={valInput}
          onChange={(e) => setValInput(e.target.value)}
          placeholder="Sayı veya liste (örn. 14 veya 10, 5, 15)"
        />
        <button type="submit" className="btn btn-primary btn-sm">
          Ekle
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleDeleteClick}
        >
          Sil
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onStartEmpty}
        >
          Boş Ağaç
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onSelectScenario(scenarioId)}
        >
          Örneği Sıfırla
        </button>
      </form>
    </div>
  );
}

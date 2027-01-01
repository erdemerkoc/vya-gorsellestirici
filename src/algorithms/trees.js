/**
 * Tek tuval üzerinde canlı şekil değiştiren (morphing) Ağaç Yapıları adım üreteçleri:
 * 1. BST: Anahtar Ekleme & Silme (Slayt 23–25 + Canlı Ekle / Sil)
 * 2. AVL: Tek Sefer Döndürme (SRR / SLR) & İki Sefer Döndürme (LR / RL) + Canlı Ekle / Sil (Slayt 38–49)
 *
 * Her düğüm sabit bir `id` taşır; böylece döndürme, ekleme ve silme adımlarında
 * düğümler ve yönlü oklar aynı ağaç içinde 60fps yumuşak animasyonla yeni yerlerine kayar.
 */

function cloneTree(node) {
  if (!node) return null;
  return {
    id: node.id,
    val: node.val,
    left: cloneTree(node.left),
    right: cloneTree(node.right),
  };
}

export function getTreeHeight(node) {
  if (!node) return 0;
  return 1 + Math.max(getTreeHeight(node.left), getTreeHeight(node.right));
}

/**
 * PDF Slayt 32: Balance Factor = Height(right) - Height(left)
 */
export function getBalanceFactor(node) {
  if (!node) return 0;
  return getTreeHeight(node.right) - getTreeHeight(node.left);
}

export function computeTreeMetrics(root) {
  let count = 0;
  let maxDepth = 0;
  let unbalanced = false;

  function dfs(node, depth) {
    if (!node) return;
    count += 1;
    if (depth > maxDepth) maxDepth = depth;
    if (Math.abs(getBalanceFactor(node)) > 1) unbalanced = true;
    dfs(node.left, depth + 1);
    dfs(node.right, depth + 1);
  }
  dfs(root, 0);
  return {
    count,
    height: count === 0 ? 0 : maxDepth,
    isBalanced: !unbalanced,
  };
}

function rotateRight(y) {
  const x = y.left;
  const T2 = x.right;
  x.right = y;
  y.left = T2;
  return x;
}

function rotateLeft(x) {
  const y = x.right;
  const T2 = y.left;
  y.left = x;
  x.right = T2;
  return y;
}

function findDeepestUnbalanced(root) {
  let found = null;
  function dfs(node, parent, side, depth) {
    if (!node) return;
    dfs(node.left, node, 'left', depth + 1);
    dfs(node.right, node, 'right', depth + 1);
    const bf = getBalanceFactor(node);
    if (Math.abs(bf) > 1 && (!found || depth > found.depth)) {
      found = { node, parent, side, depth, bf };
    }
  }
  dfs(root, null, null, 0);
  return found;
}

function replaceChild(root, parent, side, newChild) {
  if (!parent) return newChild;
  if (side === 'left') parent.left = newChild;
  else parent.right = newChild;
  return root;
}

// ============================================================
// 1. BST — ANAHTAR EKLEME & SİLME (PDF Slayt 23–25)
// ============================================================

export const BST_SCENARIOS = {
  insert23: {
    id: 'insert23',
    label: 'Slayt 23: Anahtar Ekleme (13)',
    initialKeys: [12, 5, 18, 2, 9, 15, 19, 17],
    ops: [{ type: 'insert', value: 13 }],
  },
  deleteLeaf: {
    id: 'deleteLeaf',
    label: 'Durum 1: Yaprak Silme (1)',
    initialKeys: [6, 2, 8, 1, 4, 3],
    ops: [{ type: 'delete', value: 1 }],
  },
  deleteOne24: {
    id: 'deleteOne24',
    label: 'Slayt 24: Tek Çocuklu Silme (4)',
    initialKeys: [6, 2, 8, 1, 4, 3],
    ops: [{ type: 'delete', value: 4 }],
  },
  deleteTwo25: {
    id: 'deleteTwo25',
    label: 'Slayt 25: İki Çocuklu Silme (2)',
    initialKeys: [6, 2, 8, 1, 5, 3, 4],
    ops: [{ type: 'delete', value: 2 }],
  },
};

export function generateBstSteps(initialKeys = [], ops = []) {
  let localId = 1;
  const makeNode = (val) => ({ id: `bst_${localId++}`, val, left: null, right: null });

  let root = null;
  for (const v of initialKeys) {
    const insertSilent = (node, val) => {
      if (!node) return makeNode(val);
      if (val < node.val) node.left = insertSilent(node.left, val);
      else if (val > node.val) node.right = insertSilent(node.right, val);
      return node;
    };
    root = insertSilent(root, v);
  }

  const steps = [];
  const push = (payload) => {
    steps.push({
      root: cloneTree(root),
      showBF: false,
      pathIds: [],
      activeId: null,
      unbalancedIds: [],
      successIds: [],
      rotationArc: null,
      extraArrow: null,
      ...payload,
    });
  };

  push({
    badge: root ? 'Başlangıç BST Ağacı' : 'Boş BST Ağacı',
    message: root
      ? 'Başlangıç ağacı hazır. Oynat veya İleri ile ekleme/silme hareketlerini aynı ağaç üzerinde izleyin.'
      : 'Boş ağaç hazır. Aşağıdan sayı girerek ekleme yapın.',
  });

  for (const op of ops) {
    const val = Number(op.value);

    if (op.type === 'insert') {
      if (!root) {
        root = makeNode(val);
        push({
          badge: `Ekle(${val}) • Kök`,
          message: `Ağaç boş olduğu için ${val} kök düğüm olarak eklendi.`,
          pathIds: [root.id],
          successIds: [root.id],
        });
        continue;
      }

      let curr = root;
      const pathIds = [];
      let parentNode = null;
      let side = null;
      let duplicate = false;

      while (curr) {
        pathIds.push(curr.id);

        if (val === curr.val) {
          duplicate = true;
          push({
            badge: `Ekle(${val}) • Zaten Var`,
            message: `${val} değeri ağaçta zaten mevcut, tekrar eklenmez.`,
            pathIds: [...pathIds],
            unbalancedIds: [curr.id],
          });
          break;
        } else if (val < curr.val) {
          if (!curr.left) {
            push({
              badge: `Ekle(${val}) • Sol Boş`,
              message: `${val} < ${curr.val}: sol dal boş, ${val} buraya eklenecek.`,
              pathIds: [...pathIds],
              activeId: curr.id,
            });
            parentNode = curr;
            side = 'left';
            break;
          } else {
            push({
              badge: `Ekle(${val}) • Sola İlerle`,
              message: `Karşılaştırma: ${val} < ${curr.val} → ok yönünde sol alt ağaca (${curr.left.val}) inilir.`,
              pathIds: [...pathIds, curr.left.id],
              activeId: curr.id,
            });
            curr = curr.left;
          }
        } else {
          if (!curr.right) {
            push({
              badge: `Ekle(${val}) • Sağ Boş`,
              message: `${val} > ${curr.val}: sağ dal boş, ${val} buraya eklenecek.`,
              pathIds: [...pathIds],
              activeId: curr.id,
            });
            parentNode = curr;
            side = 'right';
            break;
          } else {
            push({
              badge: `Ekle(${val}) • Sağa İlerle`,
              message: `Karşılaştırma: ${val} > ${curr.val} → ok yönünde sağ alt ağaca (${curr.right.val}) inilir.`,
              pathIds: [...pathIds, curr.right.id],
              activeId: curr.id,
            });
            curr = curr.right;
          }
        }
      }

      if (duplicate || !parentNode) continue;

      const created = makeNode(val);
      if (side === 'left') parentNode.left = created;
      else parentNode.right = created;

      push({
        badge: `Ekle(${val}) • Eklendi ✓`,
        message: `${val} düğümü ${parentNode.val} düğümünün ${
          side === 'left' ? 'sol' : 'sağ'
        } çocuğu olarak eklendi.`,
        pathIds: [...pathIds, created.id],
        successIds: [created.id],
      });
    } else if (op.type === 'delete') {
      let parent = null;
      let curr = root;
      let side = null;
      const pathIds = [];

      while (curr) {
        pathIds.push(curr.id);
        if (val === curr.val) break;

        const nextNode = val < curr.val ? curr.left : curr.right;
        push({
          badge: `Sil(${val}) • Aranıyor`,
          message:
            val < curr.val
              ? `${val} < ${curr.val} → ok yönünde sola inilir.`
              : `${val} > ${curr.val} → ok yönünde sağa inilir.`,
          pathIds: nextNode ? [...pathIds, nextNode.id] : [...pathIds],
          activeId: curr.id,
        });

        parent = curr;
        if (val < curr.val) {
          curr = curr.left;
          side = 'left';
        } else {
          curr = curr.right;
          side = 'right';
        }
      }

      if (!curr) {
        push({
          badge: `Sil(${val}) • Bulunamadı`,
          message: `${val} değeri ağaçta bulunamadı.`,
          pathIds: [...pathIds],
        });
        continue;
      }

      // Durum 1: Yaprak
      if (!curr.left && !curr.right) {
        push({
          badge: `Sil(${val}) • Durum 1 (Yaprak)`,
          message: `${val} yaprak düğümdür (çocuğu yok). Doğrudan ağaçtan çıkarılacak.`,
          pathIds: [...pathIds],
          unbalancedIds: [curr.id],
        });

        root = replaceChild(root, parent, side, null);

        push({
          badge: `Sil(${val}) • Silindi ✓`,
          message: `Yaprak düğüm ${val} başarıyla silindi.`,
          successIds: parent ? [parent.id] : [],
        });
      }
      // Durum 2: Tek çocuklu (Slayt 24)
      else if (!curr.left || !curr.right) {
        const child = curr.left || curr.right;
        push({
          badge: `Sil(${val}) • Durum 2 (Tek Çocuk)`,
          message: `${val} tek çocuğa (${child.val}) sahip. Kırmızı okla gösterildiği gibi ${
            parent ? parent.val : 'kök'
          } bağlantısı doğrudan ${child.val} düğümüne aktarılacak.`,
          pathIds: [...pathIds, child.id],
          activeId: child.id,
          unbalancedIds: [curr.id],
          extraArrow: parent ? { fromId: parent.id, toId: child.id, label: 'yeni bağ' } : null,
        });

        root = replaceChild(root, parent, side, child);

        push({
          badge: `Sil(${val}) • Bağlantı Aktarıldı ✓`,
          message: `${val} çıkarıldı ve ${child.val} yukarı kayarak ${
            parent ? `${parent.val} düğümüne` : 'köke'
          } bağlandı.`,
          pathIds: parent ? [parent.id, child.id] : [child.id],
          successIds: [child.id],
        });
      }
      // Durum 3: İki çocuklu (Slayt 25)
      else {
        push({
          badge: `Sil(${val}) • Durum 3 (İki Çocuk)`,
          message: `${val} iki çocuğa sahip. Sağ alt ağacındaki en küçük düğüm (ardıl) bulunacak.`,
          pathIds: [...pathIds],
          unbalancedIds: [curr.id],
        });

        let succParent = curr;
        let succ = curr.right;
        const succPath = [...pathIds, succ.id];
        while (succ.left) {
          succParent = succ;
          succ = succ.left;
          succPath.push(succ.id);
        }

        const movedVal = succ.val;
        const succId = succ.id;
        const succRight = succ.right;

        push({
          badge: `Sil(${val}) • Sağdaki En Küçük: ${movedVal}`,
          message: `Sağ alt ağaçtaki en küçük anahtar ${movedVal} bulundu. Kırmızı ok yönünde ${val} yerine taşınacak.`,
          pathIds: succPath,
          activeId: succId,
          unbalancedIds: [curr.id],
          extraArrow: { fromId: succId, toId: curr.id, label: `${movedVal} taşınır` },
        });

        // Ardılın kendi `id`'sini koruyarak `curr`'un yerine taşıyoruz:
        // Böylece animasyonda `3` fiziksel olarak aşağıdan yukarı `2`'nin yerine uçar,
        // `2` ise silinip kaybolur, `4` de yukarı kayar!
        curr.id = succId;
        curr.val = movedVal;
        if (succParent === curr) succParent.right = succRight;
        else succParent.left = succRight;

        push({
          badge: `Sil(${val}) • Yer Değiştirildi ✓`,
          message: `${movedVal} düğümü ${val} konumuna yerleşti${
            succRight ? ` ve ${succRight.val} yukarı bağlandı` : ''
          }.`,
          pathIds: succRight ? [succParent.id, succRight.id] : [],
          successIds: [succId],
        });
      }
    }
  }

  return steps;
}

// ============================================================
// 2. AVL — TEK SEFER & İKİ SEFER DÖNDÜRME + EKLEME / SİLME
// ============================================================

export const AVL_SCENARIOS = {
  srr39: {
    id: 'srr39',
    label: 'Tek Sefer Sağa (SRR • Slayt 39)',
    initialKeys: [5, 2, 8, 1, 4, 7, 3],
    ops: [{ type: 'insert', value: 6 }],
  },
  slr46: {
    id: 'slr46',
    label: 'Tek Sefer Sola (SLR • Slayt 46)',
    initialKeys: [4, 2, 5, 1, 3, 6],
    ops: [{ type: 'insert', value: 7 }],
  },
  doubleRL47: {
    id: 'doubleRL47',
    label: 'İki Sefer: Sağ-Sol (RL • Slayt 47)',
    initialKeys: [4, 2, 6, 1, 3, 5, 7, 16],
    ops: [{ type: 'insert', value: 15 }],
  },
  doubleLR43: {
    id: 'doubleLR43',
    label: 'İki Sefer: Sol-Sağ (LR • Slayt 43)',
    initialKeys: [30, 10, 40, 5, 20],
    ops: [{ type: 'insert', value: 25 }],
  },
  seq41: {
    id: 'seq41',
    label: 'Sıralı Ekleme (Slayt 41: 3,2,1,4,5,6)',
    initialKeys: [],
    ops: [3, 2, 1, 4, 5, 6].map((v) => ({ type: 'insert', value: v })),
  },
};

export function generateAvlSteps(initialKeys = [], ops = []) {
  let localId = 1;
  const makeNode = (val) => ({ id: `avl_${localId++}`, val, left: null, right: null });

  let root = null;
  for (const v of initialKeys) {
    const insertSilent = (node, val) => {
      if (!node) return makeNode(val);
      if (val < node.val) node.left = insertSilent(node.left, val);
      else if (val > node.val) node.right = insertSilent(node.right, val);
      else return node;

      const bf = getBalanceFactor(node);
      if (bf < -1 && getBalanceFactor(node.left) <= 0) return rotateRight(node);
      if (bf < -1 && getBalanceFactor(node.left) > 0) {
        node.left = rotateLeft(node.left);
        return rotateRight(node);
      }
      if (bf > 1 && getBalanceFactor(node.right) >= 0) return rotateLeft(node);
      if (bf > 1 && getBalanceFactor(node.right) < 0) {
        node.right = rotateRight(node.right);
        return rotateLeft(node);
      }
      return node;
    };
    root = insertSilent(root, v);
  }

  const steps = [];
  const push = (payload) => {
    steps.push({
      root: cloneTree(root),
      showBF: true,
      pathIds: [],
      activeId: null,
      unbalancedIds: [],
      successIds: [],
      rotationArc: null,
      extraArrow: null,
      ...payload,
    });
  };

  push({
    badge: root ? 'Başlangıç AVL Ağacı' : 'Boş AVL Ağacı',
    message: root
      ? 'AVL ağacı dengeli (tüm BF ∈ {-1, 0, +1}). Oynat veya İleri ile ekleme ve döndürme hareketlerini izleyin.'
      : 'Boş AVL ağacı hazır. Oynat veya İleri ile sayıların eklenişini ve döndürmeleri izleyin.',
  });

  function rebalanceAnimated(opTitle, insertedId) {
    let guard = 0;
    while (guard < 6) {
      guard++;
      const unb = findDeepestUnbalanced(root);
      if (!unb) break;

      const { node, parent, side, bf } = unb;

      // 1. TEK SEFER SAĞA DÖNDÜRME (LL -> SRR)
      if (bf < -1 && getBalanceFactor(node.left) <= 0) {
        const unbId = node.id;
        const pivotId = node.left.id;
        const unbVal = node.val;

        push({
          badge: `${opTitle} • Dengesiz (BF = ${bf})`,
          message: `${unbVal} düğümünde denge bozuldu (Sol-Sol / LL). Kırmızı ok yönünde Tek Sefer Sağa Döndürme (SRR) yapılacak.`,
          pathIds: [unbId, pivotId, ...(insertedId ? [insertedId] : [])],
          activeId: insertedId || pivotId,
          unbalancedIds: [unbId],
          rotationArc: { nodeId: unbId, dir: 'right', label: 'SRR ↻' },
        });

        const rotated = rotateRight(node);
        root = replaceChild(root, parent, side, rotated);

        push({
          badge: 'Tek Sefer Sağa Döndürme (SRR) ✓',
          message: `${unbVal} sağa döndü, ${rotated.val} yukarı çıktı ve tüm denge faktörleri yeniden dengelendi.`,
          pathIds: [rotated.id, unbId],
          successIds: [rotated.id, rotated.left?.id, rotated.right?.id].filter(Boolean),
        });
      }
      // 2. TEK SEFER SOLA DÖNDÜRME (RR -> SLR)
      else if (bf > 1 && getBalanceFactor(node.right) >= 0) {
        const unbId = node.id;
        const pivotId = node.right.id;
        const unbVal = node.val;

        push({
          badge: `${opTitle} • Dengesiz (BF = +${bf})`,
          message: `${unbVal} düğümünde denge bozuldu (Sağ-Sağ / RR). Kırmızı ok yönünde Tek Sefer Sola Döndürme (SLR) yapılacak.`,
          pathIds: [unbId, pivotId, ...(insertedId ? [insertedId] : [])],
          activeId: insertedId || pivotId,
          unbalancedIds: [unbId],
          rotationArc: { nodeId: unbId, dir: 'left', label: 'SLR ↺' },
        });

        const rotated = rotateLeft(node);
        root = replaceChild(root, parent, side, rotated);

        push({
          badge: 'Tek Sefer Sola Döndürme (SLR) ✓',
          message: `${unbVal} sola döndü, ${rotated.val} yukarı çıktı ve tüm denge faktörleri yeniden dengelendi.`,
          pathIds: [rotated.id, unbId],
          successIds: [rotated.id, rotated.left?.id, rotated.right?.id].filter(Boolean),
        });
      }
      // 3. İKİ SEFER DÖNDÜRME — SOL-SAĞ (LR: 1. SLR + 2. SRR)
      else if (bf < -1 && getBalanceFactor(node.left) > 0) {
        const unbId = node.id;
        const child = node.left;
        const childId = child.id;
        const grandChild = child.right;
        const unbVal = node.val;
        const childVal = child.val;

        push({
          badge: `${opTitle} • İki Sefer Döndürme (Sol-Sağ / LR)`,
          message: `${unbVal} sola dengesiz (BF = ${bf}), sol çocuğu ${childVal} ise sağa ağır. 1. Adım: ${childVal} üzerinde SLR (sola) döndürme yapılacak.`,
          pathIds: [unbId, childId, ...(grandChild ? [grandChild.id] : [])],
          activeId: grandChild?.id ?? childId,
          unbalancedIds: [unbId],
          rotationArc: { nodeId: childId, dir: 'left', label: '1. SLR ↺' },
        });

        node.left = rotateLeft(child);
        const midPivotId = node.left.id;

        push({
          badge: 'İki Sefer Döndürme • 1/2: SLR Tamamlandı',
          message: `${childVal} sola döndü ve ağaç Sol-Sol biçimine geldi. 2. Adım: şimdi ${unbVal} üzerinde SRR (sağa) döndürme yapılacak.`,
          pathIds: [unbId, midPivotId, childId],
          activeId: midPivotId,
          unbalancedIds: [unbId],
          rotationArc: { nodeId: unbId, dir: 'right', label: '2. SRR ↻' },
        });

        const rotated = rotateRight(node);
        root = replaceChild(root, parent, side, rotated);

        push({
          badge: 'İki Sefer Döndürme • 2/2: SRR ✓',
          message: `${unbVal} sağa döndü; ${rotated.val} yukarı çıkarak ağaç tamamen dengelendi.`,
          pathIds: [rotated.id],
          successIds: [rotated.id, rotated.left?.id, rotated.right?.id].filter(Boolean),
        });
      }
      // 4. İKİ SEFER DÖNDÜRME — SAĞ-SOL (RL: 1. SRR + 2. SLR)
      else if (bf > 1 && getBalanceFactor(node.right) < 0) {
        const unbId = node.id;
        const child = node.right;
        const childId = child.id;
        const grandChild = child.left;
        const unbVal = node.val;
        const childVal = child.val;

        push({
          badge: `${opTitle} • İki Sefer Döndürme (Sağ-Sol / RL)`,
          message: `${unbVal} sağa dengesiz (BF = +${bf}), sağ çocuğu ${childVal} ise sola ağır. 1. Adım: ${childVal} üzerinde SRR (sağa) döndürme yapılacak.`,
          pathIds: [unbId, childId, ...(grandChild ? [grandChild.id] : [])],
          activeId: grandChild?.id ?? childId,
          unbalancedIds: [unbId],
          rotationArc: { nodeId: childId, dir: 'right', label: '1. SRR ↻' },
        });

        node.right = rotateRight(child);
        const midPivotId = node.right.id;

        push({
          badge: 'İki Sefer Döndürme • 1/2: SRR Tamamlandı',
          message: `${childVal} sağa döndü ve ağaç Sağ-Sağ biçimine geldi. 2. Adım: şimdi ${unbVal} üzerinde SLR (sola) döndürme yapılacak.`,
          pathIds: [unbId, midPivotId, childId],
          activeId: midPivotId,
          unbalancedIds: [unbId],
          rotationArc: { nodeId: unbId, dir: 'left', label: '2. SLR ↺' },
        });

        const rotated = rotateLeft(node);
        root = replaceChild(root, parent, side, rotated);

        push({
          badge: 'İki Sefer Döndürme • 2/2: SLR ✓',
          message: `${unbVal} sola döndü; ${rotated.val} yukarı çıkarak ağaç tamamen dengelendi.`,
          pathIds: [rotated.id],
          successIds: [rotated.id, rotated.left?.id, rotated.right?.id].filter(Boolean),
        });
      } else {
        break;
      }
      insertedId = null;
    }
  }

  for (const op of ops) {
    const val = Number(op.value);

    if (op.type === 'insert') {
      if (!root) {
        root = makeNode(val);
        push({
          badge: `Ekle(${val}) • Kök`,
          message: `${val} kök düğüm olarak eklendi (BF = 0).`,
          pathIds: [root.id],
          successIds: [root.id],
        });
        continue;
      }

      let curr = root;
      const pathIds = [];
      let parentNode = null;
      let side = null;
      let duplicate = false;

      while (curr) {
        pathIds.push(curr.id);
        if (val === curr.val) {
          duplicate = true;
          push({
            badge: `Ekle(${val}) • Zaten Var`,
            message: `${val} değeri ağaçta zaten mevcut.`,
            pathIds: [...pathIds],
            activeId: curr.id,
          });
          break;
        } else if (val < curr.val) {
          if (!curr.left) {
            push({
              badge: `Ekle(${val}) • Sol Boş`,
              message: `${val} < ${curr.val}: sol dal boş, ${val} buraya eklenecek.`,
              pathIds: [...pathIds],
              activeId: curr.id,
            });
            parentNode = curr;
            side = 'left';
            break;
          } else {
            push({
              badge: `Ekle(${val}) • Sola İlerle`,
              message: `${val} < ${curr.val} → ok yönünde sola (${curr.left.val}) inilir.`,
              pathIds: [...pathIds, curr.left.id],
              activeId: curr.id,
            });
            curr = curr.left;
          }
        } else {
          if (!curr.right) {
            push({
              badge: `Ekle(${val}) • Sağ Boş`,
              message: `${val} > ${curr.val}: sağ dal boş, ${val} buraya eklenecek.`,
              pathIds: [...pathIds],
              activeId: curr.id,
            });
            parentNode = curr;
            side = 'right';
            break;
          } else {
            push({
              badge: `Ekle(${val}) • Sağa İlerle`,
              message: `${val} > ${curr.val} → ok yönünde sağa (${curr.right.val}) inilir.`,
              pathIds: [...pathIds, curr.right.id],
              activeId: curr.id,
            });
            curr = curr.right;
          }
        }
      }

      if (duplicate || !parentNode) continue;

      const created = makeNode(val);
      if (side === 'left') parentNode.left = created;
      else parentNode.right = created;
      pathIds.push(created.id);

      const unb = findDeepestUnbalanced(root);
      if (!unb) {
        push({
          badge: `Ekle(${val}) • Dengeli ✓`,
          message: `${val} eklendi. Tüm düğümlerde BF ∈ {-1, 0, +1}; döndürme gerekmez.`,
          pathIds: [...pathIds],
          successIds: [created.id],
        });
      } else {
        rebalanceAnimated(`${val} Eklendi`, created.id);
      }
    } else if (op.type === 'delete') {
      let parent = null;
      let curr = root;
      let side = null;
      const pathIds = [];

      while (curr) {
        pathIds.push(curr.id);
        if (val === curr.val) break;
        const nextNode = val < curr.val ? curr.left : curr.right;
        push({
          badge: `Sil(${val}) • Aranıyor`,
          message:
            val < curr.val
              ? `${val} < ${curr.val} → sola inilir.`
              : `${val} > ${curr.val} → sağa inilir.`,
          pathIds: nextNode ? [...pathIds, nextNode.id] : [...pathIds],
          activeId: curr.id,
        });
        parent = curr;
        if (val < curr.val) {
          curr = curr.left;
          side = 'left';
        } else {
          curr = curr.right;
          side = 'right';
        }
      }

      if (!curr) {
        push({
          badge: `Sil(${val}) • Bulunamadı`,
          message: `${val} değeri AVL ağacında bulunamadı.`,
          pathIds: [...pathIds],
        });
        continue;
      }

      push({
        badge: `Sil(${val}) • Hedef Bulundu`,
        message: `${val} düğümü silinecek ve ardından AVL dengesi kontrol edilecek.`,
        pathIds: [...pathIds],
        unbalancedIds: [curr.id],
      });

      if (!curr.left && !curr.right) {
        root = replaceChild(root, parent, side, null);
      } else if (!curr.left || !curr.right) {
        root = replaceChild(root, parent, side, curr.left || curr.right);
      } else {
        let succParent = curr;
        let succ = curr.right;
        while (succ.left) {
          succParent = succ;
          succ = succ.left;
        }
        curr.id = succ.id;
        curr.val = succ.val;
        if (succParent === curr) succParent.right = succ.right;
        else succParent.left = succ.right;
      }

      const unb = findDeepestUnbalanced(root);
      if (!unb) {
        push({
          badge: `Sil(${val}) • Dengeli ✓`,
          message: `${val} silindi ve AVL ağacı dengeli kaldı.`,
          successIds: parent ? [parent.id] : [],
        });
      } else {
        rebalanceAnimated(`${val} Silindi`, null);
      }
    }
  }

  return steps;
}

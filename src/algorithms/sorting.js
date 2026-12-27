/**
 * Sıralama algoritmaları için adım üreteçleri.
 * Her fonksiyon tüm adımları baştan hesaplayıp bir dizi olarak döndürür,
 * böylece Geri / İleri / Başa Dön / kaydırıcı tam olarak çalışır.
 *
 * Ortak adım yapısı:
 * {
 *   array: number[],
 *   badge: string,           // Üstte gösterilen durum etiketi (örn. "Aralık h = 4")
 *   message: string,         // Çubukların altındaki açıklama cümlesi
 *   sublist: number[],       // Mavi: aktif alt liste / aktif bölme aralığı
 *   active: number[],        // Sarı: karşılaştırılan veya yer değiştiren indisler
 *   sorted: number[],        // Yeşil: kesinleşmiş / tamamlanmış indisler
 *   pivot?: number | null,   // Mor: Quick Sort pivot veya Selection Sort min adayı
 *   pointers?: Record<number, string[]>, // Çubuk üstü/altı işaretçi etiketleri
 *   mergeInfo?: { left: number[], right: number[], merged: number[], range: [number, number] }
 * }
 */

export const DEFAULT_ARRAYS = {
  shell: [35, 33, 42, 10, 14, 19, 27, 44],
  bubble: [14, 33, 27, 35, 10],
  insertion: [14, 33, 27, 10, 35, 19, 42, 44],
  selection: [14, 33, 27, 10, 35, 19, 42, 44],
  merge: [14, 33, 27, 10, 35, 19, 42, 44],
  quick: [35, 33, 42, 10, 14, 19, 27, 44, 26, 31],
};

export const DEFAULT_SHELL_GAPS = [4, 2, 1];

/**
 * 1. Kabuk Sıralaması (Shell Sort) — PDF 5 Slayt 2-9
 * Aralıklar: h = 4, 2, 1
 * Karşılaştırma ve yer değiştirme ayrı adımlardır.
 * Kaydırma işlemi iki elemanın yer değiştirmesi olarak gösterilir (aynı sayı iki kez görünmez).
 */
export function generateShellSortSteps(
  initialArray = DEFAULT_ARRAYS.shell,
  customGaps = null
) {
  const arr = [...initialArray];
  const n = arr.length;

  let gaps;
  if (customGaps && customGaps.length > 0) {
    gaps = customGaps.filter((g) => g >= 1 && g < n);
    if (!gaps.includes(1)) gaps.push(1);
  } else if (n === 8) {
    gaps = [4, 2, 1];
  } else {
    gaps = [];
    for (let g = Math.floor(n / 2); g >= 1; g = Math.floor(g / 2)) {
      gaps.push(g);
    }
    if (!gaps.includes(1)) gaps.push(1);
  }

  const steps = [];
  const firstGap = gaps[0] || 1;

  steps.push({
    array: [...arr],
    badge: `Aralık h = ${firstGap}`,
    message: `Başlangıç dizisi hazır. İlk aralık h = ${firstGap} ile alt listeler eklemeli sıralanacak.`,
    sublist: [],
    active: [],
    sorted: [],
    pointers: {},
  });

  for (const h of gaps) {
    for (let i = h; i < n; i++) {
      const rem = i % h;
      const sublist = [];
      for (let k = 0; k < n; k++) {
        if (k % h === rem) sublist.push(k);
      }

      let j = i;
      while (j >= h) {
        const leftIdx = j - h;
        const rightIdx = j;
        const leftVal = arr[leftIdx];
        const rightVal = arr[rightIdx];

        if (leftVal > rightVal) {
          // Karşılaştırma adımı
          steps.push({
            array: [...arr],
            badge: `Aralık h = ${h}`,
            message: `${leftVal} > ${rightVal}: ${leftVal} sağa kaydırılacak.`,
            sublist: [...sublist],
            active: [leftIdx, rightIdx],
            sorted: [],
            pointers: { [leftIdx]: ['sol'], [rightIdx]: ['sağ'] },
          });

          // Yer değiştirme adımı (kaydırma yerine iki elemanın yer değiştirmesi)
          [arr[leftIdx], arr[rightIdx]] = [arr[rightIdx], arr[leftIdx]];

          steps.push({
            array: [...arr],
            badge: `Aralık h = ${h}`,
            message: `${rightVal} ve ${leftVal} yer değiştirdi.`,
            sublist: [...sublist],
            active: [leftIdx, rightIdx],
            sorted: [],
            pointers: { [leftIdx]: ['taşındı'], [rightIdx]: ['kaydı'] },
          });

          j -= h;
        } else {
          // Yer değişmeyen karşılaştırma adımı
          steps.push({
            array: [...arr],
            badge: `Aralık h = ${h}`,
            message: `${leftVal} ≤ ${rightVal}: yer değişmez.`,
            sublist: [...sublist],
            active: [leftIdx, rightIdx],
            sorted: [],
            pointers: { [leftIdx]: ['sol'], [rightIdx]: ['sağ'] },
          });
          break;
        }
      }
    }
  }

  steps.push({
    array: [...arr],
    badge: 'Aralık h = 1 • Tamamlandı',
    message: 'Sıralama tamamlandı! Tüm elemanlar artan düzende sıralandı.',
    sublist: [],
    active: [],
    sorted: arr.map((_, idx) => idx),
    pointers: {},
  });

  return steps;
}

/**
 * 2. Kabarcık Sıralaması (Bubble Sort) — PDF 4 Slayt 9-16
 * Varsayılan dizi: [14, 33, 27, 35, 10]
 */
export function generateBubbleSortSteps(initialArray = DEFAULT_ARRAYS.bubble) {
  const arr = [...initialArray];
  const n = arr.length;
  const steps = [];
  const sorted = [];

  steps.push({
    array: [...arr],
    badge: 'Tur 1',
    message: 'Başlangıç dizisi hazır. Yan yana olan elemanlar karşılaştırılarak büyük değer sona taşınacak.',
    sublist: [],
    active: [],
    sorted: [],
    pointers: {},
  });

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    const passNum = i + 1;
    const unsortedRange = [];
    for (let k = 0; k < n - i; k++) unsortedRange.push(k);

    for (let j = 0; j < n - 1 - i; j++) {
      const a = arr[j];
      const b = arr[j + 1];

      if (a > b) {
        steps.push({
          array: [...arr],
          badge: `Tur ${passNum}`,
          message: `${a} > ${b}: sıralı değil, yer değiştirecekler.`,
          sublist: unsortedRange,
          active: [j, j + 1],
          sorted: [...sorted],
          pointers: { [j]: ['j'], [j + 1]: ['j+1'] },
        });

        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;

        steps.push({
          array: [...arr],
          badge: `Tur ${passNum}`,
          message: `${a} ile ${b} takas edildi.`,
          sublist: unsortedRange,
          active: [j, j + 1],
          sorted: [...sorted],
          pointers: { [j]: ['takas'], [j + 1]: ['takas'] },
        });
      } else {
        steps.push({
          array: [...arr],
          badge: `Tur ${passNum}`,
          message: `${a} ≤ ${b}: zaten sıralı, yer değişmez.`,
          sublist: unsortedRange,
          active: [j, j + 1],
          sorted: [...sorted],
          pointers: { [j]: ['j'], [j + 1]: ['j+1'] },
        });
      }
    }

    sorted.push(n - 1 - i);

    if (!swapped) {
      steps.push({
        array: [...arr],
        badge: `Tur ${passNum} • Erken Bitiş`,
        message: 'Bu turda hiç takas yapılmadı (swapped = false). Dizi tamamen sıralandı!',
        sublist: [],
        active: [],
        sorted: arr.map((_, idx) => idx),
        pointers: {},
      });
      return steps;
    } else if (i < n - 2) {
      steps.push({
        array: [...arr],
        badge: `Tur ${passNum} Bitti`,
        message: `${arr[n - 1 - i]} en büyük değer olarak ${n - 1 - i}. indise yerleşti.`,
        sublist: [],
        active: [],
        sorted: [...sorted],
        pointers: { [n - 1 - i]: ['yerleşti'] },
      });
    }
  }

  steps.push({
    array: [...arr],
    badge: 'Tamamlandı',
    message: 'Kabarcık sıralaması tamamlandı! Tüm elemanlar artan düzende sıralandı.',
    sublist: [],
    active: [],
    sorted: arr.map((_, idx) => idx),
    pointers: {},
  });

  return steps;
}

/**
 * 3. Ekleme Sıralaması (Insertion Sort) — PDF 4 Slayt 17-22
 * Varsayılan dizi: [14, 33, 27, 10, 35, 19, 42, 44]
 */
export function generateInsertionSortSteps(initialArray = DEFAULT_ARRAYS.insertion) {
  const arr = [...initialArray];
  const n = arr.length;
  const steps = [];

  steps.push({
    array: [...arr],
    badge: 'Başlangıç',
    message: `İlk eleman (${arr[0]}) tek başına sıralı alt liste kabul edilir. Sıradaki elemanlar uygun yere eklenecek.`,
    sublist: [],
    active: [],
    sorted: [0],
    pointers: { 0: ['sıralı'] },
  });

  for (let i = 1; i < n; i++) {
    const sortedSoFar = Array.from({ length: i }, (_, k) => k);
    let j = i;

    steps.push({
      array: [...arr],
      badge: `Adım i = ${i} (Eklenen: ${arr[i]})`,
      message: `${arr[i]} değeri sıralı alt listeye eklenmek üzere seçildi.`,
      sublist: [i],
      active: [],
      sorted: sortedSoFar,
      pointers: { [i]: ['seçilen'] },
    });

    while (j > 0) {
      const leftVal = arr[j - 1];
      const currVal = arr[j];
      const currentSorted = Array.from({ length: i + 1 }, (_, k) => k).filter(
        (k) => k !== j && k !== j - 1
      );

      if (leftVal > currVal) {
        steps.push({
          array: [...arr],
          badge: `Adım i = ${i}`,
          message: `${leftVal} > ${currVal}: ${leftVal} sağa kaydırılacak.`,
          sublist: Array.from({ length: i + 1 }, (_, k) => k),
          active: [j - 1, j],
          sorted: currentSorted.filter((k) => k < j - 1),
          pointers: { [j - 1]: ['sol'], [j]: ['eklenen'] },
        });

        [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];

        steps.push({
          array: [...arr],
          badge: `Adım i = ${i}`,
          message: `${currVal} ile ${leftVal} yer değiştirdi.`,
          sublist: Array.from({ length: i + 1 }, (_, k) => k),
          active: [j - 1, j],
          sorted: currentSorted.filter((k) => k < j - 1),
          pointers: { [j - 1]: ['eklenen'], [j]: ['kaydı'] },
        });

        j--;
      } else {
        steps.push({
          array: [...arr],
          badge: `Adım i = ${i}`,
          message: `${leftVal} ≤ ${currVal}: doğru konum bulundu, yer değişmez.`,
          sublist: Array.from({ length: i + 1 }, (_, k) => k),
          active: [j - 1, j],
          sorted: Array.from({ length: i + 1 }, (_, k) => k).filter(
            (k) => k !== j && k !== j - 1
          ),
          pointers: { [j]: ['yerleşti'] },
        });
        break;
      }
    }

    if (j === 0) {
      steps.push({
        array: [...arr],
        badge: `Adım i = ${i}`,
        message: `${arr[0]} en başa (indis 0) yerleşti. İlk ${i + 1} eleman sıralı.`,
        sublist: [],
        active: [],
        sorted: Array.from({ length: i + 1 }, (_, k) => k),
        pointers: { 0: ['yerleşti'] },
      });
    }
  }

  steps.push({
    array: [...arr],
    badge: 'Tamamlandı',
    message: 'Ekleme sıralaması tamamlandı! Tüm elemanlar artan düzende sıralandı.',
    sublist: [],
    active: [],
    sorted: arr.map((_, idx) => idx),
    pointers: {},
  });

  return steps;
}

/**
 * 4. Seçim Sıralaması (Selection Sort) — PDF 5 Slayt 16-21
 * Varsayılan dizi: [14, 33, 27, 10, 35, 19, 42, 44]
 */
export function generateSelectionSortSteps(initialArray = DEFAULT_ARRAYS.selection) {
  const arr = [...initialArray];
  const n = arr.length;
  const steps = [];
  const sorted = [];

  steps.push({
    array: [...arr],
    badge: 'Başlangıç',
    message: 'Başlangıç dizisi hazır. Her turda sıralanmamış kısımdaki en küçük eleman bulunup başa alınacak.',
    sublist: [],
    active: [],
    sorted: [],
    pivot: null,
    pointers: {},
  });

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    const remaining = Array.from({ length: n - i }, (_, k) => i + k);

    steps.push({
      array: [...arr],
      badge: `Konum i = ${i}`,
      message: `${i}. konum için en küçük eleman aranıyor. Şimdilik min = ${arr[minIdx]} (indis ${minIdx}).`,
      sublist: remaining,
      active: [],
      sorted: [...sorted],
      pivot: minIdx,
      pointers: { [i]: ['hedef/min'] },
    });

    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx]) {
        steps.push({
          array: [...arr],
          badge: `Konum i = ${i}`,
          message: `${arr[j]} < ${arr[minIdx]}: yeni en küçük aday ${arr[j]} (indis ${j}).`,
          sublist: remaining,
          active: [j],
          sorted: [...sorted],
          pivot: minIdx,
          pointers: { [i]: ['hedef'], [minIdx]: ['eski min'], [j]: ['yeni min'] },
        });
        minIdx = j;
      } else {
        steps.push({
          array: [...arr],
          badge: `Konum i = ${i}`,
          message: `${arr[j]} ≥ ${arr[minIdx]}: en küçük değişmez (min = ${arr[minIdx]}).`,
          sublist: remaining,
          active: [j],
          sorted: [...sorted],
          pivot: minIdx,
          pointers: {
            [i]: i === minIdx ? ['hedef/min'] : ['hedef'],
            ...(minIdx !== i ? { [minIdx]: ['min'] } : {}),
            [j]: ['taranan'],
          },
        });
      }
    }

    if (minIdx !== i) {
      steps.push({
        array: [...arr],
        badge: `Konum i = ${i} • Takas`,
        message: `En küçük eleman ${arr[minIdx]} bulundu. ${arr[i]} ile ${arr[minIdx]} yer değiştirecek.`,
        sublist: remaining,
        active: [i, minIdx],
        sorted: [...sorted],
        pivot: minIdx,
        pointers: { [i]: ['hedef'], [minIdx]: ['min'] },
      });

      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      sorted.push(i);

      steps.push({
        array: [...arr],
        badge: `Konum i = ${i} • Yerleşti`,
        message: `${arr[i]} ve ${arr[minIdx]} yer değiştirdi. ${arr[i]} kesin konumuna yerleşti.`,
        sublist: [],
        active: [i, minIdx],
        sorted: [...sorted],
        pivot: null,
        pointers: { [i]: ['yerleşti'] },
      });
    } else {
      sorted.push(i);
      steps.push({
        array: [...arr],
        badge: `Konum i = ${i} • Yerleşti`,
        message: `${arr[i]} zaten en küçük eleman: yer değişmez ve kesin konumuna yerleşti.`,
        sublist: [],
        active: [],
        sorted: [...sorted],
        pivot: null,
        pointers: { [i]: ['yerleşti'] },
      });
    }
  }

  steps.push({
    array: [...arr],
    badge: 'Tamamlandı',
    message: 'Seçim sıralaması tamamlandı! Tüm elemanlar artan düzende sıralandı.',
    sublist: [],
    active: [],
    sorted: arr.map((_, idx) => idx),
    pivot: null,
    pointers: {},
  });

  return steps;
}

/**
 * 5. Birleştirme Sıralaması (Merge Sort) — PDF 4 Slayt 23-28
 * Varsayılan dizi: [14, 33, 27, 10, 35, 19, 42, 44]
 */
export function generateMergeSortSteps(initialArray = DEFAULT_ARRAYS.merge) {
  const arr = [...initialArray];
  const n = arr.length;
  const steps = [];

  steps.push({
    array: [...arr],
    badge: 'Başlangıç',
    message: 'Birleştirme sıralaması (Böl ve Yönet): dizi önce tek eleman kalana kadar ikiye bölünür, sonra sıralı birleştirilir.',
    sublist: [],
    active: [],
    sorted: [],
    pointers: {},
  });

  function mergeSortRec(left, right, depth) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    const rangeIndices = Array.from({ length: right - left + 1 }, (_, k) => left + k);

    steps.push({
      array: [...arr],
      badge: `Bölme • [${left}..${right}]`,
      message: `[${arr.slice(left, right + 1).join(', ')}] alt dizisi ikiye bölündü → Sol: [${arr
        .slice(left, mid + 1)
        .join(', ')}] | Sağ: [${arr.slice(mid + 1, right + 1).join(', ')}]`,
      sublist: rangeIndices,
      active: [],
      sorted: [],
      pointers: { [left]: ['sol'], [mid]: ['orta'], [right]: ['sağ'] },
      mergeInfo: {
        phase: 'divide',
        left: arr.slice(left, mid + 1),
        right: arr.slice(mid + 1, right + 1),
        merged: [],
        range: [left, right],
      },
    });

    mergeSortRec(left, mid, depth + 1);
    mergeSortRec(mid + 1, right, depth + 1);

    // Birleştirme (Merge)
    const leftArr = arr.slice(left, mid + 1);
    const rightArr = arr.slice(mid + 1, right + 1);
    const merged = [];
    let i = 0;
    let j = 0;

    steps.push({
      array: [...arr],
      badge: `Birleştirme • [${left}..${right}]`,
      message: `Sol [${leftArr.join(', ')}] ve Sağ [${rightArr.join(', ')}] sıralı alt listeleri birleştiriliyor.`,
      sublist: rangeIndices,
      active: [left, mid + 1],
      sorted: [],
      pointers: { [left]: ['L[0]'], [mid + 1]: ['R[0]'] },
      mergeInfo: {
        phase: 'merge',
        left: [...leftArr],
        right: [...rightArr],
        merged: [],
        leftIdx: 0,
        rightIdx: 0,
        range: [left, right],
      },
    });

    while (i < leftArr.length && j < rightArr.length) {
      const lv = leftArr[i];
      const rv = rightArr[j];

      if (lv <= rv) {
        merged.push(lv);
        steps.push({
          array: [...arr],
          badge: `Birleştirme • [${left}..${right}]`,
          message: `Karşılaştırma: ${lv} ≤ ${rv} → küçük olan ${lv} birleşik listeye eklendi.`,
          sublist: rangeIndices,
          active: [left + i, mid + 1 + j],
          sorted: [],
          pointers: {},
          mergeInfo: {
            phase: 'merge',
            left: [...leftArr],
            right: [...rightArr],
            merged: [...merged],
            leftIdx: i,
            rightIdx: j,
            picked: 'left',
            range: [left, right],
          },
        });
        i++;
      } else {
        merged.push(rv);
        steps.push({
          array: [...arr],
          badge: `Birleştirme • [${left}..${right}]`,
          message: `Karşılaştırma: ${rv} < ${lv} → küçük olan ${rv} birleşik listeye eklendi.`,
          sublist: rangeIndices,
          active: [left + i, mid + 1 + j],
          sorted: [],
          pointers: {},
          mergeInfo: {
            phase: 'merge',
            left: [...leftArr],
            right: [...rightArr],
            merged: [...merged],
            leftIdx: i,
            rightIdx: j,
            picked: 'right',
            range: [left, right],
          },
        });
        j++;
      }
    }

    while (i < leftArr.length) {
      merged.push(leftArr[i]);
      i++;
    }
    while (j < rightArr.length) {
      merged.push(rightArr[j]);
      j++;
    }

    // Birleşik listeyi ana diziye yaz
    for (let k = 0; k < merged.length; k++) {
      arr[left + k] = merged[k];
    }

    const isFullMerge = left === 0 && right === n - 1;
    steps.push({
      array: [...arr],
      badge: isFullMerge ? 'Son Birleştirme' : `Birleşti • [${left}..${right}]`,
      message: `[${left}..${right}] aralığı sıralı olarak birleştirildi: [${merged.join(', ')}].`,
      sublist: isFullMerge ? [] : rangeIndices,
      active: [],
      sorted: isFullMerge ? rangeIndices : [],
      pointers: {},
      mergeInfo: {
        phase: 'done',
        left: [...leftArr],
        right: [...rightArr],
        merged: [...merged],
        range: [left, right],
      },
    });
  }

  mergeSortRec(0, n - 1, 0);

  steps.push({
    array: [...arr],
    badge: 'Tamamlandı',
    message: 'Birleştirme sıralaması tamamlandı! Tüm elemanlar artan düzende sıralandı.',
    sublist: [],
    active: [],
    sorted: arr.map((_, idx) => idx),
    pointers: {},
  });

  return steps;
}

/**
 * 6. Hızlı Sıralama (Quick Sort) — PDF 5 Slayt 10-15
 * Varsayılan dizi: [35, 33, 42, 10, 14, 19, 27, 44, 26, 31]
 * En sağdaki eleman pivot seçilir, sol ve sağ işaretçilerle bölme (partition) yapılır.
 */
export function generateQuickSortSteps(initialArray = DEFAULT_ARRAYS.quick) {
  const arr = [...initialArray];
  const n = arr.length;
  const steps = [];
  const locked = new Set();

  steps.push({
    array: [...arr],
    badge: 'Başlangıç',
    message: 'Hızlı sıralama: her alt dizide en sağdaki eleman pivot seçilir; pivottan küçükler sola, büyükler sağa ayrılır.',
    sublist: [],
    active: [],
    sorted: [],
    pivot: null,
    pointers: {},
  });

  function partition(left, right) {
    const pivotVal = arr[right];
    const rangeIndices = Array.from({ length: right - left + 1 }, (_, k) => left + k);
    let leftPtr = left;
    let rightPtr = right - 1;

    steps.push({
      array: [...arr],
      badge: `Bölme [${left}..${right}] • Pivot = ${pivotVal}`,
      message: `En sağdaki ${pivotVal} (indis ${right}) pivot seçildi. sol = ${leftPtr}, sağ = ${rightPtr}.`,
      sublist: rangeIndices,
      active: [],
      sorted: [...locked],
      pivot: right,
      pointers: {
        [leftPtr]: ['sol'],
        [rightPtr]: rightPtr === leftPtr ? ['sol/sağ'] : ['sağ'],
        [right]: ['pivot'],
      },
    });

    while (true) {
      while (leftPtr <= right - 1 && arr[leftPtr] < pivotVal) {
        steps.push({
          array: [...arr],
          badge: `Bölme [${left}..${right}] • Pivot = ${pivotVal}`,
          message: `Sol işaretçi: ${arr[leftPtr]} < ${pivotVal} olduğu için sağa ilerler.`,
          sublist: rangeIndices,
          active: [leftPtr],
          sorted: [...locked],
          pivot: right,
          pointers: {
            [leftPtr]: ['sol'],
            ...(rightPtr >= left ? { [rightPtr]: ['sağ'] } : {}),
            [right]: ['pivot'],
          },
        });
        leftPtr++;
      }

      while (rightPtr >= left && arr[rightPtr] > pivotVal) {
        steps.push({
          array: [...arr],
          badge: `Bölme [${left}..${right}] • Pivot = ${pivotVal}`,
          message: `Sağ işaretçi: ${arr[rightPtr]} > ${pivotVal} olduğu için sola ilerler.`,
          sublist: rangeIndices,
          active: [rightPtr],
          sorted: [...locked],
          pivot: right,
          pointers: {
            ...(leftPtr <= right ? { [leftPtr]: ['sol'] } : {}),
            [rightPtr]: ['sağ'],
            [right]: ['pivot'],
          },
        });
        rightPtr--;
      }

      if (leftPtr >= rightPtr) {
        steps.push({
          array: [...arr],
          badge: `Bölme [${left}..${right}] • Pivot = ${pivotVal}`,
          message: `İşaretçiler kesişti (sol = ${leftPtr} ≥ sağ = ${rightPtr}). Pivot (${pivotVal}) ile ${arr[leftPtr]} yer değiştirecek.`,
          sublist: rangeIndices,
          active: [leftPtr, right],
          sorted: [...locked],
          pivot: right,
          pointers: {
            [leftPtr]: ['sol'],
            [right]: ['pivot'],
          },
        });
        break;
      } else {
        steps.push({
          array: [...arr],
          badge: `Bölme [${left}..${right}] • Pivot = ${pivotVal}`,
          message: `${arr[leftPtr]} ≥ ${pivotVal} ve ${arr[rightPtr]} ≤ ${pivotVal}: ${arr[leftPtr]} ile ${arr[rightPtr]} yer değiştirecek.`,
          sublist: rangeIndices,
          active: [leftPtr, rightPtr],
          sorted: [...locked],
          pivot: right,
          pointers: {
            [leftPtr]: ['sol'],
            [rightPtr]: ['sağ'],
            [right]: ['pivot'],
          },
        });

        [arr[leftPtr], arr[rightPtr]] = [arr[rightPtr], arr[leftPtr]];

        steps.push({
          array: [...arr],
          badge: `Bölme [${left}..${right}] • Pivot = ${pivotVal}`,
          message: `${arr[leftPtr]} ile ${arr[rightPtr]} yer değiştirdi.`,
          sublist: rangeIndices,
          active: [leftPtr, rightPtr],
          sorted: [...locked],
          pivot: right,
          pointers: {
            [leftPtr]: ['sol'],
            [rightPtr]: ['sağ'],
            [right]: ['pivot'],
          },
        });

        leftPtr++;
        rightPtr--;
      }
    }

    if (leftPtr !== right) {
      [arr[leftPtr], arr[right]] = [arr[right], arr[leftPtr]];
    }
    locked.add(leftPtr);

    steps.push({
      array: [...arr],
      badge: `Pivot Yerleşti • İndis ${leftPtr}`,
      message: `Pivot ${arr[leftPtr]} kesin konumuna (indis ${leftPtr}) yerleşti.`,
      sublist: [],
      active: [],
      sorted: [...locked],
      pivot: null,
      pointers: { [leftPtr]: ['pivot ✓'] },
    });

    return leftPtr;
  }

  function quickSortRec(left, right) {
    if (left > right) return;
    if (left === right) {
      locked.add(left);
      steps.push({
        array: [...arr],
        badge: `Tek Eleman • İndis ${left}`,
        message: `${arr[left]} tek elemanlı alt dizide olduğu için kesin konumunda.`,
        sublist: [],
        active: [],
        sorted: [...locked],
        pivot: null,
        pointers: { [left]: ['sıralı'] },
      });
      return;
    }
    const p = partition(left, right);
    quickSortRec(left, p - 1);
    quickSortRec(p + 1, right);
  }

  quickSortRec(0, n - 1);

  steps.push({
    array: [...arr],
    badge: 'Tamamlandı',
    message: 'Hızlı sıralama tamamlandı! Tüm elemanlar artan düzende sıralandı.',
    sublist: [],
    active: [],
    sorted: arr.map((_, idx) => idx),
    pivot: null,
    pointers: {},
  });

  return steps;
}

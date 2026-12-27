/**
 * Arama algoritmaları için adım üreteçleri (PDF 3: Doğrusal, İkili, Enterpolasyon Arama).
 */

export const DEFAULT_SEARCH_DATA = {
  linear: {
    array: [10, 14, 19, 26, 27, 31, 33, 35, 42, 44],
    target: 33,
  },
  binary: {
    array: [10, 14, 19, 26, 27, 31, 33, 35, 42, 44],
    target: 31,
  },
  interpolation: {
    array: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    target: 2,
  },
};

/**
 * 1. Doğrusal Arama (Linear Search) — PDF 3 Slayt 2-3
 */
export function generateLinearSearchSteps(
  array = DEFAULT_SEARCH_DATA.linear.array,
  target = DEFAULT_SEARCH_DATA.linear.target
) {
  const arr = [...array];
  const steps = [];

  steps.push({
    array: arr,
    target,
    badge: `Aranan = ${target}`,
    message: `Doğrusal arama başlıyor. Dizinin başından (indis 0) itibaren her eleman ${target} ile karşılaştırılacak.`,
    range: [0, arr.length - 1],
    current: null,
    checked: [],
    found: null,
    notFound: false,
    formula: null,
    pointers: {},
  });

  const checked = [];
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) {
      steps.push({
        array: arr,
        target,
        badge: `Bulundu • İndis ${i}`,
        message: `D[${i}] = ${arr[i]} == ${target}: Aranan ${target} değeri ${i}. indiste bulundu!`,
        range: [0, arr.length - 1],
        current: i,
        checked: [...checked],
        found: i,
        notFound: false,
        formula: `D[${i}] == ${target} → Eşleşme!`,
        pointers: { [i]: ['bulundu ✓'] },
      });
      return steps;
    } else {
      steps.push({
        array: arr,
        target,
        badge: `Kontrol • İndis ${i}`,
        message: `D[${i}] = ${arr[i]} ≠ ${target}: eşleşme yok, sonraki indise geçilir.`,
        range: [0, arr.length - 1],
        current: i,
        checked: [...checked],
        found: null,
        notFound: false,
        formula: `D[${i}] (${arr[i]}) ≠ ${target}`,
        pointers: { [i]: ['i'] },
      });
      checked.push(i);
    }
  }

  steps.push({
    array: arr,
    target,
    badge: 'Bulunamadı',
    message: `Tüm elemanlar tarandı ancak ${target} dizide bulunamadı.`,
    range: null,
    current: null,
    checked: [...checked],
    found: null,
    notFound: true,
    formula: null,
    pointers: {},
  });

  return steps;
}

/**
 * 2. İkili Arama (Binary Search) — PDF 3 Slayt 4-8
 */
export function generateBinarySearchSteps(
  array = DEFAULT_SEARCH_DATA.binary.array,
  target = DEFAULT_SEARCH_DATA.binary.target
) {
  const arr = [...array].sort((a, b) => a - b);
  const steps = [];
  let low = 0;
  let high = arr.length - 1;

  steps.push({
    array: arr,
    target,
    badge: `alt = 0, üst = ${high}`,
    message: `İkili arama başlıyor (dizi sıralıdır). Aranan değer: ${target}. Arama aralığı [0..${high}].`,
    range: [low, high],
    current: null,
    checked: [],
    found: null,
    notFound: false,
    formula: `orta = alt + ⌊(üst - alt) / 2⌋`,
    pointers: { [low]: ['alt'], [high]: ['üst'] },
  });

  const checked = [];

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const formulaStr = `orta = ${low} + ⌊(${high} - ${low}) / 2⌋ = ${mid}`;

    const ptrs = {};
    const addPtr = (idx, label) => {
      if (!ptrs[idx]) ptrs[idx] = [];
      ptrs[idx].push(label);
    };
    addPtr(low, 'alt');
    addPtr(mid, 'orta');
    addPtr(high, 'üst');

    if (arr[mid] === target) {
      steps.push({
        array: arr,
        target,
        badge: `Bulundu • orta = ${mid}`,
        message: `D[${mid}] = ${arr[mid]} == ${target}: Hedef değer ${target}, ${mid}. konumda bulundu!`,
        range: [low, high],
        current: mid,
        checked: [...checked],
        found: mid,
        notFound: false,
        formula: `${formulaStr}  |  D[${mid}] == ${target}`,
        pointers: ptrs,
      });
      return steps;
    } else if (arr[mid] < target) {
      steps.push({
        array: arr,
        target,
        badge: `alt = ${low}, orta = ${mid}, üst = ${high}`,
        message: `D[${mid}] = ${arr[mid]} < ${target}: aranan değer sağ yarıda olmalı. Yeni alt = orta + 1 = ${mid + 1}.`,
        range: [low, high],
        current: mid,
        checked: [...checked],
        found: null,
        notFound: false,
        formula: `${formulaStr}  |  ${arr[mid]} < ${target} → alt = ${mid + 1}`,
        pointers: ptrs,
      });
      checked.push(mid);
      low = mid + 1;
    } else {
      steps.push({
        array: arr,
        target,
        badge: `alt = ${low}, orta = ${mid}, üst = ${high}`,
        message: `D[${mid}] = ${arr[mid]} > ${target}: aranan değer sol yarıda olmalı. Yeni üst = orta - 1 = ${mid - 1}.`,
        range: [low, high],
        current: mid,
        checked: [...checked],
        found: null,
        notFound: false,
        formula: `${formulaStr}  |  ${arr[mid]} > ${target} → üst = ${mid - 1}`,
        pointers: ptrs,
      });
      checked.push(mid);
      high = mid - 1;
    }
  }

  steps.push({
    array: arr,
    target,
    badge: 'Bulunamadı',
    message: `üst (${high}) < alt (${low}) oldu: ${target} değeri dizide bulunamadı.`,
    range: null,
    current: null,
    checked: [...checked],
    found: null,
    notFound: true,
    formula: `üst < alt → Arama başarısız`,
    pointers: {},
  });

  return steps;
}

/**
 * 3. Enterpolasyon Arama (Interpolation Search) — PDF 3 Slayt 9-14
 */
export function generateInterpolationSearchSteps(
  array = DEFAULT_SEARCH_DATA.interpolation.array,
  target = DEFAULT_SEARCH_DATA.interpolation.target
) {
  const arr = [...array].sort((a, b) => a - b);
  const steps = [];
  let low = 0;
  let high = arr.length - 1;

  steps.push({
    array: arr,
    target,
    badge: `alt = 0, üst = ${high}`,
    message: `Enterpolasyon araması başlıyor. Aranan ${target} değerinin tahmini konumu formülle hesaplanacak.`,
    range: [low, high],
    current: null,
    checked: [],
    found: null,
    notFound: false,
    formula: `orta = alt + ⌊((üst - alt) / (L[üst] - L[alt])) × (aranan - L[alt])⌋`,
    pointers: { [low]: ['alt'], [high]: ['üst'] },
  });

  const checked = [];

  while (low <= high && target >= arr[low] && target <= arr[high]) {
    let pos;
    let formulaStr;
    if (arr[high] === arr[low]) {
      pos = low;
      formulaStr = `L[üst] == L[alt] → orta = ${low}`;
    } else {
      const ratio = ((high - low) / (arr[high] - arr[low])) * (target - arr[low]);
      pos = low + Math.floor(ratio);
      formulaStr = `orta = ${low} + ⌊((${high} - ${low}) / (${arr[high]} - ${arr[low]})) × (${target} - ${arr[low]})⌋ = ${pos}`;
    }

    const ptrs = {};
    const addPtr = (idx, label) => {
      if (!ptrs[idx]) ptrs[idx] = [];
      ptrs[idx].push(label);
    };
    addPtr(low, 'alt');
    addPtr(pos, 'orta');
    addPtr(high, 'üst');

    if (arr[pos] === target) {
      steps.push({
        array: arr,
        target,
        badge: `Bulundu • orta = ${pos}`,
        message: `L[${pos}] = ${arr[pos]} == ${target}: Hedef değer ${target}, tek adımda/doğrudan ${pos}. indiste bulundu!`,
        range: [low, high],
        current: pos,
        checked: [...checked],
        found: pos,
        notFound: false,
        formula: `${formulaStr}  |  L[${pos}] == ${target}`,
        pointers: ptrs,
      });
      return steps;
    } else if (arr[pos] < target) {
      steps.push({
        array: arr,
        target,
        badge: `alt = ${low}, orta = ${pos}, üst = ${high}`,
        message: `L[${pos}] = ${arr[pos]} < ${target}: sağ alt dizide aranacak. Yeni alt = ${pos + 1}.`,
        range: [low, high],
        current: pos,
        checked: [...checked],
        found: null,
        notFound: false,
        formula: `${formulaStr}  |  ${arr[pos]} < ${target} → alt = ${pos + 1}`,
        pointers: ptrs,
      });
      checked.push(pos);
      low = pos + 1;
    } else {
      steps.push({
        array: arr,
        target,
        badge: `alt = ${low}, orta = ${pos}, üst = ${high}`,
        message: `L[${pos}] = ${arr[pos]} > ${target}: sol alt dizide aranacak. Yeni üst = ${pos - 1}.`,
        range: [low, high],
        current: pos,
        checked: [...checked],
        found: null,
        notFound: false,
        formula: `${formulaStr}  |  ${arr[pos]} > ${target} → üst = ${pos - 1}`,
        pointers: ptrs,
      });
      checked.push(pos);
      high = pos - 1;
    }
  }

  steps.push({
    array: arr,
    target,
    badge: 'Bulunamadı',
    message: `Aranan ${target} değeri geçerli aralık dışında kaldığından bulunamadı.`,
    range: null,
    current: null,
    checked: [...checked],
    found: null,
    notFound: true,
    formula: `Hedefe ulaşılamadı (başarısız)`,
    pointers: {},
  });

  return steps;
}

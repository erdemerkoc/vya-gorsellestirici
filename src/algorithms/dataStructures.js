/**
 * Veri Yapıları (Ekleme / Çıkarma / Arama / Silme) için adım üreteçleri:
 * - Yığın (Stack) — PDF 1 Slayt 4 & Slayt 15-16
 * - Kuyruk (Queue: Çevrimsel & Kaydırmalı) — PDF 2 Slayt 13 & Slayt 14-17
 * - Hashing Tablosu (Doğrusal İnceleme & Kukla Öğe) — PDF 3 Slayt 15-25
 */

// ============================================================
// 1. YIĞIN (STACK) — LIFO (Son Giren İlk Çıkar)
// ============================================================

export const STACK_SCENARIOS = {
  slide4: {
    id: 'slide4',
    label: 'PDF Slayt 4 (A, B, C)',
    maxSize: 5,
    ops: [
      { type: 'push', value: 'A' },
      { type: 'push', value: 'B' },
      { type: 'push', value: 'C' },
      { type: 'peek' },
      { type: 'pop' },
      { type: 'pop' },
    ],
  },
  slide16: {
    id: 'slide16',
    label: 'PDF Slayt 16 C Kodu (10..50)',
    maxSize: 5,
    ops: [
      { type: 'push', value: 10 },
      { type: 'push', value: 20 },
      { type: 'push', value: 30 },
      { type: 'push', value: 40 },
      { type: 'push', value: 50 },
      { type: 'push', value: 60 }, // Dolu örneği
      { type: 'pop' },
      { type: 'pop' },
      { type: 'peek' },
    ],
  },
};

export function generateStackSteps(ops, maxSize = 5) {
  const stack = [];
  let top = -1;
  const steps = [];
  const log = [];

  steps.push({
    items: [],
    top: -1,
    maxSize,
    badge: 'Boş Yığın • top = -1',
    action: 'init',
    highlightIndex: null,
    poppedValue: null,
    status: 'neutral',
    message: `Boş yığın oluşturuldu (kapasite = ${maxSize}). İndis 0'dan başladığı için top = -1 olarak başlatılır.`,
    log: [],
  });

  for (const op of ops) {
    if (op.type === 'push') {
      if (top >= maxSize - 1) {
        log.push(`push(${op.value}) → HATA: Yığın Dolu!`);
        steps.push({
          items: [...stack],
          top,
          maxSize,
          badge: `push(${op.value}) • Yığın Dolu`,
          action: 'overflow',
          highlightIndex: top,
          poppedValue: null,
          status: 'error',
          message: `isFull() doğru (top == ${maxSize - 1}): Yığın dolu olduğu için ${op.value} eklenemez!`,
          log: [...log],
        });
      } else {
        top += 1;
        stack.push(op.value);
        log.push(`push(${op.value}) → yığın[${top}] = ${op.value}`);
        steps.push({
          items: [...stack],
          top,
          maxSize,
          badge: `push(${op.value}) • top = ${top}`,
          action: 'push',
          highlightIndex: top,
          poppedValue: null,
          status: 'push',
          message: `top bir artırıldı (${top}) ve ${op.value} elemanı yığının tepesine (yığın[${top}]) itildi.`,
          log: [...log],
        });
      }
    } else if (op.type === 'pop') {
      if (top < 0) {
        log.push(`pop() → HATA: Yığın Boş!`);
        steps.push({
          items: [...stack],
          top,
          maxSize,
          badge: 'pop() • Yığın Boş',
          action: 'underflow',
          highlightIndex: null,
          poppedValue: null,
          status: 'error',
          message: 'isEmpty() doğru (top == -1): Yığın boş olduğu için eleman çıkarılamaz!',
          log: [...log],
        });
      } else {
        const removed = stack.pop();
        const prevTop = top;
        top -= 1;
        log.push(`pop() → ${removed} çıkarıldı (yeni top = ${top})`);
        steps.push({
          items: [...stack],
          top,
          maxSize,
          badge: `pop() → ${removed} • top = ${top}`,
          action: 'pop',
          highlightIndex: prevTop,
          poppedValue: removed,
          status: 'pop',
          message: `Tepedeki ${removed} (yığın[${prevTop}]) çekildi ve top bir azaltılarak ${top} yapıldı.`,
          log: [...log],
        });
      }
    } else if (op.type === 'peek') {
      if (top < 0) {
        log.push('peek() → Yığın boş');
        steps.push({
          items: [...stack],
          top,
          maxSize,
          badge: 'peek() • Yığın Boş',
          action: 'peek',
          highlightIndex: null,
          poppedValue: null,
          status: 'error',
          message: 'Yığın boş olduğu için gözetlenecek (peek) eleman yok.',
          log: [...log],
        });
      } else {
        const val = stack[top];
        log.push(`peek() → ${val}`);
        steps.push({
          items: [...stack],
          top,
          maxSize,
          badge: `peek() → ${val}`,
          action: 'peek',
          highlightIndex: top,
          poppedValue: null,
          status: 'peek',
          message: `peek(): Yığının en üstündeki eleman (${val}) çıkarılmadan görüntülendi.`,
          log: [...log],
        });
      }
    }
  }

  return steps;
}

// ============================================================
// 2. KUYRUK (QUEUE) — FIFO (İlk Giren İlk Çıkar)
// ============================================================

export const QUEUE_SCENARIOS = {
  circular: {
    id: 'circular',
    label: 'PDF Slayt 16 Çevrimsel Kuyruk (MAX=6)',
    mode: 'circular',
    maxSize: 6,
    ops: [
      { type: 'enqueue', value: 3 },
      { type: 'enqueue', value: 5 },
      { type: 'enqueue', value: 9 },
      { type: 'enqueue', value: 1 },
      { type: 'enqueue', value: 12 },
      { type: 'enqueue', value: 15 },
      { type: 'dequeue' },
      { type: 'enqueue', value: 16 },
      { type: 'enqueue', value: 17 }, // Kuyruk dolu!
      { type: 'peek' },
    ],
  },
  shifting: {
    id: 'shifting',
    label: 'PDF Slayt 13 Kaydırmalı Kuyruk',
    mode: 'shifting',
    maxSize: 6,
    ops: [
      { type: 'enqueue', value: 23 },
      { type: 'enqueue', value: 19 },
      { type: 'enqueue', value: 10 },
      { type: 'enqueue', value: 24 },
      { type: 'enqueue', value: 5 },
      { type: 'dequeue' },
      { type: 'enqueue', value: 77 },
    ],
  },
};

export function generateQueueSteps(ops, mode = 'circular', maxSize = 6) {
  const slots = Array(maxSize).fill(null);
  let front = 0;
  let rear = -1;
  let itemCount = 0;
  const steps = [];
  const log = [];

  steps.push({
    slots: [...slots],
    front,
    rear,
    itemCount,
    maxSize,
    mode,
    badge: `Boş Kuyruk • eleman = 0/${maxSize}`,
    action: 'init',
    highlightIndex: null,
    removedValue: null,
    status: 'neutral',
    message:
      mode === 'circular'
        ? `Çevrimsel kuyruk başlatıldı (MAX = ${maxSize}). ön = 0, arka = -1, eleman sayısı = 0.`
        : `Kaydırmalı kuyruk başlatıldı (MAX = ${maxSize}). Eleman eklendikçe sona yazılır, çıkarıldıkça diğerleri sola kayar.`,
    log: [],
  });

  for (const op of ops) {
    if (op.type === 'enqueue') {
      if (itemCount === maxSize) {
        log.push(`ekle(${op.value}) → HATA: Kuyruk Dolu!`);
        steps.push({
          slots: [...slots],
          front,
          rear,
          itemCount,
          maxSize,
          mode,
          badge: `ekle(${op.value}) • Kuyruk Dolu`,
          action: 'overflow',
          highlightIndex: null,
          removedValue: null,
          status: 'error',
          message: `isFull() doğru (${itemCount}/${maxSize}): Kuyruk dolu, ${op.value} eklenemez!`,
          log: [...log],
        });
      } else if (mode === 'circular') {
        let wrapped = false;
        if (rear === maxSize - 1) {
          rear = -1;
          wrapped = true;
        }
        rear += 1;
        slots[rear] = op.value;
        itemCount += 1;
        log.push(`insert(${op.value}) → K[${rear}] = ${op.value}${wrapped ? ' (başa sardı)' : ''}`);
        steps.push({
          slots: [...slots],
          front,
          rear,
          itemCount,
          maxSize,
          mode,
          badge: `insert(${op.value}) • ön=${front}, arka=${rear}`,
          action: 'enqueue',
          highlightIndex: rear,
          removedValue: null,
          status: 'enqueue',
          message: wrapped
            ? `arka dizi sonuna ulaştığı için başa (0) sardı! ${op.value} değeri K[0] konumuna eklendi.`
            : `arka bir artırıldı (${rear}) ve ${op.value} değeri K[${rear}] hücresine eklendi.`,
          log: [...log],
        });
      } else {
        // Kaydırmalı kuyruk
        rear = itemCount;
        slots[rear] = op.value;
        itemCount += 1;
        log.push(`ekle(${op.value}) → K[${rear}] = ${op.value}`);
        steps.push({
          slots: [...slots],
          front: 0,
          rear,
          itemCount,
          maxSize,
          mode,
          badge: `ekle(${op.value}) • son=${itemCount}`,
          action: 'enqueue',
          highlightIndex: rear,
          removedValue: null,
          status: 'enqueue',
          message: `${op.value} değeri kuyruğun sonuna (K[${rear}]) eklendi.`,
          log: [...log],
        });
      }
    } else if (op.type === 'dequeue') {
      if (itemCount === 0) {
        log.push('çıkar() → HATA: Kuyruk Boş!');
        steps.push({
          slots: [...slots],
          front,
          rear,
          itemCount,
          maxSize,
          mode,
          badge: 'çıkar() • Kuyruk Boş',
          action: 'underflow',
          highlightIndex: null,
          removedValue: null,
          status: 'error',
          message: 'isEmpty() doğru: Kuyruk boş olduğu için eleman çıkarılamaz!',
          log: [...log],
        });
      } else if (mode === 'circular') {
        const removedIdx = front;
        const removed = slots[front];
        slots[front] = null;
        front += 1;
        if (front === maxSize) front = 0;
        itemCount -= 1;
        log.push(`removeData() → ${removed} çıkarıldı (yeni ön = ${front})`);
        steps.push({
          slots: [...slots],
          front,
          rear,
          itemCount,
          maxSize,
          mode,
          badge: `removeData() → ${removed} • ön=${front}, arka=${rear}`,
          action: 'dequeue',
          highlightIndex: removedIdx,
          removedValue: removed,
          status: 'dequeue',
          message: `İlk giren eleman ${removed} (K[${removedIdx}]) kuyruktan çıkarıldı; ön işaretçisi ${front} konumuna ilerledi.`,
          log: [...log],
        });
      } else {
        const removed = slots[0];
        for (let i = 0; i < itemCount - 1; i++) {
          slots[i] = slots[i + 1];
        }
        slots[itemCount - 1] = null;
        itemCount -= 1;
        rear = itemCount - 1;
        log.push(`cikart() → ${removed} çıkarıldı, kalanlar sola kaydırıldı`);
        steps.push({
          slots: [...slots],
          front: 0,
          rear,
          itemCount,
          maxSize,
          mode,
          badge: `cikart() → ${removed} • son=${itemCount}`,
          action: 'dequeue',
          highlightIndex: 0,
          removedValue: removed,
          status: 'dequeue',
          message: `K[0] konumundaki ${removed} çıkarıldı ve kalan tüm elemanlar birer hücre sola kaydırıldı.`,
          log: [...log],
        });
      }
    } else if (op.type === 'peek') {
      if (itemCount === 0) {
        log.push('peek() → Kuyruk boş');
        steps.push({
          slots: [...slots],
          front,
          rear,
          itemCount,
          maxSize,
          mode,
          badge: 'peek() • Kuyruk Boş',
          action: 'peek',
          highlightIndex: null,
          removedValue: null,
          status: 'error',
          message: 'Kuyruk boş olduğu için öndeki eleman görüntülenemez.',
          log: [...log],
        });
      } else {
        const val = slots[front];
        log.push(`peek() → ${val} (K[${front}])`);
        steps.push({
          slots: [...slots],
          front,
          rear,
          itemCount,
          maxSize,
          mode,
          badge: `peek() → ${val}`,
          action: 'peek',
          highlightIndex: front,
          removedValue: null,
          status: 'peek',
          message: `peek(): Kuyruğun önündeki ilk eleman ${val} (K[${front}]) çıkarılmadan görüntülendi.`,
          log: [...log],
        });
      }
    }
  }

  return steps;
}

// ============================================================
// 3. HASHING TABLOSU (DOĞRUSAL İNCELEME / LINEAR PROBING)
// PDF 3 Slayt 15-25: SIZE = 20, hash(key) = key % 20
// ============================================================

export const HASH_TABLE_SIZE = 20;

export const DEFAULT_HASH_OPS = [
  { type: 'insert', key: 1, value: 20 },
  { type: 'insert', key: 2, value: 70 },
  { type: 'insert', key: 42, value: 80 }, // 42 % 20 = 2 (Çakışma! -> 3)
  { type: 'insert', key: 4, value: 25 },
  { type: 'insert', key: 12, value: 44 },
  { type: 'insert', key: 14, value: 32 },
  { type: 'insert', key: 17, value: 11 },
  { type: 'insert', key: 13, value: 78 },
  { type: 'insert', key: 37, value: 98 }, // 37 % 20 = 17 (Çakışma! -> 18)
  { type: 'search', key: 42 },
  { type: 'delete', key: 42 }, // Kukla öğe (-1) bırakır
  { type: 'search', key: 37 },
];

export function generateHashTableSteps(ops = DEFAULT_HASH_OPS, size = HASH_TABLE_SIZE) {
  // Her hücre: null | { key: number, value: number, dummy?: boolean }
  const table = Array(size).fill(null);
  const steps = [];

  const cloneTable = () => table.map((cell) => (cell ? { ...cell } : null));

  steps.push({
    table: cloneTable(),
    size,
    badge: `Hash Tablosu (Boyut = ${size})`,
    formula: `hashCode(anahtar) = anahtar % ${size}`,
    probed: [],
    collision: [],
    active: null,
    success: null,
    message: `20 hücrelik boş hash tablosu hazır. Çakışmalarda Doğrusal İnceleme (Linear Probing) kullanılır.`,
  });

  for (const op of ops) {
    const rawHash = ((op.key % size) + size) % size;

    if (op.type === 'insert') {
      let idx = rawHash;
      const probed = [];
      const collision = [];
      let placed = false;

      for (let count = 0; count < size; count++) {
        const cell = table[idx];
        if (cell === null || cell.dummy) {
          table[idx] = { key: op.key, value: op.value, dummy: false };
          steps.push({
            table: cloneTable(),
            size,
            badge: `Ekle (${op.key}, ${op.value}) → İndis ${idx}`,
            formula: `${op.key} % ${size} = ${rawHash}${
              idx !== rawHash ? `  →  Çakışma sonrası indis ${idx}` : ''
            }`,
            probed: [...probed],
            collision: [...collision],
            active: null,
            success: idx,
            message:
              idx === rawHash
                ? `(${op.key}, ${op.value}) doğrudan boş olan ${idx}. indise eklendi.`
                : `Doğrusal inceleme ile ilk boş hücre olan ${idx}. indise (${op.key}, ${op.value}) eklendi.`,
          });
          placed = true;
          break;
        } else {
          collision.push(idx);
          probed.push(idx);
          steps.push({
            table: cloneTable(),
            size,
            badge: `Çakışma! İndis ${idx} Dolu`,
            formula: `${op.key} % ${size} = ${rawHash}  |  İndis ${idx} dolu (anahtar=${cell.key})`,
            probed: [...probed],
            collision: [...collision],
            active: idx,
            success: null,
            message: `(${op.key}, ${op.value}) için indis ${idx} dolu (mevcut: ${cell.key}). Doğrusal inceleme bir sonraki hücreye (${
              (idx + 1) % size
            }) geçer.`,
          });
          idx = (idx + 1) % size;
        }
      }

      if (!placed) {
        steps.push({
          table: cloneTable(),
          size,
          badge: 'Tablo Dolu',
          formula: `${op.key} % ${size} = ${rawHash}`,
          probed: [...probed],
          collision: [...collision],
          active: null,
          success: null,
          message: `Hash tablosu tamamen dolu olduğundan (${op.key}, ${op.value}) eklenemedi.`,
        });
      }
    } else if (op.type === 'search') {
      let idx = rawHash;
      const probed = [];
      let found = false;

      for (let count = 0; count < size; count++) {
        const cell = table[idx];
        if (cell === null) {
          steps.push({
            table: cloneTable(),
            size,
            badge: `Ara(${op.key}) • Bulunamadı`,
            formula: `${op.key} % ${size} = ${rawHash}  |  İndis ${idx} boş`,
            probed: [...probed],
            collision: [],
            active: idx,
            success: null,
            message: `İndis ${idx} boş olduğundan anahtar ${op.key} tabloda bulunamadı.`,
          });
          found = true;
          break;
        }
        if (!cell.dummy && cell.key === op.key) {
          steps.push({
            table: cloneTable(),
            size,
            badge: `Ara(${op.key}) • Bulundu (İndis ${idx})`,
            formula: `${op.key} % ${size} = ${rawHash}  →  İndis ${idx}: (${cell.key}, ${cell.value})`,
            probed: [...probed],
            collision: [],
            active: null,
            success: idx,
            message: `Anahtar ${op.key} bulundu! İndis ${idx} konumundaki değer: ${cell.value}.`,
          });
          found = true;
          break;
        } else {
          probed.push(idx);
          steps.push({
            table: cloneTable(),
            size,
            badge: `Ara(${op.key}) • İnceleme İndis ${idx}`,
            formula: `${op.key} % ${size} = ${rawHash}  |  İndis ${idx} ≠ ${op.key}`,
            probed: [...probed],
            collision: [],
            active: idx,
            success: null,
            message: cell.dummy
              ? `İndis ${idx} silinmiş (kukla öğe). Arama bir sonraki hücreye (${(idx + 1) % size}) devam eder.`
              : `İndis ${idx} anahtarı (${cell.key}) ≠ ${op.key}. Doğrusal inceleme indis ${(idx + 1) % size}'e geçer.`,
          });
          idx = (idx + 1) % size;
        }
      }

      if (!found) {
        steps.push({
          table: cloneTable(),
          size,
          badge: `Ara(${op.key}) • Bulunamadı`,
          formula: `${op.key} % ${size} = ${rawHash}`,
          probed: [...probed],
          collision: [],
          active: null,
          success: null,
          message: `Tüm tablo tarandı, anahtar ${op.key} bulunamadı.`,
        });
      }
    } else if (op.type === 'delete') {
      let idx = rawHash;
      const probed = [];
      let done = false;

      for (let count = 0; count < size; count++) {
        const cell = table[idx];
        if (cell === null) {
          steps.push({
            table: cloneTable(),
            size,
            badge: `Sil(${op.key}) • Bulunamadı`,
            formula: `${op.key} % ${size} = ${rawHash}`,
            probed: [...probed],
            collision: [],
            active: idx,
            success: null,
            message: `İndis ${idx} boş: silinecek anahtar ${op.key} bulunamadı.`,
          });
          done = true;
          break;
        }
        if (!cell.dummy && cell.key === op.key) {
          const oldVal = cell.value;
          table[idx] = { key: -1, value: -1, dummy: true };
          steps.push({
            table: cloneTable(),
            size,
            badge: `Sil(${op.key}) • Kukla Öğe Yerleştirildi`,
            formula: `${op.key} % ${size} = ${rawHash}  →  İndis ${idx} = dummyItem (-1)`,
            probed: [...probed],
            collision: [],
            active: idx,
            success: null,
            message: `(${op.key}, ${oldVal}) silindi. Sonraki aramaların zincirinin bozulmaması için indis ${idx}'e kukla öğe (-1) konuldu.`,
          });
          done = true;
          break;
        } else {
          probed.push(idx);
          steps.push({
            table: cloneTable(),
            size,
            badge: `Sil(${op.key}) • İnceleme İndis ${idx}`,
            formula: `${op.key} % ${size} = ${rawHash}  |  İndis ${idx} ≠ ${op.key}`,
            probed: [...probed],
            collision: [],
            active: idx,
            success: null,
            message: `İndis ${idx} eşleşmedi, silinecek anahtar ${op.key} için sonraki hücreye (${(idx + 1) % size}) bakılır.`,
          });
          idx = (idx + 1) % size;
        }
      }

      if (!done) {
        steps.push({
          table: cloneTable(),
          size,
          badge: `Sil(${op.key}) • Bulunamadı`,
          formula: `${op.key} % ${size} = ${rawHash}`,
          probed: [...probed],
          collision: [],
          active: null,
          success: null,
          message: `Silinecek anahtar ${op.key} tabloda bulunamadı.`,
        });
      }
    }
  }

  return steps;
}

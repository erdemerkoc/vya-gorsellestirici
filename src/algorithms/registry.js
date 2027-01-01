/**
 * Tüm PDF konularının (5 ders sunumu, 12 etkileşimli örnek) merkezi kayıt defteri.
 */

export const CATEGORIES = [
  { id: 'sorting', label: 'Sıralama Algoritmaları', short: 'Sıralama' },
  { id: 'searching', label: 'Arama Algoritmaları', short: 'Arama' },
  { id: 'structures', label: 'Veri Yapıları (Ekleme / Çıkarma)', short: 'Veri Yapıları' },
  { id: 'trees', label: 'Ağaç Yapıları (BST & AVL)', short: 'Ağaçlar' },
];

export const ALGORITHMS = [
  // ---- SIRALAMA ----
  {
    id: 'shell',
    category: 'sorting',
    title: 'Kabuk Sıralaması (Shell Sort)',
    shortTitle: 'Shell Sort',
    pdfRef: 'PDF 5 • Slayt 2–9',
    complexity: 'Ortalama: aralık dizisine bağlı • Ek Bellek: O(1)',
    summary:
      'Geniş aralıklarla (h = 4, 2, 1) oluşturulan alt listelere eklemeli sıralama uygulayarak uzak elemanları hızla doğru bölgeye taşır.',
    pseudocode: `h değerleri: 4, 2, 1
for her h aralığı için:
  for i = h ... n-1:
    j = i
    while j >= h ve A[j - h] > A[j]:
      takas(A[j - h], A[j])
      j = j - h`,
  },
  {
    id: 'bubble',
    category: 'sorting',
    title: 'Kabarcık Sıralaması (Bubble Sort)',
    shortTitle: 'Bubble Sort',
    pdfRef: 'PDF 4 • Slayt 9–16',
    complexity: 'Zaman: O(n²) • Yerinde • Kararlı',
    summary:
      'Yan yana duran eleman çiftlerini karşılaştırır, sıralı değilse takas eder. Her turun sonunda en büyük eleman dizinin sonuna yerleşir.',
    pseudocode: `for i = 0 ... n-2:
  swapped = false
  for j = 0 ... n-2-i:
    if A[j] > A[j+1]:
      takas(A[j], A[j+1])
      swapped = true
  if not swapped: break`,
  },
  {
    id: 'insertion',
    category: 'sorting',
    title: 'Ekleme Sıralaması (Insertion Sort)',
    shortTitle: 'Insertion Sort',
    pdfRef: 'PDF 4 • Slayt 17–22',
    complexity: 'Zaman: O(n²) (En iyi O(n)) • Yerinde • Kararlı',
    summary:
      'Solda daima sıralı bir alt liste tutar. Sıradaki elemanı alıp solundaki büyük elemanları kaydırarak uygun konuma yerleştirir.',
    pseudocode: `for i = 1 ... n-1:
  eklenen = A[i]
  j = i
  while j > 0 ve A[j-1] > eklenen:
    A[j] = A[j-1]
    j = j - 1
  A[j] = eklenen`,
  },
  {
    id: 'selection',
    category: 'sorting',
    title: 'Seçim Sıralaması (Selection Sort)',
    shortTitle: 'Selection Sort',
    pdfRef: 'PDF 5 • Slayt 16–21',
    complexity: 'Zaman: O(n²) • Yerinde • Kararsız',
    summary:
      'Sıralanmamış kısımdaki en küçük (min) elemanı doğrusal taramayla bulur ve o turun başındaki elemanla takas eder.',
    pseudocode: `for i = 0 ... n-2:
  min = i
  for j = i+1 ... n-1:
    if A[j] < A[min]:
      min = j
  if min != i:
    takas(A[i], A[min])`,
  },
  {
    id: 'merge',
    category: 'sorting',
    title: 'Birleştirme Sıralaması (Merge Sort)',
    shortTitle: 'Merge Sort',
    pdfRef: 'PDF 4 • Slayt 23–28',
    complexity: 'Zaman: O(n log n) • Ek Bellek: O(n) • Kararlı',
    summary:
      'Böl ve Yönet yaklaşımıyla diziyi tek elemanlı parçalara bölüp ardından küçükten büyüğe karşılaştırarak yeniden birleştirir.',
    pseudocode: `procedure mergeSort(A):
  if n == 1: return A
  sol = mergeSort(A[0 .. n/2])
  sag = mergeSort(A[n/2+1 .. n])
  return merge(sol, sag)`,
  },
  {
    id: 'quick',
    category: 'sorting',
    title: 'Hızlı Sıralama (Quick Sort)',
    shortTitle: 'Quick Sort',
    pdfRef: 'PDF 5 • Slayt 10–15',
    complexity: 'Ortalama: O(n log n) • En Kötü: O(n²) • Yerinde',
    summary:
      'En sağdaki elemanı pivot seçer; sol ve sağ işaretçilerle pivottan küçükleri sola, büyükleri sağa ayırıp alt dizileri özyinelemeli sıralar.',
    pseudocode: `procedure quickSort(sol, sag):
  if sag - sol <= 0: return
  pivot = A[sag]
  p = partition(sol, sag, pivot)
  quickSort(sol, p - 1)
  quickSort(p + 1, sag)`,
  },

  // ---- ARAMA ----
  {
    id: 'linear',
    category: 'searching',
    title: 'Doğrusal Arama (Linear Search)',
    shortTitle: 'Doğrusal Arama',
    pdfRef: 'PDF 3 • Slayt 2–3',
    complexity: 'Zaman: O(n) • Sıralı dizi gerekmez',
    summary:
      'Dizinin ilk elemanından başlayarak aranan değer bulunana veya dizi bitene kadar her öğeyi sırayla kontrol eder.',
    pseudocode: `for i = 0 ... n-1:
  if D[i] == aranan:
    return i   // Bulundu
return -1      // Bulunamadı`,
  },
  {
    id: 'binary',
    category: 'searching',
    title: 'İkili Arama (Binary Search)',
    shortTitle: 'İkili Arama',
    pdfRef: 'PDF 3 • Slayt 4–8',
    complexity: 'Zaman: O(log n) • Sıralı dizi zorunlu',
    summary:
      'Sıralı dizide ortadaki elemanı kontrol eder; hedef küçükse sol yarıda, büyükse sağ yarıda arayarak her adımda alanı yarıya indirir.',
    pseudocode: `alt = 0, ust = n - 1
while alt <= ust:
  orta = alt + (ust - alt) / 2
  if D[orta] == aranan: return orta
  if D[orta] < aranan: alt = orta + 1
  else: ust = orta - 1`,
  },
  {
    id: 'interpolation',
    category: 'searching',
    title: 'Enterpolasyon Arama',
    shortTitle: 'Enterpolasyon Arama',
    pdfRef: 'PDF 3 • Slayt 9–14',
    complexity: 'Ortalama: O(log log n) • Eşit dağılımlı sıralı dizi',
    summary:
      'Aranan değerin sayısal büyüklüğüne göre dizideki tahmini konumunu doğrusal orantı formülüyle hesaplar.',
    pseudocode: `orta = alt + ((ust - alt) / (L[ust] - L[alt])) * (a - L[alt])
if L[orta] == a: return orta
if L[orta] < a: alt = orta + 1
else: ust = orta - 1`,
  },

  // ---- VERİ YAPILARI (EKLEME / ÇIKARMA) ----
  {
    id: 'stack',
    category: 'structures',
    title: 'Yığın (Stack) — İtme / Çekme',
    shortTitle: 'Yığın (Stack)',
    pdfRef: 'PDF 1 • Slayt 2–16',
    complexity: 'push / pop / peek: O(1) • LIFO',
    summary:
      'Son Giren İlk Çıkar (LIFO) prensibiyle çalışır. Tüm ekleme (push) ve çıkarma (pop) işlemleri yalnızca tepe (top) konumundan yapılır.',
    pseudocode: `void push(data):
  if !isFull():
    top = top + 1
    stack[top] = data

int pop():
  if !isEmpty():
    data = stack[top]
    top = top - 1
    return data`,
  },
  {
    id: 'queue',
    category: 'structures',
    title: 'Kuyruk (Queue) — Ekleme / Çıkarma',
    shortTitle: 'Kuyruk (Queue)',
    pdfRef: 'PDF 2 • Slayt 2–17',
    complexity: 'Çevrimsel: O(1) • Kaydırmalı çıkarma: O(n) • FIFO',
    summary:
      'İlk Giren İlk Çıkar (FIFO) prensibiyle çalışır. Elemanlar arka (rear) uçtan eklenir, ön (front) uçtan çıkarılır.',
    pseudocode: `void insert(data):
  if !isFull():
    if rear == MAX - 1: rear = -1
    intArray[++rear] = data
    itemCount++

int removeData():
  data = intArray[front++]
  if front == MAX: front = 0
  itemCount--
  return data`,
  },
  {
    id: 'hashtable',
    category: 'structures',
    title: 'Hashing Tablosu (Doğrusal İnceleme)',
    shortTitle: 'Hash Tablosu',
    pdfRef: 'PDF 3 • Slayt 15–25',
    complexity: 'Ortalama: O(1) • Çakışma Çözümü: Doğrusal İnceleme',
    summary:
      'Anahtarları mod operatörü (key % 20) ile dizi indisine dönüştürür. Çakışmada boş hücre arar; silmede kukla öğe (-1) bırakır.',
    pseudocode: `int hashCode(key): return key % SIZE

void insert(key, data):
  idx = hashCode(key)
  while table[idx] != NULL && table[idx].key != -1:
    idx = (idx + 1) % SIZE
  table[idx] = { key, data }`,
  },

  // ---- AĞAÇ YAPILARI ----
  {
    id: 'bst',
    category: 'trees',
    title: 'BST: Anahtar Ekleme & Silme',
    shortTitle: 'BST (Ekleme / Silme)',
    pdfRef: 'Ağaç PDF • Slayt 23–25',
    complexity: 'Ortalama: O(log n) • 3 Silme Durumu (Yaprak / 1 Çocuk / 2 Çocuk)',
    summary:
      'İkili arama ağacına anahtar ekleme ile yaprak, tek çocuklu ve iki çocuklu düğüm silme işlemlerini aynı ağaç üzerinde animasyonlu oklar ve kayan düğümlerle gösterir.',
    pseudocode: `BST_Ekle(node, x):
  if node == null: return YeniDugum(x)
  if x < node.val: node.left = BST_Ekle(node.left, x)
  else if x > node.val: node.right = BST_Ekle(node.right, x)

BST_Sil(node, x):
  1) Yaprak ise: doğrudan sil
  2) Tek çocuklu ise: atanın bağlantısını çocuğa aktar
  3) İki çocuklu ise: sağ alt ağaçtaki en küçük değeri yerine taşı`,
  },
  {
    id: 'avl',
    category: 'trees',
    title: 'AVL: Tek Sefer & İki Sefer Döndürme',
    shortTitle: 'AVL Döndürmeleri',
    pdfRef: 'Ağaç PDF • Slayt 38–49',
    complexity: 'BF = h(sağ) − h(sol) ∈ {-1, 0, +1} • O(log n)',
    summary:
      'Tek sefer sağa/sola döndürme (SRR, SLR) ve iki sefer döndürme (Sol-Sağ LR, Sağ-Sol RL) işlemlerini aynı ağaç içinde dönen düğümler ve akan oklarla canlı canlandırır.',
    pseudocode: `BF(node) = Height(node.right) - Height(node.left)

• Tek Sefer Sağa (SRR — Sol-Sol / LL):
  BF < -1 ve BF(sol) <= 0 → sağa döndür

• Tek Sefer Sola (SLR — Sağ-Sağ / RR):
  BF > +1 ve BF(sağ) >= 0 → sola döndür

• İki Sefer Döndürme (LR / RL):
  Sol-Sağ (LR): önce sol çocukta SLR, sonra SRR
  Sağ-Sol (RL): önce sağ çocukta SRR, sonra SLR`,
  },
];

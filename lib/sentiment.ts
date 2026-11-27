export type SentimenResult = {
  label: 'POSITIF' | 'NETRAL' | 'NEGATIF';
  skor: number; // Probabilitas / confidence (0 - 1)
};

interface TrainingDoc {
  text: string;
  label: 'POSITIF' | 'NETRAL' | 'NEGATIF';
}

// Dataset latih bahasa Indonesia
const trainingData: TrainingDoc[] = [
  // NEGATIF
  { text: 'kecewa berat pesanan lama sekali tidak sesuai janji', label: 'NEGATIF' },
  { text: 'kualitas produk buruk rusak basi kemasan penyok', label: 'NEGATIF' },
  { text: 'pelayanan staf kasar judes tidak ramah lambat merespon', label: 'NEGATIF' },
  { text: 'hasil cetak buram warna luntur salah ukuran rugi', label: 'NEGATIF' },
  { text: 'barang kurang tidak lengkap salah kirim komplain diabaikan', label: 'NEGATIF' },
  { text: 'sound system mati acara berantakan teknis buruk mengecewakan', label: 'NEGATIF' },
  { text: 'antrean panjang kasir lambat sistem error bikin emosi', label: 'NEGATIF' },
  { text: 'harga mahal tapi kualitas mengecewakan tidak worth it', label: 'NEGATIF' },

  // NETRAL
  { text: 'tolong cek status pesanan saya nomor sekian', label: 'NETRAL' },
  { text: 'apakah cabang blitar buka hari minggu besok', label: 'NETRAL' },
  { text: 'minta informasi daftar harga paket terbaru dan jadwal', label: 'NETRAL' },
  { text: 'saya ingin mengubah jadwal pengambilan barang ke sore hari', label: 'NETRAL' },
  { text: 'standar saja sesuai pesanan tidak ada kendala berarti', label: 'NETRAL' },
  { text: 'mohon konfirmasi pembayaran invoice sudah saya transfer', label: 'NETRAL' },

  // POSITIF
  { text: 'pelayanan sangat ramah cepat memuaskan terima kasih banyak', label: 'POSITIF' },
  { text: 'produk enak segar kemasan rapi pengiriman tepat waktu', label: 'POSITIF' },
  { text: 'hasil cetakan tajam bagus warna akurat pengerjaan kilat', label: 'POSITIF' },
  { text: 'tim produksi profesional acara berjalan lancar sukses mantap', label: 'POSITIF' },
  { text: 'admin responsif solusi cepat masalah langsung beres terbaik', label: 'POSITIF' },
  { text: 'sangat puas belanja di sini bakal langganan terus', label: 'POSITIF' },
];

const stopwords = new Set([
  'yang', 'di', 'ke', 'dari', 'dan', 'atau', 'ini', 'itu', 'saya', 'aku',
  'nya', 'untuk', 'pada', 'dengan', 'adalah', 'ada', 'sudah', 'akan',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stopwords.has(word));
}

export function analyzeSentimentNaiveBayes(text: string): SentimenResult {
  const classes: Array<'POSITIF' | 'NETRAL' | 'NEGATIF'> = ['POSITIF', 'NETRAL', 'NEGATIF'];
  const docCount: Record<string, number> = { POSITIF: 0, NETRAL: 0, NEGATIF: 0 };
  const wordCounts: Record<string, Record<string, number>> = {
    POSITIF: {},
    NETRAL: {},
    NEGATIF: {},
  };
  const totalWordsInClass: Record<string, number> = { POSITIF: 0, NETRAL: 0, NEGATIF: 0 };
  const vocabulary = new Set<string>();

  // 1. Fase Training: Hitung frekuensi kata per kelas
  for (const doc of trainingData) {
    docCount[doc.label]++;
    const tokens = tokenize(doc.text);
    for (const token of tokens) {
      vocabulary.add(token);
      wordCounts[doc.label][token] = (wordCounts[doc.label][token] || 0) + 1;
      totalWordsInClass[doc.label]++;
    }
  }

  const totalDocs = trainingData.length;
  const vocabSize = vocabulary.size;
  const inputTokens = tokenize(text);

  if (inputTokens.length === 0) {
    return { label: 'NETRAL', skor: 0.5 };
  }

  // 2. Fase Prediksi: Log-Probability + Laplace Smoothing
  const logProbs: Record<string, number> = {};
  for (const cls of classes) {
    let logProb = Math.log(docCount[cls] / totalDocs);
    for (const token of inputTokens) {
      const count = wordCounts[cls][token] || 0;
      const probWordGivenClass = (count + 1) / (totalWordsInClass[cls] + vocabSize);
      logProb += Math.log(probWordGivenClass);
    }
    logProbs[cls] = logProb;
  }

  // 3. Normalisasi Softmax untuk mendapatkan confidence score (0 - 1)
  const maxLog = Math.max(...Object.values(logProbs));
  let sumExp = 0;
  const exps: Record<string, number> = {};
  for (const cls of classes) {
    exps[cls] = Math.exp(logProbs[cls] - maxLog);
    sumExp += exps[cls];
  }

  let bestLabel: 'POSITIF' | 'NETRAL' | 'NEGATIF' = 'NETRAL';
  let bestScore = 0;

  for (const cls of classes) {
    const prob = exps[cls] / sumExp;
    if (prob > bestScore) {
      bestScore = prob;
      bestLabel = cls;
    }
  }

  return {
    label: bestLabel,
    skor: Number(bestScore.toFixed(4)),
  };
}
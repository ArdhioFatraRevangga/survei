'use client';

import { useState } from 'react';

interface Cabang {
  id: string;
  kodeCabang: string;
  namaCabang: string;
  alamat: string | null;
}

export default function PublicBranchForm({ cabang }: { cabang: Cabang }) {
  const [activeTab, setActiveTab] = useState<'SURVEI' | 'KOMPLAIN'>('SURVEI');
  const [namaPelanggan, setNamaPelanggan] = useState('');
  const [noHp, setNoHp] = useState('');
  const [loading, setLoading] = useState(false);

  // State Survei
  const [skorPelayanan, setSkorPelayanan] = useState(5);
  const [skorKecepatan, setSkorKecepatan] = useState(5);
  const [skorSolusi, setSkorSolusi] = useState(5);
  const [skorKeseluruhan, setSkorKeseluruhan] = useState(5);
  const [ulasan, setUlasan] = useState('');

  // State Komplain
  const [kategori, setKategori] = useState('Produk & Kualitas');
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');

  // State Konfirmasi Terkirim
  const [submittedInfo, setSubmittedInfo] = useState<{
    type: 'SURVEI' | 'KOMPLAIN';
    nomorTiket?: string;
    sentimen?: string;
  } | null>(null);

  const handleSubmitSurvei = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/survei', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cabangId: cabang.id,
          namaPelanggan,
          noHp,
          skorPelayanan,
          skorKecepatan,
          skorSolusi,
          skorKeseluruhan,
          ulasan,
        }),
      });
      if (res.ok) {
        setSubmittedInfo({ type: 'SURVEI' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitKomplain = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/komplain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cabangId: cabang.id,
          namaPelanggan,
          noHp,
          kategori,
          judul,
          deskripsi,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSubmittedInfo({
          type: 'KOMPLAIN',
          nomorTiket: data.nomorTiket,
          sentimen: data.sentimen,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSubmittedInfo(null);
    setJudul('');
    setDeskripsi('');
    setUlasan('');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 text-slate-800">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-md overflow-hidden border border-slate-200">
        {/* Header Cabang */}
        <div className="bg-slate-900 text-white p-6">
          <span className="text-xs font-mono bg-blue-600 px-2.5 py-0.5 rounded-full">
            {cabang.kodeCabang}
          </span>
          <h1 className="text-xl font-bold mt-2">{cabang.namaCabang}</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Layanan Survei Kepuasan & Penanganan Komplain Pelanggan
          </p>
        </div>

        {submittedInfo ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-xl font-bold">
              ✓
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              {submittedInfo.type === 'SURVEI'
                ? 'Terima Kasih atas Penilaian Anda!'
                : 'Laporan Komplain Berhasil Terkirim'}
            </h2>
            <p className="text-sm text-slate-600">
              {submittedInfo.type === 'SURVEI'
                ? `Masukan Anda sangat berarti untuk meningkatkan kualitas layanan ${cabang.namaCabang}.`
                : `Tiket Anda (${submittedInfo.nomorTiket}) telah diteruskan ke Admin ${cabang.namaCabang}. Tim kami akan segera menghubungi nomor WhatsApp Anda (${noHp}).`}
            </p>
            <button
              onClick={resetForm}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
            >
              Isi Masukan Lainnya
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {/* Pilihan Mode: Survei vs Komplain */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab('SURVEI')}
                className={`py-2 text-sm font-semibold rounded-lg transition ${
                  activeTab === 'SURVEI'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Survei Kepuasan
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('KOMPLAIN')}
                className={`py-2 text-sm font-semibold rounded-lg transition ${
                  activeTab === 'KOMPLAIN'
                    ? 'bg-white text-red-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Lapor Komplain
              </button>
            </div>

            {/* Identitas Pelanggan (Wajib untuk tindak lanjut WA) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Nama Anda *</label>
                <input
                  type="text"
                  required
                  value={namaPelanggan}
                  onChange={(e) => setNamaPelanggan(e.target.value)}
                  placeholder="Contoh: Budi"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  No. HP / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value)}
                  placeholder="08123456789"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>

            {activeTab === 'SURVEI' ? (
              <form onSubmit={handleSubmitSurvei} className="space-y-3 text-sm">
                {[
                  { label: 'Keramahan Pelayanan', val: skorPelayanan, set: setSkorPelayanan },
                  { label: 'Kecepatan Layanan', val: skorKecepatan, set: setSkorKecepatan },
                  { label: 'Kualitas Produk / Solusi', val: skorSolusi, set: setSkorSolusi },
                  { label: 'Kepuasan Keseluruhan', val: skorKeseluruhan, set: setSkorKeseluruhan },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex justify-between items-center py-1.5 border-b border-slate-100"
                  >
                    <span className="font-medium text-slate-700">{item.label}</span>
                    <select
                      value={item.val}
                      onChange={(e) => item.set(Number(e.target.value))}
                      className="border border-slate-300 rounded-lg px-3 py-1.5 bg-white"
                    >
                      <option value={5}>5 - Sangat Puas</option>
                      <option value={4}>4 - Puas</option>
                      <option value={3}>3 - Cukup</option>
                      <option value={2}>2 - Kurang Puas</option>
                      <option value={1}>1 - Tidak Puas</option>
                    </select>
                  </div>
                ))}

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Saran / Ulasan (Opsional)
                  </label>
                  <textarea
                    rows={3}
                    value={ulasan}
                    onChange={(e) => setUlasan(e.target.value)}
                    placeholder="Tuliskan pengalaman Anda di cabang ini..."
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !namaPelanggan || !noHp}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
                >
                  {loading ? 'Mengirim Survei...' : 'Kirim Survei Kepuasan'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmitKomplain} className="space-y-3 text-sm">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Kategori Keluhan</label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                  >
                    <option>Produk & Kualitas</option>
                    <option>Pelayanan Staf</option>
                    <option>Keterlambatan & Pengiriman</option>
                    <option>Hasil Produksi / Merchandise</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Judul Keluhan *</label>
                  <input
                    type="text"
                    required
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    placeholder="Ringkasan keluhan Anda"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Detail Keluhan *</label>
                  <textarea
                    rows={3}
                    required
                    value={deskripsi}
                    onChange={(e) => setDeskripsi(e.target.value)}
                    placeholder="Jelaskan kronologi kejadian agar admin dapat segera menghubungi Anda..."
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !namaPelanggan || !noHp}
                  className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
                >
                  {loading ? 'Mengirim Komplain...' : 'Kirim Laporan Komplain'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
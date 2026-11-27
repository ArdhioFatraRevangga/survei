'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LogoutButton from './LogoutButton';

interface Cabang {
  id: string;
  kodeCabang: string;
  namaCabang: string;
}

interface KomplainItem {
  id: string;
  nomorTiket: string;
  judul: string;
  deskripsi: string;
  kategori: string;
  status: string;
  prioritas: string;
  sentimen: string | null;
  skorSentimen: number | null;
  catatanPenyelesaian: string | null;
  createdAt: string;
  cabangId: string;
  cabang: Cabang;
  survei: { id: string; skorKeseluruhan: number } | null;
}

export default function PelangganDashboard({
  userNama,
  cabangList,
  komplainList,
}: {
  userNama: string;
  cabangList: Cabang[];
  komplainList: KomplainItem[];
}) {
  const router = useRouter();
  const [cabangId, setCabangId] = useState(cabangList[0]?.id || '');
  const [kategori, setKategori] = useState('Produk & Kualitas');
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [loading, setLoading] = useState(false);

  // State modal survei kepuasan (Skala Likert 1-5)
  const [surveyTarget, setSurveyTarget] = useState<KomplainItem | null>(null);
  const [skorPelayanan, setSkorPelayanan] = useState(5);
  const [skorKecepatan, setSkorKecepatan] = useState(5);
  const [skorSolusi, setSkorSolusi] = useState(5);
  const [skorKeseluruhan, setSkorKeseluruhan] = useState(5);
  const [ulasan, setUlasan] = useState('');

  const handleSubmitKomplain = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/komplain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cabangId, judul, kategori, deskripsi }),
      });
      if (res.ok) {
        setJudul('');
        setDeskripsi('');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitSurvei = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!surveyTarget) return;
    setLoading(true);
    try {
      const res = await fetch('/api/survei', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cabangId: surveyTarget.cabangId,
          komplainId: surveyTarget.id,
          skorPelayanan,
          skorKecepatan,
          skorSolusi,
          skorKeseluruhan,
          ulasan,
        }),
      });
      if (res.ok) {
        setSurveyTarget(null);
        setUlasan('');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Portal Pelanggan</h1>
          <p className="text-xs text-slate-500">Halo, {userNama}</p>
        </div>
        <LogoutButton />
      </header>

      <main className="max-w-5xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Form Buat Komplain */}
        <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm h-fit">
          <h2 className="font-semibold text-base mb-4">Kirim Komplain Baru</h2>
          <form onSubmit={handleSubmitKomplain} className="space-y-3 text-sm">
            <div>
              <label className="block font-medium mb-1">Cabang Tujuan</label>
              <select
                value={cabangId}
                onChange={(e) => setCabangId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              >
                {cabangList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.namaCabang} ({c.kodeCabang})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1">Kategori</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              >
                <option>Produk & Kualitas</option>
                <option>Pelayanan Staf</option>
                <option>Keterlambatan & Pengiriman</option>
                <option>Hasil Cetak / Produksi</option>
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1">Judul Keluhan/kepuasan</label>
              <input
                type="text"
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Pesanan terlambat dan kemasan penyok"
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Detail Keluhan/kepuasan</label>
              <textarea
                rows={4}
                required
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Jelaskan kronologi keluhan Anda..."
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
            >
              {loading ? 'Mengirim...' : 'Kirim Tiket Komplain'}
            </button>
          </form>
        </section>

        {/* Riwayat Tiket & Survei */}
        <section className="md:col-span-2 space-y-4">
          <h2 className="font-semibold text-base">Riwayat Tiket Komplain Anda</h2>
          {komplainList.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
              Belum ada tiket komplain yang dikirim.
            </div>
          ) : (
            komplainList.map((item) => (
              <div
                key={item.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2"
              >
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <span className="text-xs font-mono font-semibold text-blue-600">
                      {item.nomorTiket}
                    </span>
                    <span className="mx-2 text-slate-300">•</span>
                    <span className="text-xs text-slate-500">{item.cabang.namaCabang}</span>
                    <h3 className="font-semibold text-slate-900 mt-0.5">{item.judul}</h3>
                  </div>

                  <div className="flex gap-1.5 text-xs">
                    <span className="px-2.5 py-1 rounded-full font-medium bg-slate-100 text-slate-700">
                      {item.status}
                    </span>
                    {item.sentimen && (
                      <span
                        className={`px-2.5 py-1 rounded-full font-medium ${
                          item.sentimen === 'NEGATIF'
                            ? 'bg-red-100 text-red-700'
                            : item.sentimen === 'POSITIF'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        Sentimen: {item.sentimen}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-600">{item.deskripsi}</p>

                {item.catatanPenyelesaian && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900">
                    <strong>Solusi Petugas:</strong> {item.catatanPenyelesaian}
                  </div>
                )}

                {item.status === 'SELESAI' && !item.survei && (
                  <div className="pt-2">
                    <button
                      onClick={() => setSurveyTarget(item)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg"
                    >
                      Isi Survei Kepuasan Penanganan
                    </button>
                  </div>
                )}

                {item.survei && (
                  <p className="text-xs text-indigo-600 font-medium pt-1">
                    ✓ Survei Kepuasan Terkirim (Skor Keseluruhan: {item.survei.skorKeseluruhan}/5)
                  </p>
                )}
              </div>
            ))
          )}
        </section>
      </main>

      {/* Modal Survei Kepuasan */}
      {surveyTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-lg">Survei Kepuasan ({surveyTarget.nomorTiket})</h3>
            <p className="text-xs text-slate-500">
              Beri penilaian 1 (Sangat Tidak Puas) hingga 5 (Sangat Puas) atas penanganan keluhan Anda.
            </p>
            <form onSubmit={handleSubmitSurvei} className="space-y-3 text-sm">
              {[
                { label: 'Keramahan Pelayanan', val: skorPelayanan, set: setSkorPelayanan },
                { label: 'Kecepatan Respon', val: skorKecepatan, set: setSkorKecepatan },
                { label: 'Ketepatan Solusi', val: skorSolusi, set: setSkorSolusi },
                { label: 'Kepuasan Keseluruhan', val: skorKeseluruhan, set: setSkorKeseluruhan },
              ].map((field) => (
                <div key={field.label} className="flex justify-between items-center">
                  <span>{field.label}</span>
                  <select
                    value={field.val}
                    onChange={(e) => field.set(Number(e.target.value))}
                    className="border border-slate-300 rounded px-2.5 py-1"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Bintang
                      </option>
                    ))}
                  </select>
                </div>
              ))}

              <div>
                <label className="block font-medium mb-1">Saran / Ulasan Tambahan</label>
                <textarea
                  rows={2}
                  value={ulasan}
                  onChange={(e) => setUlasan(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSurveyTarget(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium"
                >
                  Kirim Survei
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
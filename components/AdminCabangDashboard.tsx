'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LogoutButton from './LogoutButton';

interface KomplainCabang {
  id: string;
  nomorTiket: string;
  namaPelanggan: string;
  noHp: string;
  judul: string;
  deskripsi: string;
  kategori: string;
  status: string;
  prioritas: string;
  sentimen: string | null;
  skorSentimen: number | null;
  isEscalated: boolean;
  catatanEskalasi: string | null;
  catatanPenyelesaian: string | null;
  batasWaktuRespon: string;
  createdAt: string;
  penangan: { nama: string } | null;
}

interface SurveiCabang {
  id: string;
  namaPelanggan: string;
  noHp: string;
  skorPelayanan: number;
  skorKecepatan: number;
  skorSolusi: number;
  skorKeseluruhan: number;
  ulasan: string | null;
  createdAt: string;
}

function buildWhatsAppLink(noHp: string, message: string) {
  let digits = noHp.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (!digits.startsWith('62')) {
    digits = '62' + digits;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export default function AdminCabangDashboard({
  userNama,
  namaCabang,
  kodeCabang,
  komplainList,
  surveiList,
  avgSkor,
}: {
  userNama: string;
  namaCabang: string;
  kodeCabang: string;
  komplainList: KomplainCabang[];
  surveiList: SurveiCabang[];
  avgSkor: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'KOMPLAIN' | 'SURVEI'>('KOMPLAIN');
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [solusiText, setSolusiText] = useState('');
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const eskalasiCount = komplainList.filter((k) => k.status === 'ESKALASI').length;
  const negatifCount = komplainList.filter((k) => k.sentimen === 'NEGATIF').length;

  const updateTicket = async (id: string, payload: Record<string, unknown>) => {
    setLoadingId(id);
    try {
      await fetch(`/api/komplain/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      setResolvingId(null);
      setSolusiText('');
      router.refresh();
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap justify-between items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-slate-900">
              Admin Cabang — {namaCabang}
            </h1>
            <span className="text-xs font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
              {kodeCabang}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Petugas: {userNama} • Isolasi Data Cabang Aktif
          </p>
        </div>
        <LogoutButton />
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Ringkasan KPI Cabang */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500">Total Tiket Komplain</p>
            <p className="text-2xl font-bold mt-1">{komplainList.length}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-red-200 shadow-sm">
            <p className="text-xs text-red-600 font-medium">Tiket Eskalasi (SLA)</p>
            <p className="text-2xl font-bold text-red-600 mt-1">{eskalasiCount}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500">Sentimen Negatif</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{negatifCount}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500">Skor Kepuasan ({surveiList.length} Survei)</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{avgSkor} / 5.0</p>
          </div>
        </div>

        {/* Navigasi Tab */}
        <div className="flex gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('KOMPLAIN')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
              activeTab === 'KOMPLAIN'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Tiket Komplain ({komplainList.length})
          </button>
          <button
            onClick={() => setActiveTab('SURVEI')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
              activeTab === 'SURVEI'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Hasil Survei Kepuasan ({surveiList.length})
          </button>
        </div>

        {activeTab === 'KOMPLAIN' ? (
          <div className="space-y-4">
            {komplainList.length === 0 ? (
              <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
                Belum ada laporan komplain masuk untuk cabang {namaCabang}.
              </div>
            ) : (
              komplainList.map((tiket) => {
                const waText = `Halo Kak ${tiket.namaPelanggan}, kami dari Admin ${namaCabang} menindaklanjuti laporan komplain Anda dengan nomor tiket ${tiket.nomorTiket} terkait "${tiket.judul}".`;

                return (
                  <div
                    key={tiket.id}
                    className={`bg-white p-5 rounded-xl border shadow-sm space-y-3 ${
                      tiket.status === 'ESKALASI'
                        ? 'border-red-400 bg-red-50/30'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-blue-600">
                            {tiket.nomorTiket}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                            {tiket.kategori}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                            Prioritas: {tiket.prioritas}
                          </span>
                          {tiket.sentimen && (
                            <span
                              className={`px-2 py-0.5 rounded font-medium ${
                                tiket.sentimen === 'NEGATIF'
                                  ? 'bg-red-100 text-red-700'
                                  : tiket.sentimen === 'POSITIF'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              Naive Bayes: {tiket.sentimen} (
                              {Math.round((tiket.skorSentimen || 0) * 100)}%)
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-slate-900 mt-1.5">{tiket.judul}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Pelanggan: <strong>{tiket.namaPelanggan}</strong> ({tiket.noHp}) • Batas
                          SLA: {new Date(tiket.batasWaktuRespon).toLocaleString('id-ID')}
                        </p>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          tiket.status === 'SELESAI'
                            ? 'bg-emerald-100 text-emerald-800'
                            : tiket.status === 'ESKALASI'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {tiket.status}
                      </span>
                    </div>

                    <p className="text-sm text-slate-700">{tiket.deskripsi}</p>

                    {tiket.catatanEskalasi && (
                      <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                        {tiket.catatanEskalasi}
                      </div>
                    )}

                    {tiket.catatanPenyelesaian && (
                      <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                        <strong>Catatan Penyelesaian:</strong> {tiket.catatanPenyelesaian}
                      </div>
                    )}

                    {/* Tombol Aksi Admin Cabang */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <a
                        href={buildWhatsAppLink(tiket.noHp, waText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg"
                      >
                        Hubungi WhatsApp
                      </a>

                      {tiket.status === 'BARU' && (
                        <button
                          disabled={loadingId === tiket.id}
                          onClick={() => updateTicket(tiket.id, { status: 'DIPROSES' })}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-medium rounded-lg"
                        >
                          Proses Tiket
                        </button>
                      )}

                      {tiket.status !== 'SELESAI' && (
                        <button
                          onClick={() => setResolvingId(tiket.id)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg"
                        >
                          Selesaikan Tiket
                        </button>
                      )}

                      {tiket.status !== 'SELESAI' && !tiket.isEscalated && (
                        <button
                          disabled={loadingId === tiket.id}
                          onClick={() =>
                            updateTicket(tiket.id, { action: 'SIMULATE_ESCALATION' })
                          }
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg ml-auto"
                        >
                          Simulasi Lewat SLA (Auto-Eskalasi)
                        </button>
                      )}
                    </div>

                    {resolvingId === tiket.id && (
                      <div className="pt-2 space-y-2">
                        <textarea
                          rows={2}
                          value={solusiText}
                          onChange={(e) => setSolusiText(e.target.value)}
                          placeholder="Tuliskan tindakan penyelesaian setelah menghubungi pelanggan..."
                          className="w-full border border-slate-300 rounded-lg p-2 text-sm"
                        />
                        <div className="flex gap-2">
                          <button
                            disabled={loadingId === tiket.id}
                            onClick={() =>
                              updateTicket(tiket.id, {
                                status: 'SELESAI',
                                catatanPenyelesaian:
                                  solusiText || 'Telah ditindaklanjuti dan dikonfirmasi ke pelanggan.',
                              })
                            }
                            className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg"
                          >
                            Simpan & Tandai Selesai
                          </button>
                          <button
                            onClick={() => setResolvingId(null)}
                            className="px-3 py-1.5 text-xs text-slate-600"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        ) : (
          /* Tab Daftar Survei Cabang */
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            {surveiList.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Belum ada data survei kepuasan untuk cabang {namaCabang}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Pelanggan</th>
                      <th className="px-4 py-3">Pelayanan</th>
                      <th className="px-4 py-3">Kecepatan</th>
                      <th className="px-4 py-3">Solusi</th>
                      <th className="px-4 py-3">Keseluruhan</th>
                      <th className="px-4 py-3">Ulasan</th>
                      <th className="px-4 py-3">Kontak</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {surveiList.map((s) => (
                      <tr key={s.id}>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">{s.namaPelanggan}</div>
                          <div className="text-xs text-slate-400">
                            {new Date(s.createdAt).toLocaleDateString('id-ID')}
                          </div>
                        </td>
                        <td className="px-4 py-3">{s.skorPelayanan}/5</td>
                        <td className="px-4 py-3">{s.skorKecepatan}/5</td>
                        <td className="px-4 py-3">{s.skorSolusi}/5</td>
                        <td className="px-4 py-3 font-bold text-emerald-600">
                          {s.skorKeseluruhan}/5
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">
                          {s.ulasan || '-'}
                        </td>
                        <td className="px-4 py-3">
                          <a
                            href={buildWhatsAppLink(
                              s.noHp,
                              `Halo Kak ${s.namaPelanggan}, terima kasih telah mengisi survei kepuasan layanan ${namaCabang}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-green-600 hover:underline font-medium"
                          >
                            {s.noHp}
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
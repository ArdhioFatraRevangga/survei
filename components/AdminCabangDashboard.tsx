'use client';

import { useRouter } from 'next/navigation';
import LogoutButton from './LogoutButton';

interface KomplainCabang {
  id: string;
  nomorTiket: string;
  judul: string;
  deskripsi: string;
  status: string;
  prioritas: string;
  sentimen: string | null;
  catatanEskalasi: string | null;
  pelanggan: { nama: string };
  petugas: { nama: string } | null;
}

export default function AdminCabangDashboard({
  userNama,
  namaCabang,
  komplainList,
  totalSurvei,
  avgSkor,
}: {
  userNama: string;
  namaCabang: string;
  komplainList: KomplainCabang[];
  totalSurvei: number;
  avgSkor: string;
}) {
  const router = useRouter();
  const eskalasiCount = komplainList.filter((k) => k.status === 'ESKALASI').length;
  const negatifCount = komplainList.filter((k) => k.sentimen === 'NEGATIF').length;

  const handleResolveEscalation = async (id: string) => {
    await fetch(`/api/komplain/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'SELESAI',
        catatanPenyelesaian: 'Ditangani langsung oleh Admin Cabang melalui jalur eskalasi.',
      }),
    });
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Admin Cabang — {namaCabang}
          </h1>
          <p className="text-xs text-slate-500">Manajer Unit: {userNama}</p>
        </div>
        <LogoutButton />
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Ringkasan KPI Cabang */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Total Tiket Cabang</p>
            <p className="text-2xl font-bold mt-1">{komplainList.length}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-red-200">
            <p className="text-xs text-red-600 font-medium">Tiket Eskalasi (SLA)</p>
            <p className="text-2xl font-bold text-red-600 mt-1">{eskalasiCount}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Sentimen Negatif</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{negatifCount}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Skor Kepuasan ({totalSurvei} Survei)</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{avgSkor} / 5.0</p>
          </div>
        </div>

        {/* Tabel Tiket Cabang */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 font-semibold text-sm">
            Monitoring Komplain & Eskalasi Cabang
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Tiket</th>
                  <th className="px-4 py-3">Keluhan</th>
                  <th className="px-4 py-3">Sentimen</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {komplainList.map((k) => (
                  <tr key={k.id} className={k.status === 'ESKALASI' ? 'bg-red-50/40' : ''}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-600">
                      {k.nomorTiket}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{k.judul}</div>
                      <div className="text-xs text-slate-500">Pelanggan: {k.pelanggan.nama}</div>
                      {k.catatanEskalasi && (
                        <div className="text-xs text-red-600 mt-1">{k.catatanEskalasi}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">{k.sentimen || '-'}</td>
                    <td className="px-4 py-3 text-xs font-semibold">{k.status}</td>
                    <td className="px-4 py-3">
                      {k.status === 'ESKALASI' && (
                        <button
                          onClick={() => handleResolveEscalation(k.id)}
                          className="px-3 py-1 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700"
                        >
                          Selesaikan Eskalasi
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
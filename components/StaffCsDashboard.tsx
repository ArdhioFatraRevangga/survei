'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LogoutButton from './LogoutButton';

interface TiketCS {
  id: string;
  nomorTiket: string;
  judul: string;
  deskripsi: string;
  kategori: string;
  status: string;
  prioritas: string;
  sentimen: string | null;
  skorSentimen: number | null;
  isEscalated: boolean;
  batasWaktuRespon: string;
  pelanggan: { nama: string; noTelepon: string | null };
}

export default function StaffCsDashboard({
  userNama,
  namaCabang,
  komplainList,
}: {
  userNama: string;
  namaCabang: string;
  komplainList: TiketCS[];
}) {
  const router = useRouter();
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [solusiText, setSolusiText] = useState('');

  const updateTicket = async (id: string, payload: Record<string, unknown>) => {
    await fetch(`/api/komplain/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setResolvingId(null);
    setSolusiText('');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Dashboard Staf CS — {namaCabang}
          </h1>
          <p className="text-xs text-slate-500">Petugas: {userNama} (Isolasi Cabang Aktif)</p>
        </div>
        <LogoutButton />
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-4">
        <h2 className="font-semibold text-base">Daftar Tiket Masuk Cabang ({komplainList.length})</h2>

        {komplainList.map((tiket) => (
          <div
            key={tiket.id}
            className={`bg-white p-5 rounded-xl border shadow-sm space-y-3 ${
              tiket.status === 'ESKALASI' ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
            }`}
          >
            <div className="flex flex-wrap justify-between items-start gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-blue-600">{tiket.nomorTiket}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                    Prioritas: {tiket.prioritas}
                  </span>
                  {tiket.sentimen && (
                    <span
                      className={`px-2 py-0.5 rounded font-medium ${
                        tiket.sentimen === 'NEGATIF'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      Naive Bayes: {tiket.sentimen} ({Math.round((tiket.skorSentimen || 0) * 100)}%)
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-slate-900 mt-1">{tiket.judul}</h3>
                <p className="text-xs text-slate-500">
                  Pelanggan: {tiket.pelanggan.nama} • Batas SLA:{' '}
                  {new Date(tiket.batasWaktuRespon).toLocaleString('id-ID')}
                </p>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                {tiket.status}
              </span>
            </div>

            <p className="text-sm text-slate-700">{tiket.deskripsi}</p>

            {tiket.status !== 'SELESAI' && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                {tiket.status === 'BARU' && (
                  <button
                    onClick={() => updateTicket(tiket.id, { status: 'DIPROSES' })}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-medium rounded-lg"
                  >
                    Tangani Tiket (Diproses)
                  </button>
                )}

                <button
                  onClick={() => setResolvingId(tiket.id)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg"
                >
                  Selesaikan Tiket
                </button>

                {!tiket.isEscalated && (
                  <button
                    onClick={() => updateTicket(tiket.id, { action: 'SIMULATE_ESCALATION' })}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg ml-auto"
                  >
                    Simulasi Lewat SLA (Auto-Eskalasi)
                  </button>
                )}
              </div>
            )}

            {resolvingId === tiket.id && (
              <div className="pt-2 space-y-2">
                <textarea
                  rows={2}
                  value={solusiText}
                  onChange={(e) => setSolusiText(e.target.value)}
                  placeholder="Tuliskan tindakan penyelesaian untuk pelanggan..."
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      updateTicket(tiket.id, {
                        status: 'SELESAI',
                        catatanPenyelesaian: solusiText || 'Keluhan telah ditindaklanjuti.',
                      })
                    }
                    className="px-3 py-1.5 bg-emerald-600 text-white text-xs rounded-lg"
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
        ))}
      </main>
    </div>
  );
}
'use client';

import { useState } from 'react';
import LogoutButton from './LogoutButton';

interface CabangMetric {
  id: string;
  kodeCabang: string;
  namaCabang: string;
  totalTiket: number;
  eskalasi: number;
  selesai: number;
  negatif: number;
  positif: number;
  avgCsat: string;
  totalSurvei: number;
}

interface GlobalTiket {
  id: string;
  nomorTiket: string;
  judul: string;
  status: string;
  prioritas: string;
  sentimen: string | null;
  skorSentimen: number | null;
  cabangId: string;
  cabang: { namaCabang: string; kodeCabang: string };
  pelanggan: { nama: string };
}

export default function SuperAdminDashboard({
  userNama,
  cabangAnalytics,
  komplainList,
}: {
  userNama: string;
  cabangAnalytics: CabangMetric[];
  komplainList: GlobalTiket[];
}) {
  const [selectedCabang, setSelectedCabang] = useState('ALL');

  const filteredTickets =
    selectedCabang === 'ALL'
      ? komplainList
      : komplainList.filter((k) => k.cabangId === selectedCabang);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold">Executive Dashboard — Super Admin Pusat</h1>
          <p className="text-xs text-slate-300">
            Lapis Kukus Industries • Visibilitas Analitik Lintas Cabang ({userNama})
          </p>
        </div>
        <LogoutButton />
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Perbandingan Kinerja Lintas Cabang */}
        <section>
          <h2 className="font-semibold text-base mb-3">Perbandingan Performa & Sentimen Antar Cabang</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {cabangAnalytics.map((cab) => (
              <div
                key={cab.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900">{cab.namaCabang}</h3>
                  <span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded">
                    {cab.kodeCabang}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2.5 rounded-lg text-xs">
                  <div>
                    <span className="text-slate-500 block">Tiket</span>
                    <span className="font-bold text-base">{cab.totalTiket}</span>
                  </div>
                  <div>
                    <span className="text-red-500 block">Eskalasi</span>
                    <span className="font-bold text-base text-red-600">{cab.eskalasi}</span>
                  </div>
                  <div>
                    <span className="text-emerald-600 block">CSAT</span>
                    <span className="font-bold text-base text-emerald-600">{cab.avgCsat}</span>
                  </div>
                </div>

                <div className="flex justify-between text-xs text-slate-600 pt-1 border-t border-slate-100">
                  <span>Sentimen Negatif: <strong>{cab.negatif}</strong></span>
                  <span>Positif: <strong>{cab.positif}</strong></span>
                  <span>Selesai: <strong>{cab.selesai}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tabel Global Lintas Cabang */}
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
            <h2 className="font-semibold text-sm">Log Tiket Komplain Lintas Cabang</h2>
            <select
              value={selectedCabang}
              onChange={(e) => setSelectedCabang(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-3 py-1.5"
            >
              <option value="ALL">Semua Cabang</option>
              {cabangAnalytics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.namaCabang}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Nomor Tiket</th>
                  <th className="px-4 py-3">Cabang</th>
                  <th className="px-4 py-3">Keluhan</th>
                  <th className="px-4 py-3">Sentimen (Naive Bayes)</th>
                  <th className="px-4 py-3">Prioritas</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredTickets.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-600">
                      {t.nomorTiket}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">{t.cabang.namaCabang}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{t.judul}</div>
                      <div className="text-xs text-slate-500">{t.pelanggan.nama}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {t.sentimen} ({Math.round((t.skorSentimen || 0) * 100)}%)
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">{t.prioritas}</td>
                    <td className="px-4 py-3 text-xs font-semibold">{t.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
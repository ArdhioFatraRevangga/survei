'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { QRCodeCanvas } from 'qrcode.react';
import LogoutButton from './LogoutButton';

interface CabangMetric {
  id: string;
  kodeCabang: string;
  namaCabang: string;
  alamat: string;
  totalTiket: number;
  eskalasi: number;
  selesai: number;
  negatif: number;
  netral: number;
  positif: number;
  avgCsat: string;
  totalSurvei: number;
}

interface GlobalTiket {
  id: string;
  nomorTiket: string;
  namaPelanggan: string;
  noHp: string;
  judul: string;
  status: string;
  prioritas: string;
  sentimen: string | null;
  skorSentimen: number | null;
  catatanEskalasi: string | null;
  cabangId: string;
  cabang: { namaCabang: string; kodeCabang: string };
}

interface GlobalSurvei {
  id: string;
  namaPelanggan: string;
  noHp: string;
  skorKeseluruhan: number;
  ulasan: string | null;
  createdAt: string;
  cabangId: string;
  cabang: { namaCabang: string; kodeCabang: string };
}

export default function SuperAdminDashboard({
  userNama,
  cabangAnalytics,
  komplainList,
  surveiList,
}: {
  userNama: string;
  cabangAnalytics: CabangMetric[];
  komplainList: GlobalTiket[];
  surveiList: GlobalSurvei[];
}) {
  const router = useRouter();
  const [origin, setOrigin] = useState('http://localhost:3000');
  const [selectedCabang, setSelectedCabang] = useState('ALL');
  const [activeLogTab, setActiveLogTab] = useState<'KOMPLAIN' | 'SURVEI'>('KOMPLAIN');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  const downloadQrPng = (kodeCabang: string) => {
    const canvas = document.getElementById(`qr-${kodeCabang}`) as HTMLCanvasElement | null;
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `QR-Code-${kodeCabang}.png`;
    link.click();
  };

  const handleResolveEscalation = async (id: string) => {
    await fetch(`/api/komplain/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'SELESAI',
        catatanPenyelesaian: 'Ditangani dan ditutup langsung oleh Super Admin Pusat.',
      }),
    });
    router.refresh();
  };

  const filteredTickets =
    selectedCabang === 'ALL'
      ? komplainList
      : komplainList.filter((k) => k.cabangId === selectedCabang);

  const filteredSurveys =
    selectedCabang === 'ALL'
      ? surveiList
      : surveiList.filter((s) => s.cabangId === selectedCabang);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-lg font-bold">Executive Dashboard — Super Admin Pusat</h1>
          <p className="text-xs text-slate-300">
            Lapis Kukus Industries • Manajemen Terpusat Lintas Cabang ({userNama})
          </p>
        </div>
        <LogoutButton />
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Bagian 1: Perbandingan Performa & QR Code Setiap Cabang */}
        <section>
          <h2 className="font-semibold text-base mb-3">
            Performa Layanan & Generator QR Code Cabang
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {cabangAnalytics.map((cab) => {
              const formUrl = `${origin}/form/${cab.kodeCabang}`;

              return (
                <div
                  key={cab.id}
                  className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-900">{cab.namaCabang}</h3>
                      <span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded">
                        {cab.kodeCabang}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2.5 rounded-lg text-xs">
                      <div>
                        <span className="text-slate-500 block">Komplain</span>
                        <span className="font-bold text-base">{cab.totalTiket}</span>
                      </div>
                      <div>
                        <span className="text-red-500 block">Eskalasi</span>
                        <span className="font-bold text-base text-red-600">{cab.eskalasi}</span>
                      </div>
                      <div>
                        <span className="text-emerald-600 block">Kepuasan</span>
                        <span className="font-bold text-base text-emerald-600">{cab.avgCsat}</span>
                      </div>
                    </div>

                    <div className="flex justify-between text-xs text-slate-600 pt-1 border-t border-slate-100">
                      <span>Negatif: <strong>{cab.negatif}</strong></span>
                      <span>Netral: <strong>{cab.netral}</strong></span>
                      <span>Positif: <strong>{cab.positif}</strong></span>
                      <span>Survei: <strong>{cab.totalSurvei}</strong></span>
                    </div>
                  </div>

                  {/* QR Code Card per Cabang */}
                  <div className="pt-3 border-t border-slate-200 flex items-center gap-3 bg-slate-50/70 p-3 rounded-lg">
                    <div className="bg-white p-1.5 rounded border border-slate-200 shrink-0">
                      <QRCodeCanvas
                        id={`qr-${cab.kodeCabang}`}
                        value={formUrl}
                        size={76}
                        level="M"
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-[11px] font-medium text-slate-500 truncate">
                        {formUrl}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => downloadQrPng(cab.kodeCabang)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-white text-xs rounded font-medium"
                        >
                          Unduh PNG
                        </button>
                        <a
                          href={`/form/${cab.kodeCabang}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs rounded font-medium"
                        >
                          Buka Form
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bagian 2: Log Global Komplain & Survei Lintas Cabang */}
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveLogTab('KOMPLAIN')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                  activeLogTab === 'KOMPLAIN'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                Log Komplain ({filteredTickets.length})
              </button>
              <button
                onClick={() => setActiveLogTab('SURVEI')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                  activeLogTab === 'SURVEI'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                Log Survei ({filteredSurveys.length})
              </button>
            </div>

            <select
              value={selectedCabang}
              onChange={(e) => setSelectedCabang(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-3 py-1.5 bg-white"
            >
              <option value="ALL">Semua Cabang LKI</option>
              {cabangAnalytics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.namaCabang} ({c.kodeCabang})
                </option>
              ))}
            </select>
          </div>

          {activeLogTab === 'KOMPLAIN' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Tiket</th>
                    <th className="px-4 py-3">Cabang</th>
                    <th className="px-4 py-3">Pelanggan & Keluhan</th>
                    <th className="px-4 py-3">Sentimen</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Aksi Pusat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredTickets.map((t) => (
                    <tr key={t.id} className={t.status === 'ESKALASI' ? 'bg-red-50/40' : ''}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-600">
                        {t.nomorTiket}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium">{t.cabang.namaCabang}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{t.judul}</div>
                        <div className="text-xs text-slate-500">
                          {t.namaPelanggan} • {t.noHp}
                        </div>
                        {t.catatanEskalasi && (
                          <div className="text-xs text-red-600 mt-0.5">{t.catatanEskalasi}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {t.sentimen} ({Math.round((t.skorSentimen || 0) * 100)}%)
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold">{t.status}</td>
                      <td className="px-4 py-3">
                        {t.status === 'ESKALASI' && (
                          <button
                            onClick={() => handleResolveEscalation(t.id)}
                            className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded"
                          >
                            Tutup Eskalasi
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Cabang</th>
                    <th className="px-4 py-3">Pelanggan</th>
                    <th className="px-4 py-3">No. HP</th>
                    <th className="px-4 py-3">Skor Keseluruhan</th>
                    <th className="px-4 py-3">Ulasan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredSurveys.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3 text-xs font-medium">{s.cabang.namaCabang}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{s.namaPelanggan}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{s.noHp}</td>
                      <td className="px-4 py-3 font-bold text-emerald-600">
                        {s.skorKeseluruhan} / 5
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{s.ulasan || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const demoAccounts = [
  { label: 'Super Admin Pusat', email: 'superadmin@lki.id' },
  { label: 'Admin Lapis Kukus Balitar', email: 'admin.lkb@lki.id' },
  { label: 'Admin LKI Production', email: 'admin.lkp@lki.id' },
  { label: 'Admin LKI Merchandise', email: 'admin.lkm@lki.id' },
];

const qrLinks = [
  { label: 'QR Lapis Kukus Balitar', href: '/form/LKB-01' },
  { label: 'QR LKI Production', href: '/form/LKP-01' },
  { label: 'QR LKI Merchandise', href: '/form/LKM-01' },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Gagal login');
        setLoading(false);
        return;
      }

      router.push(data.redirectUrl);
      router.refresh();
    } catch {
      setError('Gagal terhubung ke server.');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Kolom Kiri: Form Login */}
      <section className="flex items-center justify-center p-6 sm:p-10 bg-white">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-100 shadow-sm p-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-1">
            Sistem Komplain & Survei
          </h1>
          <p className="text-sm text-slate-500 mb-6">
            Lapis Kukus Industries — Portal Manajemen RBAC
          </p>

          {error && (
            <div className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="admin@lki.id"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
            >
              {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 space-y-4">
            <div>
              {/* <p className="text-xs font-medium text-slate-500 mb-2">
                Akun Internal RBAC (Password: password123):
              </p> */}
              <div className="grid grid-cols-2 gap-2">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword('');
                    }}
                    className="text-left text-xs p-2 rounded border border-slate-200 hover:bg-slate-50 text-slate-700"
                  >
                    <span className="font-semibold block">{acc.label}</span>
                    <span className="text-slate-400 truncate block">{acc.email}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">
                Simulasi Halaman QR Code Pelanggan (Tanpa Login):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {qrLinks.map((qr) => (
                  <Link
                    key={qr.href}
                    href={qr.href}
                    className="text-xs px-2.5 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-md font-medium"
                  >
                    {qr.label} →
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kolom Kanan: Background Gedung + Logo LKI Putih */}
      <section className="relative hidden lg:flex items-center justify-center overflow-hidden bg-slate-900">
        <img
          src="/assets/LKI.png"
          alt="Gedung Lapis Kukus Industries"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/10" />
        <img
          src="/assets/Logo%20LKI%20GRUP%20PUTIH.png"
          alt="Lapis Kukus Industries Group"
          className="relative z-10 w-[72%] max-w-md h-auto object-contain drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]"
        />
      </section>
    </main>
  );
}
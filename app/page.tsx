import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';

export default async function HomePage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const roleRedirectMap: Record<string, string> = {
    SUPER_ADMIN: '/superadmin',
    ADMIN_CABANG: '/admin-cabang',
  };

  redirect(roleRedirectMap[session.role] || '/login');
}
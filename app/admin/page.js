import { redirect } from 'next/navigation';
import Dashboard from '@/components/admin/Dashboard';
import { isAdmin } from '@/lib/auth';
import { getProducts, getSettings } from '@/lib/store';

export const metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) redirect('/admin/login');
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  return <Dashboard initialProducts={products} initialSettings={settings} />;
}

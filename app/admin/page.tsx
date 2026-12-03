import type { Metadata } from 'next';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const metadata: Metadata = {
  title: 'Admin Panel • Birthday Experience CMS',
  description: 'Manage birthday surprise steps, photos, quiz, memories, and love letter.',
};

export default function AdminPage() {
  return <AdminDashboard />;
}

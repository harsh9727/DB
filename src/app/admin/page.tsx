import type { Metadata } from 'next';
import { AdminDashboard } from '@/features/admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Panel • Birthday Experience CMS',
  description: 'Manage birthday surprise steps, photos, quiz, memories, and love letter.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboard />;
}

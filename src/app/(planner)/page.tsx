import { requireSession } from '@/lib/auth/session';
import { loadTodayData } from '@/lib/today/data';
import { TodayDashboard } from './today-dashboard';

export default async function HomePage() {
  const session = await requireSession();
  const today = new Date().toISOString().slice(0, 10);
  const dashboard = await loadTodayData(session.user.id, today);
  return <TodayDashboard initialData={dashboard} firstName={session.user.name.split(' ')[0] || 'there'} />;
}

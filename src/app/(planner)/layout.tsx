import { requireSession } from '@/lib/auth/session';

export default async function PlannerLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireSession();
  return children;
}

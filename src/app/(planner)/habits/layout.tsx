import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Habits | PlanIT',
  description: 'Build steady daily rituals. Plan, track, and grow.',
};

export default function HabitsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

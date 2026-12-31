import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Calendar | PlanIT',
  description: 'Plan, track, and grow with your calendar, goals, and milestones.',
};

export default function CalendarLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

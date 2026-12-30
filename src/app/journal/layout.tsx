import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Journal | PlanIT',
  description: 'Plan, track, and grow with a quiet space for daily reflections.',
};

export default function JournalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

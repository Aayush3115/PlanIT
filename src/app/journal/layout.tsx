import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Journal | PlanIT',
  description: 'A quiet space for daily reflections, intentions, and small wins.',
};

export default function JournalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

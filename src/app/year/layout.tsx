import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Year at a Glance | PlanIT',
  description: 'See your 2027 intentions and milestones at a glance.',
};

export default function YearLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

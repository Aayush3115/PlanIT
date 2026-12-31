import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Goals | PlanIT',
  description: 'Break big intentions into calm milestones. Plan, track, and grow.',
};

export default function GoalsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

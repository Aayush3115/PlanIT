import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Monthly Reset | PlanIT',
  description: 'Reflect on the month and carry what matters into the next one.',
};

export default function ResetLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

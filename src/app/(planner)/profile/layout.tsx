import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Profile | PlanIT',
  description: 'Your PlanIT profile, progress, and earned trail badges.',
};

export default function ProfileLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

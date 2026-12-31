import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vision Board | PlanIT',
  description: 'Keep your north star and the things you are growing toward in view.',
};

export default function VisionLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

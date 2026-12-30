import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Today | PlanIT',
  description: 'Plan, track, and grow with your personal life planner.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Today | PlanIT',
  description: 'Your daily planner for habits, priorities, and steady progress.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

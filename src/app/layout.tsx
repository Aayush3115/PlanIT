import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PlanIT',
  description: 'A personal life-management and productivity planner.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

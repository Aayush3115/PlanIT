'use client';

import { LogOut } from 'lucide-react';
import { authClient } from '@/lib/auth/client';

export function AuthSignOut() {
  return <button type="button" onClick={async () => {
    await authClient.signOut();
    window.location.replace('/login');
  }}><LogOut size={15} />Log out</button>;
}

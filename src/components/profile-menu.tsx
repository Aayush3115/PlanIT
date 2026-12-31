'use client';

import Image from 'next/image';
import { UserRound } from 'lucide-react';
import Link from 'next/link';
import { authClient } from '@/lib/auth/client';
import { AuthSignOut } from '@/components/auth-sign-out';
import { ThemePicker } from '@/components/theme-picker';

export function ProfileMenu() {
  const { data: session } = authClient.useSession();
  return <details className="profile-menu">
    <summary className="profile-icon" aria-label="Open account menu" title={session?.user.name || 'Account menu'}>
      {session?.user.image ? <Image src={session.user.image} alt="" width={28} height={28} unoptimized /> : <UserRound size={15} />}
    </summary>
    <div className="profile-menu-popover"><ThemePicker /><Link href="/profile"><UserRound size={15} />Profile</Link><AuthSignOut /></div>
  </details>;
}


"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import DashboardLayout from '@/components/layout/DashboardLayout'; // This will now render without the desktop sidebar panel
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export default function MentorSectionLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  // For /mentor/dashboard, use its specific layout that bypasses DashboardLayout
  if (pathname === '/mentor/dashboard') {
    return <AuthGuard allowedRoles={['mentor']}>{children}</AuthGuard>;
  }
  
  // For other mentor pages (e.g., review page), use DashboardLayout
  // which now lacks the persistent desktop sidebar but provides mobile nav.
  return (
    <AuthGuard allowedRoles={['mentor']}>
      <DashboardLayout title="Mentor Area">
        {children}
      </DashboardLayout>
    </AuthGuard>
  );
}

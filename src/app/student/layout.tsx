
"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import DashboardLayout from '@/components/layout/DashboardLayout'; // This will now render without the desktop sidebar panel
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export default function StudentSectionLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  // For /student/dashboard and /student/submit-idea, use specific layouts that bypass DashboardLayout
  if (pathname === '/student/dashboard' || pathname === '/student/submit-idea') {
    return <AuthGuard allowedRoles={['student']}>{children}</AuthGuard>;
  }

  // For other student pages (if any are added in the future), use DashboardLayout
  // which now lacks the persistent desktop sidebar but provides mobile nav.
  return (
    <AuthGuard allowedRoles={['student']}>
      <DashboardLayout title="Student Area">
        {children}
      </DashboardLayout>
    </AuthGuard>
  );
}

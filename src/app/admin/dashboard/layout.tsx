
"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import type { ReactNode } from 'react';

// This layout ensures that only admin users can access the dashboard.
export default function AdminDashboardPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['admin']}>
      {children}
    </AuthGuard>
  );
}

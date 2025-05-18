
"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import type { ReactNode } from 'react';

// This layout specifically targets /admin/user-management to provide a custom full-page experience.
export default function AdminUserManagementPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['admin']}>
      {/* This layout does NOT use DashboardLayout, allowing the page to define its own full structure */}
      {children}
    </AuthGuard>
  );
}

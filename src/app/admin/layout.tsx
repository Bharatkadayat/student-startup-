
"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import type { ReactNode } from 'react';

export default function AdminSectionLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['admin']}>
      <DashboardLayout title="Admin Area">
        {children}
      </DashboardLayout>
    </AuthGuard>
  );
}

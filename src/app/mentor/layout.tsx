
"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import type { ReactNode } from 'react';

export default function MentorSectionLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['mentor']}>
      <DashboardLayout title="Mentor Area">
        {children}
      </DashboardLayout>
    </AuthGuard>
  );
}

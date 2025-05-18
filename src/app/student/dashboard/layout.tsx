
"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import type { ReactNode } from 'react';

// This layout specifically targets /student/dashboard to provide a custom full-page experience.
export default function StudentDashboardPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['student']}>
      {/* This layout does NOT use DashboardLayout, allowing the page to define its own full structure */}
      {children}
    </AuthGuard>
  );
}

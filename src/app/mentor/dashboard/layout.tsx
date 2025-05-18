
"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import type { ReactNode } from 'react';

// This layout specifically targets /mentor/dashboard to provide a no-sidebar experience.
export default function MentorDashboardPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['mentor']}>
      {/* This layout does NOT use DashboardLayout, so the page will be full-width */}
      {/* It will use the global AppHeader (if not hidden by path) from RootLayout. */}
      {/* The page itself (src/app/mentor/dashboard/page.tsx) handles its own specific styling */}
      {children}
    </AuthGuard>
  );
}

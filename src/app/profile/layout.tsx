
"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import type { ReactNode } from 'react';

// This layout specifically targets /profile to provide a custom full-page experience
// with its own sidebar, distinct from the main DashboardLayout.
export default function ProfilePageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['student', 'mentor', 'admin']}>
      {/* 
        This layout does NOT use DashboardLayout. 
        The profile page itself (src/app/profile/page.tsx) will define its own 
        full structure including any page-specific sidebar and main content area.
        The body will have a light gradient background applied via globals.css or page.tsx.
      */}
      {children}
    </AuthGuard>
  );
}

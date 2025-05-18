
"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import type { ReactNode } from 'react';

// This layout specifically targets /profile to provide a custom full-page experience
// without the main dashboard sidebar. The profile page itself will handle its own header.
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
        full structure including its own header.
        The global AnimatedBackground from RootLayout will be visible.
      */}
      {children}
    </AuthGuard>
  );
}

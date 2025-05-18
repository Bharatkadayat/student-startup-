
"use client";

import AuthGuard from '@/components/auth/AuthGuard';
import type { ReactNode } from 'react';

export default function SubmitIdeaPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['student']}>
      {/* This layout does not use DashboardLayout, so the page will be full-width relative to its container. */}
      {/* It will use the global AppHeader (if not hidden by path) and AppFooter from RootLayout. */}
      <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </AuthGuard>
  );
}

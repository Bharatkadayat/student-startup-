
"use client";

import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import React, { useEffect, ReactNode } from 'react';
import type { UserRole } from '@/lib/types';
import { Briefcase } from 'lucide-react';

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

const AuthGuard = ({ children, allowedRoles }: AuthGuardProps) => {
  const { currentUser, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!currentUser) {
        // If not logged in and trying to access a protected page (not login page)
        if (pathname !== '/') { // Assuming '/' is your login page
          router.replace(`/?redirect=${encodeURIComponent(pathname)}`);
        }
      } else if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
        // Logged in, but role not allowed
        // Redirect to a generic dashboard or an "access denied" page
        // For simplicity, redirecting to their default dashboard
        switch (currentUser.role) {
            case 'student': router.replace('/student/dashboard'); break;
            case 'mentor': router.replace('/mentor/dashboard'); break;
            case 'admin': router.replace('/admin/user-management'); break;
            default: router.replace('/');
        }
      }
    }
  }, [currentUser, loading, router, allowedRoles, pathname]);

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Briefcase className="h-12 w-12 animate-spin text-primary" /> <span className="ml-4 text-xl">Verifying Access...</span></div>;
  }

  if (!currentUser && pathname !== '/') {
    // Still loading or redirecting, show loading or null
    return <div className="flex justify-center items-center h-screen"><Briefcase className="h-12 w-12 animate-spin text-primary" /> <span className="ml-4 text-xl">Redirecting to login...</span></div>;
  }
  
  if (currentUser && allowedRoles && !allowedRoles.includes(currentUser.role)) {
     // Role not allowed, show loading or redirecting message
    return <div className="flex justify-center items-center h-screen text-destructive">Access Denied. Redirecting...</div>;
  }

  return <>{children}</>;
};

export default AuthGuard;

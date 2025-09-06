
"use client";

import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import React, { useEffect, ReactNode } from 'react';
import type { UserRole } from '@/lib/types';
import { Briefcase, Loader2 } from 'lucide-react';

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
        if (allowedRoles && allowedRoles.length > 0) {
          router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
        }
      } else if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
        // Logged in, but role not allowed, redirect to their default dashboard
        switch (currentUser.role) {
            case 'student': router.replace('/student/dashboard'); break;
            case 'mentor': router.replace('/mentor/dashboard'); break;
            case 'admin': router.replace('/admin/dashboard'); break;
            default: router.replace('/login');
        }
      }
    }
  }, [currentUser, loading, router, allowedRoles, pathname]);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <span className="text-xl text-muted-foreground">Verifying Access...</span>
      </div>
    );
  }

  if (!currentUser && allowedRoles && allowedRoles.length > 0 && !loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <span className="text-xl text-muted-foreground">Redirecting to login...</span>
      </div>
    );
  }
  
  if (currentUser && allowedRoles && !allowedRoles.includes(currentUser.role) && !loading) {
     return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Briefcase className="h-12 w-12 text-destructive mb-4" />
        <span className="text-xl text-destructive">Access Denied.</span>
        <p className="text-muted-foreground">Redirecting to your dashboard...</p>
      </div>
     );
  }

  return <>{children}</>;
};

export default AuthGuard;

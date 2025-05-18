
"use client";

import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import React, { useEffect, ReactNode } from 'react';
import type { UserRole } from '@/lib/types';
import { Briefcase, Loader2 } from 'lucide-react'; // Added Loader2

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
        // If not logged in and trying to access a protected page (AuthGuard implies protection)
        // `allowedRoles` existing confirms it's a protected context.
        if (allowedRoles && allowedRoles.length > 0) {
          router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
        }
      } else if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
        // Logged in, but role not allowed
        // Redirect to their default dashboard or an "access denied" page
        switch (currentUser.role) {
            case 'student': router.replace('/student/dashboard'); break;
            case 'mentor': router.replace('/mentor/dashboard'); break;
            case 'admin': router.replace('/admin/user-management'); break;
            default: router.replace('/login'); // Fallback to login for unknown roles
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

  // If not logged in and this content is protected, show a redirecting message.
  // This state is usually brief before the useEffect kicks in.
  if (!currentUser && allowedRoles && allowedRoles.length > 0 && !loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <span className="text-xl text-muted-foreground">Redirecting to login...</span>
      </div>
    );
  }
  
  // If logged in but role is not allowed for this protected content.
  if (currentUser && allowedRoles && !allowedRoles.includes(currentUser.role) && !loading) {
     return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Briefcase className="h-12 w-12 text-destructive mb-4" />
        <span className="text-xl text-destructive">Access Denied.</span>
        <p className="text-muted-foreground">Redirecting to your dashboard...</p>
      </div>
     );
  }

  // If currentUser exists and role is allowed (or if allowedRoles is not defined, implying public content if mistakenly wrapped)
  // Or if it's public content not meant to be wrapped by AuthGuard but somehow is (though it shouldn't)
  return <>{children}</>;
};

export default AuthGuard;

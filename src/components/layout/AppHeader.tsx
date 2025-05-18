
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { LogOut, UserCircle, Settings, LayoutDashboard, Menu } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRouter, usePathname } from 'next/navigation';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils'; // Ensure cn is imported
import React, { useState, useEffect } from 'react';

const AppHeader = () => {
  const { currentUser, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { toggleSidebar, isMobile: sidebarIsMobileContextValue } = useSidebar();

  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Determine if the header should be hidden based on path, only if mounted and path matches
  const shouldHideHeader = hasMounted && (pathname === '/' || pathname === '/login');

  if (shouldHideHeader) {
    return null;
  }

  // Determine if it's a dashboard page
  // For SSR and initial client render (before hasMounted is true), make a best guess or default.
  // After mount, use the reliable pathname.
  const isDashboardPage = hasMounted
    ? (pathname.startsWith('/student') || pathname.startsWith('/mentor') || pathname.startsWith('/admin'))
    : (typeof window !== 'undefined' && (window.location.pathname.startsWith('/student') || window.location.pathname.startsWith('/mentor') || window.location.pathname.startsWith('/admin')));

  const effectiveIsMobile = hasMounted ? sidebarIsMobileContextValue : false;

  const getInitials = (name: string = "") => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  }

  const handleDashboardNavigation = () => {
    if (!currentUser) return;
    switch (currentUser.role) {
      case 'student':
        router.push('/student/dashboard');
        break;
      case 'mentor':
        router.push('/mentor/dashboard');
        break;
      case 'admin':
        router.push('/admin/user-management');
        break;
      default:
        router.push('/');
    }
  };

  let leftHeaderContent;
  // This logic needs to be consistent for SSR and initial client render for a given path type (dashboard vs non-dashboard)
  if (isDashboardPage) {
    if (effectiveIsMobile) { // Mobile dashboard: Menu button
      leftHeaderContent = (
        <Button variant="ghost" size="icon" onClick={toggleSidebar} className="text-foreground md:hidden">
          <Menu className="h-6 w-6" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      );
    } else { // Desktop dashboard: empty div to allow content to align right
      leftHeaderContent = <div />;
    }
  } else { // Non-dashboard pages (e.g., error pages, or any future non-dashboard/non-landing/login pages)
    // This will render on server and client initially if not landing/login
    leftHeaderContent = (
      <Link href="/" className="text-2xl font-bold text-primary hover:opacity-80 transition-opacity">
        Nexus Incubate
      </Link>
    );
  }

  return (
    <header className={cn(
      "sticky top-0 z-40",
      isDashboardPage ? "bg-transparent py-4" : "bg-card border-b border-border shadow-sm"
    )}>
      <div className={cn(
        "flex justify-between items-center",
        isDashboardPage ? "px-6 md:px-10" : "container mx-auto px-4 py-3"
      )}>
        {leftHeaderContent}
        
        <nav className="flex items-center gap-2 md:gap-4">
          {loading ? (
            <div className="h-10 w-10 rounded-full bg-muted animate-pulse"></div>
          ) : currentUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
                  <Avatar className="h-10 w-10 border-2 border-primary/50">
                    <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                      {getInitials(currentUser.name)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {currentUser.email}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground capitalize pt-0.5">
                      Role: {currentUser.role}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleDashboardNavigation}>
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  <span>Dashboard</span>
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
             // Login button for non-dashboard pages, only if mounted and not landing/login
             // (though this whole component returns null if on landing/login and mounted)
             !isDashboardPage && hasMounted && (
              <Button asChild variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/login">Login</Link>
              </Button>
            )
          )}
        </nav>
      </div>
    </header>
  );
};

export default AppHeader;

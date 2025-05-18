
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"; // Removed AvatarImage as it wasn't used
import { useRouter, usePathname } from 'next/navigation';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils'; // Ensure cn is imported
import React, { useState, useEffect } from 'react'; // Added useState, useEffect

const AppHeader = () => {
  const { currentUser, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { toggleSidebar, isMobile: sidebarIsMobile } = useSidebar(); // Renamed to avoid conflict

  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Determine if the header should be hidden based on path, only if mounted
  const hideHeaderOnPath = hasMounted && (pathname === '/' || pathname === '/login');

  if (hideHeaderOnPath) {
    return null;
  }

  // Determine if it's a dashboard page. Use a default for SSR if not mounted.
  const isDashboardPage = hasMounted 
    ? (pathname.includes('/student') || pathname.includes('/mentor') || pathname.includes('/admin')) 
    : (typeof window !== 'undefined' && (window.location.pathname.includes('/student') || window.location.pathname.includes('/mentor') || window.location.pathname.includes('/admin'))); // Fallback for initial server render check, less reliable

  // Use sidebarIsMobile only if hasMounted, default to false for SSR consistency
  const effectiveIsMobile = hasMounted ? sidebarIsMobile : false;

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
  if (isDashboardPage && effectiveIsMobile) {
    leftHeaderContent = (
      <Button variant="ghost" size="icon" onClick={toggleSidebar} className="text-foreground md:hidden">
        <Menu className="h-6 w-6" />
        <span className="sr-only">Toggle Menu</span>
      </Button>
    );
  } else if (!isDashboardPage && hasMounted) { // Only show logo if mounted and not dashboard
     leftHeaderContent = (
      <Link href="/" className="text-2xl font-bold text-primary hover:opacity-80 transition-opacity">
        Nexus Incubate
      </Link>
    );
  } else if (isDashboardPage && !effectiveIsMobile) { // Desktop dashboard
    leftHeaderContent = <div />;
  } else if (!hasMounted && !isDashboardPage) { // SSR/Pre-mount for non-dashboard (e.g. landing/login, though they'd be null if path was known)
     leftHeaderContent = (
      <Link href="/" className="text-2xl font-bold text-primary hover:opacity-80 transition-opacity">
        Nexus Incubate
      </Link>
    );
  } else { // SSR/Pre-mount for potential dashboard pages
    leftHeaderContent = <div />; 
  }


  return (
    <header className={cn(
      "sticky top-0 z-40",
      // For SSR/pre-mount, or if not landing/login, apply default styles
      // The null return for landing/login handles their specific case after mount
      isDashboardPage ? "bg-transparent py-4 px-6 md:px-10" : "bg-card border-b border-border shadow-sm"
    )}>
      <div className={cn(
        "flex justify-between items-center",
        !isDashboardPage && "container mx-auto px-4 py-3"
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
             hasMounted && !isLandingOrLogin && ( // Ensure login button doesn't show on login/landing page after mount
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

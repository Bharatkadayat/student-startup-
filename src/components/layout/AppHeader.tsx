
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
import { cn } from '@/lib/utils';
import React, { useState, useEffect } from 'react';

const AppHeader = () => {
  const { currentUser, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { toggleSidebar, isMobile: sidebarIsMobileContextValue } = useSidebar(); // isMobile from context might be initially undefined on server

  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Determine if the header should be hidden based on path, ONLY if mounted and path matches
  const shouldHideHeader = hasMounted && (pathname === '/' || pathname === '/login');

  if (shouldHideHeader) {
    return null; // Completely remove header for landing and login pages after client mount
  }
  
  // For SSR and initial client render (before hasMounted is true), determine if it's a dashboard page
  // or default to a non-dashboard style. This helps align server and client initial HTML.
  const isLikelyDashboardPath = typeof window !== 'undefined' ? 
    (window.location.pathname.startsWith('/student') || window.location.pathname.startsWith('/mentor') || window.location.pathname.startsWith('/admin'))
    : false; // Assume false on server initially for pathname-dependent checks, or make more robust if needed
  
  const isDashboardPage = hasMounted
    ? (pathname.startsWith('/student') || pathname.startsWith('/mentor') || pathname.startsWith('/admin'))
    : isLikelyDashboardPath;

  // Use a reliable value for isMobile after mount, default to false for SSR/initial render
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
     // Only render if not landing/login AND mounted (to avoid hydration mismatch with server that would try to render this)
     // If not mounted, server renders this part, client must match, then client updates if path is / or /login
    leftHeaderContent = (!hasMounted || (hasMounted && !shouldHideHeader)) ? (
      <Link href="/" className="text-2xl font-bold text-primary hover:opacity-80 transition-opacity">
        Nexus Incubate
      </Link>
    ) : null;
  }

  // If we are on server or initial client render for landing/login, we need to render *something* to match server
  // before hasMounted becomes true and allows shouldHideHeader to take effect.
  if (!hasMounted && (pathname === '/' || pathname === '/login')) {
    // Render a minimal, non-interactive header or placeholder to match potential server output for these paths
    // Or, ensure server also knows not to render AppHeader for these paths if possible (more complex for layouts)
    // For simplicity, we'll let the logic above render the default "Nexus Incubate" link or menu button
    // and rely on the client-side `shouldHideHeader` to remove it post-hydration.
    // This means a brief flash of the header might occur on / and /login.
    // A more robust solution for no flash involves more complex server/client state synchronization or CSS hiding.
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
             // and AppHeader itself is not supposed to be hidden
             !isDashboardPage && hasMounted && !shouldHideHeader && (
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

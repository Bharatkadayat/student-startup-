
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
  const sidebarHook = useSidebar(); // Call hook unconditionally

  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Early exit for landing/login pages *only after mount*
  if (hasMounted && (pathname === '/' || pathname === '/login')) {
    return null;
  }

  // Determine client-side states after mount
  const isDashboardPageClient = hasMounted && (pathname.startsWith('/student') || pathname.startsWith('/mentor') || pathname.startsWith('/admin'));
  const isMobileClient = hasMounted && sidebarHook?.isMobile;


  let headerClassName = "bg-card border-b border-border shadow-sm";
  let innerDivClassName = "container mx-auto px-4 py-3";
  let currentLeftHeaderContent = (
    <Link href="/" className="text-2xl font-bold text-primary hover:opacity-80 transition-opacity">
      Nexus Incubate
    </Link>
  );
  let navRightContent;

  const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  const handleDashboardNavigation = () => {
    if (!currentUser) return;
    switch (currentUser.role) {
      case 'student': router.push('/student/dashboard'); break;
      case 'mentor': router.push('/mentor/dashboard'); break;
      case 'admin': router.push('/admin/user-management'); break;
      default: router.push('/');
    }
  };

  if (hasMounted) {
    // --- POST-MOUNT CLIENT RENDER STATE ---
    if (isDashboardPageClient) {
      headerClassName = "bg-transparent py-4";
      innerDivClassName = "px-6 md:px-10";
      if (isMobileClient) {
        currentLeftHeaderContent = (
          <Button variant="ghost" size="icon" onClick={sidebarHook?.toggleSidebar} className="text-foreground md:hidden">
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        );
      } else {
        currentLeftHeaderContent = <div />; // Empty div for desktop dashboard
      }
    }
    // For non-dashboard pages post-mount (excluding landing/login which returned null), defaults are already set
    
    // Nav Right Content (Client-side)
    if (loading) {
      navRightContent = <div className="h-10 w-10 rounded-full bg-muted animate-pulse"></div>;
    } else if (currentUser) {
      navRightContent = (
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
                <p className="text-xs leading-none text-muted-foreground">{currentUser.email}</p>
                <p className="text-xs leading-none text-muted-foreground capitalize pt-0.5">Role: {currentUser.role}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleDashboardNavigation}><LayoutDashboard className="mr-2 h-4 w-4" /><span>Dashboard</span></DropdownMenuItem>
            <DropdownMenuItem disabled><Settings className="mr-2 h-4 w-4" /><span>Settings</span></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout}><LogOut className="mr-2 h-4 w-4" /><span>Log out</span></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    } else if (!isDashboardPageClient) { // Login button for non-dash, non-landing/login pages
        navRightContent = (
            <Button asChild variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/login">Login</Link>
            </Button>
        );
    } else {
        navRightContent = null; // No login button on dashboard or landing/login pages if not logged in
    }
  } else {
    // --- SERVER & INITIAL CLIENT RENDER STATE (for navRightContent) ---
    // Mimic a likely unauthenticated, non-loading state for server
    if (loading) { // Unlikely server-side, but for completeness
         navRightContent = <div className="h-10 w-10 rounded-full bg-muted animate-pulse"></div>;
    } else if (currentUser) { // If auth somehow resolves on server (e.g. cookie based, not implemented here)
        navRightContent = (
            <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
              <Avatar className="h-10 w-10 border-2 border-primary/50">
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                  {getInitials(currentUser.name)}
                </AvatarFallback>
              </Avatar>
            </Button>
        );
    }
    else { // Default unauthenticated state for SSR
      navRightContent = (
        <Button asChild variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/login">Login</Link>
        </Button>
      );
    }
  }

  return (
    <header className={cn("sticky top-0 z-40", headerClassName)}>
      <div className={cn("flex justify-between items-center", innerDivClassName)}>
        {currentLeftHeaderContent}
        <nav className="flex items-center gap-2 md:gap-4">
          {navRightContent}
        </nav>
      </div>
    </header>
  );
};

export default AppHeader;

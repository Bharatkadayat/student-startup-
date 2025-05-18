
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
  const sidebarHook = useSidebar(); 

  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Logic for navRightContent (Avatar/Dropdown or Login Button)
  // This is determined based on auth state and applies to all renders (SSR, initial client, post-mount)
  let navRightContent;
  if (loading) {
    navRightContent = <div className="h-10 w-10 rounded-full bg-muted animate-pulse"></div>;
  } else if (currentUser) {
    const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || 'U';
    const handleDashboardNavigation = () => {
      if (!currentUser) return;
      switch (currentUser.role) {
        case 'student': router.push('/student/dashboard'); break;
        case 'mentor': router.push('/mentor/dashboard'); break;
        case 'admin': router.push('/admin/user-management'); break;
        default: router.push('/');
      }
    };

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
  } else { // Not loading, no currentUser
      navRightContent = (
          <Button asChild variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/login">Login</Link>
          </Button>
      );
  }

  // Early exit for landing/login pages *only after mount* to prevent hydration issues
  if (hasMounted && (pathname === '/' || pathname === '/login')) {
    return null;
  }

  // Default styles, potentially overridden post-mount for dashboard pages
  let headerClassName = "bg-card border-b border-border shadow-sm";
  let innerDivClassName = "container mx-auto px-4 py-3";
  let currentLeftHeaderContent = (
    <Link href="/" className="text-2xl font-bold text-primary hover:opacity-80 transition-opacity">
      Nexus Incubate
    </Link>
  );
  
  if (hasMounted) {
    const isDashboardPageClient = pathname.startsWith('/student') || pathname.startsWith('/mentor') || pathname.startsWith('/admin');
    const isMobileClient = sidebarHook?.isMobile;

    if (isDashboardPageClient) {
      headerClassName = "bg-transparent py-4"; // Dashboard specific header style
      innerDivClassName = "px-6 md:px-10";     // Dashboard specific inner div style

      if (isMobileClient && sidebarHook) {
        currentLeftHeaderContent = (
          <Button variant="ghost" size="icon" onClick={sidebarHook.toggleSidebar} className="text-foreground md:hidden">
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        );
      } else { // Desktop dashboard
        currentLeftHeaderContent = <div />; // Empty div for desktop dashboard left header to push right content
      }
    }
    // For non-dashboard pages (that are not landing/login), the default styles are used.
  } else {
    // For SSR & initial client render (before hasMounted is true):
    // `navRightContent` is already defined above based on initial auth state.
    // `headerClassName`, `innerDivClassName`, `currentLeftHeaderContent` use their initial defaults.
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

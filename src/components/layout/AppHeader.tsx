"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { LogOut, UserCircle2, Settings, LayoutDashboard, Menu } from 'lucide-react';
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
  const sidebarHook = useSidebar(); // Ensures AppHeader is always child of SidebarProvider
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Default state for SSR and initial client render
  // Renders a basic header structure that server can also render
  let defaultHeaderClassName = "sticky top-0 z-40 bg-card border-b border-border shadow-sm";
  let defaultInnerDivClassName = "container mx-auto px-4 py-3";
  let defaultLeftHeaderContent: React.ReactNode = (
    <Link href="/" className="text-2xl font-bold text-primary hover:opacity-80 transition-opacity">
      Nexus Launchpad
    </Link>
  );
  let defaultNavRightContent: React.ReactNode = (
    <Button asChild variant="default" className="bg-primary text-primary-foreground hover:bg-primary/90">
      <Link href="/login">Login</Link>
    </Button>
  );
  
  // Client-side only rendering logic
  if (!hasMounted) {
    // Keep a minimal, consistent structure for SSR and initial hydration
    // Avoid path-dependent logic here
  } else {
    // Client has mounted, now we can use pathname and isMobile
    if (pathname === '/' || pathname === '/login' || pathname === '/profile') {
      return null; // Hide header on landing, login, and profile pages
    }

    const isDashboardPageClient = pathname.startsWith('/student') || pathname.startsWith('/mentor') || pathname.startsWith('/admin');
    const effectiveIsMobile = sidebarHook?.isMobile ?? false;

    if (isDashboardPageClient) {
      defaultHeaderClassName = "sticky top-0 z-40 bg-transparent py-4"; // Transparent for dashboards
      defaultInnerDivClassName = "px-6 md:px-10"; // Dashboard specific padding

      if (effectiveIsMobile && sidebarHook) {
        defaultLeftHeaderContent = (
          <Button variant="ghost" size="icon" onClick={sidebarHook.toggleSidebar} className="text-foreground md:hidden">
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        );
      } else {
        defaultLeftHeaderContent = <div />; // Empty div for desktop dashboard to align right content
      }
    }
  }


  if (loading) {
    defaultNavRightContent = <div className="h-10 w-10 rounded-full bg-muted animate-pulse"></div>;
  } else if (currentUser) {
    const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
    const handleDashboardNavigation = () => {
      if (!currentUser) return;
      switch (currentUser.role) {
        case 'student': router.push('/student/dashboard'); break;
        case 'mentor': router.push('/mentor/dashboard'); break;
        case 'admin': router.push('/'); break; // Admin now goes to landing
        default: router.push('/');
      }
    };

    defaultNavRightContent = (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
            <Avatar className="h-10 w-10 border-2 border-primary/50">
              <AvatarFallback className="bg-gradient-to-br from-primary to-accent-pink text-primary-foreground font-semibold">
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
          <DropdownMenuItem onClick={() => router.push('/profile')}>
            <UserCircle2 className="mr-2 h-4 w-4" />
            <span>Profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem disabled><Settings className="mr-2 h-4 w-4" /><span>Settings (soon)</span></DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout}><LogOut className="mr-2 h-4 w-4" /><span>Log out</span></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  
  // If after mounting, we determined it's landing/login/profile, this return path is taken.
  if (hasMounted && (pathname === '/' || pathname === '/login' || pathname === '/profile')) {
      return null; 
  }

  return (
    <header className={cn(defaultHeaderClassName)}>
      <div className={cn("flex justify-between items-center", defaultInnerDivClassName)}>
        {defaultLeftHeaderContent}
        <nav className="flex items-center gap-2 md:gap-4">
          {defaultNavRightContent}
        </nav>
      </div>
    </header>
  );
};

export default AppHeader;
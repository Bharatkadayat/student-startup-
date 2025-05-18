
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { LogOut, UserCircle2, Settings, LayoutDashboard, Menu } from 'lucide-react'; // Added UserCircle2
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

  // Default header content for SSR and initial client render
  let defaultHeaderClassName = "bg-card border-b border-border shadow-sm";
  let defaultInnerDivClassName = "container mx-auto px-4 py-3";
  let defaultLeftHeaderContent: React.ReactNode = (
    <Link href="/" className="text-2xl font-bold text-primary hover:opacity-80 transition-opacity">
      Nexus Incubate
    </Link>
  );
  let defaultNavRightContent = (
    <Button asChild variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
      <Link href="/login">Login</Link>
    </Button>
  );


  if (!hasMounted) {
    // SSR or initial client render state
    return (
      <header className={cn("sticky top-0 z-40", defaultHeaderClassName)}>
        <div className={cn("flex justify-between items-center", defaultInnerDivClassName)}>
          {defaultLeftHeaderContent}
          <nav className="flex items-center gap-2 md:gap-4">
            {loading ? (
              <div className="h-10 w-10 rounded-full bg-muted animate-pulse"></div>
            ) : currentUser ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
                      <Avatar className="h-10 w-10 border-2 border-primary/50">
                        <AvatarFallback className="bg-gradient-to-br from-primary to-accent-pink text-primary-foreground font-semibold">
                          {currentUser.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}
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
                    <DropdownMenuItem onClick={() => router.push(
                      currentUser.role === 'student' ? '/student/dashboard' :
                      currentUser.role === 'mentor' ? '/mentor/dashboard' :
                      currentUser.role === 'admin' ? '/admin/user-management' : '/'
                    )}>
                      <LayoutDashboard className="mr-2 h-4 w-4" /><span>Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push('/profile')}>
                      <UserCircle2 className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled><Settings className="mr-2 h-4 w-4" /><span>Settings</span></DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout}><LogOut className="mr-2 h-4 w-4" /><span>Log out</span></DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
            ) : (
              defaultNavRightContent
            )}
          </nav>
        </div>
      </header>
    );
  }

  // Client-side rendering after mount
  if (pathname === '/' || pathname === '/login') {
    return null; // Hide header on landing and login pages
  }

  let headerClassName = defaultHeaderClassName;
  let innerDivClassName = defaultInnerDivClassName;
  let currentLeftHeaderContent = defaultLeftHeaderContent;
  let navRightContent = defaultNavRightContent;


  const isDashboardPageClient = pathname.startsWith('/student') || pathname.startsWith('/mentor') || pathname.startsWith('/admin');
  const effectiveIsMobile = sidebarHook?.isMobile ?? false; // Default to false if context not fully ready

  if (isDashboardPageClient) {
    headerClassName = "bg-transparent py-4";
    innerDivClassName = "px-6 md:px-10";

    if (effectiveIsMobile && sidebarHook) {
      currentLeftHeaderContent = (
        <Button variant="ghost" size="icon" onClick={sidebarHook.toggleSidebar} className="text-foreground md:hidden">
          <Menu className="h-6 w-6" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      );
    } else {
      currentLeftHeaderContent = <div />; // Empty div for desktop dashboard to align content right
    }
  }
  // For non-dashboard pages (that are not landing/login), the default styles for headerClassName, innerDivClassName, and currentLeftHeaderContent are used.

  if (loading) {
    navRightContent = <div className="h-10 w-10 rounded-full bg-muted animate-pulse"></div>;
  } else if (currentUser) {
    const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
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
          <DropdownMenuItem disabled><Settings className="mr-2 h-4 w-4" /><span>Settings</span></DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout}><LogOut className="mr-2 h-4 w-4" /><span>Log out</span></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  // No explicit else for !currentUser, as navRightContent defaults to Login button if not loading and no user,
  // and AppHeader itself returns null for landing/login pages anyway.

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

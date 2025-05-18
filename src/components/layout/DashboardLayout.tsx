
"use client";

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { Lightbulb, Users, FileText, MessageSquare, Briefcase, Menu, Home, Settings, LogOut } from 'lucide-react';
import type { UserRole } from '@/lib/types';
import {
  SidebarInset,
  useSidebar, // Import useSidebar hook
} from '@/components/ui/sidebar'; // Sidebar visual component is no longer directly used here for desktop
import { AppHeader } from './AppHeader'; // Corrected import name
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet'; // Import Sheet components
import { Button } from '@/components/ui/button';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
  badgeCount?: number;
}

// These items will now populate the mobile Sheet menu
const primaryNavItems: NavItem[] = [
  // Student
  { href: '/student/dashboard', label: 'My Ideas', icon: Lightbulb, roles: ['student'] },
  { href: '/student/submit-idea', label: 'Submit Idea', icon: FileText, roles: ['student'] },
  // Mentor
  { href: '/mentor/dashboard', label: 'Dashboard', icon: Home, roles: ['mentor'] },
  { href: '/mentor/review', label: 'Review Ideas', icon: MessageSquare, roles: ['mentor'] },
  // Admin
  { href: '/admin/user-management', label: 'Manage Users', icon: Users, roles: ['admin'] },
];

const FloatingShapes = () => (
  <div className="absolute inset-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
    <div 
      className="absolute w-[300px] h-[300px] top-[-100px] right-[-100px] rounded-full bg-primary/5 animate-float-fast opacity-50"
    />
    <div 
      className="absolute w-[200px] h-[200px] bottom-[-50px] left-[-50px] rounded-full bg-primary/5 animate-float-slow opacity-50"
    />
  </div>
);


const DashboardLayout = ({ children, title = "Dashboard" }: { children: ReactNode; title?: string; }) => {
  const { currentUser, logout: authLogout, loading } = useAuth(); // Renamed logout to authLogout
  const pathname = usePathname();
  const { openMobile, setOpenMobile, isMobile } = useSidebar(); // Get sidebar context for mobile toggle

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-background">
        <Briefcase className="h-12 w-12 animate-spin text-primary mb-4" />
        <span className="text-xl text-muted-foreground">Loading Dashboard...</span>
      </div>
    );
  }

  if (!currentUser) {
    // This case should ideally be handled by AuthGuard in the specific layout files
    // For safety, redirect or show access denied.
    return <div className="flex justify-center items-center h-screen text-destructive bg-background">Access Denied. Please log in.</div>;
  }

  const userNavItems = primaryNavItems.filter(item => item.roles.includes(currentUser.role));

  const isFullBleedPage = pathname === '/mentor/dashboard' || pathname === '/student/dashboard';

  return (
    <div className="flex flex-col min-h-screen"> {/* Changed from grid to flex-col */}
      {/* Mobile navigation Sheet */}
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent side="left" className="w-[280px] bg-sidebar text-sidebar-foreground p-0">
          <SheetHeader className="p-0">
            <div className="flex items-center px-[25px] py-[22px] mb-4 border-b border-sidebar-border">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center mr-3">
                <Lightbulb className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-semibold text-white">Nexus Incubate</span>
            </div>
          </SheetHeader>
          <nav className="flex-grow p-[15px] overflow-y-auto">
            <ul className="list-none">
              {userNavItems.map((item) => (
                <li key={item.href} className="mb-1.5">
                  <SheetClose asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center py-3 px-5 rounded-lg text-sidebar-foreground/80 font-medium transition-all duration-300 ease-in-out hover:bg-sidebar-accent hover:text-white",
                        (pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))) 
                          ? "bg-sidebar-accent text-white" 
                          : "hover:text-white"
                      )}
                    >
                      <item.icon className="mr-3 w-5 h-5" />
                      <span>{item.label}</span>
                      {item.badgeCount && (
                        <span className="ml-auto bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">
                          {item.badgeCount}
                        </span>
                      )}
                    </Link>
                  </SheetClose>
                </li>
              ))}
            </ul>
          </nav>
          <div className="p-4 border-t border-sidebar-border mt-auto">
            <Button variant="ghost" onClick={authLogout} className="w-full justify-start text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white">
              <LogOut className="mr-3 w-5 h-5"/> Logout
            </Button>
          </div>
        </SheetContent>
      </Sheet>
      
      {/* Main content area, no persistent desktop sidebar panel */}
      <SidebarInset 
        className={cn(
          "flex-1 overflow-hidden text-foreground", // Removed bg-background to allow pages to set their own
          !isFullBleedPage && "bg-background" // Apply default bg only if not full-bleed
        )}
      >
        <main className={cn(
          "flex-1 overflow-y-auto relative",
          isFullBleedPage ? "p-0" : "px-6 pb-6 pt-2 md:px-10 md:pb-10 md:pt-4" 
        )}>
          {!isFullBleedPage && <FloatingShapes />}
          <div className={cn(isFullBleedPage ? "h-full" : "relative z-10")}>
            {children}
          </div>
        </main>
      </SidebarInset>
    </div>
  );
};

export default DashboardLayout;

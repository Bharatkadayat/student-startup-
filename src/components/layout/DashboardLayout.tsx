
"use client";

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { Lightbulb, Users, FileText, MessageSquare, Briefcase, Menu } from 'lucide-react';
import type { UserRole } from '@/lib/types';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  useSidebar, // Import useSidebar hook
} from '@/components/ui/sidebar';
import AppHeader from './AppHeader'; // Ensure AppHeader is imported if used

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
  badgeCount?: number;
}

const primaryNavItems: NavItem[] = [
  { href: '/student/dashboard', label: 'My Ideas', icon: Lightbulb, roles: ['student'] },
  { href: '/student/submit-idea', label: 'Submit Idea', icon: FileText, roles: ['student'] },
  { href: '/mentor/dashboard', label: 'Dashboard', icon: Lightbulb, roles: ['mentor'] }, // Changed label for consistency
  { href: '/mentor/review', label: 'Review Ideas', icon: MessageSquare, roles: ['mentor'] }, // Added generic review link if needed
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
  const { currentUser, loading } = useAuth();
  const pathname = usePathname();
  const sidebarHook = useSidebar(); // Get sidebar context for mobile toggle

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-background">
        <Briefcase className="h-12 w-12 animate-spin text-primary mb-4" />
        <span className="text-xl text-muted-foreground">Loading Dashboard...</span>
      </div>
    );
  }

  if (!currentUser) {
    return <div className="flex justify-center items-center h-screen text-destructive bg-background">Access Denied. Please log in.</div>;
  }

  const userNavItems = primaryNavItems.filter(item => item.roles.includes(currentUser.role));

  // Determine if the current page is one of the custom full-bleed dashboards
  const isFullBleedPage = pathname === '/mentor/dashboard' || pathname === '/student/dashboard';

  return (
    <div className="grid md:grid-cols-[280px_1fr] min-h-screen">
      <Sidebar collapsible="icon" variant="sidebar" side="left" className="border-r bg-sidebar text-sidebar-foreground shadow-[2px_0_15px_rgba(0,0,0,0.1)] hidden md:flex flex-col">
        <SidebarHeader className="p-0">
          <div className="flex items-center px-[25px] py-[22px] mb-4 border-b border-sidebar-border">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center mr-3">
              <Lightbulb className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-semibold text-white">Nexus Incubate</span>
          </div>
        </SidebarHeader>
        <SidebarContent className="flex-grow p-0 overflow-y-auto">
          <SidebarMenu className="list-none p-[0_15px]">
            {userNavItems.map((item) => (
              <SidebarMenuItem key={item.href} className="mb-1.5">
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))}
                  className={cn(
                    "flex items-center py-3 px-5 rounded-lg text-sidebar-foreground font-medium transition-all duration-300 ease-in-out hover:bg-sidebar-accent hover:text-white group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:p-0",
                    (pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))) 
                      ? "bg-sidebar-accent text-white" 
                      : "text-sidebar-foreground/80 hover:text-white"
                  )}
                  tooltip={{
                    children: item.label,
                    className: "group-data-[collapsible=icon]:block hidden",
                  }}
                >
                  <Link href={item.href}>
                    <item.icon className="mr-3 w-5 h-5 group-data-[collapsible=icon]:mr-0" />
                    <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                    {item.badgeCount && (
                      <span className="ml-auto bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full group-data-[collapsible=icon]:hidden">
                        {item.badgeCount}
                      </span>
                    )}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="p-4 border-t border-sidebar-border">
          {/* Footer content if any */}
        </SidebarFooter>
      </Sidebar>
      
      <SidebarInset className="flex-1 overflow-hidden bg-background text-foreground">
        {/* AppHeader is rendered by RootLayout globally */}
        {/* The mobile menu button in AppHeader uses useSidebar(), so SidebarProvider must be in RootLayout */}
        <main className={cn(
          "flex-1 overflow-y-auto relative",
          isFullBleedPage ? "p-0" : "px-6 pb-6 pt-2 md:px-10 md:pb-10 md:pt-4" // Conditional padding
        )}>
          {!isFullBleedPage && <FloatingShapes />} {/* Only show floating shapes on standard padded pages */}
          <div className={cn(isFullBleedPage ? "h-full" : "relative z-10")}> {/* Allow full-bleed pages to manage their own height and z-index for particles */}
            {children}
          </div>
        </main>
      </SidebarInset>
    </div>
  );
};

export default DashboardLayout;

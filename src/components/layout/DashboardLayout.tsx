
"use client";

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
// AppHeader is no longer rendered by DashboardLayout directly.
// import { useSidebar } from '@/components/ui/sidebar'; // Only needed if DashboardLayout had its own toggle button.
import { Lightbulb, Users, FileText, MessageSquare, Briefcase } from 'lucide-react';
import type { UserRole } from '@/lib/types';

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
  { href: '/mentor/dashboard', label: 'Review Ideas', icon: MessageSquare, roles: ['mentor'] },
  { href: '/admin/user-management', label: 'Manage Users', icon: Users, roles: ['admin'] },
];

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string; // Title prop is for the page, typically rendered by the page component itself.
}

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


const DashboardLayout = ({ children, title = "Dashboard" }: DashboardLayoutProps) => {
  const { currentUser, loading } = useAuth();
  const pathname = usePathname();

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

  return (
    <div className="grid md:grid-cols-[280px_1fr] min-h-screen bg-background text-foreground">
      <aside className="bg-sidebar text-sidebar-foreground p-[30px_0] h-screen sticky top-0 shadow-[2px_0_15px_rgba(0,0,0,0.1)] hidden md:flex flex-col">
        <div className="flex items-center px-[25px] mb-10">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center mr-3">
            <Lightbulb className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-semibold text-white">Nexus Incubate</span>
        </div>
        <nav className="flex-grow overflow-y-auto">
          <ul className="list-none p-[0_15px]">
            {userNavItems.map((item) => (
              <li key={item.href} className="mb-2">
                <Link href={item.href} legacyBehavior passHref>
                  <a className={cn(
                    "flex items-center py-3 px-5 rounded-lg text-sidebar-foreground font-medium transition-all duration-300 ease-in-out hover:bg-sidebar-accent hover:text-white",
                    (pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))) && "bg-sidebar-accent text-white"
                  )}>
                    <item.icon className="mr-3 w-5 h-5" />
                    <span>{item.label}</span>
                    {item.badgeCount && (
                      <span className="ml-auto bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {item.badgeCount}
                      </span>
                    )}
                  </a>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="flex flex-col flex-1 overflow-hidden">
        {/* The global AppHeader (with user avatar, mobile menu toggle) is rendered by RootLayout.tsx */}
        {/* DashboardLayout focuses on the main content area and its specific sidebar. */}
        <main className="flex-1 p-6 md:p-10 overflow-y-auto relative">
          <FloatingShapes />
          {/* Page-specific titles (like "My Startup Ideas") are rendered by the children components */}
          <div className="relative z-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

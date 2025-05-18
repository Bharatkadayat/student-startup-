
"use client";

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar'; // Assuming this custom sidebar component exists
import { Home, Lightbulb, Users, FileText, MessageSquare, ShieldCheck, Briefcase } from 'lucide-react';
import type { UserRole } from '@/lib/types';
import Image from 'next/image';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { href: '/student/dashboard', label: 'My Ideas', icon: Lightbulb, roles: ['student'] },
  { href: '/student/submit-idea', label: 'Submit Idea', icon: FileText, roles: ['student'] },
  { href: '/mentor/dashboard', label: 'Review Ideas', icon: MessageSquare, roles: ['mentor'] },
  { href: '/admin/user-management', label: 'Manage Users', icon: Users, roles: ['admin'] },
];

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
}

const DashboardLayout = ({ children, title }: DashboardLayoutProps) => {
  const { currentUser, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Briefcase className="h-12 w-12 animate-spin text-primary" /> <span className="ml-4 text-xl">Loading Dashboard...</span></div>;
  }

  if (!currentUser) {
     // This should ideally be handled by a route guard redirecting to login
    return <div className="flex justify-center items-center h-screen text-destructive">Access Denied. Please log in.</div>;
  }

  const userNavItems = navItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex h-full">
        <Sidebar collapsible="icon" variant="sidebar" className="border-r">
          <SidebarHeader className="p-4 flex flex-col items-center">
             <Image src="https://placehold.co/100x40.png?text=Nexus" alt="Nexus Incubate Logo" width={100} height={40} className="mb-4 group-data-[collapsible=icon]:hidden" data-ai-hint="logo brand"/>
             <Image src="https://placehold.co/40x40.png?text=N" alt="Nexus Small" width={40} height={40} className="hidden group-data-[collapsible=icon]:block" data-ai-hint="logo small"/>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {userNavItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href} legacyBehavior passHref>
                    <SidebarMenuButton
                      isActive={pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))}
                      tooltip={item.label}
                      className="justify-start"
                    >
                      <item.icon className="h-5 w-5" />
                      <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col bg-background/70 backdrop-blur-sm">
          <header className="p-4 border-b bg-card/80 sticky top-0 z-30 flex items-center justify-between">
             <h1 className="text-2xl font-semibold text-foreground">{title || "Dashboard"}</h1>
            <div className="md:hidden">
              <SidebarTrigger />
            </div>
          </header>
          <div className="p-6 overflow-auto flex-grow">
            {children}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;

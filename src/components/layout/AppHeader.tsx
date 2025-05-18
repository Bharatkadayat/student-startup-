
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter, usePathname } from 'next/navigation';
import { useSidebar } from '@/components/ui/sidebar'; // Import useSidebar

const AppHeader = () => {
  const { currentUser, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { toggleSidebar, isMobile } = useSidebar(); // Get sidebar context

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

  const isDashboardPage = pathname.includes('/student') || pathname.includes('/mentor') || pathname.includes('/admin');

  return (
    // Conditional styling for header based on whether it's part of a dashboard layout
    <header className={cn(
      "sticky top-0 z-40",
      isDashboardPage ? "bg-transparent py-4 px-6 md:px-10" : "bg-card border-b border-border shadow-sm" 
    )}>
      <div className={cn(
        "flex justify-between items-center",
        !isDashboardPage && "container mx-auto px-4 py-3" // Apply container only for non-dashboard pages
      )}>
        {isDashboardPage && isMobile ? (
          <Button variant="ghost" size="icon" onClick={toggleSidebar} className="text-foreground">
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        ) : !isDashboardPage ? ( // Show logo link only on non-dashboard pages
          <Link href="/" className="text-2xl font-bold text-primary hover:opacity-80 transition-opacity">
            Nexus Incubate
          </Link>
        ) : <div /> /* Empty div to push user profile to the right on desktop dashboard header */}
        
        <nav className="flex items-center gap-2 md:gap-4">
          {/* Add any other global nav items here if needed */}
          {loading ? (
            <div className="h-10 w-10 rounded-full bg-muted animate-pulse"></div>
          ) : currentUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
                  <Avatar className="h-10 w-10 border-2 border-primary/50">
                    {/* <AvatarImage src="https://placehold.co/100x100.png" alt={currentUser.name} data-ai-hint="profile avatar" /> */}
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
             pathname !== '/login' && (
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

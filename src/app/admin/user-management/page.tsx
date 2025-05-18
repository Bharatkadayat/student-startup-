
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mockUsers } from '@/lib/mock-data';
import type { User } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { BarChart as BarChartIconLucide, LineChart as LineChartIconLucide, Users as UsersIcon, Shield, Lightbulb, MessageSquare, ClipboardCheck, UserCog, History, LogOut, Search as SearchIcon, Edit3, Trash2 } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, XAxis, YAxis, CartesianGrid, Bar } from 'recharts';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AD';

// Particle component (copied from Mentor/Student Dashboard)
const Particle = ({ delay, duration, size, top, left, colorClass }: { delay: number, duration: number, size: number, top: string, left: string, colorClass: string }) => (
  <div
    className={cn(
      "absolute rounded-full animate-float-particles opacity-30",
      colorClass
    )}
    style={{
      width: `${size}px`,
      height: `${size}px`,
      top,
      left,
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
    }}
  />
);

const UserManagementPage = () => {
  const { currentUser, logout } = useAuth();
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [filteredUsers, setFilteredUsers] = useState<User[]>(users);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const [particlesData, setParticlesData] = useState<Array<{ id: number; delay: number; duration: number; size: number; top: string; left: string; colorClass: string }>>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    const data = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      delay: Math.random() * 5,
      duration: Math.random() * 15 + 10,
      size: Math.random() * 100 + 50,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      colorClass: ['bg-primary/30', 'bg-accent-pink/30', 'bg-destructive/30'][Math.floor(Math.random() * 3)]
    }));
    setParticlesData(data);
  }, []);


  useEffect(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    const filtered = users.filter(user =>
      user.name.toLowerCase().includes(lowerSearchTerm) ||
      user.email.toLowerCase().includes(lowerSearchTerm) ||
      user.role.toLowerCase().includes(lowerSearchTerm)
    );
    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  const handleDeleteUser = (userId: string) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
    toast({
      title: "User Action",
      description: `Revoking access for user ${userId} (simulated).`,
      variant: "destructive"
    });
  };

  const handleAddUser = () => {
    toast({ title: "Feature Coming Soon", description: "Adding new users will be available shortly." });
  };
  const handleEditUser = (userId: string) => {
    toast({ title: "Feature Coming Soon", description: `Editing user ${userId} will be available shortly.` });
  };

  const stats = useMemo(() => ({
    totalUsers: users.length,
    activeIdeas: 87, // Placeholder
    messages: 256,   // Placeholder
    pendingActions: 19 // Placeholder
  }), [users]);

  const chartData = [
    { month: "Jan", ideas: 12, reviews: 8 },
    { month: "Feb", ideas: 19, reviews: 15 },
    { month: "Mar", ideas: 28, reviews: 22 },
    { month: "Apr", ideas: 42, reviews: 30 },
    { month: "May", ideas: 37, reviews: 29 },
  ];

  const chartConfig = {
    ideas: { label: "Ideas Submitted", color: "hsl(var(--accent))" },
    reviews: { label: "Mentor Reviews", color: "hsl(var(--accent-pink))" },
  } satisfies React.ComponentProps<typeof ChartContainer>["config"];

  const recentActivity = [
    { id: 1, icon: Lightbulb, action: "New idea submitted", details: '"EcoSort AI" by Alex Chen', time: "2 min ago", color: "text-accent" },
    { id: 2, icon: UserCog, action: "User role changed", details: "Dr. Lee promoted to Mentor", time: "15 min ago", color: "text-destructive" },
    { id: 3, icon: MessageSquare, action: "Feedback provided", details: "For 'ConnectU' by Bob", time: "1 hour ago", color: "text-primary" },
  ];

  if (!hasMounted) { // Prevents flash of unstyled content or hydration errors related to random particles
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]">
        <Shield className="h-16 w-16 animate-pulse text-primary mb-4" />
        <p className="text-xl text-white">Loading Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        {particlesData.map(p => <Particle key={p.id} {...p} />)}
      </div>

      <div className="max-w-screen-2xl mx-auto p-4 md:p-8 dashboard-grid"> {/* Custom grid class to mimic .dashboard */}
        {/* Header */}
        <header className="glass-panel-mentor col-span-12 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-primary to-destructive rounded-xl flex items-center justify-center animate-pulse-subtle shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-destructive to-destructive/70 bg-clip-text text-transparent">
              Nexus Admin
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {currentUser && (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-destructive flex items-center justify-center text-xl font-semibold shadow-md">
                    {getInitials(currentUser.name)}
                </div>
            )}
             <Button
              onClick={logout}
              variant="ghost"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/30 p-2.5 rounded-lg shadow-md backdrop-blur-sm"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Quick Stats */}
        {[
          { icon: UsersIcon, title: "Total Users", value: stats.totalUsers, change: "↑12 this week", color: "text-accent" },
          { icon: Lightbulb, title: "Active Ideas", value: stats.activeIdeas, change: "↑23% growth", color: "text-accent-pink" },
          { icon: MessageSquare, title: "Messages", value: stats.messages, change: "64 unread", color: "text-white" },
          { icon: ClipboardCheck, title: "Pending Actions", value: stats.pendingActions, change: "↓3 resolved", color: "text-destructive" },
        ].map((stat, idx) => (
          <div key={idx} className="glass-panel-mentor col-span-12 sm:col-span-6 lg:col-span-3 flex flex-col items-center text-center p-6">
            <stat.icon className={cn("w-10 h-10 mb-3", stat.color)} strokeWidth={1.5} />
            <h3 className="text-sm font-medium text-slate-300 mb-1">{stat.title}</h3>
            <div className="text-4xl font-bold relative metric-value-animated my-1" data-value={stat.value}>
              {stat.value}
            </div>
            <p className="text-xs text-slate-400 mt-1">{stat.change}</p>
          </div>
        ))}
        
        {/* User Management Table */}
        <div className="glass-panel-mentor col-span-12 lg:col-span-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><UserCog className="mr-3 w-6 h-6 text-primary" />User Management</h2>
          <div className="mb-4 flex flex-col sm:flex-row justify-between items-center gap-2">
            <div className="relative w-full sm:w-auto flex-grow sm:flex-grow-0">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="search"
                placeholder="Search users..."
                className="w-full sm:w-64 pl-10 bg-white/5 border-white/10 text-white placeholder-slate-400 focus:border-accent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button onClick={handleAddUser} className="bg-primary hover:bg-primary/80 text-primary-foreground">
              <UsersIcon className="mr-2 h-4 w-4" /> Add User
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table className="min-w-full admin-data-table"> {/* Custom class for styling */}
              <TableHeader>
                <TableRow className="border-b-0">
                  <TableHead className="text-accent">Name</TableHead>
                  <TableHead className="text-accent">Email</TableHead>
                  <TableHead className="text-accent">Role</TableHead>
                  <TableHead className="text-accent">Joined</TableHead>
                  <TableHead className="text-accent text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length > 0 ? filteredUsers.map((user, index) => (
                  <TableRow key={user.id} className="border-b-0 animate-fadeInRow" style={{animationDelay: `${index * 0.05}s`}}>
                    <TableCell className="font-medium py-4 px-3">{user.name}</TableCell>
                    <TableCell className="py-4 px-3">{user.email}</TableCell>
                    <TableCell className="py-4 px-3">
                      <span className={cn(
                        "role-badge",
                        user.role === 'admin' && 'role-admin',
                        user.role === 'mentor' && 'role-mentor',
                        user.role === 'student' && 'role-student'
                      )}>
                        {user.role}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 px-3">{format(new Date(), "MMM dd, yyyy")}</TableCell> {/* Placeholder date */}
                    <TableCell className="text-right space-x-2 py-4 px-3">
                      <Button variant="outline" size="sm" onClick={() => handleEditUser(user.id)} className="bg-primary/80 hover:bg-primary text-white border-primary/50">
                        <Edit3 className="mr-1 h-3 w-3" /> Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" disabled={user.role === 'admin'} className="bg-destructive/80 hover:bg-destructive">
                            <Trash2 className="mr-1 h-3 w-3" /> Revoke
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-slate-800 text-white border-slate-700">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-300">
                              This action will revoke access for {user.name}. This can be undone by an admin.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="text-slate-300 border-slate-600 hover:bg-slate-700">Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteUser(user.id)} className="bg-destructive hover:bg-destructive/90">
                              Revoke Access
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-slate-400">
                      No users found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* System Analytics */}
        <div className="glass-panel-mentor col-span-12 lg:col-span-4">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><LineChartIconLucide className="mr-3 w-6 h-6 text-accent" />System Analytics</h2>
          <div className="h-[300px] w-full relative">
             <ChartContainer config={chartConfig} className="h-full w-full">
                <BarChart accessibilityLayer data={chartData} margin={{ top: 20, right: 0, left: -20, bottom: 5 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => value.slice(0, 3)} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                  <ChartTooltip content={<ChartTooltipContent hideIndicator />} cursorClassName="fill-zinc-800" />
                  <Bar dataKey="ideas" fill="var(--color-ideas)" radius={4} />
                  <Bar dataKey="reviews" fill="var(--color-reviews)" radius={4} />
                </BarChart>
              </ChartContainer>
          </div>
        </div>

         {/* Recent Activity */}
        <div className="glass-panel-mentor col-span-12">
            <h2 className="text-xl font-semibold mb-4 flex items-center"><History className="mr-3 w-6 h-6 text-accent-pink" />Recent Activity</h2>
            <div className="space-y-3">
                {recentActivity.map((activity, index) => (
                    <div key={activity.id} className="bg-white/5 p-3 rounded-lg animate-fadeInRow" style={{animationDelay: `${index * 0.1}s`}}>
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center">
                                <span className={cn("w-2 h-2 rounded-full mr-2", 
                                    activity.icon === Lightbulb ? "bg-accent" :
                                    activity.icon === UserCog ? "bg-destructive" : "bg-primary"
                                )}></span>
                                <activity.icon className={cn("w-4 h-4 mr-2", activity.color)} />
                                <span className="font-medium text-slate-200">{activity.action}</span>
                            </div>
                            <span className="text-xs text-slate-400">{activity.time}</span>
                        </div>
                        <p className="text-xs text-slate-300 ml-10">{activity.details}</p>
                    </div>
                ))}
            </div>
        </div>

      </div>
    </div>
  );
};

export default UserManagementPage;

    

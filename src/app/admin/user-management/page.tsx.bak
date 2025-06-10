
"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mockUsers, mockActivityLog, mockIdeas, mockFeedback, addActivityLogEntry } from '@/lib/mock-data';
import type { User, UserRole, ActivityLogEntry, Idea } from '@/lib/types';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { BarChart as BarChartIconLucide, LineChart as LineChartIconLucide, Users as UsersIcon, Shield, Lightbulb, MessageSquare as MessageSquareIcon, ClipboardCheck, UserCog, History, LogOut, Search as SearchIcon, Edit3, Trash2, UserCircle2, Settings, MessagesSquare } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, XAxis, YAxis, CartesianGrid, Bar, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface ParticleProps {
  id: number;
  delay: number;
  duration: number;
  size: number;
  top: string;
  left: string;
  colorClass: string;
}

const Particle = React.memo(({ delay, duration, size, top, left, colorClass }: ParticleProps) => (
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
));
Particle.displayName = 'Particle';


const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AD';

const addUserFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  role: z.enum(["student", "mentor", "admin"], {
    required_error: "Please select a role.",
  }),
});

type AddUserFormValues = z.infer<typeof addUserFormSchema>;

const UserManagementPage = () => {
  const { currentUser, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [activityLogState, setActivityLogState] = useState<ActivityLogEntry[]>([]);
  const [particlesData, setParticlesData] = useState<ParticleProps[]>([]);

  useEffect(() => {
    const sortedLog = [...mockActivityLog].sort((a, b) => parseISO(b.timestamp).getTime() - parseISO(a.timestamp).getTime());
    setActivityLogState(sortedLog.slice(0, 3));
  }, [mockActivityLog]); // Re-run if mockActivityLog reference changes (it does when items are unshifted)

  const [filteredUsers, setFilteredUsers] = useState<User[]>(users);
  const [searchTerm, setSearchTerm] = useState('');
  const [hasMounted, setHasMounted] = useState(false);
  const [isAddUserDialogOpen, setIsAddUserDialogOpen] = useState(false);


  useEffect(() => {
    setHasMounted(true);
    const data = Array.from({ length: 20 }).map((_, i) => { // Admin page specific particles
      const particleColors = ['bg-accent/30', 'bg-accent-pink/30', 'bg-destructive/30'];
      return {
        id: i,
        delay: Math.random() * 5,
        duration: Math.random() * 15 + 10,
        size: Math.random() * 100 + 50,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        colorClass: particleColors[Math.floor(Math.random() * particleColors.length)]
      };
    });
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

  const addUserForm = useForm<AddUserFormValues>({
    resolver: zodResolver(addUserFormSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "student",
    },
  });

  const onSubmitAddUser = (data: AddUserFormValues) => {
    const newUser: User = {
      id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: data.name,
      email: data.email,
      role: data.role as UserRole,
      password: 'password123', 
    };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    
    // Update the global mock array - this is not ideal but works for mock data
    const userIndex = mockUsers.findIndex(u => u.id === newUser.id);
    if (userIndex === -1) {
        mockUsers.push(newUser);
    } else {
        mockUsers[userIndex] = newUser;
    }


    if (currentUser) {
        addActivityLogEntry({
            type: 'user_added',
            description: `${currentUser.name || 'Admin'} added new user "${newUser.name}" as ${newUser.role}.`,
            relatedId: newUser.id,
            userName: currentUser.name,
            targetName: newUser.name,
        });
        const sortedLog = [...mockActivityLog].sort((a, b) => parseISO(b.timestamp).getTime() - parseISO(a.timestamp).getTime());
        setActivityLogState(sortedLog.slice(0, 3));
    }

    toast({
      title: "User Added Successfully",
      description: `${newUser.name} has been added as a ${newUser.role}.`,
    });
    setIsAddUserDialogOpen(false);
    addUserForm.reset();
  };

  const handleDeleteUser = (userId: string) => {
    const userToDelete = users.find(user => user.id === userId);
    const updatedUsers = users.filter(user => user.id !== userId);
    setUsers(updatedUsers);
    
    const userIndexInMock = mockUsers.findIndex(u => u.id === userId);
    if (userIndexInMock !== -1) {
        mockUsers.splice(userIndexInMock, 1);
    }

    toast({
      title: "User Access Revoked",
      description: `Access for ${userToDelete?.name || `user ${userId}`} has been revoked.`,
      variant: "destructive"
    });
  };

  const handleEditUser = (userId: string) => {
    toast({ title: "Feature Coming Soon", description: `Editing user ${userId} will be available shortly.` });
  };

  const handleActivityClick = (activity: ActivityLogEntry) => {
    let toastTitle = "Activity Detail";
    let toastDescription = activity.description;

    if (activity.type === 'idea_submission' && activity.relatedId) {
      const idea = mockIdeas.find(i => i.id === activity.relatedId);
      toastTitle = "Idea Submitted";
      toastDescription = `${activity.userName} submitted "${idea?.title || activity.targetName}". Idea ID: ${activity.relatedId}`;
    } else if (activity.type === 'feedback_provided' && activity.relatedId) {
      const feedback = mockFeedback.find(f => f.id === activity.relatedId);
      const idea = feedback ? mockIdeas.find(i => i.id === feedback.ideaId) : undefined;
      toastTitle = "Feedback Provided";
      toastDescription = `${activity.userName} provided feedback for "${idea?.title || activity.targetName}". Feedback ID: ${activity.relatedId}`;
    } else if (activity.type === 'user_added' && activity.relatedId) {
        toastTitle = "User Added";
        toastDescription = `User "${activity.targetName}" (ID: ${activity.relatedId}) was added by ${activity.userName}.`;
    } else if (activity.type === 'user_role_changed') {
        toastTitle = "User Role Changed";
        toastDescription = `${activity.description}`; // Uses userName from description
    }

    toast({
      title: toastTitle,
      description: toastDescription,
      duration: 5000,
    });
  };

  const handleMessagesClick = () => {
    toast({
      title: "Coming Soon!",
      description: "The messaging feature will be available shortly.",
    });
  };

  const stats = useMemo(() => ({
    totalUsers: users.length,
    activeIdeas: mockIdeas.filter(idea => idea.status !== 'Draft' && idea.status !== 'Rejected').length, 
    messages: mockFeedback.length, 
    pendingActions: mockIdeas.filter(idea => idea.status === 'Pending Review').length 
  }), [users]);

  const chartData = [
    { month: "Jan", ideas: 12, reviews: 8 },
    { month: "Feb", ideas: 19, reviews: 15 },
    { month: "Mar", ideas: 28, reviews: 22 },
    { month: "Apr", ideas: 42, reviews: 30 },
    { month: "May", ideas: 37, reviews: 29 },
  ];

  const chartConfig = {
    ideas: { label: "Ideas Submitted", color: "hsl(var(--accent))" }, // Using main accent (cyan/teal)
    reviews: { label: "Mentor Reviews", color: "hsl(var(--accent-pink))" }, // Using pink accent
  } satisfies React.ComponentProps<typeof ChartContainer>["config"];

  if (!hasMounted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0f0c29]"> 
        <Shield className="h-16 w-16 animate-pulse text-primary mb-4" />
        <p className="text-xl text-white">Loading Nexus Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#0f0c29] text-white flex flex-col overflow-hidden">
        <div className="absolute inset-0 -z-10">
            {particlesData.map(p => <Particle key={p.id} {...p} />)}
        </div>
      <div className="dashboard-grid max-w-[1800px] mx-auto p-8 w-full z-0 flex-1 flex flex-col">
        <header className="glass-panel-mentor col-span-12 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-primary to-destructive rounded-xl flex items-center justify-center animate-pulse-subtle shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-bold">
                <span className="text-white">Nexus</span> <span className="text-destructive">Admin</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 p-2 rounded-lg" onClick={handleMessagesClick} aria-label="Messages">
                <MessagesSquare className="h-5 w-5" />
            </Button>
             {currentUser && (
               <DropdownMenu>
                <DropdownMenuTrigger asChild>
                   <Button variant="ghost" className="relative h-12 w-12 rounded-full p-0">
                     <Avatar className="h-12 w-12">
                       <AvatarFallback className="bg-gradient-to-br from-primary to-destructive text-xl font-semibold shadow-md">
                         {getInitials(currentUser.name)}
                       </AvatarFallback>
                     </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-slate-800/90 text-white border-slate-700 backdrop-blur-md" align="end">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                      <p className="text-xs leading-none text-slate-300">{currentUser.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-700"/>
                  <DropdownMenuItem onClick={() => router.push('/profile')} className="hover:!bg-slate-700 focus:!bg-slate-700 cursor-pointer">
                    <UserCircle2 className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => toast({ title: "Settings", description: "Settings page coming soon!"})} className="hover:!bg-slate-700 focus:!bg-slate-700 cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={logout} className="hover:!bg-slate-700 focus:!bg-slate-700 cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </header>

        <div className="col-span-12 flex flex-col sm:flex-row gap-6">
          {[
            { icon: UsersIcon, title: "Total Users", value: stats.totalUsers, change: "↑12 this week", color: "text-accent" },
            { icon: Lightbulb, title: "Active Ideas", value: stats.activeIdeas, change: "↑23% growth", color: "text-accent-pink" },
            { icon: MessageSquareIcon, title: "Total Feedback", value: stats.messages, change: "Recent activity", color: "text-white" },
            { icon: ClipboardCheck, title: "Pending Actions", value: stats.pendingActions, change: "Needs attention", color: "text-destructive" },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="glass-panel-mentor flex-1 flex flex-col items-center text-center p-3" 
            >
              <stat.icon className={cn("w-6 h-6 mb-1", stat.color)} strokeWidth={1.5} />
              <h3 className="text-xs font-medium text-slate-300 mb-0.5">{stat.title}</h3>
              <div className="text-xl stat-value metric-value-animated my-0" data-value={stat.value}>
                {stat.value}
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">{stat.change}</p>
            </div>
          ))}
        </div>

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
            <Dialog open={isAddUserDialogOpen} onOpenChange={setIsAddUserDialogOpen}>
              <DialogTrigger asChild>
                <Button className="action-btn-admin-primary">
                  <UsersIcon className="mr-2 h-4 w-4" /> Add User
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-800 text-white border-slate-700 sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New User</DialogTitle>
                  <DialogDescription className="text-slate-300">
                    Fill in the details below to add a new user to the system.
                  </DialogDescription>
                </DialogHeader>
                <Form {...addUserForm}>
                  <form onSubmit={addUserForm.handleSubmit(onSubmitAddUser)} className="space-y-6 py-4">
                    <FormField
                      control={addUserForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. John Doe" {...field} className="bg-slate-700 border-slate-600 text-white placeholder-slate-400" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addUserForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="e.g. john.doe@example.com" {...field} className="bg-slate-700 border-slate-600 text-white placeholder-slate-400" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addUserForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                                <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-slate-800 text-white border-slate-700">
                              <SelectItem value="student">Student</SelectItem>
                              <SelectItem value="mentor">Mentor</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <DialogClose asChild>
                         <Button type="button" variant="outline" className="text-slate-300 border-slate-600 hover:bg-slate-700 hover:text-white">
                           Cancel
                         </Button>
                      </DialogClose>
                      <Button type="submit" className="action-btn-admin-primary">Add User</Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
          <div className="overflow-x-auto">
            <Table className="min-w-full admin-data-table">
              <TableHeader>
                <TableRow className="border-b-0">
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>{/*
                */filteredUsers.length > 0 ? filteredUsers.map((user, index) => (
                  <TableRow key={user.id} style={{animationDelay: `${index * 0.05}s`}} className="border-b-0">{/*
                  */}<TableCell className="font-medium">{user.name}</TableCell>{/*
                  */}<TableCell>{user.email}</TableCell>{/*
                  */}<TableCell>
                        <span className={cn(
                          "role-badge",
                          user.role === 'admin' && 'role-admin',
                          user.role === 'mentor' && 'role-mentor',
                          user.role === 'student' && 'role-student'
                        )}>
                          {user.role}
                        </span>
                      </TableCell>{/*
                  */}<TableCell>Jan 01, 2024</TableCell>{/*
                  */}<TableCell className="text-right">
                        <Button onClick={() => handleEditUser(user.id)} className="action-btn-admin-primary">
                          <Edit3 className="mr-1 h-3 w-3" /> Edit
                        </Button>{/*
                        */}<AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button className="action-btn-admin-danger" disabled={(currentUser?.id === user.id && user.role === 'admin') || (user.role === 'admin' && users.filter(u => u.role === 'admin').length <=1 && currentUser?.id !== user.id )}>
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
                      </TableCell>{/*
                */}</TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-slate-400">
                      No users found matching your search.
                    </TableCell>
                  </TableRow>
                )}{/*
              */}</TableBody>
            </Table>
          </div>
        </div>

        <div className="glass-panel-mentor col-span-12 lg:col-span-4 flex flex-col min-h-[360px]">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><LineChartIconLucide className="mr-3 w-6 h-6 text-accent-pink" />System Analytics</h2>
          <div className="h-[300px] w-full relative mt-4 flex-grow">
            <ChartContainer config={chartConfig} className="h-full w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart accessibilityLayer data={chartData} margin={{ top: 20, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => value.slice(0, 3)} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                  <ChartTooltip content={<ChartTooltipContent config={chartConfig} hideIndicator />} cursorClassName="fill-zinc-800" />
                  <Bar dataKey="ideas" fill="var(--color-ideas)" radius={4} />
                  <Bar dataKey="reviews" fill="var(--color-reviews)" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </div>

        <div className="glass-panel-mentor col-span-12">
            <h2 className="text-xl font-semibold mb-4 flex items-center"><History className="mr-3 w-6 h-6 text-accent-pink" />Recent Activity</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                {activityLogState.length > 0 ? activityLogState.map((activity, index) => {
                    let IconComponent = Lightbulb;
                    let iconColor = "text-accent";
                    let dotColor = "bg-accent";

                    if (activity.type === 'feedback_provided') {
                        IconComponent = MessagesSquare;
                        iconColor = "text-primary";
                        dotColor = "bg-primary";
                    } else if (activity.type === 'user_role_changed') {
                        IconComponent = UserCog;
                        iconColor = "text-destructive";
                        dotColor = "bg-destructive";
                    } else if (activity.type === 'user_added') {
                        IconComponent = UsersIcon;
                        iconColor = "text-green-400";
                        dotColor = "bg-green-400";
                    }

                    return (
                        <div
                            key={activity.id}
                            className="bg-white/5 p-4 rounded-xl animate-fadeInRow cursor-pointer hover:bg-white/10 transition-colors"
                            style={{animationDelay: `${index * 0.1}s`}}
                            onClick={() => handleActivityClick(activity)}
                        >
                            <div className="flex items-center justify-between text-sm mb-1.5">
                                <div className="flex items-center">
                                    <span className={cn("w-2.5 h-2.5 rounded-full mr-3", dotColor)}></span>
                                    <IconComponent className={cn("w-4 h-4 mr-2", iconColor)} />
                                    <span className="font-medium text-slate-200 capitalize">{activity.type.replace(/_/g, ' ')}</span>
                                </div>
                                <span className="text-xs text-slate-400">{format(parseISO(activity.timestamp), "MMM dd, HH:mm")}</span>
                            </div>
                            <p className="text-sm text-slate-300 pl-7 line-clamp-2">{activity.description}</p>
                        </div>
                    );
                }) : (
                  <p className="text-slate-400 text-center col-span-full py-4">No recent activity to display.</p>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagementPage;


"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas, mockUsers } from '@/lib/mock-data';
import type { Idea } from '@/lib/types';
import Link from 'next/link';
import { Lightbulb, User, Inbox, MessageSquare, Users as UsersIconLucide, Activity, GraduationCap, Search, Eye, Brain, Recycle, LogOut, UserCircle2, ShoppingBag, ClipboardList, CheckCircle2, Clock, AlertCircle, ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, parseISO, differenceInHours } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from 'next/navigation';

const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || 'U';

// Particle component for background effect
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

const StatusBadge = ({ status }: { status: Idea['status'] }) => {
  let icon;
  let textClass;

  switch (status) {
    case 'Pending Review':
      icon = <Clock className="h-3 w-3 mr-1.5" />;
      textClass = 'status-badge-mentor-card-pending';
      break;
    case 'Under Review':
      icon = <ClipboardList className="h-3 w-3 mr-1.5" />;
      textClass = 'status-badge-mentor-card-under-review';
      break;
    case 'FeedbackProvided':
      icon = <CheckCircle2 className="h-3 w-3 mr-1.5" />;
      textClass = 'status-badge-mentor-card-feedback';
      break;
    default:
      icon = <Clock className="h-3 w-3 mr-1.5" />;
      textClass = 'status-badge-mentor-card-pending';
  }
  return (
    <span className={cn("status-badge-mentor-card", textClass)}>
      {icon}
      {status}
    </span>
  );
};

const IdeaIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("artisan")) return <ShoppingBag className="h-5 w-5 mr-2 text-purple-400" />;
  if (lowerTitle.includes("ai") || lowerTitle.includes("buddy") || lowerTitle.includes("learning")) return <Brain className="h-5 w-5 mr-2 text-accent" />;
  if (lowerTitle.includes("eco") || lowerTitle.includes("sort") || lowerTitle.includes("waste")) return <Recycle className="h-5 w-5 mr-2 text-green-400" />;
  if (lowerTitle.includes("connectu")) return <UsersIconLucide className="h-5 w-5 mr-2 text-blue-400" />;
  return <Lightbulb className="h-5 w-5 mr-2 text-yellow-400" />;
};


const MentorDashboardPage = () => {
  const { currentUser, logout } = useAuth();
  const router = useRouter();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [filteredIdeas, setFilteredIdeas] = useState<Idea[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [particlesData, setParticlesData] = useState<Array<{id: number; delay: number; duration: number; size: number; top: string; left: string; colorClass: string}>>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    const data = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      delay: Math.random() * 5,
      duration: Math.random() * 15 + 10,
      size: Math.random() * 80 + 40,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      colorClass: ['bg-primary/30', 'bg-accent/30', 'bg-accent-pink/30'][Math.floor(Math.random() * 3)]
    }));
    setParticlesData(data);
  }, []);

  useEffect(() => {
    setIsLoading(true);
    const relevantIdeas = mockIdeas.sort((a,b) => parseISO(b.submissionDate).getTime() - parseISO(a.submissionDate).getTime());
    setIdeas(relevantIdeas);
    setFilteredIdeas(relevantIdeas);
    setIsLoading(false);
  }, []);

  const stats = useMemo(() => ({
    pendingReviews: ideas.filter(idea => idea.status === 'Pending Review' || idea.status === 'Under Review').length,
    unreadIdeas: ideas.filter(idea => idea.status === 'Pending Review').length, 
    activeStudents: new Set(ideas.map(idea => idea.studentId)).size,
    responseRate: 87, 
  }), [ideas]);


  useEffect(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    const filtered = ideas.filter(idea =>
      idea.title.toLowerCase().includes(lowerSearchTerm) ||
      (idea.studentName && idea.studentName.toLowerCase().includes(lowerSearchTerm))
    );
    setFilteredIdeas(filtered);
  }, [searchTerm, ideas]);


  if (!currentUser && !isLoading && !hasMounted) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]">
            <p className="text-xl text-white">Please log in to view your dashboard.</p>
            <Button onClick={() => router.push('/login')} className="mt-4 bg-primary hover:bg-primary/90">Login</Button>
        </div>
    );
  }

  return (
    <div className="relative flex-1 flex flex-col text-white overflow-hidden">
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]" />
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        {hasMounted && particlesData.map(p => <Particle key={p.id} {...p} />)}
      </div>

      <div className="relative z-0 px-6 pb-6 pt-2 md:px-10 md:pb-10 md:pt-4 max-w-[1400px] mx-auto w-full">
        <header className="glass-panel-mentor mb-6 flex justify-between items-center">
          <div className="logo flex items-center gap-3">
            <div className="logo-icon w-10 h-10 md:w-12 md:h-12 bg-gradient-to-r from-primary to-accent rounded-xl flex items-center justify-center animate-pulse-subtle shadow-lg">
              <Lightbulb className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
            <h1 className="logo-text text-2xl md:text-3xl font-bold bg-gradient-to-r from-white via-accent to-primary bg-clip-text text-transparent">
              Nexus
            </h1>
          </div>
           <div className="flex items-center gap-3">
            {currentUser && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 md:h-12 md:h-12 rounded-full p-0">
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-primary to-accent-pink flex items-center justify-center text-base md:text-xl font-semibold shadow-md cursor-pointer">
                      {getInitials(currentUser.name)}
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-slate-800/90 text-white border-slate-700 backdrop-blur-md" align="end">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                      <p className="text-xs leading-none text-slate-300">{currentUser.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-700" />
                  <DropdownMenuItem onClick={() => router.push('/profile')} className="hover:!bg-slate-700 focus:!bg-slate-700 cursor-pointer">
                    <UserCircle2 className="mr-2 h-4 w-4" />
                    <span>Profile</span>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { icon: Inbox, title: "Pending Reviews", value: stats.pendingReviews, change: `${stats.pendingReviews > 0 ? '↑' : ''}${mockIdeas.filter(idea => idea.status === "Pending Review" && hasMounted && differenceInHours(new Date(), parseISO(idea.submissionDate)) <= 24).length} today`, color: "text-accent" },
            { icon: MessageSquare, title: "Unread Ideas", value: stats.unreadIdeas, change: "New", color: "text-accent-pink" },
            { icon: UsersIconLucide, title: "Active Students", value: stats.activeStudents, change: "↔ steady", color: "text-white" },
            { icon: Activity, title: "Response Rate", value: `${stats.responseRate}%`, change: "avg", color: "text-accent" },
          ].map((metric, idx) => (
            <div key={idx} className="glass-panel-mentor flex flex-col items-center text-center p-6 rounded-2xl">
              <metric.icon className={cn("w-8 h-8 mb-2", metric.color)} strokeWidth={1.5}/>
              <h3 className="text-sm font-medium text-slate-300 mb-1">{metric.title}</h3>
              <div className="text-3xl md:text-4xl font-bold relative metric-value-animated my-1" data-value={metric.value}>
                {metric.value}
              </div>
              <p className="text-xs text-slate-400 mt-1">{metric.change}</p>
            </div>
          ))}
        </div>

        <div className="glass-panel-mentor mb-6 p-4 flex items-center rounded-xl">
            <Search className="h-5 w-5 text-slate-400 mr-3"/>
            <input
                type="search"
                placeholder="Search submissions by title or student..."
                className="w-full bg-transparent text-white placeholder-slate-400 focus:outline-none text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>

        <div className="glass-panel-mentor p-6 rounded-2xl">
          <h2 className="text-xl md:text-2xl font-semibold mb-6 flex items-center text-slate-100">
            <GraduationCap className="mr-3 w-6 h-6 md:w-7 md:h-7 text-primary" /> Student Submissions
          </h2>
          {isLoading ? (
            <p className="text-center py-8 text-lg">Loading ideas...</p>
          ) : filteredIdeas.length === 0 ? (
            <div className="text-center py-10">
              <MessageSquare className="mx-auto h-16 w-16 text-slate-400 mb-4" />
              <p className="text-xl font-semibold mb-2">All Caught Up!</p>
              <p className="text-slate-300">No submissions matching your criteria.</p>
            </div>
          ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredIdeas.map((idea) => {
                const isNew = hasMounted && differenceInHours(new Date(), parseISO(idea.submissionDate)) < 24 * 3;
                const hasIssues = idea.title.toLowerCase().includes("connectu"); 
                const completedMilestones = idea.milestones?.filter(m => m.status === 'Completed').length || 0;
                const totalMilestones = idea.milestones?.length || 0;

                return (
                  <Link key={idea.id} href={`/mentor/review/${idea.id}`} legacyBehavior>
                    <a
                       className={cn(
                        "glass-panel-mentor student-card", 
                        isNew && "student-card-new-badge"
                       )}
                       style={{animationDelay: `${(filteredIdeas.indexOf(idea) % 6) * 0.07}s`}}
                    >
                      {hasIssues && (
                        <div className="issues-badge-mentor-card">
                          <AlertCircle className="h-3 w-3 mr-1" /> {mockIdeas.filter(i => i.studentId === idea.studentId).length} Issues
                        </div>
                      )}
                      <div className="flex items-center">
                         <div className={cn(
                          "w-14 h-14 rounded-full flex items-center justify-center text-lg font-semibold mr-4 shrink-0",
                          "bg-gradient-to-br from-primary to-accent text-white shadow-md"
                        )}>
                          {getInitials(idea.studentName)}
                        </div>
                        <div>
                          <div className="student-name text-base font-semibold text-slate-100 mb-1">
                              <span className="typing-text-effect">{idea.studentName || 'Unknown Student'}</span>
                          </div>
                           <div className={cn(
                              "text-xs",
                              (idea.status === 'Pending Review' || idea.status === 'Under Review') ? "status-mentor-text-pending" : "status-mentor-text-reviewed"
                            )}>
                              {idea.status}
                            </div>
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className={cn(
                          "message-bubble-mentor",
                          (idea.status === 'Pending Review' || idea.status === 'Under Review') && "unread"
                        )}>
                           {idea.description}
                        </div>
                      </div>
                       {totalMilestones > 0 && (
                          <div className="text-xs text-slate-300 mt-3 pt-3 border-t border-glass-border/30 flex items-center">
                            <ListChecks className="w-4 h-4 mr-1.5 text-primary/80" />
                            Milestones: {completedMilestones}/{totalMilestones} completed
                          </div>
                        )}
                    </a>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MentorDashboardPage;


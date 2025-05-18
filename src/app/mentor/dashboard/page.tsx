
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas } from '@/lib/mock-data';
import type { Idea } from '@/lib/types';
import Link from 'next/link';
import { Lightbulb, User, Inbox, MessageSquare, Users as UsersIcon, Activity, GraduationCap, Search, Eye, Edit, Brain, Recycle, LogOut, UserCircle2, LayoutDashboard } from 'lucide-react';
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

  const stats = useMemo(() => ({
    pendingReviews: ideas.filter(idea => idea.status === 'Pending Review' || idea.status === 'Under Review').length,
    unreadMessages: ideas.filter(idea => idea.status === 'Pending Review').length, // Simplified, ideally real unread count
    activeStudents: new Set(ideas.map(idea => idea.studentId)).size,
    responseRate: 87, // Placeholder
  }), [ideas]);

  useEffect(() => {
    // Simulate fetching data
    const relevantIdeas = mockIdeas.filter(idea =>
      idea.status === 'Pending Review' || idea.status === 'Under Review' || idea.status === 'FeedbackProvided'
    ).sort((a,b) => parseISO(b.submissionDate).getTime() - parseISO(a.submissionDate).getTime());
    setIdeas(relevantIdeas);
    setFilteredIdeas(relevantIdeas);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    const filtered = ideas.filter(idea =>
      idea.title.toLowerCase().includes(lowerSearchTerm) ||
      idea.studentName?.toLowerCase().includes(lowerSearchTerm)
    );
    setFilteredIdeas(filtered);
  }, [searchTerm, ideas]);

  const IdeaIcon = ({ title }: { title: string }) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes("ai") || lowerTitle.includes("buddy") || lowerTitle.includes("learning")) return <Brain className="h-5 w-5 mr-2 text-accent" />;
    if (lowerTitle.includes("eco") || lowerTitle.includes("sort") || lowerTitle.includes("waste")) return <Recycle className="h-5 w-5 mr-2 text-green-400" />;
    if (lowerTitle.includes("connect")) return <UsersIcon className="h-5 w-5 mr-2 text-blue-400" />;
    return <Lightbulb className="h-5 w-5 mr-2 text-yellow-400" />;
  };

  if (!currentUser && !isLoading) {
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
        {particlesData.map(p => <Particle key={p.id} {...p} />)}
      </div>

      <div className="relative z-0 flex-1 px-6 pb-6 pt-2 md:px-10 md:pb-10 md:pt-4 max-w-screen-2xl mx-auto w-full">
        <header className="glass-panel-mentor mb-8 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-primary to-accent rounded-xl flex items-center justify-center animate-pulse-subtle shadow-lg">
              <Lightbulb className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-accent to-primary bg-clip-text text-transparent">
              Nexus Mentor
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {currentUser && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                   <Button variant="ghost" className="relative h-12 w-12 rounded-full p-0">
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-primary to-accent-pink flex items-center justify-center text-xl font-semibold shadow-md cursor-pointer">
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
            { icon: Inbox, title: "Pending Reviews", value: stats.pendingReviews, change: "↑2 today", color: "text-accent" },
            { icon: MessageSquare, title: "Unread Ideas", value: stats.unreadMessages, change: "New", color: "text-accent-pink" },
            { icon: UsersIcon, title: "Active Students", value: stats.activeStudents, change: "↔ steady", color: "text-blue-400" },
            { icon: Activity, title: "Response Rate", value: `${stats.responseRate}%`, change: "avg", color: "text-green-400" },
          ].map((metric, idx) => (
            <div key={idx} className="glass-panel-mentor flex flex-col items-center text-center p-6">
              <metric.icon className={cn("w-10 h-10 mb-3", metric.color)} strokeWidth={1.5}/>
              <h3 className="text-sm font-medium text-slate-300 mb-1">{metric.title}</h3>
              <div className="text-4xl font-bold relative metric-value-animated my-1" data-value={metric.value}>
                {metric.value}
              </div>
              <p className="text-xs text-slate-400 mt-1">{metric.change}</p>
            </div>
          ))}
        </div>

        <div className="mb-6 glass-panel-mentor p-4 flex items-center">
            <Search className="h-5 w-5 text-slate-400 mr-3"/>
            <input
                type="search"
                placeholder="Search submissions by title or student..."
                className="w-full bg-transparent text-white placeholder-slate-400 focus:outline-none text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>

        <div className="glass-panel-mentor p-6">
          <h2 className="text-2xl font-semibold mb-6 flex items-center text-slate-100">
            <GraduationCap className="mr-3 w-7 h-7 text-primary" /> Student Submissions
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
                const isNew = hasMounted && differenceInHours(new Date(), parseISO(idea.submissionDate)) < 24;
                const isPending = idea.status === 'Pending Review' || idea.status === 'Under Review';

                return (
                  <Link key={idea.id} href={`/mentor/review/${idea.id}`} legacyBehavior>
                    <a
                       className={cn(
                        "glass-panel-mentor p-5 flex flex-col justify-between hover:!shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:border-accent/70 group animate-fade-in-up",
                        isNew && "student-card-new-badge" // Uses CSS ::before for the badge
                       )}
                       style={{animationDelay: `${(filteredIdeas.indexOf(idea) % 6) * 0.07}s`}}
                    >
                      <div>
                        <div className="flex items-center mb-3">
                          <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center text-lg font-semibold mr-4 shrink-0",
                            "bg-gradient-to-br from-primary to-accent-pink text-white shadow-md"
                          )}>
                            {getInitials(idea.studentName)}
                          </div>
                          <div>
                            <h3 className="text-base font-semibold text-slate-100 group-hover:text-accent transition-colors">
                              <span className="typing-text animate-typing group-hover:animate-blink-caret">
                                {idea.studentName || 'Unknown Student'}
                              </span>
                            </h3>
                            <p className="text-xs text-slate-400">
                              Submitted: {format(parseISO(idea.submissionDate), "MMM dd, yyyy")}
                            </p>
                          </div>
                        </div>

                        <h4 className="text-lg font-semibold mb-2 flex items-center text-slate-50">
                          <IdeaIcon title={idea.title} />
                          {idea.title}
                        </h4>

                        <div
                          className={cn(
                            "message-bubble-mentor text-sm text-slate-200 line-clamp-2",
                            isPending && "unread"
                          )}
                        >
                          {idea.description}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-glass-border flex justify-between items-center">
                        <span
                          className={cn(
                            "status-mentor",
                            isPending ? "status-mentor-pending" : "status-mentor-reviewed"
                          )}
                        >
                          {idea.status}
                        </span>
                         <Eye className="w-5 h-5 text-slate-400 group-hover:text-accent transition-colors" />
                      </div>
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

    
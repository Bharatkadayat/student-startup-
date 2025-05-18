
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas, mockUsers, mockFeedback } from '@/lib/mock-data';
import type { Idea, Feedback as FeedbackType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus, Lightbulb, Rocket, Brain, Recycle, Users as UsersIconLucide, Utensils, Loader2, CheckCircle2, Clock, ChevronRight, LogOut, UserCircle2, LayoutDashboard, MessageSquare as MessageSquareIcon, XCircle, ListChecks } from 'lucide-react';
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

const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || 'U';

const IdeaStatusDisplay = ({ status }: { status: Idea['status'] }) => {
  let icon = <Clock className="w-4 h-4 mr-1.5" />;
  let badgeClass = "status-badge-student-pending";

  switch (status) {
    case 'Pending Review':
      icon = <Clock className="w-4 h-4 mr-1.5" />;
      badgeClass = "status-badge-student-pending";
      break;
    case 'Under Review':
      icon = <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />;
      badgeClass = "status-badge-student-under-review";
      break;
    case 'FeedbackProvided':
      icon = <MessageSquareIcon className="w-4 h-4 mr-1.5" />;
      badgeClass = "status-badge-student-feedback-provided";
      break;
    case 'Approved':
      icon = <CheckCircle2 className="w-4 h-4 mr-1.5" />;
      badgeClass = "status-badge-student-approved";
      break;
    case 'Rejected':
      icon = <XCircle className="w-4 h-4 mr-1.5" />;
      badgeClass = "status-badge-student-rejected";
      break;
    default:
      icon = <Clock className="w-4 h-4 mr-1.5" />;
      badgeClass = "status-badge-student-pending";
  }
  return (
    <span className={cn("status-badge-student", badgeClass)}>
      {icon}
      <span>{status}</span>
    </span>
  );
};

const IdeaIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("ai") || lowerTitle.includes("buddy") || lowerTitle.includes("learning")) return <Brain className="h-6 w-6 text-accent mr-3" />;
  if (lowerTitle.includes("eco") || lowerTitle.includes("sort") || lowerTitle.includes("waste")) return <Recycle className="h-6 w-6 text-green-400 mr-3" />;
  if (lowerTitle.includes("connect")) return <UsersIconLucide className="h-6 w-6 text-blue-400 mr-3" />;
  if (lowerTitle.includes("food") || lowerTitle.includes("restaurant")) return <Utensils className="h-6 w-6 text-orange-400 mr-3" />;
  return <Lightbulb className="h-6 w-6 text-yellow-400 mr-3" />;
};


const StudentDashboardPage = () => {
  const { currentUser, logout } = useAuth();
  const router = useRouter();
  const [ideas, setIdeas] = useState<Idea[]>([]);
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
      colorClass: ['bg-accent/30', 'bg-accent-pink/30', 'bg-primary/20'][Math.floor(Math.random() * 3)]
    }));
    setParticlesData(data);
  }, []);

  useEffect(() => {
    if (currentUser) {
      setIsLoading(true);
      // Simulate fetching data
      setTimeout(() => {
        const studentIdeas = mockIdeas.filter(idea => idea.studentId === currentUser.id)
          .sort((a,b) => parseISO(b.submissionDate).getTime() - parseISO(a.submissionDate).getTime());
        setIdeas(studentIdeas);
        setIsLoading(false);
      }, 700);
    }
  }, [currentUser]);

  const getIdeaCardStatusClass = (status: Idea['status']) => {
    switch (status) {
      case 'Pending Review': return 'idea-card-pending';
      case 'Under Review': return 'idea-card-under-review';
      case 'FeedbackProvided': return 'idea-card-feedback-provided';
      case 'Approved': return 'idea-card-approved';
      case 'Rejected': return 'idea-card-rejected';
      default: return 'border-transparent';
    }
  };

  if (!currentUser && !hasMounted && !isLoading) { 
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]">
            <p className="text-xl text-white">Please log in to view your dashboard.</p>
            <Button onClick={() => router.push('/login')} className="mt-4 bg-primary hover:bg-primary/90">Login</Button>
        </div>
    );
  }
  
  return (
    <div className="relative flex-1 flex flex-col text-white overflow-x-hidden min-h-screen">
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]" />
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        {hasMounted && particlesData.map(p => <Particle key={p.id} {...p} />)}
      </div>

      <div className="relative z-0 max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <header className="glass-panel-mentor mb-8 flex justify-between items-center p-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center animate-pulse-subtle shadow-lg">
              <Lightbulb className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-accent to-primary">
              Nexus Student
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
                   <DropdownMenuItem onClick={() => router.push('/student/dashboard')} className="hover:!bg-slate-700 focus:!bg-slate-700 cursor-pointer">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    <span>Dashboard</span>
                  </DropdownMenuItem>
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

        <div className="glass-panel-mentor p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold flex items-center text-slate-100">
              <Rocket className="mr-3 w-7 h-7 text-primary" /> My Startup Ideas ({ideas.length})
            </h2>
            <Button asChild size="lg" className="submit-idea-button-student">
                <Link href="/student/submit-idea">
                    <Plus className="mr-2 h-5 w-5" /> Create New Idea
                </Link>
            </Button>
          </div>


          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-300">
              <Loader2 className="h-16 w-16 animate-spin text-accent mb-4" />
              <p className="text-xl">Loading your visionary ideas...</p>
            </div>
          ) : ideas.length === 0 ? (
            <div className="text-center py-12 glass-panel-mentor">
              <Lightbulb className="mx-auto h-24 w-24 text-accent/70 mb-6 animate-pulse-subtle" />
              <h3 className="text-2xl font-semibold mb-2">No Ideas Yet? Let's Change That!</h3>
              <p className="text-base text-slate-300 max-w-md mx-auto mb-6">
                Every groundbreaking venture starts with a spark. Share yours and let us help you nurture it.
              </p>
              <Button asChild size="lg" className="submit-idea-button-student">
                <Link href="/student/submit-idea">
                  <Plus className="mr-2 h-5 w-5" /> Create New Idea
                </Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-fr">
              {ideas.map((idea, index) => {
                const isNew = hasMounted && differenceInHours(new Date(), parseISO(idea.submissionDate)) < 24;
                const latestFeedback = idea.feedbackIds && idea.feedbackIds.length > 0 
                                    ? mockFeedback.find(f => f.id === idea.feedbackIds![idea.feedbackIds!.length -1])
                                    : null;
                const mentorName = latestFeedback ? mockUsers.find(u => u.id === latestFeedback.mentorId)?.name : "Mentor";
                const completedMilestones = idea.milestones?.filter(m => m.status === 'Completed').length || 0;
                const totalMilestones = idea.milestones?.length || 0;

                return (
                  <div 
                    key={idea.id} 
                    className={cn(
                      "idea-card-base", 
                      getIdeaCardStatusClass(idea.status),
                      isNew && "student-card-new-badge"
                    )}
                    style={{animationDelay: `${index * 0.1}s`}}
                  >
                    <Link href={`/student/idea/${idea.id}`} className="block p-5 h-full flex flex-col justify-between group">
                      <div>
                        <div className="flex items-start mb-3">
                          <IdeaIcon title={idea.title} />
                          <h3 className="text-xl font-semibold text-slate-50 group-hover:text-accent transition-colors duration-300">
                            {idea.title}
                          </h3>
                        </div>
                        <span className="block text-xs text-slate-400 mb-3">
                          Submitted: {format(parseISO(idea.submissionDate), "MMM dd, yyyy")}
                        </span>
                        <p className="text-sm text-slate-200 line-clamp-3 mb-4 leading-relaxed h-[60px]">
                          {idea.description}
                        </p>
                      </div>

                      <div className="mt-auto">
                        <div className="mb-4">
                          <IdeaStatusDisplay status={idea.status} />
                        </div>

                        {totalMilestones > 0 && (
                          <div className="text-xs text-slate-300 mb-3 flex items-center">
                            <ListChecks className="w-4 h-4 mr-1.5 text-primary/80" />
                            Milestones: {completedMilestones}/{totalMilestones} completed
                          </div>
                        )}

                        {idea.status === 'FeedbackProvided' && latestFeedback && (
                          <div className="mentor-feedback-preview">
                            <div className="mentor-feedback-header">
                              <div className="mentor-avatar-preview">{getInitials(mentorName || "")}</div>
                              <span className="text-sm font-medium text-slate-300">{mentorName}'s Feedback Received</span>
                            </div>
                            <p className="text-xs text-slate-400 line-clamp-2">{latestFeedback.comments}</p>
                          </div>
                        )}
                        
                        <div className="mt-4 pt-3 border-t border-glass-border/50 flex justify-end items-center">
                           <span className="text-accent hover:text-accent/80 font-medium group-hover:text-accent-pink transition-colors duration-300 flex items-center text-sm">
                              View Details
                              <ChevronRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1 duration-200" />
                            </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
           {!(isLoading || ideas.length === 0) && (
             <div className="mt-10 text-center">
               <Button asChild size="lg" className="submit-idea-button-student">
                  <Link href="/student/submit-idea">
                      <Plus className="mr-2 h-5 w-5" /> Create New Idea
                  </Link>
              </Button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboardPage;


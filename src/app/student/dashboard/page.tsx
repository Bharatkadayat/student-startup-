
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

// No particle effect for this specific design based on the image
// const Particle = ...

const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || 'U';

const IdeaStatusDisplay = ({ status }: { status: Idea['status'] }) => {
  let icon = <Clock className="w-4 h-4 mr-1.5" />;
  let badgeClass = "status-badge-student-pending"; // Default based on image

  switch (status) {
    case 'Pending Review':
      icon = <Clock className="w-4 h-4 mr-1.5 text-amber-400" />;
      badgeClass = "bg-amber-500/20 text-amber-400";
      break;
    case 'Under Review':
      icon = <Loader2 className="w-4 h-4 mr-1.5 text-sky-400 animate-spin" />;
      badgeClass = "bg-sky-500/20 text-sky-400";
      break;
    case 'FeedbackProvided':
      icon = <MessageSquareIcon className="w-4 h-4 mr-1.5 text-green-400" />;
      badgeClass = "bg-green-500/20 text-green-400";
      break;
    case 'Approved':
      icon = <CheckCircle2 className="w-4 h-4 mr-1.5 text-green-400" />;
      badgeClass = "bg-green-500/20 text-green-400";
      break;
    case 'Rejected':
      icon = <XCircle className="w-4 h-4 mr-1.5 text-red-400" />;
      badgeClass = "bg-red-500/20 text-red-400";
      break;
    default:
      icon = <Clock className="w-4 h-4 mr-1.5 text-amber-400" />;
      badgeClass = "bg-amber-500/20 text-amber-400";
  }
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold", badgeClass)}>
      {icon}
      <span>{status}</span>
    </span>
  );
};

const IdeaIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
  // Matching image icons
  if (lowerTitle.includes("studybuddy ai")) return <Brain className="h-5 w-5 text-sky-400 mr-2" />;
  if (lowerTitle.includes("ecosort")) return <Recycle className="h-5 w-5 text-amber-400 mr-2" />;
  if (lowerTitle.includes("connect")) return <UsersIconLucide className="h-5 w-5 text-blue-400 mr-2" />;
  if (lowerTitle.includes("food") || lowerTitle.includes("restaurant")) return <Utensils className="h-5 w-5 text-orange-400 mr-2" />;
  return <Lightbulb className="h-5 w-5 text-yellow-400 mr-2" />;
};


const StudentDashboardPage = () => {
  const { currentUser, logout } = useAuth();
  const router = useRouter();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    // No particles for this design
  }, []);

  useEffect(() => {
    if (currentUser) {
      setIsLoading(true);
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
      case 'Pending Review': return 'border-l-amber-500';
      case 'Under Review': return 'border-l-sky-500';
      case 'FeedbackProvided': return 'border-l-green-500';
      case 'Approved': return 'border-l-green-500';
      case 'Rejected': return 'border-l-red-500';
      default: return 'border-l-slate-600';
    }
  };

  if (!currentUser && !hasMounted && !isLoading) { 
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#1a1a2e]">
            <p className="text-xl text-white">Please log in to view your dashboard.</p>
            <Button onClick={() => router.push('/login')} className="mt-4 bg-primary hover:bg-primary/90">Login</Button>
        </div>
    );
  }
  
  return (
    <div className="relative flex-1 flex flex-col text-white overflow-x-hidden min-h-screen bg-[#11142A]"> {/* Dark page background */}
      {/* No particle container for this design */}

      <div className="relative z-0 max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* In-page Header */}
        <header className="mb-8 flex justify-between items-center p-4 bg-slate-800/80 backdrop-blur-md rounded-xl shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-md">
              <Lightbulb className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-100">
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

        {/* My Startup Ideas Section Panel */}
        <div className="p-6 bg-slate-800/60 backdrop-blur-sm rounded-xl shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold flex items-center text-slate-100">
              <Rocket className="mr-3 w-7 h-7 text-primary" /> My Startup Ideas ({ideas.length})
            </h2>
            <Button asChild size="default" className="bg-primary hover:bg-primary/80 text-white font-semibold py-2.5 px-5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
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
            <div className="text-center py-12 bg-slate-700/30 backdrop-blur-sm rounded-lg p-6">
              <Lightbulb className="mx-auto h-20 w-20 text-primary/70 mb-6" />
              <h3 className="text-xl font-semibold mb-2 text-slate-100">No Ideas Yet? Let's Change That!</h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto mb-6">
                Every groundbreaking venture starts with a spark. Share yours and let us help you nurture it.
              </p>
              {/* "Create New Idea" button here is redundant if one is in the section header */}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-fr">
              {ideas.map((idea, index) => {
                const completedMilestones = idea.milestones?.filter(m => m.status === 'Completed').length || 0;
                const totalMilestones = idea.milestones?.length || 0;

                return (
                  <div 
                    key={idea.id} 
                    className={cn(
                      "bg-slate-700/50 backdrop-blur-sm rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-l-4", 
                      getIdeaCardStatusClass(idea.status)
                    )}
                    style={{animationDelay: `${index * 0.07}s`}} // Keep subtle animation if desired
                  >
                    <Link href={`/student/idea/${idea.id}`} className="block p-5 h-full flex flex-col justify-between group">
                      <div>
                        <div className="flex items-start mb-2">
                          <IdeaIcon title={idea.title} />
                          <h3 className="text-lg font-semibold text-slate-100 group-hover:text-primary transition-colors duration-300">
                            {idea.title}
                          </h3>
                        </div>
                        <span className="block text-xs text-slate-400 mb-3">
                          Submitted: {format(parseISO(idea.submissionDate), "MMM dd, yyyy")}
                        </span>
                        <p className="text-sm text-slate-300 line-clamp-3 mb-3 leading-relaxed h-[60px]">
                          {idea.description}
                        </p>
                      </div>

                      <div className="mt-auto space-y-3">
                        <IdeaStatusDisplay status={idea.status} />

                        {totalMilestones > 0 && (
                          <div className="text-xs text-slate-400 flex items-center">
                            <ListChecks className="w-4 h-4 mr-1.5 text-slate-500" />
                            Milestones: {completedMilestones}/{totalMilestones} completed
                          </div>
                        )}
                        
                        <div className="mt-3 pt-3 border-t border-slate-600/50 flex justify-end items-center">
                           <span className="text-primary hover:text-primary/80 font-medium group-hover:text-accent-pink transition-colors duration-300 flex items-center text-sm">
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
           {/* Removed the redundant "Create New Idea" button from here if ideas.length > 0 */}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboardPage;


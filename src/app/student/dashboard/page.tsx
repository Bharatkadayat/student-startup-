
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas, mockFeedback } from '@/lib/mock-data';
import type { Idea, Feedback } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Plus, Rocket, Brain, Recycle, Users as UsersIconLucide, Utensils, ShoppingBag, ChevronRight,
  LogOut, UserCircle2, ListChecks, Clock, Loader2, CheckCircle2, MessageSquare as MessageSquareIcon, XCircle, Lightbulb
} from 'lucide-react';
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

const IdeaIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("studybuddy")) return <Brain className="h-5 w-5 mr-2 text-pink-400" />;
  if (lowerTitle.includes("ecosort")) return <Recycle className="h-5 w-5 mr-2 text-green-400" />;
  if (lowerTitle.includes("foodprint")) return <Utensils className="h-5 w-5 mr-2 text-orange-400" />;
  return <Lightbulb className="h-5 w-5 mr-2 text-yellow-400" />;
};

const IdeaStatusDisplay = ({ status }: { status: Idea['status'] }) => {
  let icon;
  let textClass = "status-badge-student-glassy"; // Base class from globals.css
  let badgeText = status;

  switch (status) {
    case 'Pending Review':
      icon = <Clock className="mr-1.5 h-3 w-3" />;
      textClass = cn(textClass, "status-badge-student-glassy-pending");
      break;
    case 'Under Review':
      icon = <Clock className="mr-1.5 h-3 w-3" />; // As per image for "Under Review"
      textClass = cn(textClass, "status-badge-student-glassy-under-review");
      break;
    case 'FeedbackProvided':
      icon = <CheckCircle2 className="mr-1.5 h-3 w-3" />;
      textClass = cn(textClass, "status-badge-student-glassy-approved"); // Using approved style for "Reviewed"
      badgeText = "Reviewed";
      break;
    case 'Approved':
      icon = <CheckCircle2 className="mr-1.5 h-3 w-3" />;
      textClass = cn(textClass, "status-badge-student-glassy-approved");
      break;
    case 'Rejected':
      icon = <XCircle className="mr-1.5 h-3 w-3" />;
      textClass = cn(textClass, "status-badge-student-glassy-rejected");
      break;
    case 'Draft':
      icon = <Lightbulb className="mr-1.5 h-3 w-3" />; // Or Edit icon
      textClass = cn(textClass, "status-badge-student-glassy-draft");
      break;
    default:
      icon = <Lightbulb className="mr-1.5 h-3 w-3" />;
      textClass = cn(textClass, "status-badge-student-glassy-default");
  }

  return (
    <span className={textClass}>
      {icon}
      {badgeText}
    </span>
  );
};

const getIdeaCardStatusBorderClass = (status: Idea['status']): string => {
  switch (status) {
    case 'Pending Review': return 'student-dashboard-idea-card-pending';
    case 'Under Review': return 'student-dashboard-idea-card-under-review';
    case 'FeedbackProvided': return 'student-dashboard-idea-card-feedback-provided';
    case 'Approved': return 'student-dashboard-idea-card-approved';
    case 'Rejected': return 'student-dashboard-idea-card-rejected';
    case 'Draft': return 'student-dashboard-idea-card-draft';
    default: return 'border-slate-700'; // Fallback border
  }
};

const StudentDashboardPage = () => {
  const { currentUser, logout } = useAuth();
  const router = useRouter();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    if (currentUser) {
      setIsLoading(true);
      // Simulate API call delay
      setTimeout(() => {
        const studentIdeas = mockIdeas.filter(idea => idea.studentId === currentUser.id)
          .sort((a, b) => parseISO(b.submissionDate).getTime() - parseISO(a.submissionDate).getTime());
        setIdeas(studentIdeas);
        setIsLoading(false);
      }, 500);
    } else if (!currentUser && hasMounted) {
        router.push('/login');
    }
  }, [currentUser, router, hasMounted]);

  if (!hasMounted || isLoading || !currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#11142A] text-white">
        <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
        <p className="text-xl">Loading your visionary ideas...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#11142A] text-white flex flex-col">
      {/* Custom Header for this page */}
      <header className="bg-slate-800/90 backdrop-blur-md p-4 sticky top-0 z-30">
        <div className="max-w-screen-2xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-pink-500 rounded-lg flex items-center justify-center shadow-md">
              <Lightbulb className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-pink-500">
              Nexus Student
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {currentUser && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
                    <Avatar className="h-10 w-10 border-2 border-primary/50">
                      <AvatarFallback className="bg-gradient-to-br from-primary to-pink-500 text-white font-semibold">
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
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-8"> {/* Ensure main can grow */}
        <div className="max-w-screen-2xl mx-auto"> {/* Container for content */}
          
          {/* "My Startup Ideas" Section Header Panel */}
          <div className="bg-slate-800/80 backdrop-blur-md rounded-xl p-4 shadow-lg flex flex-col sm:flex-row justify-between items-center mb-6">
            <div className="flex items-center gap-3 mb-4 sm:mb-0">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-pink-500 rounded-lg flex items-center justify-center shadow-md">
                <Rocket className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-pink-500">
                My Startup Ideas
              </h1>
            </div>
            <Button asChild className="submit-btn-student-dashboard">
              <Link href="/student/submit-idea">
                <Plus className="mr-2 h-5 w-5" /> Create New Idea
              </Link>
            </Button>
          </div>

          {/* "Your Submissions" Panel */}
          <div className="bg-slate-800/60 backdrop-blur-sm rounded-xl shadow-lg p-6 flex-1">
            <h2 className="text-xl font-semibold mb-6 text-slate-100">Your Submissions</h2>
            
            {ideas.length === 0 && !isLoading ? (
              <div className="text-center py-12 bg-slate-700/50 rounded-xl p-6">
                <Lightbulb className="mx-auto h-20 w-20 text-primary/70 mb-6 opacity-50" />
                <h3 className="text-xl font-semibold mb-2 text-slate-100">No Ideas Yet? Let's Change That!</h3>
                <p className="text-sm text-slate-300 max-w-md mx-auto mb-6">
                  Every groundbreaking venture starts with a spark. Share yours and let us help you nurture it.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
                {ideas.map((idea, index) => {
                  const isNew = hasMounted && differenceInHours(new Date(), parseISO(idea.submissionDate)) < 24 * 3; // 3 days for "NEW"
                  const completedMilestones = idea.milestones?.filter(m => m.status === 'Completed').length || 0;
                  const totalMilestones = idea.milestones?.length || 0;
                  const currentFeedback = mockFeedback.find(fb => fb.ideaId === idea.id && fb.mentorName === "Dr. Rodriguez");


                  return (
                    <Link key={idea.id} href={`/student/idea/${idea.id}`} legacyBehavior>
                      <a className={cn(
                        "glass-panel-mentor flex flex-col justify-between animate-fade-in-up hover:!shadow-[0_15px_45px_rgba(0,0,0,0.4)] hover:border-accent/70 p-5 rounded-lg",
                        getIdeaCardStatusBorderClass(idea.status), // Applies border based on status
                        isNew && "student-card-new-badge"
                      )} style={{ animationDelay: `${index * 0.1}s` }}>
                        <div>
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center">
                              <IdeaIcon title={idea.title} />
                              <h3 className="text-lg font-semibold text-slate-100">{idea.title}</h3>
                            </div>
                            {isNew && <div className="text-xs text-accent-pink font-semibold self-start">NEW</div>}
                          </div>
                           <span className="block text-xs text-slate-400 mb-3">
                            {idea.status === 'Draft' ? 'Draft - Not Submitted' : `Submitted: ${format(parseISO(idea.submissionDate), "MMM dd, yyyy")}`}
                          </span>
                          <p className="text-sm text-slate-300 line-clamp-3 mb-4 leading-relaxed h-[60px]"> {/* Fixed height for description */}
                            {idea.description}
                          </p>
                        </div>
                        <div className="mt-auto space-y-3">
                           <IdeaStatusDisplay status={idea.status} />

                          {totalMilestones > 0 && (
                            <div className="text-xs text-slate-300 mt-2 pt-2 border-t border-slate-600/50 flex items-center">
                              <ListChecks className="w-4 h-4 mr-1.5 text-primary/80" />
                              Milestones: {completedMilestones}/{totalMilestones} completed
                            </div>
                          )}

                          {(idea.status === 'FeedbackProvided' || idea.status === 'Approved') && currentFeedback && (
                            <div className="mentor-feedback-preview">
                              <div className="feedback-header-student mb-1.5">
                                <div className="mentor-avatar-student">DR</div>
                                <div className="text-xs font-medium text-slate-300">{currentFeedback.mentorName}'s Feedback</div>
                              </div>
                              <p className="text-xs text-slate-400 line-clamp-2">{currentFeedback.comments}</p>
                            </div>
                          )}
                          
                          {idea.status === 'Draft' && (
                             <Button asChild size="sm" className="w-full mt-3 submit-btn-student-dashboard">
                                <Link href={`/student/submit-idea?ideaId=${idea.id}`}>
                                   <MessageSquareIcon className="mr-2 h-4 w-4" /> Submit for Review
                                </Link>
                             </Button>
                          )}

                          <div className="mt-3 pt-3 border-t border-slate-600/50 flex justify-end items-center">
                             <span className="text-primary hover:text-primary/70 font-medium flex items-center text-sm">
                                View Details
                                <ChevronRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1 duration-200" />
                              </span>
                          </div>
                        </div>
                      </a>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboardPage;

    
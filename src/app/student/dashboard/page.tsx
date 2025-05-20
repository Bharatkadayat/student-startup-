
"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas, mockFeedback, mockUsers } from '@/lib/mock-data';
import type { Idea, Feedback as FeedbackType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Plus, Rocket, Brain, Recycle, Users as UsersIconLucide, Utensils, ShoppingBag, ChevronRight,
  LogOut, UserCircle2, ListChecks, Clock, Loader2, CheckCircle2, MessageSquare as MessageSquareIcon, XCircle, Lightbulb, Edit2, Settings
} from 'lucide-react';
import { format, parseISO, differenceInHours, isValid } from 'date-fns';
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
import { useToast } from "@/hooks/use-toast"; // Added for toast

// Particle component (as previously defined for dark dashboards)
const Particle = React.memo(({ delay, duration, size, top, left, colorClass }: { id: number, delay: number, duration: number, size: number, top: string, left: string, colorClass: string }) => (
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


const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

const IdeaIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("studybuddy ai")) return <Brain className="h-5 w-5 mr-2 text-pink-400" />;
  if (lowerTitle.includes("ecosort")) return <Recycle className="h-5 w-5 mr-2 text-amber-400" />;
  if (lowerTitle.includes("foodprint")) return <Utensils className="h-5 w-5 mr-2 text-orange-400" />;
  if (lowerTitle.includes("artisanconnect")) return <ShoppingBag className="h-5 w-5 mr-2 text-purple-400" />;
  return <Lightbulb className="h-5 w-5 mr-2 text-yellow-400" />;
};

const getIdeaCardStatusBorderClass = (status: Idea['status']): string => {
  switch (status) {
    case 'Pending Review':
      return 'student-dashboard-idea-card-pending border-l-amber-500';
    case 'Under Review':
      return 'student-dashboard-idea-card-under-review border-l-sky-500';
    case 'FeedbackProvided':
      return 'student-dashboard-idea-card-feedback-provided border-l-primary';
    case 'Approved':
      return 'student-dashboard-idea-card-approved border-l-green-500';
    case 'Rejected':
      return 'student-dashboard-idea-card-rejected border-l-red-500';
    case 'Draft':
      return 'student-dashboard-idea-card-draft border-l-slate-500';
    default:
      return 'border-slate-700/50';
  }
};

const IdeaStatusDisplay = ({ status }: { status: Idea['status'] }) => {
  let icon;
  let badgeClass = "status-badge-student-glassy";
  let text = status;

  switch (status) {
    case 'Pending Review':
      icon = <Clock className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-pending-img"); // Matched to image style
      break;
    case 'Under Review':
      icon = <Clock className="mr-1.5 h-3 w-3 animate-spin" />; // Clock icon matches image better
      badgeClass = cn(badgeClass, "status-badge-student-under-review-img"); // Matched to image style
      text = "Under Review";
      break;
    case 'FeedbackProvided':
      icon = <CheckCircle2 className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-feedback");
      text = "Reviewed";
      break;
    case 'Approved':
      icon = <CheckCircle2 className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-approved");
      text = "Approved";
      break;
    case 'Rejected':
      icon = <XCircle className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-rejected");
      break;
    case 'Draft':
      icon = <Edit2 className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-draft");
      text = "Draft";
      break;
    default:
      icon = <Lightbulb className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-default");
  }

  return (
    <span className={badgeClass}>
      {icon}
      {text}
    </span>
  );
};


const StudentDashboardPage = () => {
  const { currentUser, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast(); // Initialize useToast
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    // Particle generation removed, global AnimatedBackground will be used
  }, []);

  useEffect(() => {
    if (currentUser) {
      setIsLoading(true);
      setTimeout(() => {
        const studentIdeas = mockIdeas.filter(idea => idea.studentId === currentUser.id)
          .sort((a, b) => {
             const dateA = parseISO(a.submissionDate);
             const dateB = parseISO(b.submissionDate);
             if (!isValid(dateA)) return 1; // push invalid dates to end
             if (!isValid(dateB)) return -1; // push invalid dates to end
             return dateB.getTime() - dateA.getTime();
          });
        setIdeas(studentIdeas);
        setIsLoading(false);
      }, 500);
    } else if (hasMounted) {
      router.push('/login');
    }
  }, [currentUser, router, hasMounted]);

  const handleMessagesClick = () => {
    toast({
      title: "Coming Soon!",
      description: "The messaging feature will be available shortly.",
    });
  };

  if (!hasMounted || isLoading || !currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-white bg-[#11142A]">
        <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
        <p className="text-xl">Loading your visionary ideas...</p>
      </div>
    );
  }

  return (
    // This outermost div ensures page takes full height and specific background color
    <div className="relative text-white overflow-hidden flex-1 flex flex-col bg-[#11142A]">
      {/* Global AnimatedBackground will show through if this div is not full height or if parts are transparent */}

      {/* Content Area - This ensures content is on top of particles and has internal scrolling if needed */}
      <div className="relative z-0 px-6 pb-6 pt-2 md:px-10 md:pb-10 md:pt-4 max-w-screen-2xl mx-auto w-full flex flex-col flex-1">
        
        {/* In-Page Header */}
        <header className="bg-slate-800/80 backdrop-blur-md rounded-xl p-4 mb-8 sticky top-4 z-20 shadow-lg">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-pink-500 rounded-lg flex items-center justify-center shadow-md animate-pulse-subtle">
                <Lightbulb className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-pink-500">
                Nexus Student
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 p-2 rounded-lg" onClick={handleMessagesClick} aria-label="Messages">
                <MessageSquareIcon className="h-5 w-5" />
              </Button>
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
          </div>
        </header>

        {/* "My Startup Ideas" Section Panel */}
        <div className="bg-slate-800/60 backdrop-blur-sm rounded-xl shadow-lg p-6 mb-8 flex-1 flex flex-col">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
            <h2 className="text-xl md:text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-primary to-pink-500 flex items-center mb-4 sm:mb-0">
              <Rocket className="mr-3 w-6 h-6 md:w-7 md:h-7" /> Your Submissions
            </h2>
            <Button asChild className="submit-btn-student-dashboard">
              <Link href="/student/submit-idea">
                <Plus className="mr-2 h-4 w-4 transition-transform group-hover:rotate-90 duration-300" /> Create New Idea
              </Link>
            </Button>
          </div>
          
          {ideas.length === 0 && !isLoading ? (
            <div className="bg-slate-700/50 backdrop-blur-sm text-center py-12 rounded-lg flex-1 flex flex-col justify-center items-center border-2 border-dashed border-slate-600">
              <Lightbulb className="mx-auto h-16 w-16 text-primary/70 mb-6 opacity-50" />
              <h3 className="text-xl font-semibold mb-2 text-slate-100">No Ideas Yet? Let's Change That!</h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto mb-6">
                Every groundbreaking venture starts with a spark. Share yours and let us help you nurture it.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
              {ideas.map((idea, index) => {
                const isNew = hasMounted && isValid(parseISO(idea.submissionDate)) && differenceInHours(new Date(), parseISO(idea.submissionDate)) < 24 * 3;
                const completedMilestones = idea.milestones?.filter(m => m.status === 'Completed').length || 0;
                const totalMilestones = idea.milestones?.length || 0;
                const currentFeedback = mockFeedback.find(fb => idea.feedbackIds?.includes(fb.id)); // Simplified to find first feedback

                return (
                  <Link key={idea.id} href={`/student/idea/${idea.id}`} passHref legacyBehavior>
                    <a className={cn(
                      "bg-slate-700/70 backdrop-blur-sm rounded-lg shadow-lg flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
                      "border-l-4", 
                      getIdeaCardStatusBorderClass(idea.status),
                      isNew && "student-card-new-badge" // This uses ::before for styling
                    )} style={{ animationDelay: `${index * 0.07}s` }}>
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                           <div className="flex items-center min-w-0">
                            <IdeaIcon title={idea.title} />
                            <h3 className="text-lg font-semibold text-slate-100 truncate"> 
                              {idea.title}
                            </h3>
                          </div>
                          {isNew && <div className="text-xs text-pink-400 font-semibold self-start shrink-0 ml-2">NEW</div>}
                        </div>
                        <span className="block text-xs text-slate-400 mb-3">
                          {idea.status === 'Draft' ? 'Draft - Not Submitted' : 
                           (isValid(parseISO(idea.submissionDate)) ? `Submitted: ${format(parseISO(idea.submissionDate), "MMM dd, yyyy")}` : 'Date not available')
                          }
                        </span>
                        <p className="text-sm text-slate-300 line-clamp-3 mb-4 leading-relaxed h-[60px] overflow-hidden">
                          {idea.description}
                        </p>
                        <div className="mt-auto space-y-2">
                          <IdeaStatusDisplay status={idea.status} />
                          {totalMilestones > 0 && (
                            <div className="text-xs text-slate-400 flex items-center">
                              <ListChecks className="w-3.5 h-3.5 mr-1.5 text-primary/80" />
                              Milestones: {completedMilestones}/{totalMilestones} completed
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {(idea.status === 'FeedbackProvided' || idea.status === 'Approved') && currentFeedback && (
                        <div className="mentor-feedback-preview p-4 border-t border-slate-600/50">
                          <div className="feedback-header-student mb-1.5">
                            <div className="mentor-avatar-student">{getInitials(currentFeedback.mentorName || "Mentor")}</div>
                            <div className="text-xs font-medium text-slate-300">{currentFeedback.mentorName}'s Feedback</div>
                          </div>
                          <p className="text-xs text-slate-300 line-clamp-2">{currentFeedback.comments}</p>
                        </div>
                      )}
                      
                      {idea.status === 'Draft' && (
                        <div className="p-4 mt-auto border-t border-slate-600/50">
                          <Button asChild size="sm" className="w-full submit-for-review-btn">
                              <Link href={`/student/submit-idea?ideaId=${idea.id}`}>
                                <MessageSquareIcon className="mr-2 h-4 w-4" /> Submit for Review
                              </Link>
                          </Button>
                        </div>
                      )}

                      <div className="p-4 mt-auto border-t border-slate-600/50 flex justify-end items-center">
                        <span className="text-primary hover:text-primary/70 font-medium flex items-center text-sm group">
                            View Details
                            <ChevronRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1 duration-200" />
                        </span>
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

export default StudentDashboardPage;


"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import type { Idea, Feedback as FeedbackType, IdeaStatus, Milestone } from '@/lib/types'; // Keep IdeaStatus
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Plus, Rocket, Brain, Recycle, Users as UsersIconLucide, Utensils, ShoppingBag, ChevronRight,
  LogOut, UserCircle2 as UserProfileIcon, ListChecks, Clock, Loader2, CheckCircle2, MessageSquare as MessageSquareIcon, XCircle, Lightbulb, Settings, MessagesSquare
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
import { useToast } from "@/hooks/use-toast";
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { collection, query, where, getDocs, orderBy, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Particle component definition (as it's page-specific styling)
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

const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

const IdeaIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("studybuddy ai")) return <Brain className="h-5 w-5 mr-2 text-pink-400" />;
  if (lowerTitle.includes("ecosort")) return <Recycle className="h-5 w-5 mr-2 text-amber-400" />;
  if (lowerTitle.includes("foodprint")) return <Utensils className="h-5 w-5 mr-2 text-orange-400" />;
  if (lowerTitle.includes("artisanconnect")) return <ShoppingBag className="h-5 w-5 mr-2 text-purple-400" />;
  return <Lightbulb className="h-5 w-5 mr-2 text-yellow-400" />;
};

const getIdeaCardStatusBorderClass = (status?: IdeaStatus): string => {
  if (!status) return 'border-slate-700/50'; // Default border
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
      return 'student-dashboard-idea-card-rejected border-l-destructive';
    case 'Draft':
      return 'student-dashboard-idea-card-draft border-l-purple-500';
    default:
      return 'border-slate-700/50';
  }
};

const IdeaStatusDisplay = ({ status }: { status?: IdeaStatus }) => {
  if (!status) return <Badge variant="outline" className="capitalize status-badge-student-glassy">Unknown</Badge>;
  let icon;
  let badgeClass = "status-badge-student-glassy";
  let text = status;

  switch (status) {
    case 'Pending Review':
      icon = <Clock className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-pending");
      break;
    case 'Under Review':
      icon = <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-under-review");
      text = "Under Review";
      break;
    case 'FeedbackProvided':
      icon = <MessageSquareIcon className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-feedback");
      text = "Reviewed";
      break;
    case 'Approved':
      icon = <CheckCircle2 className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-approved");
      break;
    case 'Rejected':
      icon = <XCircle className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-rejected");
      break;
    case 'Draft':
      icon = <Lightbulb className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "status-badge-student-glassy-draft");
      break;
    default:
      icon = <Lightbulb className="mr-1.5 h-3 w-3" />;
      badgeClass = cn(badgeClass, "bg-slate-600/50 text-slate-200");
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
  const { toast } = useToast();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);
  const [particlesData, setParticlesData] = useState<ParticleProps[]>([]);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (hasMounted) {
      const studentParticleColors = ['bg-primary/30', 'bg-accent-pink/30', 'bg-sky-500/30'];
      const data = Array.from({ length: 15 }).map((_, i) => ({ // Student dashboard specific particles
        id: i,
        delay: Math.random() * 4,
        duration: Math.random() * 12 + 8,
        size: Math.random() * 150 + 75,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        colorClass: studentParticleColors[Math.floor(Math.random() * studentParticleColors.length)]
      }));
      setParticlesData(data);
    }
  }, [hasMounted]);


  useEffect(() => {
    if (!currentUser || !hasMounted) {
      if (!currentUser && hasMounted) setIsLoading(false);
      return;
    }

    const fetchIdeas = async () => {
      setIsLoading(true);
      console.log(`[StudentDashboard] Fetching ideas for studentId: ${currentUser.id}`);
      try {
        const ideasCollectionRef = collection(db, "ideas");
        const q = query(ideasCollectionRef, where("studentId", "==", currentUser.id), orderBy("submissionDate", "desc"));
        
        console.log("[StudentDashboard] Executing query:", q);
        const querySnapshot = await getDocs(q);
        console.log(`[StudentDashboard] Query snapshot empty: ${querySnapshot.empty}, size: ${querySnapshot.size}`);

        const fetchedIdeas: Idea[] = querySnapshot.docs.map(doc => {
          const data = doc.data();
          console.log(`[StudentDashboard] Raw idea data from Firestore (ID: ${doc.id}):`, data);

          const subDate = data.submissionDate as Timestamp;
          const submissionDateString = subDate && subDate.toDate ? subDate.toDate().toISOString() : new Date(0).toISOString(); // Fallback to epoch if invalid
          
          const milestones = (data.milestones || []).map((m: any) => ({
            ...m,
            dueDate: m.dueDate && (m.dueDate as Timestamp).toDate ? (m.dueDate as Timestamp).toDate().toISOString() : undefined,
          }));

          const mappedIdea = {
            id: doc.id,
            title: data.title || 'Untitled Idea',
            description: data.description || 'No description provided.',
            studentId: data.studentId || '',
            studentName: data.studentName || 'Unknown Student',
            status: data.status || 'Pending Review',
            submissionDate: submissionDateString,
            feedbackIds: data.feedbackIds || [],
            milestones: milestones,
          } as Idea;
          console.log(`[StudentDashboard] Mapped idea (ID: ${doc.id}):`, mappedIdea);
          return mappedIdea;
        });
        
        console.log("[StudentDashboard] Successfully fetched and mapped ideas: ", fetchedIdeas);
        setIdeas(fetchedIdeas);
      } catch (error: any) {
        console.error("[StudentDashboard] Error fetching ideas: ", error);
        toast({
          title: "Error Fetching Ideas",
          description: error.message || "Could not load your ideas at this time.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
        console.log("[StudentDashboard] Finished fetching ideas, isLoading set to false.");
      }
    };

    fetchIdeas();
  }, [currentUser, hasMounted, toast]);


  const handleMessagesClick = () => {
    toast({
      title: "Coming Soon!",
      description: "The messaging feature will be available shortly.",
    });
  };

  if (!hasMounted || (!currentUser && !isLoading)) { // Show loader if not mounted, or if no user and not already loading
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#11142A]">
        <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
        <p className="text-xl text-white">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="relative text-white overflow-hidden flex-1 flex flex-col">
      <div className="absolute inset-0 -z-10">
        {hasMounted && particlesData.map(p => <Particle key={p.id} {...p} />)}
      </div>

      <div className="relative z-0 flex flex-col flex-1"> {/* Ensure content wrapper allows flex children to grow */}
        {/* In-Page Header for Student Dashboard */}
        <header className="bg-slate-800/80 backdrop-blur-md rounded-xl p-4 mb-8 sticky top-4 z-20 shadow-lg mx-4 md:mx-6 lg:mx-auto lg:max-w-screen-2xl lg:w-full">
          <div className="flex justify-between items-center">
            <Link href="/student/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-pink-500 rounded-lg flex items-center justify-center shadow-md animate-pulse-subtle">
                <Lightbulb className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-pink-500">
                Nexus Student
              </h1>
            </Link>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 p-2 rounded-lg" onClick={handleMessagesClick} aria-label="Messages">
                <MessagesSquare className="h-5 w-5" />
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
                      <UserProfileIcon className="mr-2 h-4 w-4" />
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

        {/* Main Content Area */}
        <div className="flex-1 px-4 md:px-6 lg:px-auto lg:max-w-screen-2xl lg:w-full lg:mx-auto">
          <div className="bg-slate-800/60 backdrop-blur-sm rounded-xl shadow-lg p-6 flex-1 flex flex-col">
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
            
            {isLoading ? (
              <div className="flex flex-col items-center justify-center flex-1 text-white">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="text-lg">Loading your visionary ideas...</p>
              </div>
            ) : ideas.length === 0 ? (
              <div className="bg-slate-700/50 backdrop-blur-sm text-center py-12 rounded-lg flex-1 flex flex-col justify-center items-center border-2 border-dashed border-slate-600/70 mt-6">
                <Lightbulb className="mx-auto h-16 w-16 text-primary/70 mb-6 opacity-50" />
                <h3 className="text-xl font-semibold mb-2 text-slate-100">No Ideas Yet? Let's Change That!</h3>
                <p className="text-sm text-slate-300 max-w-md mx-auto mb-6">
                  Every groundbreaking venture starts with a spark. Share yours and let us help you nurture it.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6 auto-rows-fr">
                {ideas.map((idea, index) => {
                  const ideaSubmissionDate = parseISO(idea.submissionDate);
                  const isNew = hasMounted && isValid(ideaSubmissionDate) && differenceInHours(new Date(), ideaSubmissionDate) < 24 * 3;
                  const completedMilestones = idea.milestones?.filter(m => m.status === 'Completed').length || 0;
                  const totalMilestones = idea.milestones?.length || 0;
                  
                  return (
                    <Link key={idea.id} href={`/student/idea/${idea.id}`} passHref legacyBehavior>
                      <a className={cn(
                        "bg-slate-700/70 backdrop-blur-sm rounded-lg shadow-lg p-4 flex flex-col justify-between animate-fade-in-up hover:shadow-xl border-l-4 transition-all duration-300 hover:-translate-y-1",
                        getIdeaCardStatusBorderClass(idea.status),
                        // isNew && "student-card-new-badge" // Add back if new badge design is needed
                      )} style={{ animationDelay: `${index * 0.07}s` }}>
                        <div>
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center min-w-0">
                              <IdeaIcon title={idea.title} />
                              <h3 className="text-lg font-semibold text-slate-100 truncate" title={idea.title}> 
                                {idea.title}
                              </h3>
                            </div>
                            {isNew && <div className="text-xs text-pink-400 font-semibold self-start shrink-0 ml-2">NEW</div>}
                          </div>
                          <span className="block text-xs text-slate-400 mb-3">
                            {idea.status === 'Draft' ? 'Draft - Not Submitted' : 
                             (isValid(ideaSubmissionDate) ? `Submitted: ${format(ideaSubmissionDate, "MMM dd, yyyy")}` : 'Date not available')
                            }
                          </span>
                          <p className="text-sm text-slate-300 line-clamp-3 mb-4 leading-relaxed h-[60px] overflow-hidden">
                            {idea.description}
                          </p>
                        </div>
                        
                        <div className="mt-auto space-y-3 pt-3 border-t border-slate-600/30">
                            <IdeaStatusDisplay status={idea.status} />
                            {totalMilestones > 0 && (
                              <div className="text-xs text-slate-400 flex items-center">
                                <ListChecks className="w-3.5 h-3.5 mr-1.5 text-primary/80" />
                                Milestones: {completedMilestones}/{totalMilestones} completed
                              </div>
                            )}
                            {idea.status === 'FeedbackProvided' && idea.feedbackIds && idea.feedbackIds.length > 0 && (
                                <div className="mentor-feedback-preview">
                                    <div className="feedback-header-student">
                                    <div className="mentor-avatar-student">M</div> {/* Placeholder until we fetch mentor name */}
                                    <div className="text-xs font-medium text-slate-300">Feedback Received</div>
                                    </div>
                                    <p className="text-xs text-slate-300 line-clamp-2">Click "View Details" to see feedback.</p>
                                </div>
                            )}
                            <div className="flex justify-end items-center pt-1">
                                <span className="text-primary hover:text-primary/70 font-medium flex items-center text-sm group">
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
      </div>
    </div>
  );
};

export default StudentDashboardPage;
      
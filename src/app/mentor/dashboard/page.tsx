
"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import type { Idea, IdeaStatus } from '@/lib/types'; // Keep IdeaStatus
import Link from 'next/link';
import {
  Lightbulb,
  Inbox,
  Users as UsersIconLucide,
  Activity,
  GraduationCap,
  Search,
  Eye,
  Brain,
  Recycle,
  LogOut,
  UserCircle2 as UserProfileIcon,
  ShoppingBag,
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertCircle,
  ListChecks,
  Settings,
  MessagesSquare as MessagesSquareIcon, // Renamed for clarity
  ChefHat,
  Loader2,
  UserCog
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import { useToast } from "@/hooks/use-toast";
import { Input } from '@/components/ui/input';
import { collection, query, getDocs, orderBy, Timestamp, where } from "firebase/firestore";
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


const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || 'U';

const StatusBadge = ({ status }: { status?: Idea['status'] }) => {
  if (!status) return <span className="status-badge-mentor-card status-badge-mentor-card-pending"><Clock className="h-3 w-3 mr-1.5" />Unknown</span>;
  
  let icon;
  let textClass = "status-badge-mentor-card";
  let currentStatusText = status;

  switch (status) {
    case 'Pending Review':
      icon = <Clock className="h-3 w-3 mr-1.5" />;
      textClass = cn(textClass, "status-badge-mentor-card-pending");
      break;
    case 'Under Review':
      icon = <ClipboardList className="h-3 w-3 mr-1.5" />;
      textClass = cn(textClass, "status-badge-mentor-card-under-review");
      break;
    case 'FeedbackProvided':
      icon = <CheckCircle2 className="h-3 w-3 mr-1.5" />;
      textClass = cn(textClass, "status-badge-mentor-card-feedback");
      currentStatusText = 'Reviewed';
      break;
    case 'Approved':
      icon = <CheckCircle2 className="h-3 w-3 mr-1.5" />;
      textClass = cn(textClass, "status-badge-mentor-card-approved");
      break;
    case 'Rejected':
      icon = <AlertCircle className="h-3 w-3 mr-1.5" />;
      textClass = cn(textClass, "status-badge-mentor-card-rejected");
      break;
    case 'Draft':
      icon = <ClipboardList className="h-3 w-3 mr-1.5" />;
      textClass = cn(textClass, "status-badge-mentor-card-draft");
      break;
    default:
      icon = <Clock className="h-3 w-3 mr-1.5" />;
      textClass = cn(textClass, "status-badge-mentor-card-pending");
  }
  return (
    <span className={textClass}>
      {icon}
      {currentStatusText}
    </span>
  );
};

const IdeaIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("artisanconnect")) return <ShoppingBag className="h-5 w-5 mr-2 text-purple-400" />;
  if (lowerTitle.includes("studybuddy ai")) return <Brain className="h-5 w-5 mr-2 text-accent" />;
  if (lowerTitle.includes("ecosort")) return <Recycle className="h-5 w-5 mr-2 text-green-400" />;
  if (lowerTitle.includes("connectu")) return <UsersIconLucide className="h-5 w-5 mr-2 text-blue-400" />;
  if (lowerTitle.includes("foodprint")) return <ChefHat className="h-5 w-5 mr-2 text-orange-400" />;
  return <Lightbulb className="h-5 w-5 mr-2 text-yellow-400" />;
};


const MentorDashboardPage = () => {
  const { currentUser, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [filteredIdeas, setFilteredIdeas] = useState<Idea[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);
  const [particlesData, setParticlesData] = useState<ParticleProps[]>([]);


  useEffect(() => {
    setHasMounted(true);
    const data = Array.from({ length: 15 }).map((_, i) => {
        const particleColors = ['bg-primary/20', 'bg-accent/20', 'bg-accent-pink/20'];
        return {
            id: i,
            delay: Math.random() * 5,
            duration: Math.random() * 20 + 10,
            size: Math.random() * 200 + 100,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            colorClass: particleColors[Math.floor(Math.random() * particleColors.length)]
        };
    });
    setParticlesData(data);
  }, []);

  useEffect(() => {
    if (!currentUser || !hasMounted) {
      if(hasMounted && !currentUser) setIsLoading(false); // Only stop loading if mounted and no user
      return;
    }

    const fetchIdeasForReview = async () => {
      setIsLoading(true);
      console.log("[MentorDashboard] Fetching all ideas for review");
      try {
        const ideasCollectionRef = collection(db, "ideas");
        // For now, mentors see all ideas. Later, filter by status or assignment.
        const ideasQuery = query(ideasCollectionRef, orderBy("submissionDate", "desc"));
        
        console.log("[MentorDashboard] Executing query:", ideasQuery);
        const querySnapshot = await getDocs(ideasQuery);
        console.log(`[MentorDashboard] Query snapshot empty: ${querySnapshot.empty}, size: ${querySnapshot.size}`);

        const fetchedIdeas: Idea[] = querySnapshot.docs.map(doc => {
          const data = doc.data();
          // console.log(`[MentorDashboard] Raw idea data from Firestore (ID: ${doc.id}):`, data);

          const subDate = data.submissionDate as Timestamp;
          const submissionDateString = subDate ? subDate.toDate().toISOString() : new Date(0).toISOString();
          
          const milestones = (data.milestones || []).map((m: any) => ({
            ...m,
            dueDate: m.dueDate && (m.dueDate as Timestamp)?.toDate ? (m.dueDate as Timestamp).toDate().toISOString() : undefined,
          }));

          const mappedIdea = {
            id: doc.id,
            title: data.title || 'Untitled Idea',
            description: data.description || 'No description.',
            studentId: data.studentId || '',
            studentName: data.studentName || 'Unknown Student',
            status: data.status || 'Pending Review',
            submissionDate: submissionDateString,
            feedbackIds: data.feedbackIds || [],
            milestones: milestones,
          } as Idea;
          // console.log(`[MentorDashboard] Mapped idea (ID: ${doc.id}):`, mappedIdea);
          return mappedIdea;
        });
        
        setIdeas(fetchedIdeas);
        setFilteredIdeas(fetchedIdeas); // Initialize filteredIdeas
        console.log("[MentorDashboard] Successfully fetched and mapped ideas: ", fetchedIdeas.length);
      } catch (error: any) {
        console.error("[MentorDashboard] Error fetching ideas: ", error);
        toast({
          title: "Error Fetching Ideas",
          description: error.message || "Could not load ideas at this time.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
        console.log("[MentorDashboard] Finished fetching ideas, isLoading set to false.");
      }
    };

    fetchIdeasForReview();
  }, [currentUser, hasMounted, toast]);


  const stats = useMemo(() => {
    const pending = ideas.filter(idea => idea.status === 'Pending Review' || idea.status === 'Under Review').length;
    const unread = ideas.filter(idea => idea.status === 'Pending Review').length; // Simplified: new submissions are "unread"
    // Active students could be complex, count unique studentIds for now
    const activeStudentIds = new Set(ideas.map(idea => idea.studentId));
    
    return {
        pendingReviews: pending,
        unreadIdeas: unread,
        activeStudents: activeStudentIds.size,
        responseRate: ideas.length > 0 ? Math.round((ideas.filter(i => i.status === 'FeedbackProvided' || i.status === 'Approved' || i.status === 'Rejected').length / ideas.length) * 100) : 0,
    };
  }, [ideas]);


  useEffect(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    const currentIdeas = ideas || [];
    const filtered = currentIdeas.filter(idea =>
      idea.title.toLowerCase().includes(lowerSearchTerm) ||
      (idea.studentName && idea.studentName.toLowerCase().includes(lowerSearchTerm))
    );
    setFilteredIdeas(filtered);
  }, [searchTerm, ideas]);

  const handleMessagesClick = () => {
    toast({
      title: "Coming Soon!",
      description: "The messaging feature will be available shortly.",
    });
  };

  if (!hasMounted) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-white bg-[#0f0c29]">
            <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
            <p className="text-xl">Loading Mentor Dashboard...</p>
        </div>
    );
  }
  
  if (!currentUser && !isLoading) { // Show this only if not loading AND no user
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-white bg-[#0f0c29]">
        <UserCog className="h-16 w-16 text-destructive mb-4" />
        <p className="text-xl">Please log in to access the Mentor Dashboard.</p>
        <Button onClick={() => router.push('/login')} className="mt-4">Go to Login</Button>
      </div>
    );
  }


  return (
    <div className="relative flex-1 flex flex-col text-white overflow-hidden">
        <div className="absolute inset-0 -z-10">
            {particlesData.map(p => <Particle key={p.id} {...p} />)}
        </div>
      <div className="relative z-0 px-6 pb-6 pt-2 md:px-10 md:pb-10 md:pt-4 max-w-screen-2xl mx-auto w-full flex-1 flex flex-col">
        <header className="glass-panel-mentor mb-8 sticky top-4 z-30 flex flex-col sm:flex-row justify-between items-center p-6">
          <div className="flex items-center gap-3 mb-4 sm:mb-0">
            <div className="w-12 h-12 bg-gradient-to-r from-primary to-accent rounded-xl flex items-center justify-center animate-pulse-subtle shadow-lg">
              <Lightbulb className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-accent to-primary bg-clip-text text-transparent">
              Nexus Mentor
            </h1>
          </div>
           <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 p-2 rounded-lg" onClick={handleMessagesClick} aria-label="Messages">
                <MessagesSquareIcon className="h-5 w-5" />
            </Button>
            {currentUser && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-12 w-12 rounded-full p-0">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-gradient-to-br from-primary to-accent-pink text-white text-xl font-semibold shadow-md">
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
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { icon: Inbox, title: "Pending Reviews", value: stats.pendingReviews, change: `${stats.unreadIdeas > 0 ? '↑' : ''}${stats.unreadIdeas} new`, color: "text-accent" },
            { icon: MessagesSquareIcon, title: "Unread Ideas", value: stats.unreadIdeas, change: "Needs Attention", color: "text-accent-pink" },
            { icon: UsersIconLucide, title: "Active Students", value: stats.activeStudents, change: "Engaged", color: "text-white" },
            { icon: Activity, title: "Response Rate", value: `${stats.responseRate}%`, change: "Consistency", color: "text-accent" },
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
            <Input
                type="search"
                placeholder="Search submissions by title or student..."
                className="w-full bg-transparent text-white placeholder-slate-400 focus:outline-none text-sm border-none focus:ring-0"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>

        <div className="glass-panel-mentor p-6 rounded-2xl flex-1 flex flex-col">
          <h2 className="text-xl md:text-2xl font-semibold mb-6 flex items-center text-slate-100">
            <GraduationCap className="mr-3 w-6 h-6 md:w-7 md:h-7 text-primary" /> Student Submissions
          </h2>
          {isLoading ? (
             <div className="flex flex-col items-center justify-center flex-1 text-white">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="text-lg">Loading submissions...</p>
            </div>
          ) : filteredIdeas.length === 0 ? (
            <div className="text-center py-10 flex-1 flex flex-col items-center justify-center">
              <Inbox className="mx-auto h-16 w-16 text-slate-400 mb-4" />
              <p className="text-xl font-semibold mb-2">All Caught Up!</p>
              <p className="text-slate-300">No submissions found or needing review.</p>
            </div>
          ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredIdeas.map((idea, index) => {
                const ideaSubmissionDate = parseISO(idea.submissionDate);
                const isNew = hasMounted && isValid(ideaSubmissionDate) && differenceInHours(new Date(), ideaSubmissionDate) < (24 * 3);
                const hasIssues = idea.title.toLowerCase().includes("connectu"); // Placeholder for issue logic
                const completedMilestones = idea.milestones?.filter(m => m.status === 'Completed').length || 0;
                const totalMilestones = idea.milestones?.length || 0;

                return (
                  <Link key={idea.id} href={`/mentor/review/${idea.id}`} passHref legacyBehavior>
                    <a
                       className={cn(
                        "idea-card-mentor-dashboard student-card flex flex-col justify-between", // Using specific dark card style
                        isNew && "student-card-new-badge"
                       )}
                       style={{animationDelay: `${index * 0.07}s`}}
                    >
                      <div> {/* Content wrapper */}
                        {hasIssues && (
                          <div className="issues-badge-mentor-card">
                            <AlertCircle className="h-3 w-3 mr-1" /> 2 Issues {/* Placeholder count */}
                          </div>
                        )}
                         <div className="flex items-center mb-3">
                           <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold mr-3 shrink-0", "bg-gradient-to-br from-primary to-accent-pink text-white shadow-md")}>
                               {getInitials(idea.studentName)}
                           </div>
                           <div className="flex-1 min-w-0">
                               <div className={cn("student-name", "text-sm font-semibold text-slate-100 mb-0.5 typing-text-effect")}>
                                   {idea.studentName || 'Unknown Student'}
                               </div>
                               <div className="text-xs text-slate-400">
                                   Submitted: {isValid(ideaSubmissionDate) ? format(ideaSubmissionDate, "MMM dd, yyyy") : 'Date Invalid'}
                               </div>
                           </div>
                         </div>
                        
                        <div className="mb-3">
                          <h3 className="flex items-center text-lg font-semibold text-slate-100 mb-1 truncate">
                              <IdeaIcon title={idea.title} />
                              <span className="truncate" title={idea.title}>{idea.title}</span>
                          </h3>
                        </div>

                        <div className={cn("message-bubble-mentor", idea.status === 'Pending Review' && "unread")}>
                          <p className="text-sm text-slate-200 line-clamp-3 leading-relaxed h-[60px]">
                            {idea.description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-auto space-y-2 pt-3">
                        <StatusBadge status={idea.status} />
                        {totalMilestones > 0 && (
                          <div className="text-xs text-slate-300 mt-2 pt-2 border-t border-slate-700/30 flex items-center">
                            <ListChecks className="w-3.5 h-3.5 mr-1.5 text-primary/80" />
                            Milestones: {completedMilestones}/{totalMilestones} completed
                          </div>
                        )}
                        <div className="flex justify-end items-center pt-2">
                          <span className="text-primary hover:text-accent-pink font-medium group-hover:text-accent-pink transition-colors duration-300 flex items-center text-sm">
                              View Details
                              <Eye className="ml-1.5 h-4 w-4" />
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
  );
};

export default MentorDashboardPage;


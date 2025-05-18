
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas } from '@/lib/mock-data';
import type { Idea } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus, Lightbulb, Rocket, Brain, Recycle, Users as UsersIconLucide, Utensils, ShoppingBag, ChevronRight, LogOut, UserCircle2, LayoutDashboard, MessageSquare as MessageSquareIcon, CheckCircle2, Clock, XCircle, ListChecks, Loader2 } from 'lucide-react';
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
import { Badge } from "@/components/ui/badge";
import { useRouter } from 'next/navigation';

// Particle component is now globally available via AnimatedBackground in RootLayout

const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || 'U';

const IdeaIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("artisan")) return <ShoppingBag className="h-5 w-5 mr-2 text-purple-400" />;
  if (lowerTitle.includes("ai") || lowerTitle.includes("buddy") || lowerTitle.includes("learning")) return <Brain className="h-5 w-5 mr-2 text-accent" />;
  if (lowerTitle.includes("eco") || lowerTitle.includes("sort") || lowerTitle.includes("waste")) return <Recycle className="h-5 w-5 mr-2 text-green-400" />;
  if (lowerTitle.includes("connectu")) return <UsersIconLucide className="h-5 w-5 mr-2 text-blue-400" />;
  if (lowerTitle.includes("food") || lowerTitle.includes("restaurant")) return <Utensils className="h-5 w-5 text-orange-400" />;
  return <Lightbulb className="h-5 w-5 mr-2 text-yellow-400" />;
};

// Helper to determine badge variant based on status
const getBadgeVariantForStatus = (status: Idea['status']): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case 'Approved':
    case 'FeedbackProvided':
      return 'default'; // Primary color
    case 'Pending Review':
    case 'Under Review':
      return 'secondary'; // Muted/accent color
    case 'Rejected':
      return 'destructive';
    default:
      return 'outline';
  }
};

const StudentDashboardPage = () => {
  const { currentUser, logout } = useAuth();
  const router = useRouter();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMounted, setHasMounted] = useState(false); // For client-side only rendering of date-dependent UI

  useEffect(() => {
    setHasMounted(true); // Indicate client has mounted
    if (currentUser) {
      setIsLoading(true);
      setTimeout(() => { // Simulate API call
        const studentIdeas = mockIdeas.filter(idea => idea.studentId === currentUser.id)
          .sort((a,b) => parseISO(b.submissionDate).getTime() - parseISO(a.submissionDate).getTime());
        setIdeas(studentIdeas);
        setIsLoading(false);
      }, 700);
    }
  }, [currentUser]);

  if (!currentUser && !hasMounted && !isLoading) {
    // This state is tricky with SSR, ideally AuthGuard in layout handles redirect sooner
    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <p className="text-xl text-white">Please log in to view your dashboard.</p>
            <Button onClick={() => router.push('/login')} className="mt-4 bg-primary hover:bg-primary/90">Login</Button>
        </div>
    );
  }

  return (
    // Outermost div is transparent, relying on global AnimatedBackground from RootLayout
    // flex-1 and flex flex-col ensure it can fill height if content is short, but background is global
    <div className="relative text-white flex-1 flex flex-col">
      {/* Main content container - this will have padding and max-width */}
      <div className="relative z-0 px-6 pb-6 pt-2 md:px-10 md:pb-10 md:pt-4 max-w-screen-2xl mx-auto w-full flex flex-col flex-1"> 
        
        <header className="glass-panel-mentor mb-8 flex flex-col sm:flex-row justify-between items-center p-6">
          <div className="flex items-center gap-3 mb-4 sm:mb-0">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-md animate-pulse-subtle">
              <Rocket className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-100 bg-gradient-to-r from-white via-accent to-primary bg-clip-text text-transparent">
              My Startup Ideas ({ideas.length})
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent-pink hover:from-primary/90 hover:to-accent-pink/90 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group animate-pulse-subtle">
                <Link href="/student/submit-idea">
                    <Plus className="mr-2 h-5 w-5 group-hover:rotate-90 transition-transform duration-300" /> Create New Idea
                </Link>
            </Button>
             {/* User avatar dropdown is now in AppHeader globally */}
          </div>
        </header>

        <div className="glass-panel-mentor p-6 rounded-2xl flex-1 flex flex-col">
          <h2 className="text-xl md:text-2xl font-semibold mb-6 flex items-center text-slate-100">
             Your Submissions
          </h2>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-300 flex-1">
              <Loader2 className="h-16 w-16 animate-spin text-accent mb-4" />
              <p className="text-xl">Loading your visionary ideas...</p>
            </div>
          ) : ideas.length === 0 ? (
            <div className="text-center py-12 glass-panel-mentor rounded-xl p-6 flex-1 flex flex-col justify-center items-center">
              <Lightbulb className="mx-auto h-20 w-20 text-primary/70 mb-6 animate-pulse-subtle" />
              <h3 className="text-xl font-semibold mb-2 text-slate-100">No Ideas Yet? Let's Change That!</h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto mb-6">
                Every groundbreaking venture starts with a spark. Share yours and let us help you nurture it.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
              {ideas.map((idea, index) => {
                const isNew = hasMounted && differenceInHours(new Date(), parseISO(idea.submissionDate)) < 24;
                const completedMilestones = idea.milestones?.filter(m => m.status === 'Completed').length || 0;
                const totalMilestones = idea.milestones?.length || 0;

                return (
                  <Link
                    key={idea.id}
                    href={`/student/idea/${idea.id}`}
                    legacyBehavior
                  >
                    <a
                       className={cn(
                        "glass-panel-mentor flex flex-col justify-between animate-fade-in-up hover:!shadow-[0_15px_45px_rgba(0,0,0,0.4)] hover:border-accent/70",
                        isNew && "student-card-new-badge"
                       )}
                       style={{animationDelay: `${index * 0.07}s`}}
                    >
                      <div>
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center">
                                <IdeaIcon title={idea.title} />
                                <h3 className="text-lg font-semibold text-slate-100 group-hover:text-primary transition-colors duration-300">
                                    {idea.title}
                                </h3>
                            </div>
                           {isNew && <Badge variant="outline" className="border-accent-pink text-accent-pink text-xs">NEW</Badge>}
                        </div>

                        <span className="block text-xs text-slate-400 mb-3">
                          Submitted: {format(parseISO(idea.submissionDate), "MMM dd, yyyy")}
                        </span>
                        <p className="text-sm text-slate-300 line-clamp-3 mb-4 leading-relaxed h-[60px]">
                          {idea.description}
                        </p>
                      </div>

                      <div className="mt-auto space-y-3">
                        <Badge variant={getBadgeVariantForStatus(idea.status)} className="capitalize text-xs">
                            {idea.status === 'Pending Review' && <Clock className="mr-1.5 h-3 w-3" />}
                            {idea.status === 'Under Review' && <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />}
                            {idea.status === 'FeedbackProvided' && <MessageSquareIcon className="mr-1.5 h-3 w-3" />}
                            {idea.status === 'Approved' && <CheckCircle2 className="mr-1.5 h-3 w-3" />}
                            {idea.status === 'Rejected' && <XCircle className="mr-1.5 h-3 w-3" />}
                            {idea.status}
                        </Badge>

                        {totalMilestones > 0 && (
                          <div className="text-xs text-slate-300 mt-3 pt-3 border-t border-slate-600/30 flex items-center">
                            <ListChecks className="w-4 h-4 mr-1.5 text-primary/80" />
                            Milestones: {completedMilestones}/{totalMilestones} completed
                          </div>
                        )}
                        
                        <div className="mt-3 pt-3 border-t border-slate-600/30 flex justify-end items-center">
                           <span className="text-primary hover:text-accent-pink font-medium group-hover:text-accent-pink transition-colors duration-300 flex items-center text-sm">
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
  );
};

export default StudentDashboardPage;

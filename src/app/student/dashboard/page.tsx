
"use client";

import React, { useState, useEffect, useMemo } from 'react';
// DashboardLayout and AuthGuard are handled by src/app/student/layout.tsx
import { useAuth } from '@/context/AuthContext';
import { mockIdeas } from '@/lib/mock-data';
import type { Idea } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Eye, Loader2, Clock, Brain, Recycle, ChevronRight, Lightbulb, Plus, Users, Search, GraduationCap, CheckCircle2, XCircle, Hourglass } from 'lucide-react';
import { format, parseISO, differenceInHours } from 'date-fns';
import { cn } from '@/lib/utils';

// Particle component for background effect (copied from Mentor Dashboard)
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


const IdeaStatusDisplay = ({ status }: { status: Idea['status'] }) => {
  let icon = <Hourglass className="w-4 h-4" />;
  let textClass = "status-badge-pending";
  let iconColor = "text-status-pending-fg";

  switch (status) {
    case 'Pending Review':
      icon = <Clock className="w-4 h-4" />;
      textClass = "status-badge-pending";
      iconColor = "text-status-pending-fg";
      break;
    case 'Under Review':
      icon = <Loader2 className="w-4 h-4 animate-spin" />;
      textClass = "status-badge-review";
      iconColor = "text-status-review-fg";
      break;
    case 'FeedbackProvided':
      icon = <CheckCircle2 className="w-4 h-4" />;
      textClass = "status-badge-feedback";
      iconColor = "text-status-feedback-fg";
      break;
    case 'Approved':
      icon = <CheckCircle2 className="w-4 h-4" />;
      textClass = "status-badge-approved";
      iconColor = "text-status-approved-fg";
      break;
    case 'Rejected':
      icon = <XCircle className="w-4 h-4" />;
      textClass = "status-badge-rejected";
      iconColor = "text-status-rejected-fg";
      break;
  }

  return (
    <span className={cn("status-badge", textClass)}>
      {React.cloneElement(icon, { className: cn(icon.props.className, iconColor) })}
      <span>{status}</span>
    </span>
  );
};

const IdeaIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes("ai") || lowerTitle.includes("buddy") || lowerTitle.includes("learning")) return <Brain className="h-6 w-6 text-accent" />;
    if (lowerTitle.includes("eco") || lowerTitle.includes("sort") || lowerTitle.includes("waste")) return <Recycle className="h-6 w-6 text-green-400" />;
    if (lowerTitle.includes("connect")) return <Users className="h-6 w-6 text-blue-400" />;
    return <Lightbulb className="h-6 w-6 text-yellow-400" />;
};


const StudentDashboardPage = () => {
  const { currentUser } = useAuth();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [particlesData, setParticlesData] = useState<Array<{id: number; delay: number; duration: number; size: number; top: string; left: string; colorClass: string}>>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    // Generate particle data only on client-side after mount
    const data = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      delay: Math.random() * 5,
      duration: Math.random() * 15 + 10,
      size: Math.random() * 60 + 30,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      colorClass: ['bg-primary/30', 'bg-accent/30', 'bg-accent-pink/30'][Math.floor(Math.random() * 3)]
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

  return (
    <div className="relative min-h-full text-white p-0 overflow-hidden">
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]" />
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {particlesData.map(p => <Particle key={p.id} {...p} />)}
      </div>

      <div className="relative z-0 px-6 pb-6 pt-2 md:px-10 md:pb-10 md:pt-4 max-w-screen-2xl mx-auto">
        
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-center gap-4 glass-panel-mentor p-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Startup Ideas</h1>
            <p className="text-slate-300 mt-1">Manage and track your innovative submissions.</p>
          </div>
          <Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent hover:from-primary/80 hover:to-accent/80 text-white font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 ease-in-out group px-8 py-4 rounded-xl text-base flex items-center justify-center gap-2.5 transform hover:-translate-y-0.5">
            <Link href="/student/submit-idea">
              <Plus className="h-5 w-5 transition-transform group-hover:rotate-90 duration-300" /> Submit New Idea
            </Link>
          </Button>
        </div>

        <section className="glass-panel-mentor p-6">
          <h2 className="text-2xl font-semibold mb-6 flex items-center text-slate-100">
            <GraduationCap className="mr-3 w-7 h-7 text-primary" />
            Your Submissions ({ideas.length})
          </h2>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-300">
              <Loader2 className="h-16 w-16 animate-spin text-accent mb-4" />
              <p className="text-xl">Loading your brilliant ideas...</p>
            </div>
          ) : ideas.length === 0 ? (
            <div className="text-center py-12 glass-panel-mentor">
              <Lightbulb className="mx-auto h-24 w-24 text-accent/70 mb-6 animate-pulse-subtle" />
              <h3 className="text-2xl font-semibold mb-2">No Ideas Yet?</h3>
              <p className="text-base text-slate-300 max-w-md mx-auto mb-6">
                It's time to bring your innovative thoughts to life. Every great startup begins with a single idea.
              </p>
              <Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent-pink hover:from-primary/80 hover:to-accent-pink/80 text-white text-base px-8 py-3.5 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
                <Link href="/student/submit-idea">
                  <PlusCircle className="mr-2 h-5 w-5" /> Share Your First Idea
                </Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-fr">
              {ideas.map((idea, index) => {
                const isNew = hasMounted && differenceInHours(new Date(), parseISO(idea.submissionDate)) < 24;
                return (
                  <Link key={idea.id} href={`/student/idea/${idea.id}`} legacyBehavior>
                     <a 
                       className={cn(
                        "glass-panel-mentor p-5 flex flex-col justify-between hover:!shadow-[0_15px_45px_rgba(0,0,0,0.4)] hover:border-accent/70 group animate-fade-in-up",
                        isNew && "student-card-new-badge" 
                       )}
                       style={{animationDelay: `${index * 0.07}s`}}
                     >
                        <div>
                          <div className="flex items-start mb-4">
                              <div className={cn(
                                "w-12 h-12 rounded-lg flex items-center justify-center text-lg font-semibold mr-4 shrink-0",
                                "bg-gradient-to-br from-primary/70 to-accent/70 text-white shadow-md"
                              )}>
                                <IdeaIcon title={idea.title} />
                              </div>
                            <div>
                              <h3 className="text-xl font-semibold text-slate-50 group-hover:text-accent transition-colors duration-300">
                                {idea.title}
                              </h3>
                              <span className="block text-xs text-slate-400 mt-1">
                                Submitted: {format(parseISO(idea.submissionDate), "MMM dd, yyyy")}
                              </span>
                            </div>
                          </div>
                          
                          <p className="text-sm text-slate-200 line-clamp-3 mb-4 leading-relaxed h-[60px]">
                            {idea.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-4 border-t border-glass-border flex justify-between items-center">
                          <IdeaStatusDisplay status={idea.status} />
                           <span className="text-accent hover:text-accent/80 font-medium group-hover:text-accent-pink transition-colors duration-300 flex items-center text-sm">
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
        </section>
      </div>
    </div>
  );
};

export default StudentDashboardPage;
    

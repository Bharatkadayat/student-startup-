
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas, mockUsers, mockFeedback } from '@/lib/mock-data'; // Added mockFeedback
import type { Idea, Feedback as FeedbackType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus, Lightbulb, Rocket, Brain, Recycle, Utensils, Loader2, CheckCircle2, Clock, ChevronRight, LogOut, User } from 'lucide-react';
import { format, parseISO, differenceInHours } from 'date-fns';
import { cn } from '@/lib/utils';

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
  let icon = <Clock className="w-5 h-5 mr-1.5" />;
  let textClass = "status-badge-student-pending";

  switch (status) {
    case 'Pending Review':
      icon = <Clock className="w-5 h-5 mr-1.5" />;
      textClass = "status-badge-student-pending";
      break;
    case 'Under Review':
      icon = <Loader2 className="w-5 h-5 mr-1.5 animate-spin" />;
      textClass = "status-badge-student-under-review";
      break;
    case 'FeedbackProvided':
      icon = <CheckCircle2 className="w-5 h-5 mr-1.5" />;
      textClass = "status-badge-student-feedback-provided";
      break;
    case 'Approved':
      icon = <CheckCircle2 className="w-5 h-5 mr-1.5" />;
      textClass = "status-badge-student-approved";
      break;
    case 'Rejected':
      icon = <XCircle className="w-5 h-5 mr-1.5" />;
      textClass = "status-badge-student-rejected";
      break;
    default:
      icon = <Clock className="w-5 h-5 mr-1.5" />;
      textClass = "status-badge-student-pending";
  }
  return (
    <span className={cn("status-badge-student", textClass)}>
      {icon}
      <span>{status}</span>
    </span>
  );
};

const IdeaIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("ai") || lowerTitle.includes("buddy") || lowerTitle.includes("learning")) return <Brain className="h-6 w-6 text-accent mr-3" />;
  if (lowerTitle.includes("eco") || lowerTitle.includes("sort") || lowerTitle.includes("waste")) return <Recycle className="h-6 w-6 text-green-400 mr-3" />;
  if (lowerTitle.includes("connect")) return <Users className="h-6 w-6 text-blue-400 mr-3" />;
  if (lowerTitle.includes("food") || lowerTitle.includes("restaurant")) return <Utensils className="h-6 w-6 text-orange-400 mr-3" />;
  return <Lightbulb className="h-6 w-6 text-yellow-400 mr-3" />;
};


const StudentDashboardPage = () => {
  const { currentUser, logout } = useAuth();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [particlesData, setParticlesData] = useState<Array<{id: number; delay: number; duration: number; size: number; top: string; left: string; colorClass: string}>>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    const data = Array.from({ length: 20 }).map((_, i) => ({ // Increased particle count
      id: i,
      delay: Math.random() * 5,
      duration: Math.random() * 15 + 10,
      size: Math.random() * 100 + 50, // Slightly larger particles
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      colorClass: ['bg-accent/30', 'bg-accent-pink/30', 'bg-primary/20'][Math.floor(Math.random() * 3)]
    }));
    setParticlesData(data);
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
      case 'Pending Review': return 'idea-card-pending';
      case 'Under Review': return 'idea-card-under-review';
      case 'FeedbackProvided': return 'idea-card-feedback-provided';
      case 'Approved': return 'idea-card-approved';
      case 'Rejected': return 'idea-card-rejected';
      default: return 'border-transparent';
    }
  };

  return (
    <div className="relative flex-1 flex flex-col text-white overflow-x-hidden min-h-screen">
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]" />
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none"> {/* particles container */}
        {particlesData.map(p => <Particle key={p.id} {...p} />)}
      </div>

      <div className="relative z-0 max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* In-Page Header */}
        <header className="glass-panel-mentor mb-6 flex justify-between items-center p-4">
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
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-primary to-accent-pink flex items-center justify-center text-base md:text-xl font-semibold shadow-md">
                {getInitials(currentUser.name)}
              </div>
            )}
            <Button 
              onClick={logout} 
              variant="outline" 
              className="text-white border-white/30 hover:bg-white/20 hover:text-white glass-panel-mentor !p-2.5 !rounded-lg"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Main Content Section */}
        <div className="glass-panel-mentor p-6">
          <h2 className="text-2xl font-semibold mb-6 flex items-center text-slate-100">
            <Rocket className="mr-3 w-7 h-7 text-primary" /> My Startup Ideas ({ideas.length})
          </h2>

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
              <Button asChild size="lg" className="bg-gradient-to-r from-primary via-accent-pink to-accent hover:shadow-xl text-white text-base px-8 py-3.5 rounded-xl shadow-lg transform hover:-translate-y-0.5 transition-all animate-pulse-subtle">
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

                return (
                  <div 
                    key={idea.id} 
                    className={cn(
                      "idea-card-base", 
                      getIdeaCardStatusClass(idea.status),
                      isNew && "student-card-new-badge"
                    )}
                    style={{animationDelay: `${index * 0.1}s`}} // Staggered animation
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

                        {idea.status === 'FeedbackProvided' && latestFeedback && (
                          <div className="mentor-feedback-preview">
                            <div className="mentor-feedback-header">
                              <div className="mentor-avatar-preview">{getInitials(mentorName)}</div>
                              <span className="text-sm font-medium text-slate-300">{mentorName}'s Feedback</span>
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
           <div className="mt-10 text-center">
            <Button asChild size="lg" className="bg-gradient-to-r from-primary via-accent-pink to-accent hover:shadow-xl text-white text-base px-10 py-4 rounded-xl shadow-lg transform hover:-translate-y-1 transition-all animate-pulse-subtle">
                <Link href="/student/submit-idea">
                    <Plus className="mr-2 h-5 w-5" /> Create New Idea
                </Link>
            </Button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboardPage;

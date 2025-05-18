
"use client";

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import AuthGuard from '@/components/auth/AuthGuard';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas } from '@/lib/mock-data';
import type { Idea } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card'; // Only Card and CardContent needed for the new design's structure
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Eye, ListChecks, Hourglass, CheckCircle2, XCircle, Lightbulb, Loader2, Clock, Brain, Recycle, ChevronRight, Plus } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

const IdeaStatusDisplay = ({ status }: { status: Idea['status'] }) => {
  let icon = <Hourglass className="w-4 h-4" />;
  let textClass = "status-badge-pending"; // Default to pending style

  switch (status) {
    case 'Pending Review':
      icon = <Clock className="w-4 h-4" />;
      textClass = "status-badge-pending";
      break;
    case 'Under Review':
      icon = <Loader2 className="w-4 h-4 animate-spin" />;
      textClass = "status-badge-review";
      break;
    case 'FeedbackProvided':
      icon = <CheckCircle2 className="w-4 h-4" />; // Using CheckCircle2 for feedback
      textClass = "status-badge-feedback";
      break;
    case 'Approved':
      icon = <CheckCircle2 className="w-4 h-4" />;
      textClass = "status-badge-approved";
      break;
    case 'Rejected':
      icon = <XCircle className="w-4 h-4" />;
      textClass = "status-badge-rejected";
      break;
  }

  return (
    <span className={cn("status-badge", textClass)}>
      {icon}
      <span>{status}</span>
    </span>
  );
};

const IdeaIcon = ({ title }: { title: string }) => {
  if (title.toLowerCase().includes("ai") || title.toLowerCase().includes("buddy")) return <Brain className="w-5 h-5 mr-2.5 text-primary" />;
  if (title.toLowerCase().includes("eco") || title.toLowerCase().includes("sort")) return <Recycle className="w-5 h-5 mr-2.5 text-primary" />;
  return <Lightbulb className="w-5 h-5 mr-2.5 text-primary" />;
};


const StudentDashboardPage = () => {
  const { currentUser } = useAuth();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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

  return (
    <AuthGuard allowedRoles={['student']}>
      {/* DashboardLayout now handles the overall page structure including sidebar and main content wrapper */}
      {/* The title "My Startup Ideas" will be passed to AppHeader or handled by DashboardLayout's header section */}
      
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">My Startup Ideas</h1>
          <p className="text-muted-foreground mt-1">Manage and track your innovative submissions.</p>
        </div>
        <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg hover:shadow-xl transition-shadow duration-300 ease-in-out group px-6 py-3.5 rounded-xl text-base font-semibold flex items-center justify-center gap-2">
          <Link href="/student/submit-idea">
            <Plus className="mr-2 h-5 w-5 transition-transform group-hover:rotate-90" /> Submit New Idea
          </Link>
        </Button>
      </div>

      <section>
        <h2 className="text-xl font-semibold mb-5 flex items-center text-foreground">
          <Clock className="mr-2.5 h-5 w-5 text-primary" />
          Your Submissions ({ideas.length})
        </h2>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg">Loading your brilliant ideas...</p>
          </div>
        ) : ideas.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-border bg-card/80 rounded-xl shadow-sm animate-fade-in-up">
            <Lightbulb className="mx-auto h-20 w-20 text-primary/70 mb-6" />
            <h3 className="text-2xl font-semibold mb-2 text-foreground">No Ideas Yet?</h3>
            <p className="text-base text-muted-foreground max-w-md mx-auto mb-6">
              It's time to bring your innovative thoughts to life. Every great startup begins with a single idea.
            </p>
            <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 py-3.5 rounded-xl shadow-md hover:shadow-lg">
              <Link href="/student/submit-idea">
                <PlusCircle className="mr-2 h-5 w-5" /> Share Your First Idea
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {ideas.map((idea, index) => (
              <div 
                key={idea.id} 
                className="bg-card border border-border/60 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <h3 className="text-lg font-semibold mb-2 text-foreground flex items-center">
                  <IdeaIcon title={idea.title} />
                  {idea.title}
                </h3>
                <span className="block text-xs text-muted-foreground mb-3">
                  Submitted: {format(parseISO(idea.submissionDate), "MMM dd, yyyy")}
                </span>
                <p className="text-sm text-foreground/80 line-clamp-3 mb-4 leading-relaxed">
                  {idea.description}
                </p>
                <div className="mb-4">
                  <IdeaStatusDisplay status={idea.status} />
                </div>
                <div className="pt-4 border-t border-border/60">
                  <Button variant="link" asChild className="text-primary hover:text-primary/80 p-0 h-auto font-medium group">
                    <Link href="#"> {/* Placeholder link for view details */}
                      View Details
                      <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AuthGuard>
  );
};

export default StudentDashboardPage;

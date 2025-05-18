
"use client";

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import AuthGuard from '@/components/auth/AuthGuard';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas } from '@/lib/mock-data';
import type { Idea } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Eye, Edit3, ListChecks, Hourglass, CheckCircle2, XCircle, Lightbulb, Loader2, MailQuestion, SearchCheck, MessageCircleReply, PartyPopper, ArchiveX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { Separator } from '@/components/ui/separator';

const IdeaStatusIcon = ({ status }: { status: Idea['status'] }) => {
  switch (status) {
    case 'Pending Review': return <Hourglass className="h-5 w-5 text-yellow-500" />;
    case 'Under Review': return <ListChecks className="h-5 w-5 text-blue-500" />;
    case 'FeedbackProvided': return <MessageCircleReply className="h-5 w-5 text-purple-500" />;
    case 'Approved': return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    case 'Rejected': return <XCircle className="h-5 w-5 text-red-500" />;
    default: return <Hourglass className="h-5 w-5 text-gray-500" />;
  }
};

const getBadgeVariantForStatus = (status: Idea['status']): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case 'Approved': return 'default'; // Will use primary color (often green if theme configured)
    case 'Rejected': return 'destructive';
    case 'Pending Review':
    case 'Under Review':
    case 'FeedbackProvided':
    default: return 'secondary';
  }
};


const StudentDashboardPage = () => {
  const { currentUser } = useAuth();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      setIsLoading(true);
      // Simulate fetching ideas for the current student
      setTimeout(() => { // Simulate network delay
        const studentIdeas = mockIdeas.filter(idea => idea.studentId === currentUser.id)
          .sort((a,b) => parseISO(b.submissionDate).getTime() - parseISO(a.submissionDate).getTime()); // Newest first
        setIdeas(studentIdeas);
        setIsLoading(false);
      }, 700);
    }
  }, [currentUser]);

  return (
    <AuthGuard allowedRoles={['student']}>
      <DashboardLayout title="My Startup Ideas">
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Your Submissions</h2>
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-md hover:shadow-lg transition-shadow">
            <Link href="/student/submit-idea">
              <PlusCircle className="mr-2 h-5 w-5" /> Submit New Idea
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg">Loading your brilliant ideas...</p>
          </div>
        ) : ideas.length === 0 ? (
          <Card className="text-center py-12 border-2 border-dashed border-muted-foreground/30 bg-card/50 shadow-none">
            <CardContent className="flex flex-col items-center">
              <Lightbulb className="mx-auto h-20 w-20 text-primary/70 mb-6" />
              <CardTitle className="text-2xl font-semibold mb-2">No Ideas Yet?</CardTitle>
              <CardDescription className="text-base text-muted-foreground max-w-md mb-6">
                It's time to bring your innovative thoughts to life. Every great startup begins with a single idea.
              </CardDescription>
              <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/student/submit-idea">
                  <PlusCircle className="mr-2 h-5 w-5" /> Share Your First Idea
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-fr">
            {ideas.map((idea) => (
              <Card 
                key={idea.id} 
                className="flex flex-col shadow-lg hover:shadow-2xl transition-all duration-300 ease-in-out border border-border/20 hover:border-primary/50 transform hover:-translate-y-1 bg-card/90 backdrop-blur-sm group"
              >
                <CardHeader className="pb-3">
                  <CardTitle className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors truncate" title={idea.title}>
                    {idea.title}
                  </CardTitle>
                  <CardDescription className="text-xs pt-1">
                    Submitted: {format(parseISO(idea.submissionDate), "MMM dd, yyyy, HH:mm")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col">
                  <p className="text-sm text-muted-foreground line-clamp-4 mb-4">
                    {idea.description}
                  </p>
                  <div className="mt-auto pt-4 border-t border-border/30">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <IdeaStatusIcon status={idea.status} />
                        <Badge 
                          variant={getBadgeVariantForStatus(idea.status)} 
                          className={
                            cn("capitalize font-medium px-3 py-1 text-xs", {
                              "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 border border-green-500/30": idea.status === 'Approved',
                              "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300 border border-red-500/30": idea.status === 'Rejected',
                              "bg-yellow-100 text-yellow-800 dark:bg-yellow-800/30 dark:text-yellow-300 border border-yellow-500/30": idea.status === 'Pending Review',
                              "bg-blue-100 text-blue-800 dark:bg-blue-800/30 dark:text-blue-300 border border-blue-500/30": idea.status === 'Under Review',
                              "bg-purple-100 text-purple-800 dark:bg-purple-800/30 dark:text-purple-300 border border-purple-500/30": idea.status === 'FeedbackProvided',
                            }
                          )}
                        >
                          {idea.status}
                        </Badge>
                      </div>
                       {/* Placeholder for action count or similar */}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-3">
                  <Button variant="outline" size="sm" className="w-full group-hover:border-accent group-hover:text-accent transition-colors" disabled> 
                    <Eye className="mr-2 h-4 w-4" /> View Details (Coming Soon)
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </DashboardLayout>
    </AuthGuard>
  );
};

export default StudentDashboardPage;

    
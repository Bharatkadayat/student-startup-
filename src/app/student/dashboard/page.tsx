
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
import { PlusCircle, Eye, Edit3, ListChecks, Hourglass, CheckCircle2, XCircle, Lightbulb } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';

const IdeaStatusIcon = ({ status }: { status: Idea['status'] }) => {
  switch (status) {
    case 'Pending Review': return <Hourglass className="h-4 w-4 text-yellow-500" />;
    case 'Under Review': return <ListChecks className="h-4 w-4 text-blue-500" />;
    case 'FeedbackProvided': return <Edit3 className="h-4 w-4 text-purple-500" />;
    case 'Approved': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case 'Rejected': return <XCircle className="h-4 w-4 text-red-500" />;
    default: return <Hourglass className="h-4 w-4 text-gray-500" />;
  }
};

const StudentDashboardPage = () => {
  const { currentUser } = useAuth();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      // Simulate fetching ideas for the current student
      const studentIdeas = mockIdeas.filter(idea => idea.studentId === currentUser.id)
        .sort((a,b) => parseISO(b.submissionDate).getTime() - parseISO(a.submissionDate).getTime()); // Newest first
      setIdeas(studentIdeas);
      setIsLoading(false);
    }
  }, [currentUser]);

  return (
    <AuthGuard allowedRoles={['student']}>
      <DashboardLayout title="My Startup Ideas">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-semibold">Your Submissions</h2>
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="/student/submit-idea">
              <PlusCircle className="mr-2 h-5 w-5" /> Submit New Idea
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <p>Loading your ideas...</p>
        ) : ideas.length === 0 ? (
          <Card className="text-center py-10">
            <CardContent>
              <Lightbulb className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <CardTitle>No Ideas Yet?</CardTitle>
              <CardDescription className="mt-2">
                It's time to bring your innovative thoughts to life. Click "Submit New Idea" to get started!
              </CardDescription>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ideas.map((idea) => (
              <Card key={idea.id} className="flex flex-col shadow-lg hover:shadow-xl hover:scale-[1.02] transform transition-all duration-300 ease-in-out">
                <CardHeader>
                  <CardTitle className="text-xl truncate" title={idea.title}>{idea.title}</CardTitle>
                  <CardDescription>
                    Submitted: {format(parseISO(idea.submissionDate), "MMM dd, yyyy")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                    {idea.description}
                  </p>
                  <div className="flex items-center space-x-2">
                    <IdeaStatusIcon status={idea.status} />
                    <Badge variant={
                      idea.status === 'Approved' ? 'default' : 
                      idea.status === 'Rejected' ? 'destructive' : 'secondary'
                    } className="capitalize">{idea.status}</Badge>
                  </div>
                </CardContent>
                <CardFooter>
                   {/* Placeholder for view details - could link to a read-only view or mentor feedback view */}
                  <Button variant="outline" size="sm" className="w-full" disabled> 
                    <Eye className="mr-2 h-4 w-4" /> View Details (soon)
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


"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas, mockFeedback, mockUsers } from '@/lib/mock-data';
import type { Idea, Feedback as FeedbackType, AIAnalysisOutput } from '@/lib/types'; // Assuming AIAnalysisOutput is in types
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ArrowLeft, Lightbulb, MessageSquare, CalendarDays, User, Brain, CheckSquare, XSquare, ThumbsUp, ThumbsDown, Loader2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

const StudentIdeaDetailPage = () => {
  const params = useParams();
  const ideaId = params.ideaId as string;
  const router = useRouter();
  const { currentUser } = useAuth();

  const [idea, setIdea] = useState<Idea | null>(null);
  const [feedbackList, setFeedbackList] = useState<FeedbackType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    if (ideaId && currentUser) {
      const foundIdea = mockIdeas.find(i => i.id === ideaId && i.studentId === currentUser.id);
      if (foundIdea) {
        setIdea(foundIdea);
        const relatedFeedback = mockFeedback
          .filter(f => f.ideaId === ideaId)
          .map(f => ({
            ...f,
            mentorName: mockUsers.find(u => u.id === f.mentorId)?.name || 'Unknown Mentor',
          }))
          .sort((a, b) => parseISO(b.feedbackDate).getTime() - parseISO(a.feedbackDate).getTime());
        setFeedbackList(relatedFeedback);
      } else {
        // Idea not found or doesn't belong to the current student
        router.push('/student/dashboard'); // Or a 404 page
      }
    }
    setIsLoading(false);
  }, [ideaId, currentUser, router]);

  const getStatusBadgeVariant = (status: Idea['status']): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'Approved':
        return 'secondary'; // Greenish in default theme
      case 'Rejected':
        return 'destructive';
      case 'Pending Review':
      case 'Under Review':
        return 'default'; // Bluish in default theme
      case 'FeedbackProvided':
        return 'outline'; 
      default:
        return 'secondary';
    }
  };

   const getStatusIcon = (status: Idea['status']) => {
    switch (status) {
        case 'Pending Review': return <Clock className="w-4 h-4 mr-1.5 text-yellow-500" />;
        case 'Under Review': return <Loader2 className="w-4 h-4 mr-1.5 text-blue-500 animate-spin" />;
        case 'FeedbackProvided': return <MessageSquare className="w-4 h-4 mr-1.5 text-green-500" />;
        case 'Approved': return <CheckSquare className="w-4 h-4 mr-1.5 text-green-700" />;
        case 'Rejected': return <XSquare className="w-4 h-4 mr-1.5 text-red-700" />;
        default: return <Lightbulb className="w-4 h-4 mr-1.5" />;
    }
  };


  if (isLoading || !idea) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={() => router.push('/student/dashboard')} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>

      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-3xl mb-2 flex items-center">
                <Lightbulb className="mr-3 h-8 w-8 text-primary" />
                {idea.title}
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                Submitted by: You ({currentUser?.email})
              </CardDescription>
              <CardDescription className="text-sm text-muted-foreground">
                Date: {format(parseISO(idea.submissionDate), "MMMM dd, yyyy 'at' HH:mm")}
              </CardDescription>
            </div>
            <Badge variant={getStatusBadgeVariant(idea.status)} className="capitalize text-sm px-4 py-1.5 flex items-center">
              {getStatusIcon(idea.status)}
              {idea.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <h3 className="font-semibold text-lg mb-2 mt-4 text-primary">Full Idea Description:</h3>
          <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed bg-muted/50 p-4 rounded-md">
            {idea.description}
          </p>
        </CardContent>
      </Card>

      <Separator className="my-8" />

      <div>
        <h2 className="text-2xl font-semibold mb-6 flex items-center">
          <MessageSquare className="mr-3 h-7 w-7 text-accent" />
          Feedback History ({feedbackList.length})
        </h2>
        {feedbackList.length > 0 ? (
          <div className="space-y-6">
            {feedbackList.map(fb => (
              <Card key={fb.id} className="shadow-md bg-card/90">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <User className="mr-2 h-5 w-5 text-primary" />
                      <CardTitle className="text-xl">{fb.mentorName}</CardTitle>
                    </div>
                    <CardDescription className="text-xs">
                      <CalendarDays className="inline mr-1.5 h-3.5 w-3.5" />
                      {format(parseISO(fb.feedbackDate), "MMMM dd, yyyy, HH:mm")}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground/80 whitespace-pre-wrap leading-relaxed">{fb.comments}</p>
                  {fb.aiAnalysisCache && (
                     <Accordion type="single" collapsible className="w-full mt-4 border-t pt-3 border-border/50">
                       <AccordionItem value="ai-summary-cache">
                         <AccordionTrigger className="text-sm text-muted-foreground hover:text-primary hover:no-underline">
                           <Brain className="mr-2 h-4 w-4 text-purple-500" /> View AI Insights from this Feedback
                         </AccordionTrigger>
                         <AccordionContent className="text-xs p-3 bg-muted/30 rounded space-y-1">
                          <p><strong>Summary:</strong> {fb.aiAnalysisCache.summary}</p>
                          <p><strong>Strengths:</strong> {fb.aiAnalysisCache.strengths}</p>
                          <p><strong>Weaknesses:</strong> {fb.aiAnalysisCache.weaknesses}</p>
                          <p><strong>Suggestions:</strong> {fb.aiAnalysisCache.suggestions}</p>
                          <p className="mt-2 pt-2 border-t border-border/30"><strong>Formatted for Student:</strong> {fb.aiAnalysisCache.formattedFeedback}</p>
                         </AccordionContent>
                       </AccordionItem>
                     </Accordion>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Alert className="bg-card/80 border-border/50">
            <Lightbulb className="h-5 w-5" />
            <AlertTitle className="font-semibold">No Feedback Yet</AlertTitle>
            <AlertDescription className="text-muted-foreground">
              Your idea is awaiting review, or no feedback has been provided by mentors so far. Check back later!
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
};

export default StudentIdeaDetailPage;

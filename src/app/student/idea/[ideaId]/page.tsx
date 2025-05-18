
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas, mockFeedback, mockUsers } from '@/lib/mock-data';
import type { Idea, Feedback as FeedbackType, AIAnalysisOutput } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ArrowLeft, Lightbulb, MessageSquare, CalendarDays, User, Brain, CheckSquare, XSquare, ThumbsUp, ThumbsDown, Loader2, Sparkles, ListChecks, MessageCircle, History } from 'lucide-react';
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
        router.push('/student/dashboard'); 
      }
    }
    setIsLoading(false);
  }, [ideaId, currentUser, router]);

  const getStatusBadgeVariant = (status: Idea['status']): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'Approved':
        return 'default'; // Using 'default' which is primary color
      case 'Rejected':
        return 'destructive';
      case 'Pending Review':
      case 'Under Review':
        return 'secondary'; // Muted/grayish for pending/review
      case 'FeedbackProvided':
        return 'outline'; // Outline style for feedback provided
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


  if (isLoading || !idea || !currentUser) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <Button variant="outline" onClick={() => router.push('/student/dashboard')} className="mb-6 shadow-sm hover:shadow-md transition-shadow">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>

      <Card className="shadow-lg border-border/70">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
            <div className="flex-1">
              <CardTitle className="text-3xl mb-2 flex items-center text-primary">
                <Lightbulb className="mr-3 h-8 w-8" />
                {idea.title}
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground space-y-1">
                <div className="flex items-center"><User className="mr-2 h-4 w-4" />Submitted by: You ({currentUser.email})</div>
                <div className="flex items-center"><CalendarDays className="mr-2 h-4 w-4" />Date: {format(parseISO(idea.submissionDate), "MMMM dd, yyyy 'at' HH:mm")}</div>
              </CardDescription>
            </div>
            <Badge variant={getStatusBadgeVariant(idea.status)} className="capitalize text-sm px-4 py-2 flex items-center shadow-md min-w-[150px] justify-center">
              {getStatusIcon(idea.status)}
              {idea.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <h3 className="font-semibold text-xl mb-2 mt-4 text-primary">Full Idea Description:</h3>
          <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed bg-muted/30 p-4 rounded-md shadow-inner">
            {idea.description}
          </p>
        </CardContent>
      </Card>

      <Separator className="my-8 border-border/50" />

      <div>
        <h2 className="text-2xl font-semibold mb-6 flex items-center text-primary">
          <History className="mr-3 h-7 w-7" />
          Feedback History ({feedbackList.length})
        </h2>
        {feedbackList.length > 0 ? (
          <div className="space-y-6">
            {feedbackList.map(fb => (
              <Card key={fb.id} className="shadow-md bg-card/90 border-border/70 overflow-hidden">
                <CardHeader className="bg-muted/20">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                    <div className="flex items-center">
                      <User className="mr-2 h-5 w-5 text-primary/90" />
                      <CardTitle className="text-lg font-semibold">{fb.mentorName}</CardTitle>
                    </div>
                    <CardDescription className="text-xs text-muted-foreground flex items-center pt-0.5 sm:pt-0">
                      <CalendarDays className="inline mr-1.5 h-3.5 w-3.5" />
                      {format(parseISO(fb.feedbackDate), "MMMM dd, yyyy, HH:mm")}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-foreground/80 whitespace-pre-wrap leading-relaxed">{fb.comments}</p>
                  {fb.aiAnalysisCache && (
                     <Accordion type="single" collapsible className="w-full mt-4 border-t pt-3 border-border/50">
                       <AccordionItem value={`ai-cache-${fb.id}`}>
                         <AccordionTrigger className="text-sm text-muted-foreground hover:text-primary hover:no-underline">
                           <Brain className="mr-2 h-4 w-4 text-purple-500" /> View AI Insights from this Feedback
                         </AccordionTrigger>
                         <AccordionContent className="text-xs p-3 bg-muted/30 rounded-md space-y-2 shadow-inner text-foreground/70">
                          <div className="space-y-1">
                            <p className="flex items-start"><Sparkles className="mr-2 h-4 w-4 text-purple-400 shrink-0 mt-0.5"/><strong>Summary:</strong> <span className="ml-1">{fb.aiAnalysisCache.summary}</span></p>
                            <p className="flex items-start"><ThumbsUp className="mr-2 h-4 w-4 text-green-500 shrink-0 mt-0.5"/><strong>Strengths:</strong> <span className="ml-1">{fb.aiAnalysisCache.strengths}</span></p>
                            <p className="flex items-start"><ThumbsDown className="mr-2 h-4 w-4 text-red-500 shrink-0 mt-0.5"/><strong>Weaknesses:</strong> <span className="ml-1">{fb.aiAnalysisCache.weaknesses}</span></p>
                            <p className="flex items-start"><ListChecks className="mr-2 h-4 w-4 text-yellow-500 shrink-0 mt-0.5"/><strong>Suggestions:</strong> <span className="ml-1">{fb.aiAnalysisCache.suggestions}</span></p>
                          </div>
                          <div className="mt-3 pt-3 border-t border-border/40">
                            <p className="flex items-start font-medium text-foreground/80"><MessageCircle className="mr-2 h-4 w-4 text-blue-500 shrink-0 mt-0.5"/><strong>AI Suggested Feedback for You:</strong></p> 
                            <p className="ml-6 whitespace-pre-wrap">{fb.aiAnalysisCache.formattedFeedback}</p>
                          </div>
                         </AccordionContent>
                       </AccordionItem>
                     </Accordion>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Alert className="bg-card/80 border-border/50 shadow-md">
            <Lightbulb className="h-5 w-5" />
            <AlertTitle className="font-semibold text-base">No Feedback Yet</AlertTitle>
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

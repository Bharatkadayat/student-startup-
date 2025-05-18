
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import AuthGuard from '@/components/auth/AuthGuard';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas, mockFeedback, mockUsers } from '@/lib/mock-data';
import type { Idea, Feedback as FeedbackType, AIAnalysisOutput } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge'; // Added import
import { useToast } from "@/hooks/use-toast";
import { analyzeStartupIdea } from '@/ai/flows/analyze-startup-idea';
import { Lightbulb, MessageSquare, User, CalendarDays, Wand2, Send, Loader2, ArrowLeft, Brain, CheckSquare, XSquare,ThumbsUp, ThumbsDown } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { format, parseISO } from 'date-fns';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const ReviewIdeaPage = () => {
  const params = useParams();
  const ideaId = params.ideaId as string;
  const router = useRouter();
  const { toast } = useToast();
  const { currentUser } = useAuth();

  const [idea, setIdea] = useState<Idea | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [isAnalyzingAI, setIsAnalyzingAI] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisOutput | null>(null);
  const [existingFeedback, setExistingFeedback] = useState<FeedbackType[]>([]);

  useEffect(() => {
    // Simulate fetching idea and its feedback
    const foundIdea = mockIdeas.find(i => i.id === ideaId);
    if (foundIdea) {
      setIdea(foundIdea);
      // Mark as under review if pending
      if (foundIdea.status === 'Pending Review') {
        foundIdea.status = 'Under Review'; // Mutating mock data for demo
      }
      const feedbackForIdea = mockFeedback.filter(f => f.ideaId === ideaId)
        .map(f => ({...f, mentorName: mockUsers.find(u => u.id === f.mentorId)?.name || 'Unknown Mentor' }))
        .sort((a,b) => parseISO(b.feedbackDate).getTime() - parseISO(a.feedbackDate).getTime());
      setExistingFeedback(feedbackForIdea);
      
      // Check if AI analysis was cached with existing feedback
      const cachedAI = feedbackForIdea.find(f => f.aiAnalysisCache)?.aiAnalysisCache;
      if(cachedAI) setAiAnalysis(cachedAI);

    } else {
      toast({ title: "Error", description: "Idea not found.", variant: "destructive" });
      router.push('/mentor/dashboard');
    }
  }, [ideaId, router, toast]);

  const handleFeedbackSubmit = async () => {
    if (!currentUser || !idea) return;
    if (feedbackText.trim().length < 10) {
      toast({ title: "Feedback too short", description: "Please provide more detailed feedback.", variant: "destructive" });
      return;
    }
    setIsSubmittingFeedback(true);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

    const newFeedback: FeedbackType = {
      id: `feedback-${Date.now()}`,
      ideaId: idea.id,
      mentorId: currentUser.id,
      mentorName: currentUser.name,
      comments: feedbackText,
      feedbackDate: new Date().toISOString(),
      aiAnalysisCache: aiAnalysis || undefined, // Cache AI analysis with feedback
    };
    mockFeedback.push(newFeedback);
    if (!idea.feedbackIds) idea.feedbackIds = [];
    idea.feedbackIds.push(newFeedback.id);
    idea.status = 'FeedbackProvided'; // Mutating mock data

    setIsSubmittingFeedback(false);
    setFeedbackText('');
    setExistingFeedback(prev => [newFeedback, ...prev]);
    toast({ title: "Feedback Submitted", description: "Your feedback has been sent to the student." });
  };

  const handleRunAIAnalysis = async () => {
    if (!idea?.description) return;
    setIsAnalyzingAI(true);
    setAiAnalysis(null);
    try {
      const result = await analyzeStartupIdea({ ideaDescription: idea.description });
      setAiAnalysis(result);
      toast({ title: "AI Analysis Complete", description: "AI insights are now available." });
    } catch (error) {
      console.error("AI Analysis Error:", error);
      toast({ title: "AI Analysis Failed", description: "Could not generate AI insights at this time.", variant: "destructive" });
    }
    setIsAnalyzingAI(false);
  };
  
  const student = useMemo(() => {
    if (!idea) return null;
    return mockUsers.find(u => u.id === idea.studentId);
  }, [idea]);


  if (!idea) {
    return <DashboardLayout title="Review Idea"><Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mt-10" /></DashboardLayout>;
  }

  return (
    <AuthGuard allowedRoles={['mentor']}>
      <DashboardLayout title={`Review: ${idea.title}`}>
        <Button variant="outline" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Idea Details Section */}
          <Card className="lg:col-span-2 shadow-lg">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl mb-1">{idea.title}</CardTitle>
                  <CardDescription className="text-base">
                    Submitted by: {student?.name || 'Unknown Student'} ({student?.email})
                  </CardDescription>
                  <CardDescription className="text-sm">
                    Date: {format(parseISO(idea.submissionDate), "MMM dd, yyyy, HH:mm")}
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="capitalize text-sm px-3 py-1">{idea.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <h3 className="font-semibold text-lg mb-2 text-primary">Idea Description:</h3>
              <p className="text-foreground whitespace-pre-wrap leading-relaxed">{idea.description}</p>
            </CardContent>
          </Card>

          {/* AI Analyzer & Feedback Section */}
          <div className="space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center"><Wand2 className="mr-2 h-6 w-6 text-primary" /> AI Idea Analyzer</CardTitle>
                <CardDescription>Get AI-powered insights to help shape your feedback.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={handleRunAIAnalysis} disabled={isAnalyzingAI || !!aiAnalysis} className="w-full bg-primary/80 hover:bg-primary">
                  {isAnalyzingAI && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {aiAnalysis ? "Analysis Complete" : isAnalyzingAI ? "Analyzing..." : "Run AI Analysis"}
                </Button>
                {aiAnalysis && (
                   <Accordion type="single" collapsible className="w-full mt-4">
                    <AccordionItem value="summary">
                      <AccordionTrigger><Brain className="mr-2 h-4 w-4 text-purple-500"/>AI Summary</AccordionTrigger>
                      <AccordionContent className="text-sm whitespace-pre-wrap">{aiAnalysis.summary}</AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="strengths">
                      <AccordionTrigger><ThumbsUp className="mr-2 h-4 w-4 text-green-500"/>Strengths</AccordionTrigger>
                      <AccordionContent className="text-sm whitespace-pre-wrap">{aiAnalysis.strengths}</AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="weaknesses">
                      <AccordionTrigger><ThumbsDown className="mr-2 h-4 w-4 text-red-500"/>Weaknesses</AccordionTrigger>
                      <AccordionContent className="text-sm whitespace-pre-wrap">{aiAnalysis.weaknesses}</AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="suggestions">
                      <AccordionTrigger><Lightbulb className="mr-2 h-4 w-4 text-yellow-500"/>Suggestions</AccordionTrigger>
                      <AccordionContent className="text-sm whitespace-pre-wrap">{aiAnalysis.suggestions}</AccordionContent>
                    </AccordionItem>
                     <AccordionItem value="formattedFeedback">
                      <AccordionTrigger><MessageSquare className="mr-2 h-4 w-4 text-blue-500"/>Formatted Feedback for Student</AccordionTrigger>
                      <AccordionContent className="text-sm whitespace-pre-wrap bg-muted p-3 rounded-md">{aiAnalysis.formattedFeedback}</AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center"><MessageSquare className="mr-2 h-6 w-6 text-accent" /> Provide Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="feedbackText">Your Comments</Label>
                  <Textarea
                    id="feedbackText"
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Provide constructive feedback, suggestions, and next steps..."
                    rows={6}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleFeedbackSubmit} disabled={isSubmittingFeedback || feedbackText.trim().length < 10} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                  {isSubmittingFeedback ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  Submit Feedback
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>

        <Separator className="my-8" />

        {/* Existing Feedback Section */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Feedback History ({existingFeedback.length})</h2>
          {existingFeedback.length > 0 ? (
            <div className="space-y-6">
              {existingFeedback.map(fb => (
                <Card key={fb.id} className="shadow-md bg-card/80">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg">{fb.mentorName}</CardTitle>
                      <CardDescription>{format(parseISO(fb.feedbackDate), "MMM dd, yyyy, HH:mm")}</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-foreground whitespace-pre-wrap">{fb.comments}</p>
                    {fb.aiAnalysisCache && (
                       <Accordion type="single" collapsible className="w-full mt-4 border-t pt-2">
                         <AccordionItem value="ai-summary-cache">
                           <AccordionTrigger className="text-sm text-muted-foreground hover:text-primary">Show AI Insights from this Feedback</AccordionTrigger>
                           <AccordionContent className="text-xs p-2 bg-muted rounded">
                            <p><strong>Summary:</strong> {fb.aiAnalysisCache.summary}</p>
                            <p className="mt-1"><strong>Strengths:</strong> {fb.aiAnalysisCache.strengths}</p>
                            <p className="mt-1"><strong>Weaknesses:</strong> {fb.aiAnalysisCache.weaknesses}</p>
                            <p className="mt-1"><strong>Suggestions:</strong> {fb.aiAnalysisCache.suggestions}</p>
                           </AccordionContent>
                         </AccordionItem>
                       </Accordion>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Alert>
              <Lightbulb className="h-4 w-4" />
              <AlertTitle>No Feedback Yet</AlertTitle>
              <AlertDescription>
                Be the first to provide feedback on this idea.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
};

export default ReviewIdeaPage;



"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { mockIdeas, mockFeedback, mockUsers, mockActivityLog, addActivityLogEntry } from '@/lib/mock-data';
import type { Idea, Feedback as FeedbackType, AIAnalysisOutput, ActivityLogEntry } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useToast } from "@/hooks/use-toast";
import { analyzeStartupIdea } from '@/ai/flows/analyze-startup-idea';
import { Lightbulb, MessageSquare, User, CalendarDays, Wand2, Send, Loader2, ArrowLeft, Brain, CheckSquare, XSquare,ThumbsUp, ThumbsDown, MessageCircle, Sparkles, AlertTriangle, ListChecks, History } from 'lucide-react';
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
    const foundIdea = mockIdeas.find(i => i.id === ideaId);
    if (foundIdea) {
      setIdea(foundIdea);
      if (foundIdea.status === 'Pending Review') {
        const ideaIndex = mockIdeas.findIndex(i => i.id === ideaId);
        if (ideaIndex !== -1) {
          mockIdeas[ideaIndex].status = 'Under Review';
        }
      }
      const feedbackForIdea = mockFeedback.filter(f => f.ideaId === ideaId)
        .map(f => ({...f, mentorName: mockUsers.find(u => u.id === f.mentorId)?.name || 'Unknown Mentor' }))
        .sort((a,b) => parseISO(b.feedbackDate).getTime() - parseISO(a.feedbackDate).getTime());
      setExistingFeedback(feedbackForIdea);
      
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
      id: `feedback-${Date.now()}-${Math.random().toString(36).substring(2,7)}`,
      ideaId: idea.id,
      mentorId: currentUser.id,
      mentorName: currentUser.name,
      comments: feedbackText,
      feedbackDate: new Date().toISOString(),
      aiAnalysisCache: aiAnalysis || undefined, 
    };
    mockFeedback.unshift(newFeedback);
    
    const ideaIndex = mockIdeas.findIndex(i => i.id === idea.id);
    if (ideaIndex !== -1) {
      if (!mockIdeas[ideaIndex].feedbackIds) mockIdeas[ideaIndex].feedbackIds = [];
      mockIdeas[ideaIndex].feedbackIds!.push(newFeedback.id);
      mockIdeas[ideaIndex].status = 'FeedbackProvided';
    }
    
    setIdea(prevIdea => prevIdea ? {...prevIdea, status: 'FeedbackProvided', feedbackIds: [...(prevIdea.feedbackIds || []), newFeedback.id]} : null);

    // Add to activity log
    addActivityLogEntry({
      type: 'feedback_provided',
      description: `${currentUser.name || 'Mentor'} provided feedback for "${idea.title}"`,
      relatedId: idea.id,
      userName: currentUser.name, // Changed from actorName
      targetName: idea.title,
    });

    setIsSubmittingFeedback(false);
    setFeedbackText('');
    setAiAnalysis(null); // Clear AI analysis after submitting so it can be re-run if needed
    setExistingFeedback(prev => [newFeedback, ...prev]); // Add to local state for immediate UI update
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
    return <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mt-10" />;
  }

  return (
    <>
      <Button variant="outline" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Idea Details Section */}
        <Card className="lg:col-span-2 shadow-lg bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex justify-between items-start mb-2">
              <CardTitle className="text-3xl font-bold text-primary flex items-center">
                <Lightbulb className="mr-3 h-8 w-8 text-primary" />
                {idea.title}
              </CardTitle>
              <Badge variant={idea.status === 'Approved' || idea.status === 'FeedbackProvided' ? 'default' : 'secondary'} className="capitalize text-sm px-3 py-1.5">{idea.status}</Badge>
            </div>
            <div className="space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center">
                <User className="mr-2 h-4 w-4" /> Submitted by: {student?.name || 'Unknown Student'} ({student?.email || 'N/A'})
              </div>
              <div className="flex items-center">
                <CalendarDays className="mr-2 h-4 w-4" /> Date: {format(parseISO(idea.submissionDate), "MMMM dd, yyyy, HH:mm")}
              </div>
            </div>
             {idea.milestones && idea.milestones.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border/50">
                <h4 className="text-md font-semibold mb-2 flex items-center text-primary/90"><ListChecks className="mr-2 h-5 w-5"/>Milestones</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                  {idea.milestones.map(milestone => (
                    <div key={milestone.id} className="text-xs p-2 rounded-md bg-muted/40 shadow-sm">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-foreground/80">{milestone.title}</span>
                        <Badge variant={milestone.status === 'Completed' ? 'default' : milestone.status === 'In Progress' ? 'secondary' : 'outline'} className="text-xs px-2 py-0.5">
                          {milestone.status}
                        </Badge>
                      </div>
                      {milestone.description && <p className="text-muted-foreground text-xs mt-0.5">{milestone.description}</p>}
                      {milestone.dueDate && <p className="text-muted-foreground/70 text-xs mt-0.5">Due: {format(parseISO(milestone.dueDate), "MMM dd, yyyy")}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <h3 className="font-semibold text-lg mb-2 mt-4 text-primary">Idea Description:</h3>
            <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed bg-muted/30 p-4 rounded-md shadow-inner">
              {idea.description}
            </p>
          </CardContent>
        </Card>

        {/* AI Analyzer & Feedback Section */}
        <div className="space-y-6">
          <Card className="shadow-lg bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center text-xl"><Wand2 className="mr-2 h-6 w-6 text-accent-pink" /> AI Idea Analyzer</CardTitle>
              <CardDescription>Get AI-powered insights to help shape your feedback.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handleRunAIAnalysis} disabled={isAnalyzingAI || !!aiAnalysis} className="w-full bg-primary/90 hover:bg-primary text-primary-foreground">
                {isAnalyzingAI && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {aiAnalysis ? "Analysis Complete" : isAnalyzingAI ? "Analyzing..." : "Run AI Analysis"}
              </Button>
              {aiAnalysis && (
                 <Accordion type="single" collapsible className="w-full mt-4 border-t pt-2 border-border/50">
                  <AccordionItem value="summary">
                    <AccordionTrigger className="text-base hover:no-underline"><Sparkles className="mr-2 h-5 w-5 text-purple-500"/>AI Summary</AccordionTrigger>
                    <AccordionContent className="text-sm whitespace-pre-wrap p-2 bg-muted/20 rounded-md">{aiAnalysis.summary}</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="strengths">
                    <AccordionTrigger className="text-base hover:no-underline"><ThumbsUp className="mr-2 h-5 w-5 text-green-500"/>Strengths</AccordionTrigger>
                    <AccordionContent className="text-sm whitespace-pre-wrap p-2 bg-muted/20 rounded-md">{aiAnalysis.strengths}</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="weaknesses">
                    <AccordionTrigger className="text-base hover:no-underline"><ThumbsDown className="mr-2 h-5 w-5 text-red-500"/>Weaknesses</AccordionTrigger>
                    <AccordionContent className="text-sm whitespace-pre-wrap p-2 bg-muted/20 rounded-md">{aiAnalysis.weaknesses}</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="suggestions">
                    <AccordionTrigger className="text-base hover:no-underline"><ListChecks className="mr-2 h-5 w-5 text-yellow-500"/>Suggestions</AccordionTrigger>
                    <AccordionContent className="text-sm whitespace-pre-wrap p-2 bg-muted/20 rounded-md">{aiAnalysis.suggestions}</AccordionContent>
                  </AccordionItem>
                   <AccordionItem value="formattedFeedback">
                    <AccordionTrigger className="text-base hover:no-underline"><MessageCircle className="mr-2 h-5 w-5 text-blue-500"/>Formatted Feedback for Student</AccordionTrigger>
                    <AccordionContent className="text-sm whitespace-pre-wrap bg-muted/40 p-3 rounded-md shadow-inner">{aiAnalysis.formattedFeedback}</AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center text-xl"><MessageSquare className="mr-2 h-6 w-6 text-accent" /> Provide Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="feedbackText" className="text-base">Your Comments</Label>
                <Textarea
                  id="feedbackText"
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Provide constructive feedback, suggestions, and next steps..."
                  rows={8}
                  className="text-sm p-3 min-h-[120px]"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleFeedbackSubmit} disabled={isSubmittingFeedback || feedbackText.trim().length < 10} className="w-full bg-accent text-accent-foreground hover:bg-accent/90 py-3 text-base">
                {isSubmittingFeedback ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Send className="mr-2 h-5 w-5" />}
                Submit Feedback
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      <Separator className="my-8 border-border/50" />

      <div className="mt-8">
        <h2 className="text-2xl font-semibold mb-6 flex items-center"><History className="mr-3 h-7 w-7 text-primary" /> Feedback History ({existingFeedback.length})</h2>
        {existingFeedback.length > 0 ? (
          <div className="space-y-6">
            {existingFeedback.map(fb => (
              <Card key={fb.id} className="shadow-md bg-card/90 border-border/70">
                <CardHeader className="bg-muted/20">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                       <User className="mr-2 h-5 w-5 text-primary/80" />
                       <CardTitle className="text-lg font-medium">{fb.mentorName}</CardTitle>
                    </div>
                    <CardDescription className="text-xs flex items-center">
                        <CalendarDays className="inline mr-1.5 h-4 w-4" />
                        {format(parseISO(fb.feedbackDate), "MMM dd, yyyy, HH:mm")}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-foreground/80 whitespace-pre-wrap leading-relaxed">{fb.comments}</p>
                  {fb.aiAnalysisCache && (
                     <Accordion type="single" collapsible className="w-full mt-4 border-t pt-3 border-border/50">
                       <AccordionItem value={`ai-cache-${fb.id}`}>
                         <AccordionTrigger className="text-sm text-muted-foreground hover:text-primary hover:no-underline">
                           <Brain className="mr-2 h-4 w-4 text-purple-400" /> View AI Insights from this Feedback
                         </AccordionTrigger>
                         <AccordionContent className="text-xs p-3 bg-muted/30 rounded-md space-y-1 shadow-inner text-foreground/70">
                          <div className="space-y-1">
                            <p className="flex items-start"><Sparkles className="mr-2 h-4 w-4 text-purple-400 shrink-0 mt-0.5"/><strong>Summary:</strong> <span className="ml-1">{fb.aiAnalysisCache.summary}</span></p>
                            <p className="mt-1 flex items-start"><ThumbsUp className="mr-2 h-4 w-4 text-green-500 shrink-0 mt-0.5"/><strong>Strengths:</strong> <span className="ml-1">{fb.aiAnalysisCache.strengths}</span></p>
                            <p className="mt-1 flex items-start"><ThumbsDown className="mr-2 h-4 w-4 text-red-500 shrink-0 mt-0.5"/><strong>Weaknesses:</strong> <span className="ml-1">{fb.aiAnalysisCache.weaknesses}</span></p>
                            <p className="mt-1 flex items-start"><ListChecks className="mr-2 h-4 w-4 text-yellow-500 shrink-0 mt-0.5"/><strong>Suggestions:</strong> <span className="ml-1">{fb.aiAnalysisCache.suggestions}</span></p>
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
          <Alert className="bg-card/70 border-border/50">
            <Lightbulb className="h-5 w-5" />
            <AlertTitle className="font-semibold text-base">No Feedback Yet</AlertTitle>
            <AlertDescription className="text-muted-foreground">
              Be the first to provide feedback on this idea. Your insights are valuable!
            </AlertDescription>
          </Alert>
        )}
      </div>
    </>
  );
};

export default ReviewIdeaPage;

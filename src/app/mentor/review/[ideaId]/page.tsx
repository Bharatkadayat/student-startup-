
"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import type { Idea, Feedback as FeedbackType, AIAnalysisOutput, User } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useToast } from "@/hooks/use-toast";
import { analyzeStartupIdea } from '@/ai/flows/analyze-startup-idea';
import { Lightbulb, MessageSquare, User as UserIcon, CalendarDays, Wand2, Send, Loader2, ArrowLeft, Brain, CheckSquare, XSquare,ThumbsUp, ThumbsDown, MessageCircle, Sparkles, AlertTriangle, ListChecks, History } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { format, parseISO, isValid } from 'date-fns';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { doc, getDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
// Removed mock data imports as we are using Firestore
// import { mockIdeas, mockFeedback, mockUsers, addActivityLogEntry } from '@/lib/mock-data';

const ReviewIdeaPage = () => {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { currentUser } = useAuth();

  const ideaIdParam = params?.ideaId;
  const ideaId = Array.isArray(ideaIdParam) ? ideaIdParam[0] : ideaIdParam;

  const [idea, setIdea] = useState<Idea | null>(null);
  const [student, setStudent] = useState<User | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [isAnalyzingAI, setIsAnalyzingAI] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisOutput | null>(null);
  const [existingFeedback, setExistingFeedback] = useState<FeedbackType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMounted, setHasMounted] = useState(false);

  console.log("[MentorReviewPage_Entry] Component rendering. Raw params:", params);
  console.log("[MentorReviewPage_Entry] Extracted ideaId:", ideaId);
  console.log("[MentorReviewPage_Entry] Initial currentUser:", currentUser);


  useEffect(() => {
    setHasMounted(true);
  }, []);

  const fetchIdeaAndStudentDetails = useCallback(async (idToFetch: string) => {
    if (!currentUser) {
      console.error("[MentorReviewPage_Fetch] No current user, aborting fetch.");
      setError("User not authenticated.");
      setIsLoading(false);
      return;
    }
    console.log(`[MentorReviewPage_Fetch] Attempting to fetch idea with ID: ${idToFetch}`);
    setIsLoading(true);
    setError(null);

    try {
      const ideaDocRef = doc(db, "ideas", idToFetch);
      const ideaDocSnap = await getDoc(ideaDocRef);
      console.log(`[MentorReviewPage_Fetch] ideaDocSnap.exists() for ${idToFetch}: ${ideaDocSnap.exists()}`);

      if (ideaDocSnap.exists()) {
        const ideaData = ideaDocSnap.data();
        console.log("[MentorReviewPage_Fetch] Raw ideaData from Firestore:", ideaData);

        const submissionDate = ideaData.submissionDate as Timestamp;
        const milestones = (ideaData.milestones || []).map((m: any) => ({
          ...m,
          dueDate: m.dueDate && (m.dueDate as Timestamp)?.toDate ? (m.dueDate as Timestamp).toDate().toISOString() : undefined,
        }));

        const fetchedIdea = {
          id: ideaDocSnap.id,
          title: ideaData.title || 'Untitled Idea',
          description: ideaData.description || 'No description.',
          studentId: ideaData.studentId || '',
          studentName: ideaData.studentName || 'Unknown Student',
          status: ideaData.status || 'Pending Review',
          submissionDate: submissionDate ? submissionDate.toDate().toISOString() : new Date(0).toISOString(),
          feedbackIds: ideaData.feedbackIds || [],
          milestones: milestones,
        } as Idea;
        setIdea(fetchedIdea);
        console.log("[MentorReviewPage_Fetch] Successfully set idea state:", fetchedIdea);

        // Fetch student details
        if (fetchedIdea.studentId) {
          console.log(`[MentorReviewPage_Fetch] Attempting to fetch student profile for studentId: ${fetchedIdea.studentId}`);
          const studentDocRef = doc(db, "users", fetchedIdea.studentId);
          const studentDocSnap = await getDoc(studentDocRef);
          console.log(`[MentorReviewPage_Fetch] studentDocSnap.exists() for ${fetchedIdea.studentId}: ${studentDocSnap.exists()}`);

          if (studentDocSnap.exists()) {
            const studentData = studentDocSnap.data();
             console.log("[MentorReviewPage_Fetch] Raw studentData from Firestore:", studentData);
            setStudent({
              id: studentDocSnap.id,
              name: studentData.name || 'Unknown Student',
              email: studentData.email || 'N/A',
              role: studentData.role || 'student', // Default role
            } as User);
            console.log("[MentorReviewPage_Fetch] Successfully set student state:", studentData);
          } else {
            console.error(`[MentorReviewPage_Fetch] Student document not found for studentId: ${fetchedIdea.studentId}`);
            setError(`Student profile not found for idea submitter.`);
            // Not redirecting here, as idea might still be viewable
          }
        } else {
          console.error("[MentorReviewPage_Fetch] Idea data missing studentId.");
          setError("Idea data is incomplete (missing student ID).");
        }
        // Placeholder for fetching feedback
        // setExistingFeedback(mockFeedback.filter(f => f.ideaId === idToFetch)...); 
      } else {
        console.error(`[MentorReviewPage_Fetch] Idea document not found for ideaId: ${idToFetch}`);
        setError(`Firestore: Idea with ID ${idToFetch} does not exist.`);
        setIdea(null);
      }
    } catch (err: any) {
      console.error("[MentorReviewPage_Fetch] Error fetching idea/student details:", err);
      setError(`Failed to fetch details: ${err.message}`);
      setIdea(null);
      setStudent(null);
    } finally {
      setIsLoading(false);
      console.log("[MentorReviewPage_Fetch] Finished fetching, isLoading set to false.");
    }
  }, [currentUser, toast]); // Removed router from deps as redirect is handled based on state

  useEffect(() => {
    console.log("[MentorReviewPage_Effect] Running effect. ideaId:", ideaId, "currentUser:", !!currentUser, "hasMounted:", hasMounted);
    if (hasMounted) {
      if (typeof ideaId === 'string' && ideaId.trim() !== "" && currentUser) {
        console.log("[MentorReviewPage_Effect] Conditions met, calling fetchIdeaAndStudentDetails for ideaId:", ideaId);
        fetchIdeaAndStudentDetails(ideaId);
      } else if (!currentUser) {
        console.warn("[MentorReviewPage_Effect] No current user after mount. Redirecting to login.");
        toast({ title: "Authentication Required", description: "Please log in to view idea details.", variant: "destructive" });
        router.push('/login');
      } else if (!ideaId || typeof ideaId !== 'string' || ideaId.trim() === "") {
        console.warn("[MentorReviewPage_Effect] Invalid or missing ideaId after mount. Redirecting to dashboard.");
        toast({ title: "Error", description: "Invalid idea ID.", variant: "destructive" });
        router.push('/mentor/dashboard');
      }
    }
  }, [ideaId, currentUser, hasMounted, fetchIdeaAndStudentDetails, router, toast]);


  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
        duration: 5000,
      });
      // Consider redirecting if error is critical, e.g., idea truly not found
      if (error.includes("Firestore: Idea with ID") && error.includes("does not exist.")) {
          console.log("[MentorReviewPage_ErrorEffect] Critical error, redirecting to dashboard due to:", error);
          router.push('/mentor/dashboard');
      }
    }
  }, [error, router, toast]);


  const handleFeedbackSubmit = async () => {
    if (!currentUser || !idea) return;
    if (feedbackText.trim().length < 10) {
      toast({ title: "Feedback too short", description: "Please provide more detailed feedback.", variant: "destructive" });
      return;
    }
    setIsSubmittingFeedback(true);
    // TODO: Replace with actual Firestore save logic for feedback
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

    const newFeedbackEntry: FeedbackType = {
      id: `feedback-${Date.now()}-${Math.random().toString(36).substring(2,7)}`,
      ideaId: idea.id,
      mentorId: currentUser.id,
      mentorName: currentUser.name,
      comments: feedbackText,
      feedbackDate: new Date().toISOString(),
      aiAnalysisCache: aiAnalysis || undefined,
    };
    // addActivityLogEntry({ type: 'feedback_provided', description: `${currentUser.name || 'Mentor'} provided feedback for "${idea.title}"`, relatedId: idea.id, userName: currentUser.name, targetName: idea.title });
    // mockFeedback.unshift(newFeedbackEntry);

    // Update idea status in Firestore (example)
    // const ideaDocRef = doc(db, "ideas", idea.id);
    // await updateDoc(ideaDocRef, { status: 'FeedbackProvided', feedbackIds: arrayUnion(newFeedbackEntry.id) });
    
    // setIdea(prevIdea => prevIdea ? {...prevIdea, status: 'FeedbackProvided', feedbackIds: [...(prevIdea.feedbackIds || []), newFeedbackEntry.id]} : null);
    console.log("Feedback submitted (mock):", newFeedbackEntry);


    setIsSubmittingFeedback(false);
    setFeedbackText('');
    // setAiAnalysis(null); // Clear AI analysis after submitting
    // setExistingFeedback(prev => [newFeedbackEntry, ...prev]);
    toast({ title: "Feedback Submitted (Mock)", description: "Your feedback has been noted (locally for now)." });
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
  
  if (isLoading && !error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-lg text-muted-foreground">Loading idea details...</p>
      </div>
    );
  }

  if (!idea && !isLoading && hasMounted) {
    // This specific UI should be triggered if fetch completed, no critical error during fetch, but idea is still null
    console.log("[MentorReviewPage_Render] Condition for 'Idea not found' UI met: isLoading=", isLoading, "idea=", !!idea, "hasMounted=", hasMounted, "error=", error);
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <AlertTriangle className="w-16 h-16 text-destructive mb-4" />
        <h1 className="text-3xl font-bold text-destructive mb-2">Idea not found</h1>
        <p className="text-muted-foreground max-w-md mb-6">
          The requested idea could not be found. This might be due to an invalid ID or if the idea was removed.
          {error && <span className="block mt-2 text-sm">Details: {error}</span>}
        </p>
        <Button onClick={() => router.push('/mentor/dashboard')} className="mt-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>
      </div>
    );
  }
  
  if (!idea) { // Fallback if still no idea after loading
    return <div className="text-center py-10 text-muted-foreground">Preparing idea details...</div>;
  }


  return (
    <>
      <Button variant="outline" onClick={() => router.back()} className="mb-6 shadow-sm hover:shadow-md transition-shadow">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 shadow-lg bg-card/80 backdrop-blur-sm border-border/70">
          <CardHeader>
            <div className="flex justify-between items-start mb-2">
              <CardTitle className="text-3xl font-bold text-primary flex items-center">
                <Lightbulb className="mr-3 h-8 w-8 text-primary" />
                {idea.title}
              </CardTitle>
              <Badge variant={idea.status === 'Approved' || idea.status === 'FeedbackProvided' ? 'default' : 'secondary'} className="capitalize text-sm px-3 py-1.5 shadow-sm">{idea.status}</Badge>
            </div>
            <CardDescription className="space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center"><UserIcon className="mr-2 h-4 w-4" /> Submitted by: {student?.name || idea.studentName || 'Loading student...'} ({student?.email || 'N/A'})</div>
              <div className="flex items-center"><CalendarDays className="mr-2 h-4 w-4" /> Date: {idea.submissionDate && isValid(parseISO(idea.submissionDate)) ? format(parseISO(idea.submissionDate), "MMMM dd, yyyy, HH:mm") : 'N/A'}</div>
            </CardDescription>
             {idea.milestones && idea.milestones.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border/50">
                <h4 className="text-md font-semibold mb-2 flex items-center text-primary/90"><ListChecks className="mr-2 h-5 w-5"/>Milestones</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                  {idea.milestones.map(milestone => (
                    <div key={milestone.id} className="text-xs p-2 rounded-md bg-muted/40 shadow-sm border border-border/30">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-foreground/80">{milestone.title}</span>
                         <Badge variant={milestone.status === 'Completed' ? 'default' : milestone.status === 'In Progress' ? 'secondary' : 'outline'} className="text-[10px] px-2 py-0.5">
                          {milestone.status}
                        </Badge>
                      </div>
                      {milestone.description && <p className="text-muted-foreground/80 text-xs mt-0.5">{milestone.description}</p>}
                      {milestone.dueDate && isValid(parseISO(milestone.dueDate)) && <p className="text-muted-foreground/70 text-[11px] mt-0.5">Due: {format(parseISO(milestone.dueDate), "MMM dd, yyyy")}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <h3 className="font-semibold text-lg mb-2 mt-4 text-primary">Idea Description:</h3>
            <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed bg-muted/30 p-4 rounded-md shadow-inner border border-border/30">
              {idea.description}
            </p>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-lg bg-card/80 backdrop-blur-sm border-border/70">
            <CardHeader>
              <CardTitle className="flex items-center text-xl"><Wand2 className="mr-2 h-6 w-6 text-accent-pink" /> AI Idea Analyzer</CardTitle>
              <CardDescription className="text-muted-foreground">Get AI-powered insights to help shape your feedback.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handleRunAIAnalysis} disabled={isAnalyzingAI || !!aiAnalysis} className="w-full bg-primary/90 hover:bg-primary text-primary-foreground shadow-md">
                {isAnalyzingAI && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {aiAnalysis ? "Analysis Complete" : isAnalyzingAI ? "Analyzing..." : "Run AI Analysis"}
              </Button>
              {aiAnalysis && (
                 <Accordion type="single" collapsible className="w-full mt-4 border-t pt-2 border-border/50">
                  <AccordionItem value="summary">
                    <AccordionTrigger className="text-base hover:no-underline"><Sparkles className="mr-2 h-5 w-5 text-purple-400"/>AI Summary</AccordionTrigger>
                    <AccordionContent className="text-sm whitespace-pre-wrap p-3 bg-muted/20 rounded-md shadow-inner">{aiAnalysis.summary}</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="strengths">
                    <AccordionTrigger className="text-base hover:no-underline"><ThumbsUp className="mr-2 h-5 w-5 text-green-500"/>Strengths</AccordionTrigger>
                    <AccordionContent className="text-sm whitespace-pre-wrap p-3 bg-muted/20 rounded-md shadow-inner">{aiAnalysis.strengths}</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="weaknesses">
                    <AccordionTrigger className="text-base hover:no-underline"><ThumbsDown className="mr-2 h-5 w-5 text-red-500"/>Weaknesses</AccordionTrigger>
                    <AccordionContent className="text-sm whitespace-pre-wrap p-3 bg-muted/20 rounded-md shadow-inner">{aiAnalysis.weaknesses}</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="suggestions">
                    <AccordionTrigger className="text-base hover:no-underline"><ListChecks className="mr-2 h-5 w-5 text-yellow-500"/>Suggestions</AccordionTrigger>
                    <AccordionContent className="text-sm whitespace-pre-wrap p-3 bg-muted/20 rounded-md shadow-inner">{aiAnalysis.suggestions}</AccordionContent>
                  </AccordionItem>
                   <AccordionItem value="formattedFeedback">
                    <AccordionTrigger className="text-base hover:no-underline"><MessageCircle className="mr-2 h-5 w-5 text-blue-400"/>Formatted Feedback for Student</AccordionTrigger>
                    <AccordionContent className="text-sm whitespace-pre-wrap bg-muted/40 p-3 rounded-md shadow-inner">{aiAnalysis.formattedFeedback}</AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg bg-card/80 backdrop-blur-sm border-border/70">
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
                  className="text-sm p-3 min-h-[120px] bg-input border-border"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleFeedbackSubmit} disabled={isSubmittingFeedback || feedbackText.trim().length < 10} className="w-full bg-accent text-accent-foreground hover:bg-accent/90 py-3 text-base shadow-md">
                {isSubmittingFeedback ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Send className="mr-2 h-5 w-5" />}
                Submit Feedback (Mock)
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
                       <UserIcon className="mr-2 h-5 w-5 text-primary/80" />
                       <CardTitle className="text-lg font-medium">{fb.mentorName}</CardTitle>
                    </div>
                    <CardDescription className="text-xs flex items-center text-muted-foreground">
                        <CalendarDays className="inline mr-1.5 h-4 w-4" />
                        {fb.feedbackDate && isValid(parseISO(fb.feedbackDate)) ? format(parseISO(fb.feedbackDate), "MMM dd, yyyy, HH:mm") : 'Date Invalid'}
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
                            <p className="flex items-start font-medium text-foreground/80"><MessageCircle className="mr-2 h-4 w-4 text-blue-400 shrink-0 mt-0.5"/><strong>AI Suggested Feedback for Student:</strong></p> 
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
          <Alert className="bg-card/70 border-border/50 shadow-md">
            <Lightbulb className="h-5 w-5" />
            <AlertTitle className="font-semibold text-base">No Feedback Yet</AlertTitle>
            <AlertDescription className="text-muted-foreground">
              No mentor feedback has been provided for this idea yet.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </>
  );
};

export default ReviewIdeaPage;


    
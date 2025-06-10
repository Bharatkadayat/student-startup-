
"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import type { Idea, Feedback as FeedbackType, AIAnalysisOutput, User, Milestone } from '@/lib/types';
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
import { doc, getDoc, Timestamp, collection, query, where, orderBy, addDoc, serverTimestamp, updateDoc, arrayUnion, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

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

  console.log("[MentorReviewPage_Entry] Page rendering. Raw params:", params);
  console.log("[MentorReviewPage_Entry] Extracted ideaId:", ideaId);
  console.log("[MentorReviewPage_Entry] Initial currentUser:", currentUser);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const fetchFeedbacks = useCallback(async (currentIdeaId: string) => {
    if (!currentIdeaId) return;
    console.log(`[MentorReviewPage_FetchFeedbacks] Attempting to fetch feedback for idea ID: ${currentIdeaId}`);
    try {
      const feedbackCollectionRef = collection(db, "feedback");
      const q = query(feedbackCollectionRef, where("ideaId", "==", currentIdeaId), orderBy("feedbackDate", "desc"));
      const querySnapshot = await getDocs(q);
      
      const fetchedFeedbacks: FeedbackType[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const feedbackDate = data.feedbackDate as Timestamp;
        return {
          id: doc.id,
          ...data,
          feedbackDate: feedbackDate ? feedbackDate.toDate().toISOString() : new Date().toISOString(),
          aiAnalysisCache: data.aiAnalysisCache || null,
        } as FeedbackType;
      });
      setExistingFeedback(fetchedFeedbacks);
      console.log(`[MentorReviewPage_FetchFeedbacks] Successfully fetched ${fetchedFeedbacks.length} feedbacks.`);
    } catch (err: any) {
      console.error("[MentorReviewPage_FetchFeedbacks] Error fetching feedback:", err);
      toast({ title: "Error", description: `Failed to fetch feedback: ${err.message}`, variant: "destructive" });
    }
  }, [toast]);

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
    setIdea(null);
    setStudent(null);
    setExistingFeedback([]);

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

        await fetchFeedbacks(fetchedIdea.id);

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
              role: studentData.role || 'student',
            } as User);
            console.log("[MentorReviewPage_Fetch] Successfully set student state:", studentData);
          } else {
            console.error(`[MentorReviewPage_Fetch] Student document not found for studentId: ${fetchedIdea.studentId}`);
            setError(`Student profile not found for idea submitter. This might cause issues displaying student details.`);
            // Continue loading the idea, but student info will be missing.
            toast({ title: "Warning", description: "Could not load student profile for this idea.", variant: "default" });
          }
        } else {
          console.error("[MentorReviewPage_Fetch] Idea data missing studentId.");
          setError("Idea data is incomplete (missing student ID). This should not happen.");
        }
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
  }, [currentUser, fetchFeedbacks, toast]);

  useEffect(() => {
    console.log("[MentorReviewPage_Effect_Mount/ID] Running effect. ideaId:", ideaId, "currentUser:", !!currentUser, "hasMounted:", hasMounted);
    if (hasMounted) {
      if (typeof ideaId === 'string' && ideaId.trim() !== "") {
        if (currentUser) {
          console.log("[MentorReviewPage_Effect_Mount/ID] Conditions met (ideaId, currentUser, mounted), calling fetchIdeaAndStudentDetails for ideaId:", ideaId);
          fetchIdeaAndStudentDetails(ideaId);
        } else {
          console.warn("[MentorReviewPage_Effect_Mount/ID] No current user after mount. Redirecting to login.");
          toast({ title: "Authentication Required", description: "Please log in to view idea details.", variant: "destructive" });
          router.push('/login');
        }
      } else if (!ideaId || typeof ideaId !== 'string' || ideaId.trim() === "") {
        console.warn("[MentorReviewPage_Effect_Mount/ID] Invalid or missing ideaId after mount. Redirecting to dashboard.");
        toast({ title: "Error", description: "Invalid idea ID.", variant: "destructive" });
        router.push('/mentor/dashboard');
      }
    }
  }, [ideaId, currentUser, hasMounted, fetchIdeaAndStudentDetails, router, toast]);

  useEffect(() => {
    if (error && hasMounted) { 
      console.log("[MentorReviewPage_ErrorEffect] Displaying error toast:", error);
      const isNotFoundError = error.includes("Firestore: Idea with ID") && error.includes("does not exist.");
      toast({
        title: isNotFoundError ? "Idea Not Found" : "Error Loading Idea",
        description: error,
        variant: "destructive",
        duration: 7000,
      });
      if (isNotFoundError || error.includes("Idea data is incomplete")) {
          console.log("[MentorReviewPage_ErrorEffect] Critical error, redirecting to dashboard due to:", error);
          router.push('/mentor/dashboard');
      }
    }
  }, [error, router, toast, hasMounted]);

  const handleFeedbackSubmit = async () => {
    if (!currentUser || !idea || typeof ideaId !== 'string') {
      toast({ title: "Error", description: "Cannot submit feedback. User or Idea not loaded.", variant: "destructive" });
      return;
    }
    if (feedbackText.trim().length < 10) {
      toast({ title: "Feedback too short", description: "Please provide more detailed feedback.", variant: "destructive" });
      return;
    }
    setIsSubmittingFeedback(true);

    const newFeedbackData: Omit<FeedbackType, 'id'> = { // Omit id as Firestore generates it
      ideaId: idea.id,
      mentorId: currentUser.id,
      mentorName: currentUser.name || 'Mentor',
      comments: feedbackText,
      feedbackDate: new Date().toISOString(), // Use client current time for immediate display, Firestore will set serverTimestamp
      aiAnalysisCache: aiAnalysis || undefined, // Store undefined if no AI analysis
    };

    try {
      // Prepare data for Firestore (serverTimestamp will be handled by Firestore)
      const firestoreFeedbackData = {
        ...newFeedbackData,
        feedbackDate: serverTimestamp(), // Use serverTimestamp for Firestore
      };

      const feedbackCollectionRef = collection(db, "feedback");
      const feedbackDocRef = await addDoc(feedbackCollectionRef, firestoreFeedbackData);
      console.log("[MentorReviewPage_FeedbackSubmit] Feedback saved to Firestore with ID:", feedbackDocRef.id);

      const ideaDocRef = doc(db, "ideas", idea.id);
      await updateDoc(ideaDocRef, {
        feedbackIds: arrayUnion(feedbackDocRef.id),
        status: 'FeedbackProvided'
      });
      console.log("[MentorReviewPage_FeedbackSubmit] Idea document updated with new feedback ID and status.");
      
      setIdea(prevIdea => prevIdea ? {...prevIdea, status: 'FeedbackProvided', feedbackIds: [...(prevIdea.feedbackIds || []), feedbackDocRef.id]} : null);
      
      // Optimistically add to local state or re-fetch
      const displayFeedback: FeedbackType = { ...newFeedbackData, id: feedbackDocRef.id };
      setExistingFeedback(prev => [displayFeedback, ...prev]);
      
      setFeedbackText('');
      setAiAnalysis(null);
      toast({ title: "Feedback Submitted", description: "Your feedback has been saved to Firestore." });

    } catch (err: any) {
      console.error("[MentorReviewPage_FeedbackSubmit] Error submitting feedback to Firestore:", err);
      toast({ title: "Feedback Submission Failed", description: `Error: ${err.message}`, variant: "destructive" });
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleRunAIAnalysis = async () => {
    if (!idea?.description) {
        toast({ title: "Cannot Analyze", description: "Idea description is missing.", variant: "destructive" });
        return;
    }
    setIsAnalyzingAI(true);
    setAiAnalysis(null);

    const MAX_DESC_LENGTH = 100000; // Reduced character limit
    let descriptionToSend = idea.description;

    if (idea.description.length > MAX_DESC_LENGTH) {
        descriptionToSend = idea.description.substring(0, MAX_DESC_LENGTH);
        console.warn(`[MentorReviewPage_AIAnalysis] Description truncated from ${idea.description.length} to ${descriptionToSend.length} characters.`);
        toast({
            title: "Description Truncated for AI",
            description: `The idea description was very long and has been shortened to ~${MAX_DESC_LENGTH} characters for AI analysis. The full description is still saved.`,
            variant: "default",
            duration: 8000,
        });
    }

    try {
      console.log("[MentorReviewPage_AIAnalysis] Sending to analyzeStartupIdea. Description length:", descriptionToSend.length);
      const result = await analyzeStartupIdea({ ideaDescription: descriptionToSend });
      setAiAnalysis(result);
      toast({ title: "AI Analysis Complete", description: "AI insights are now available below." });
    } catch (error: any) {
      console.error("[MentorReviewPage_AIAnalysis] AI Analysis Error:", error);
      let errorMessage = "Could not generate AI insights at this time.";
      if (error.message && (error.message.toLowerCase().includes("token") || error.message.toLowerCase().includes("exceeds") || error.message.includes("count"))) {
        errorMessage = "The idea description might still be too long or complex for the AI model, even after internal truncation. Please ask the student to shorten it or provide more concise feedback manually.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast({ title: "AI Analysis Failed", description: errorMessage, variant: "destructive", duration: 10000 });
    }
    setIsAnalyzingAI(false);
  };
  
  if (isLoading && !error && hasMounted) { 
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-lg text-muted-foreground">Loading idea details...</p>
      </div>
    );
  }

  if (!idea && !isLoading && hasMounted) {
    console.log("[MentorReviewPage_Render] Condition for 'Idea not found' UI met: isLoading=", isLoading, "idea=", !!idea, "hasMounted=", hasMounted, "error=", error);
    // This implies error should ideally be set by fetchIdeaAndStudentDetails if idea not found
    // If error is not set, but idea is null, it's a fallback.
    const displayError = error || "The idea could not be loaded. It might have been deleted or the ID is incorrect.";
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <AlertTriangle className="w-16 h-16 text-destructive mb-4" />
        <h1 className="text-3xl font-bold text-destructive mb-2">Idea not found</h1>
        <p className="text-muted-foreground max-w-md mb-6">
          {displayError}
        </p>
        <Button onClick={() => router.push('/mentor/dashboard')} className="mt-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>
      </div>
    );
  }
  
  if (!idea) { 
    // This case should ideally be covered by the loading or error states if hasMounted.
    // If it's reached and hasMounted is false, it means it's pre-mount or a very early error.
    return <div className="text-center py-10 text-muted-foreground">Preparing idea details...</div>;
  }


  return (
    <>
      <Button variant="outline" onClick={() => router.back()} className="mb-6 shadow-sm hover:shadow-md transition-shadow">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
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
              <Card key={fb.id} className="shadow-md bg-card/90 border-border/70 overflow-hidden">
                <CardHeader className="bg-muted/20">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                    <div className="flex items-center">
                       <UserIcon className="mr-2 h-5 w-5 text-primary/80" />
                       <CardTitle className="text-lg font-semibold">{fb.mentorName}</CardTitle>
                    </div>
                    <CardDescription className="text-xs flex items-center text-muted-foreground pt-0.5 sm:pt-0">
                        <CalendarDays className="inline mr-1.5 h-3.5 w-3.5" />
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
                           <Brain className="mr-2 h-4 w-4 text-purple-500" /> View AI Insights from this Feedback
                         </AccordionTrigger>
                         <AccordionContent className="text-xs p-3 bg-muted/30 rounded-md space-y-2 shadow-inner text-foreground/70">
                          <div className="space-y-1">
                            <p className="flex items-start"><Sparkles className="mr-2 h-4 w-4 text-purple-400 shrink-0 mt-0.5"/><strong>Summary:</strong> <span className="ml-1">{fb.aiAnalysisCache.summary}</span></p>
                            <p className="mt-1 flex items-start"><ThumbsUp className="mr-2 h-4 w-4 text-green-500 shrink-0 mt-0.5"/><strong>Strengths:</strong> <span className="ml-1">{fb.aiAnalysisCache.strengths}</span></p>
                            <p className="mt-1 flex items-start"><ThumbsDown className="mr-2 h-4 w-4 text-red-500 shrink-0 mt-0.5"/><strong>Weaknesses:</strong> <span className="ml-1">{fb.aiAnalysisCache.weaknesses}</span></p>
                            <p className="mt-1 flex items-start"><ListChecks className="mr-2 h-4 w-4 text-yellow-500 shrink-0 mt-0.5"/><strong>Suggestions:</strong> <span className="ml-1">{fb.aiAnalysisCache.suggestions}</span></p>
                          </div>
                          <div className="mt-3 pt-3 border-t border-border/40">
                            <p className="flex items-start font-medium text-foreground/80"><MessageCircle className="mr-2 h-4 w-4 text-blue-500 shrink-0 mt-0.5"/><strong>AI Suggested Feedback for Student:</strong></p> 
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
    

    

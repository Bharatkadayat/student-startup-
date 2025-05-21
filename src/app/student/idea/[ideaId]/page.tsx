
"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import type { Idea, Feedback as FeedbackType, Milestone, IdeaStatus, User, AIAnalysisOutput } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  ArrowLeft, Lightbulb, MessageSquare, CalendarDays, User as UserIcon, Brain, CheckSquare, XSquare, 
  ThumbsUp, ThumbsDown, Loader2, Sparkles, ListChecks, History, Clock, 
  Plus, Edit2, Trash2, AlertTriangle, MessageCircle
} from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { DatePicker } from '@/components/ui/date-picker';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, arrayUnion, serverTimestamp, collection, query, where, orderBy, getDocs } from "firebase/firestore";
import type { Timestamp } from "firebase/firestore";

const milestoneSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters.").max(100),
  description: z.string().max(500).optional(),
  status: z.enum(['To Do', 'In Progress', 'Completed']),
  dueDate: z.date().optional(),
});
type MilestoneFormValues = z.infer<typeof milestoneSchema>;

const StudentIdeaDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const ideaIdParam = params?.ideaId;
  const ideaId = Array.isArray(ideaIdParam) ? ideaIdParam[0] : ideaIdParam;

  const [idea, setIdea] = useState<Idea | null>(null);
  const [feedbackList, setFeedbackList] = useState<FeedbackType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMilestoneDialogOpen, setIsMilestoneDialogOpen] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  console.log("[StudentIdeaDetail_Entry] Page rendering. Initial ideaId from params:", ideaId);
  console.log("[StudentIdeaDetail_Entry] Initial currentUser:", currentUser);


  useEffect(() => {
    setHasMounted(true);
  }, []);

  const milestoneForm = useForm<MilestoneFormValues>({
    resolver: zodResolver(milestoneSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'To Do',
      dueDate: undefined,
    },
  });

  const getStatusBadgeVariant = (status?: IdeaStatus): "default" | "secondary" | "destructive" | "outline" => {
    if (!status) return 'secondary';
    switch (status) {
      case 'Approved': return 'default'; // Green in ShadCN default
      case 'Rejected': return 'destructive'; // Red
      case 'Pending Review':
      case 'Under Review':
        return 'secondary'; // Yellowish/Orange like
      case 'FeedbackProvided':
      case 'Draft':
        return 'outline'; // Grayish
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status?: IdeaStatus) => {
    if (!status) return <Lightbulb className="w-4 h-4 mr-1.5" />;
    switch (status) {
      case 'Pending Review': return <Clock className="w-4 h-4 mr-1.5 text-yellow-500" />;
      case 'Under Review': return <Loader2 className="w-4 h-4 mr-1.5 text-blue-500 animate-spin" />;
      case 'FeedbackProvided': return <MessageSquare className="w-4 h-4 mr-1.5 text-green-500" />;
      case 'Approved': return <CheckSquare className="w-4 h-4 mr-1.5 text-green-700" />;
      case 'Rejected': return <XSquare className="w-4 h-4 mr-1.5 text-red-700" />;
      case 'Draft': return <Edit2 className="w-4 h-4 mr-1.5 text-gray-500" />;
      default: return <Lightbulb className="w-4 h-4 mr-1.5" />;
    }
  };
  
  const getMilestoneStatusBadgeVariant = (status?: Milestone['status']): "default" | "secondary" | "destructive" | "outline" => {
    if (!status) return 'outline';
    switch (status) {
      case 'Completed': return 'default';
      case 'In Progress': return 'secondary';
      case 'To Do': return 'outline';
      default: return 'outline';
    }
  };

  const fetchIdeaDetails = useCallback(async (idToFetch: string) => {
    if (!currentUser) {
      console.error("[StudentIdeaDetail_Fetch] No current user, aborting fetch.");
      setError("User not authenticated.");
      setIsLoading(false);
      return;
    }
    console.log(`[StudentIdeaDetail_Fetch] Attempting to fetch idea with ID: '${idToFetch}' for student: ${currentUser.id}`);
    setIsLoading(true);
    setError(null);
    setIdea(null);
    setFeedbackList([]);

    try {
      const ideaDocRef = doc(db, "ideas", idToFetch);
      const docSnap = await getDoc(ideaDocRef);

      console.log(`[StudentIdeaDetail_Fetch] docSnap.exists() for ${idToFetch}: ${docSnap.exists()}`);

      if (docSnap.exists()) {
        const data = docSnap.data();
        console.log("[StudentIdeaDetail_Fetch] Raw ideaData from Firestore:", data);
        if (data.studentId !== currentUser.id) {
          console.warn("[StudentIdeaDetail_Fetch] Permission denied: Idea studentId does not match current user.");
          setError("You do not have permission to view this idea.");
          setIdea(null);
        } else {
          const submissionDate = data.submissionDate as Timestamp;
          const milestones = (data.milestones || []).map((m: any) => ({
            ...m,
            dueDate: m.dueDate && (m.dueDate as Timestamp)?.toDate ? (m.dueDate as Timestamp).toDate().toISOString() : undefined,
          }));

          const fetchedIdea = {
            id: docSnap.id,
            title: data.title,
            description: data.description,
            studentId: data.studentId,
            studentName: data.studentName,
            status: data.status,
            submissionDate: submissionDate ? submissionDate.toDate().toISOString() : new Date(0).toISOString(),
            feedbackIds: data.feedbackIds || [],
            milestones: milestones,
          } as Idea;
          console.log("[StudentIdeaDetail_Fetch] Mapped idea:", fetchedIdea);
          setIdea(fetchedIdea);

          // Fetch feedback
          if (fetchedIdea.id) {
            const feedbackCollectionRef = collection(db, "feedback");
            const q = query(feedbackCollectionRef, where("ideaId", "==", fetchedIdea.id), orderBy("feedbackDate", "desc"));
            const feedbackSnapshot = await getDocs(q);
            const fetchedFeedbacks: FeedbackType[] = feedbackSnapshot.docs.map(fDoc => {
              const fData = fDoc.data();
              const feedbackDate = fData.feedbackDate as Timestamp;
              return {
                id: fDoc.id,
                ...fData,
                feedbackDate: feedbackDate ? feedbackDate.toDate().toISOString() : new Date().toISOString(),
                aiAnalysisCache: fData.aiAnalysisCache || null,
              } as FeedbackType;
            });
            setFeedbackList(fetchedFeedbacks);
            console.log(`[StudentIdeaDetail_Fetch] Fetched ${fetchedFeedbacks.length} feedback entries.`);
          }
        }
      } else {
        console.log(`[StudentIdeaDetail_Fetch] No such document with ID: ${idToFetch}`);
        setError(`Firestore: Document with ID ${idToFetch} does not exist.`);
        setIdea(null);
      }
    } catch (err: any) {
      console.error("[StudentIdeaDetail_Fetch] Error fetching idea details:", err);
      setError(`Failed to fetch idea: ${err.message}`);
      setIdea(null);
    } finally {
      setIsLoading(false);
      console.log("[StudentIdeaDetail_Fetch] Finished fetching, isLoading set to false.");
    }
  }, [currentUser, toast]);

  useEffect(() => {
    console.log(`[StudentIdeaDetail_Effect_Mount/ID] Running effect. ideaId: ${ideaId}, currentUser: ${!!currentUser}, hasMounted: ${hasMounted}`);
    if (hasMounted) {
      if (typeof ideaId === 'string' && ideaId.trim() !== "") {
        if (currentUser) {
          console.log("[StudentIdeaDetail_Effect_Mount/ID] Conditions met (ideaId, currentUser, mounted), calling fetchIdeaDetails for ideaId:", ideaId);
          fetchIdeaDetails(ideaId);
        } else {
          console.warn("[StudentIdeaDetail_Effect_Mount/ID] No current user after mount. Redirecting to login.");
          setError("Authentication required. Redirecting to login...");
          setTimeout(() => router.push('/login'), 2000);
        }
      } else if (!ideaId || typeof ideaId !== 'string' || ideaId.trim() === "") {
        console.warn("[StudentIdeaDetail_Effect_Mount/ID] Invalid or missing ideaId after mount. Redirecting to dashboard.");
        setError("Invalid Idea ID. Redirecting to dashboard...");
        setTimeout(() => router.push('/student/dashboard'), 2000);
      }
    }
  }, [ideaId, currentUser, hasMounted, fetchIdeaDetails, router]);


  const handleAddMilestone = async (data: MilestoneFormValues) => {
    if (!idea || !currentUser || typeof ideaId !== 'string') {
      toast({ title: "Error", description: "Cannot add milestone. Idea or user not loaded.", variant: "destructive" });
      return;
    }
    
    const newMilestone: Milestone = {
      id: `milestone-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`, // Keep local unique ID for keys
      title: data.title,
      description: data.description || '',
      status: data.status,
      dueDate: data.dueDate ? data.dueDate.toISOString() : undefined,
    };

    const updatedMilestones = [...(idea.milestones || []), newMilestone];

    try {
      const ideaDocRef = doc(db, "ideas", ideaId);
      await updateDoc(ideaDocRef, {
        milestones: updatedMilestones
      });
      setIdea(prevIdea => prevIdea ? { ...prevIdea, milestones: updatedMilestones } : null);
      toast({ title: "Milestone Added", description: `"${data.title}" has been added to your project.` });
      setIsMilestoneDialogOpen(false);
      milestoneForm.reset();
    } catch (err: any) {
      console.error("[StudentIdeaDetail_AddMilestone] Error adding milestone to Firestore:", err);
      toast({ title: "Error Adding Milestone", description: `Failed to add milestone: ${err.message}. Please try again.`, variant: "destructive" });
    }
  };

  const handleMilestoneStatusChange = async (milestoneId: string, newStatus: Milestone['status']) => {
    if (!idea || !idea.milestones || typeof ideaId !== 'string') return;
    
    const updatedMilestones = idea.milestones.map(m =>
      m.id === milestoneId ? { ...m, status: newStatus } : m
    );

    try {
      const ideaDocRef = doc(db, "ideas", ideaId);
      await updateDoc(ideaDocRef, {
        milestones: updatedMilestones
      });
      setIdea(prevIdea => prevIdea ? { ...prevIdea, milestones: updatedMilestones } : null);
      toast({ title: "Milestone Updated", description: `Status changed to "${newStatus}".` });
    } catch (err: any) {
      console.error("[StudentIdeaDetail_UpdateMilestone] Error updating milestone status in Firestore:", err);
      toast({ title: "Error Updating Milestone", description: `Failed to update milestone status: ${err.message}. Please try again.`, variant: "destructive" });
    }
  };

  if (!hasMounted || (isLoading && !error)) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading idea details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <AlertTriangle className="w-16 h-16 text-destructive mb-4" />
        <h1 className="text-3xl font-bold text-destructive mb-2">Error Loading Idea</h1>
        <p className="text-muted-foreground max-w-md mb-4">{error}</p>
        <Button onClick={() => router.push('/student/dashboard')} className="mt-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>
      </div>
    );
  }
  
  if (!idea) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <AlertTriangle className="w-16 h-16 text-destructive mb-4" />
        <h1 className="text-3xl font-bold text-destructive mb-2">Idea Not Found</h1>
        <p className="text-muted-foreground max-w-md">
          The requested idea could not be loaded. It might have been deleted or the ID is incorrect.
        </p>
        <Button onClick={() => router.push('/student/dashboard')} className="mt-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <Button variant="outline" onClick={() => router.push('/student/dashboard')} className="mb-6 shadow-sm hover:shadow-md transition-shadow">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>

      <Card className="shadow-lg border-border/70 bg-card/90 backdrop-blur-sm">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
            <div className="flex-1">
              <CardTitle className="text-3xl mb-2 flex items-center text-primary">
                {getStatusIcon(idea.status)}
                {idea.title}
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground space-y-1">
                <div className="flex items-center"><UserIcon className="mr-2 h-4 w-4" />Submitted by: {idea.studentName || currentUser?.name || 'You'}</div>
                <div className="flex items-center"><CalendarDays className="mr-2 h-4 w-4" />Date: {idea.submissionDate && isValid(parseISO(idea.submissionDate)) ? format(parseISO(idea.submissionDate), "MMMM dd, yyyy 'at' HH:mm") : 'N/A'}</div>
              </CardDescription>
            </div>
            <Badge variant={getStatusBadgeVariant(idea.status)} className="capitalize text-sm px-4 py-2 flex items-center shadow-md min-w-[150px] justify-center">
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

      {/* Milestones Section */}
      <Card className="shadow-lg border-border/70 bg-card/90 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-2xl flex items-center text-primary"><ListChecks className="mr-3 h-7 w-7" />Project Milestones</CardTitle>
          <Dialog open={isMilestoneDialogOpen} onOpenChange={setIsMilestoneDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Add Milestone</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px] bg-card text-foreground">
              <DialogHeader>
                <DialogTitle>Add New Milestone</DialogTitle>
                <DialogDescription className="text-muted-foreground">Define a new milestone for your project.</DialogDescription>
              </DialogHeader>
              <form onSubmit={milestoneForm.handleSubmit(handleAddMilestone)} className="space-y-4 py-2">
                <div>
                  <Label htmlFor="milestone-title">Title</Label>
                  <Input id="milestone-title" {...milestoneForm.register('title')} placeholder="e.g., Complete Market Research" className="mt-1 bg-input border-border" />
                  {milestoneForm.formState.errors.title && <p className="text-sm text-destructive mt-1">{milestoneForm.formState.errors.title.message}</p>}
                </div>
                <div>
                  <Label htmlFor="milestone-description">Description (Optional)</Label>
                  <Textarea id="milestone-description" {...milestoneForm.register('description')} placeholder="Details about this milestone..." className="mt-1 bg-input border-border" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="milestone-status">Status</Label>
                    <Controller
                      name="status"
                      control={milestoneForm.control}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger id="milestone-status" className="mt-1 bg-input border-border">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent className="bg-popover border-border">
                            <SelectItem value="To Do">To Do</SelectItem>
                            <SelectItem value="In Progress">In Progress</SelectItem>
                            <SelectItem value="Completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <div>
                    <Label htmlFor="milestone-dueDate">Due Date (Optional)</Label>
                    <Controller
                        name="dueDate"
                        control={milestoneForm.control}
                        render={({ field }) => (
                            <DatePicker
                                date={field.value}
                                onDateChange={field.onChange}
                                triggerClassName="mt-1 w-full bg-input border-border"
                                placeholderText="Pick a due date"
                            />
                        )}
                    />
                  </div>
                </div>
                <DialogFooter className="pt-4">
                  <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                  <Button type="submit" disabled={milestoneForm.formState.isSubmitting}>
                    {milestoneForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Add Milestone
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {(!idea.milestones || idea.milestones.length === 0) ? (
            <Alert className="bg-muted/50 border-border/50">
              <ListChecks className="h-5 w-5" />
              <AlertTitle>No Milestones Yet</AlertTitle>
              <AlertDescription className="text-muted-foreground">
                Break down your idea into manageable steps by adding milestones.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              {idea.milestones.map(milestone => (
                <Card key={milestone.id} className="bg-muted/30 p-4 shadow-sm border-border/50">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-lg text-foreground/90">{milestone.title}</h4>
                      {milestone.description && <p className="text-sm text-muted-foreground mt-1 mb-2">{milestone.description}</p>}
                      {milestone.dueDate && isValid(parseISO(milestone.dueDate)) && (
                        <p className="text-xs text-muted-foreground flex items-center"><CalendarDays className="mr-1.5 h-3.5 w-3.5" /> Due: {format(parseISO(milestone.dueDate), "MMM dd, yyyy")}</p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <Badge variant={getMilestoneStatusBadgeVariant(milestone.status)} className="min-w-[100px] justify-center text-xs">
                            {milestone.status}
                        </Badge>
                        <Select
                            value={milestone.status}
                            onValueChange={(newStatus) => handleMilestoneStatusChange(milestone.id, newStatus as Milestone['status'])}
                        >
                            <SelectTrigger className="h-8 w-[120px] text-xs bg-card border-border">
                                <SelectValue placeholder="Change status" />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border">
                                <SelectItem value="To Do">To Do</SelectItem>
                                <SelectItem value="In Progress">In Progress</SelectItem>
                                <SelectItem value="Completed">Completed</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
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
                      <UserIcon className="mr-2 h-5 w-5 text-primary/90" />
                      <CardTitle className="text-lg font-semibold">{fb.mentorName}</CardTitle>
                    </div>
                    <CardDescription className="text-xs text-muted-foreground flex items-center pt-0.5 sm:pt-0">
                      <CalendarDays className="inline mr-1.5 h-3.5 w-3.5" />
                      {fb.feedbackDate && isValid(parseISO(fb.feedbackDate)) ? format(parseISO(fb.feedbackDate), "MMMM dd, yyyy, HH:mm") : 'Date N/A'}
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

    
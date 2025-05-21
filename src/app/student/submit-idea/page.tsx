
"use client";

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } // Assuming Label might be used for better form structure, though not strictly in the original form.
from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";
import { Lightbulb, Send, Loader2, CheckCircle2, ArrowLeft } from 'lucide-react'; // Added CheckCircle2 and ArrowLeft
import type { IdeaStatus } from '@/lib/types';

import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const ideaSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }).max(100, { message: "Title must be 100 characters or less." }),
  description: z.string().min(20, { message: "Description must be at least 20 characters." }).max(2000, { message: "Description must be 2000 characters or less." }),
});

type IdeaFormValues = z.infer<typeof ideaSchema>;

type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error';

const SubmitIdeaPage = () => {
  const { currentUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>('idle');

  const form = useForm<IdeaFormValues>({
    resolver: zodResolver(ideaSchema),
    defaultValues: {
      title: '',
      description: '',
    },
  });

  const onSubmit = async (data: IdeaFormValues) => {
    console.log("[SubmitIdeaPage] Current user before submit:", currentUser);
    if (!currentUser || !currentUser.id || !currentUser.name) {
      toast({
        title: "Authentication Error",
        description: "You must be fully logged in (with ID and name) to submit an idea.",
        variant: "destructive",
      });
      setSubmissionStatus('error');
      return;
    }
    setSubmissionStatus('submitting');

    const newIdeaData = {
      title: data.title,
      description: data.description,
      studentId: currentUser.id,
      studentName: currentUser.name,
      status: 'Pending Review' as IdeaStatus,
      submissionDate: serverTimestamp(),
      feedbackIds: [],
      milestones: [],
    };

    console.log("[SubmitIdeaPage] Attempting to add document with data:", newIdeaData);
    console.log("[SubmitIdeaPage] Data types: ", {
      title: typeof newIdeaData.title,
      description: typeof newIdeaData.description,
      studentId: typeof newIdeaData.studentId,
      studentName: typeof newIdeaData.studentName,
      status: typeof newIdeaData.status,
    });


    try {
      const ideasCollectionRef = collection(db, "ideas");
      const docRef = await addDoc(ideasCollectionRef, newIdeaData);
      console.log("[SubmitIdeaPage] Successfully added document with ID: ", docRef.id);

      toast({
        title: "Idea Submitted to Firestore! 🎉",
        description: "Your startup idea has been successfully saved.",
      });
      setSubmissionStatus('success');
      form.reset(); // Reset form fields on success

    } catch (error: any) {
      console.error("[SubmitIdeaPage] Detailed Error adding document to Firestore:", error);
      console.error("[SubmitIdeaPage] Firebase Error Code:", error.code);
      console.error("[SubmitIdeaPage] Firebase Error Message:", error.message);
      toast({
        title: "Submission Failed",
        description: `Error: ${error.message || 'Could not save your idea. Please try again.'} (Code: ${error.code || 'N/A'})`,
        variant: "destructive",
      });
      setSubmissionStatus('error');
    }
  };

  const getSubmitButtonContent = () => {
    switch (submissionStatus) {
      case 'submitting':
        return <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Submitting...</>;
      case 'success':
        return <><CheckCircle2 className="mr-2 h-5 w-5" /> Submitted Successfully!</>;
      case 'error':
        return <><Send className="mr-2 h-5 w-5" /> Try Again</>;
      default: // 'idle'
        return <><Send className="mr-2 h-5 w-5" /> Submit Idea</>;
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in-up"> 
      <Card className="shadow-xl border-border/70 bg-card/80 backdrop-blur-sm">
        <CardHeader className="text-center">
          <Lightbulb className="mx-auto h-16 w-16 text-primary mb-3" />
          <CardTitle className="text-3xl font-bold text-foreground">Share Your Vision</CardTitle>
          <CardDescription className="text-base text-muted-foreground pt-1">
            Detail your startup idea. The more information you provide, the better feedback you'll receive.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submissionStatus !== 'success' ? (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-base font-medium text-foreground">Idea Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., AI-Powered Personal Finance Advisor"
                  {...form.register('title')}
                  className={`text-base px-4 py-3 rounded-xl bg-background/70 border-border/50 text-foreground placeholder:text-muted-foreground ${form.formState.errors.title ? "border-destructive ring-destructive" : "focus:border-primary focus:ring-primary"}`}
                  disabled={submissionStatus === 'submitting'}
                />
                {form.formState.errors.title && (
                  <p className="text-sm text-destructive pt-1">{form.formState.errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-base font-medium text-foreground">Detailed Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your idea: What problem does it solve? Who is the target audience? What is unique about your solution?"
                  {...form.register('description')}
                  rows={8}
                  className={`text-base px-4 py-3 rounded-xl min-h-[150px] bg-background/70 border-border/50 text-foreground placeholder:text-muted-foreground ${form.formState.errors.description ? "border-destructive ring-destructive" : "focus:border-primary focus:ring-primary"}`}
                  disabled={submissionStatus === 'submitting'}
                />
                {form.formState.errors.description && (
                  <p className="text-sm text-destructive pt-1">{form.formState.errors.description.message}</p>
                )}
              </div>
              
              <Button 
                type="submit" 
                size="lg" 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg font-semibold py-3.5 rounded-xl shadow-md hover:shadow-lg" 
                disabled={submissionStatus === 'submitting' || submissionStatus === 'success'}
              >
                {getSubmitButtonContent()}
              </Button>
            </form>
          ) : (
            <div className="text-center py-8">
              <CheckCircle2 className="mx-auto h-16 w-16 text-green-500 mb-4" />
              <h3 className="text-2xl font-semibold text-foreground mb-2">Idea Submitted!</h3>
              <p className="text-muted-foreground mb-6">Your vision is now with our mentors. We'll notify you of any feedback.</p>
              <Button 
                onClick={() => router.push('/student/dashboard')}
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg font-semibold py-3.5 rounded-xl shadow-md hover:shadow-lg"
              >
                <ArrowLeft className="mr-2 h-5 w-5" /> Go Back to Dashboard
              </Button>
            </div>
          )}
        </CardContent>
        {submissionStatus !== 'success' && (
          <CardFooter>
              <p className="text-xs text-muted-foreground text-center w-full pt-2">
                  Your idea will be reviewed by our mentors. You'll be notified of any feedback.
              </p>
          </CardFooter>
        )}
      </Card>
    </div>
  );
};

export default SubmitIdeaPage;

    
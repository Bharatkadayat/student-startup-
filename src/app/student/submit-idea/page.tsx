
"use client";

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { mockIdeas, mockActivityLog } from '@/lib/mock-data'; 
import type { Idea, ActivityLogEntry } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";
import { Lightbulb, Send, Loader2 } from 'lucide-react';

const ideaSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }).max(100, { message: "Title must be 100 characters or less." }),
  description: z.string().min(20, { message: "Description must be at least 20 characters." }).max(2000, { message: "Description must be 2000 characters or less." }),
});

type IdeaFormValues = z.infer<typeof ideaSchema>;

const SubmitIdeaPage = () => {
  const { currentUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<IdeaFormValues>({
    resolver: zodResolver(ideaSchema),
    defaultValues: {
      title: '',
      description: '',
    },
  });

  const onSubmit = async (data: IdeaFormValues) => {
    if (!currentUser) {
      toast({ title: "Error", description: "You must be logged in to submit an idea.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);

    await new Promise(resolve => setTimeout(resolve, 1000));

    const newIdea: Idea = {
      id: `idea-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      title: data.title,
      description: data.description,
      studentId: currentUser.id,
      studentName: currentUser.name,
      status: 'Pending Review',
      submissionDate: new Date().toISOString(),
      feedbackIds: [],
      milestones: [],
    };

    mockIdeas.unshift(newIdea); 

    // Add to activity log
    const newActivity: ActivityLogEntry = {
      id: `activity-${Date.now()}`,
      type: 'idea_submission',
      timestamp: new Date().toISOString(),
      description: `${currentUser.name || 'Student'} submitted a new idea: "${newIdea.title}"`,
      relatedId: newIdea.id,
      actorName: currentUser.name,
      targetName: newIdea.title,
    };
    mockActivityLog.unshift(newActivity);
    
    setIsSubmitting(false);
    toast({
      title: "Idea Submitted! 🎉",
      description: "Your startup idea has been successfully submitted for review.",
    });
    router.push('/student/dashboard');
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
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-base font-medium">Idea Title</Label>
              <Input
                id="title"
                placeholder="e.g., AI-Powered Personal Finance Advisor"
                {...form.register('title')}
                className={`text-base px-4 py-3 rounded-xl ${form.formState.errors.title ? "border-destructive ring-destructive" : "focus:border-primary focus:ring-primary"}`}
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive pt-1">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-base font-medium">Detailed Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your idea: What problem does it solve? Who is the target audience? What is unique about your solution?"
                {...form.register('description')}
                rows={8}
                className={`text-base px-4 py-3 rounded-xl min-h-[150px] ${form.formState.errors.description ? "border-destructive ring-destructive" : "focus:border-primary focus:ring-primary"}`}
              />
              {form.formState.errors.description && (
                <p className="text-sm text-destructive pt-1">{form.formState.errors.description.message}</p>
              )}
            </div>
            
            <Button type="submit" size="lg" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg font-semibold py-3.5 rounded-xl shadow-md hover:shadow-lg" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Send className="mr-2 h-5 w-5" />}
              Submit Idea
            </Button>
          </form>
        </CardContent>
        <CardFooter>
            <p className="text-xs text-muted-foreground text-center w-full pt-2">
                Your idea will be reviewed by our mentors. You'll be notified of any feedback.
            </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default SubmitIdeaPage;


"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import AuthGuard from '@/components/auth/AuthGuard';
import { useAuth } from '@/context/AuthContext';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { mockIdeas } from '@/lib/mock-data'; // To add new idea to mock data
import type { Idea } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";
import { Lightbulb, Send, Loader2 } from 'lucide-react';

const ideaSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }).max(100, { message: "Title must be 100 characters or less." }),
  description: z.string().min(20, { message: "Description must be at least 20 characters." }).max(2000, { message: "Description must be 2000 characters or less." }),
  // supportingDocuments: z.any().optional(), // For file uploads, not fully implemented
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

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newIdea: Idea = {
      id: `idea-${Date.now()}`, // Simple unique ID
      title: data.title,
      description: data.description,
      studentId: currentUser.id,
      studentName: currentUser.name,
      status: 'Pending Review',
      submissionDate: new Date().toISOString(),
      feedbackIds: [],
    };

    // In a real app, this would be an API call. Here, we push to mockData.
    // This won't persist across reloads/app instances without a proper backend.
    mockIdeas.push(newIdea); 
    
    setIsSubmitting(false);
    toast({
      title: "Idea Submitted! 🎉",
      description: "Your startup idea has been successfully submitted for review.",
    });
    router.push('/student/dashboard');
  };

  return (
    <AuthGuard allowedRoles={['student']}>
      <DashboardLayout title="Submit Your Startup Idea">
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-xl">
            <CardHeader className="text-center">
              <Lightbulb className="mx-auto h-12 w-12 text-primary mb-2" />
              <CardTitle className="text-3xl">Share Your Vision</CardTitle>
              <CardDescription>
                Detail your startup idea. The more information you provide, the better feedback you'll receive.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Idea Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g., AI-Powered Personal Finance Advisor"
                    {...form.register('title')}
                    className={form.formState.errors.title ? "border-destructive" : ""}
                  />
                  {form.formState.errors.title && (
                    <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Detailed Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your idea: What problem does it solve? Who is the target audience? What is unique about your solution?"
                    {...form.register('description')}
                    rows={8}
                    className={form.formState.errors.description ? "border-destructive" : ""}
                  />
                  {form.formState.errors.description && (
                    <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
                  )}
                </div>

                {/* Placeholder for document uploads - future enhancement
                <div className="space-y-2">
                  <Label htmlFor="supportingDocuments">Supporting Documents (Optional)</Label>
                  <Input id="supportingDocuments" type="file" multiple />
                  <p className="text-xs text-muted-foreground">
                    You can upload pitch decks, market research, etc. (Max 5MB per file)
                  </p>
                </div>
                */}
                <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  Submit Idea
                </Button>
              </form>
            </CardContent>
            <CardFooter>
                <p className="text-xs text-muted-foreground text-center w-full">
                    Your idea will be reviewed by our mentors. You'll be notified of any feedback.
                </p>
            </CardFooter>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
};

export default SubmitIdeaPage;

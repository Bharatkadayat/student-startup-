
"use client";

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import AuthGuard from '@/components/auth/AuthGuard';
import { mockIdeas } from '@/lib/mock-data';
import type { Idea } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Eye, ListFilter, Search, MessageSquare, User, CalendarDays } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { format, parseISO } from 'date-fns';

const MentorDashboardPage = () => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [filteredIdeas, setFilteredIdeas] = useState<Idea[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching all ideas that need review or are under review by any mentor.
    // In a real app, this might be more sophisticated (e.g., assigned to this mentor).
    const relevantIdeas = mockIdeas.filter(idea => 
      idea.status === 'Pending Review' || idea.status === 'Under Review'
    ).sort((a,b) => parseISO(b.submissionDate).getTime() - parseISO(a.submissionDate).getTime()); // Newest first
    setIdeas(relevantIdeas);
    setFilteredIdeas(relevantIdeas);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    const filtered = ideas.filter(idea =>
      idea.title.toLowerCase().includes(lowerSearchTerm) ||
      idea.description.toLowerCase().includes(lowerSearchTerm) ||
      idea.studentName?.toLowerCase().includes(lowerSearchTerm)
    );
    setFilteredIdeas(filtered);
  }, [searchTerm, ideas]);

  return (
    <AuthGuard allowedRoles={['mentor']}>
      <DashboardLayout title="Review Startup Ideas">
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h2 className="text-2xl font-semibold">Ideas Awaiting Review</h2>
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search ideas..."
              className="pl-10 w-full sm:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {/* Placeholder for filter button 
          <Button variant="outline">
            <ListFilter className="mr-2 h-4 w-4" /> Filters
          </Button>
          */}
        </div>

        {isLoading ? (
          <p>Loading ideas...</p>
        ) : filteredIdeas.length === 0 ? (
          <Card className="text-center py-10">
             <CardContent>
                <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <CardTitle>All Caught Up!</CardTitle>
                <CardDescription className="mt-2">
                  There are currently no new ideas awaiting your review.
                </CardDescription>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIdeas.map((idea) => (
              <Card key={idea.id} className="flex flex-col shadow-lg hover:shadow-xl hover:scale-[1.02] transform transition-all duration-300 ease-in-out">
                <CardHeader>
                  <CardTitle className="text-xl truncate" title={idea.title}>{idea.title}</CardTitle>
                  <div className="text-sm text-muted-foreground space-y-1 mt-1">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span>{idea.studentName || 'Unknown Student'}</span>
                    </div>
                    <div className="flex items-center">
                      <CalendarDays className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span>Submitted: {format(parseISO(idea.submissionDate), "MMM dd, yyyy")}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-sm text-muted-foreground line-clamp-4 mb-4">
                    {idea.description}
                  </p>
                  <Badge variant={idea.status === 'Pending Review' ? 'default' : 'secondary'} className="capitalize bg-primary/20 text-primary-foreground hover:bg-primary/30">
                    {idea.status}
                  </Badge>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                    <Link href={`/mentor/review/${idea.id}`}>
                      <Eye className="mr-2 h-4 w-4" /> Review Idea
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </DashboardLayout>
    </AuthGuard>
  );
};

export default MentorDashboardPage;

// Use server directive.
'use server';

/**
 * @fileOverview Analyzes startup ideas to provide insightful feedback.
 *
 * - analyzeStartupIdea - A function that analyzes startup ideas and returns feedback.
 * - AnalyzeStartupIdeaInput - The input type for the analyzeStartupIdea function.
 * - AnalyzeStartupIdeaOutput - The return type for the analyzeStartupIdea function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeStartupIdeaInputSchema = z.object({
  ideaDescription: z
    .string()
    .describe('A detailed description of the startup idea.'),
});
export type AnalyzeStartupIdeaInput = z.infer<typeof AnalyzeStartupIdeaInputSchema>;

const AnalyzeStartupIdeaOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the startup idea.'),
  strengths: z.string().describe('Key strengths of the startup idea.'),
  weaknesses: z.string().describe('Potential weaknesses or challenges.'),
  suggestions: z
    .string()
    .describe('Actionable suggestions for improvement and further development.'),
  formattedFeedback: z
    .string()
    .describe('Comprehensive feedback for mentors to provide to students.'),
});
export type AnalyzeStartupIdeaOutput = z.infer<typeof AnalyzeStartupIdeaOutputSchema>;

export async function analyzeStartupIdea(input: AnalyzeStartupIdeaInput): Promise<AnalyzeStartupIdeaOutput> {
  return analyzeStartupIdeaFlow(input);
}

const analyzeStartupIdeaPrompt = ai.definePrompt({
  name: 'analyzeStartupIdeaPrompt',
  input: {schema: AnalyzeStartupIdeaInputSchema},
  output: {schema: AnalyzeStartupIdeaOutputSchema},
  prompt: `You are an AI assistant designed to analyze startup ideas and provide constructive feedback.

  Analyze the following startup idea and provide a summary, identify strengths and weaknesses, and offer suggestions for improvement.  Also provide comprehensive feedback for the mentors to provide to the students.

  Startup Idea Description: {{{ideaDescription}}}
  `,
});

const analyzeStartupIdeaFlow = ai.defineFlow(
  {
    name: 'analyzeStartupIdeaFlow',
    inputSchema: AnalyzeStartupIdeaInputSchema,
    outputSchema: AnalyzeStartupIdeaOutputSchema,
  },
  async input => {
    const {output} = await analyzeStartupIdeaPrompt(input);
    return output!;
  }
);

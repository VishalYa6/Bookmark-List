'use server';
/**
 * @fileOverview This file implements a Genkit flow to suggest a title and description for a bookmark
 * based on the content of a provided URL.
 *
 * - suggestBookmarkDetails - A function that suggests bookmark details.
 * - SuggestBookmarkDetailsInput - The input type for the suggestBookmarkDetails function.
 * - SuggestBookmarkDetailsOutput - The return type for the suggestBookmarkDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import fetch from 'node-fetch';

const SuggestBookmarkDetailsInputSchema = z.object({
  url: z.string().url().describe('The URL of the webpage to summarize.'),
});
export type SuggestBookmarkDetailsInput = z.infer<typeof SuggestBookmarkDetailsInputSchema>;

const SuggestBookmarkDetailsOutputSchema = z.object({
  title: z.string().describe('A concise and relevant title for the bookmark.'),
  description: z.string().describe('A brief summary or description of the webpage content.'),
});
export type SuggestBookmarkDetailsOutput = z.infer<typeof SuggestBookmarkDetailsOutputSchema>;

const fetchPageContentTool = ai.defineTool(
  {
    name: 'fetchPageContent',
    description: 'Fetches the HTML content of a given URL.',
    inputSchema: z.object({
      url: z.string().url().describe('The URL to fetch content from.'),
    }),
    outputSchema: z
      .string()
      .describe('The HTML content of the webpage, or an empty string if fetching fails.'),
  },
  async input => {
    try {
      const response = await fetch(input.url);
      if (!response.ok) {
        console.warn(`Failed to fetch URL ${input.url}: ${response.statusText}`);
        return '';
      }
      return await response.text();
    } catch (error) {
      console.error(`Error fetching URL ${input.url}:`, error);
      return '';
    }
  }
);

const suggestBookmarkDetailsPrompt = ai.definePrompt({
  name: 'suggestBookmarkDetailsPrompt',
  input: {
    schema: z.object({
      pageContent: z.string().describe('The full HTML content of the webpage.'),
    }),
  },
  output: {schema: SuggestBookmarkDetailsOutputSchema},
  prompt: `You are an AI assistant tasked with summarizing webpage content to create a bookmark title and description.\n\nGiven the following webpage content, please extract a concise and relevant title and a brief summary or description.\nIf the page content is empty or unhelpful, indicate that.\n\nWebpage Content:\n{{{pageContent}}}\n\nInstructions:\n- Provide a 'title' that is short, descriptive, and accurately reflects the main topic of the page.\n- Provide a 'description' that is a brief summary (1-3 sentences) of the webpage's content, highlighting its key points.\n- The output MUST be valid JSON matching the schema: ${JSON.stringify(SuggestBookmarkDetailsOutputSchema.toJsonSchema())}
`,
});

const suggestBookmarkDetailsFlow = ai.defineFlow(
  {
    name: 'suggestBookmarkDetailsFlow',
    inputSchema: SuggestBookmarkDetailsInputSchema,
    outputSchema: SuggestBookmarkDetailsOutputSchema,
  },
  async input => {
    const pageContent = await fetchPageContentTool({url: input.url});

    const {output} = await suggestBookmarkDetailsPrompt({pageContent});

    return output!;
  }
);

export async function suggestBookmarkDetails(
  input: SuggestBookmarkDetailsInput
): Promise<SuggestBookmarkDetailsOutput> {
  return suggestBookmarkDetailsFlow(input);
}

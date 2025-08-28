'use server';

/**
 * @fileOverview Suggests appropriate categories for a stock item based on its name and description.
 *
 * - suggestCategory - A function that suggests categories for a stock item.
 * - SuggestCategoryInput - The input type for the suggestCategory function.
 * - SuggestCategoryOutput - The return type for the suggestCategory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCategoryInputSchema = z.object({
  itemName: z.string().describe('The name of the stock item.'),
  itemDescription: z.string().describe('A detailed description of the stock item.'),
});
export type SuggestCategoryInput = z.infer<typeof SuggestCategoryInputSchema>;

const SuggestCategoryOutputSchema = z.object({
  suggestedCategories: z
    .array(z.string())
    .describe('A list of suggested categories for the stock item.'),
});
export type SuggestCategoryOutput = z.infer<typeof SuggestCategoryOutputSchema>;

export async function suggestCategory(input: SuggestCategoryInput): Promise<SuggestCategoryOutput> {
  return suggestCategoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCategoryPrompt',
  input: {schema: SuggestCategoryInputSchema},
  output: {schema: SuggestCategoryOutputSchema},
  prompt: `You are an expert in product categorization.

  Given the name and description of a stock item, suggest a list of appropriate categories for it.
  The categories should be relevant and specific to the item.

  Item Name: {{{itemName}}}
  Item Description: {{{itemDescription}}}

  Suggested Categories:`, 
});

const suggestCategoryFlow = ai.defineFlow(
  {
    name: 'suggestCategoryFlow',
    inputSchema: SuggestCategoryInputSchema,
    outputSchema: SuggestCategoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

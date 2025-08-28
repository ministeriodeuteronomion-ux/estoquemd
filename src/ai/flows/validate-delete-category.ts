'use server';

/**
 * @fileOverview This file defines a Genkit flow to validate the deletion of a category.
 *
 * It checks if deleting a category will orphan existing stock items and warns the administrator.
 *
 * @exports {
 *   validateDeleteCategory,
 *   ValidateDeleteCategoryInput,
 *   ValidateDeleteCategoryOutput,
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateDeleteCategoryInputSchema = z.object({
  categoryId: z.string().describe('The ID of the category to be deleted.'),
  existingStockItems: z
    .array(z.object({category: z.string()}))
    .describe('Array of existing stock items with their category IDs.'),
});
export type ValidateDeleteCategoryInput = z.infer<typeof ValidateDeleteCategoryInputSchema>;

const ValidateDeleteCategoryOutputSchema = z.object({
  canDelete: z.boolean().describe('Whether the category can be safely deleted without orphaning stock items.'),
  warningMessage: z
    .string()
    .optional()
    .describe('A warning message to display to the administrator if deleting the category will orphan stock items.'),
});
export type ValidateDeleteCategoryOutput = z.infer<typeof ValidateDeleteCategoryOutputSchema>;

export async function validateDeleteCategory(
  input: ValidateDeleteCategoryInput
): Promise<ValidateDeleteCategoryOutput> {
  return validateDeleteCategoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'validateDeleteCategoryPrompt',
  input: {
    schema: ValidateDeleteCategoryInputSchema,
  },
  output: {
    schema: ValidateDeleteCategoryOutputSchema,
  },
  prompt: `You are an assistant that helps administrators manage categories for stock items.

  An administrator wants to delete a category with the ID {{categoryId}}. You need to determine if deleting this category will orphan any existing stock items.

  Here is a list of existing stock items and their associated categories:
  {{#each existingStockItems}}
  - Item Category: {{this.category}}
  {{/each}}

  Based on this information, determine if the category can be safely deleted.

  If deleting the category will orphan stock items (i.e., there are stock items that belong to the category being deleted), set canDelete to false and provide a warning message explaining which items would be orphaned.

  If deleting the category will not orphan any stock items, set canDelete to true and do not include a warning message.

  Return the result in the following JSON format:
  { "canDelete": boolean, "warningMessage": string (optional) }`,
});

const validateDeleteCategoryFlow = ai.defineFlow(
  {
    name: 'validateDeleteCategoryFlow',
    inputSchema: ValidateDeleteCategoryInputSchema,
    outputSchema: ValidateDeleteCategoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

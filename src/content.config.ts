// 1. Import utilities from `astro:content`
import { defineCollection, reference } from 'astro:content';

// 2. Import loader(s)
import { glob } from 'astro/loaders';

// 3. Import Zod
import { z } from 'astro/zod';

const home = defineCollection({
  loader: glob({ base: './src/content/home', pattern: 'index.mdx' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    hero: z.object({title: z.string(), subtitle: z.string(), icon: z.string()}).optional(),
  }),
});

// 4. Define a `loader` and `schema` for each collection
const docs = defineCollection({
  loader: glob({ base: './src/content/docs', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    pubDate: z.coerce.date().optional(),
    updatedDate: z.coerce.date().optional(),
    icon: z.enum(['biology', 'chemistry', 'maths']).optional()
  }),
});

const flashcards = defineCollection({
  loader: glob({ base: './src/content/flashcards', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    question: z.string(),
    answer: z.string(),
    tip: z.string().optional(),
    section: reference('docs'),
    topic: reference('docs'),
    pubDate: z.coerce.date().optional(),
    updatedDate: z.coerce.date().optional(),
  }),
});

const quiz = defineCollection({
  loader: glob({ base: './src/content/quizzes', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    section: reference('docs'), // reference a single relevant section
    topic: reference('docs'), // reference a single relevant topic
    questions: z.array(z.object({
      textQuestion: z.string().optional(), // used for any single text-based question so needs to be optional
      multipleChoice: z.array(z.object({label: z.string(), option: z.string()})).optional(), // used for multiple choice questions so needs to be optional
      answer: z.array(z.union([z.string(), z.number()])), // This allows for the answer to be more than one from a multi-choice
      tip: z.string().optional(), // Some additional information to help answer the question
      mark: z.number(), // The mark for a particular question
    })).min(3).max(15), // Each quiz can have a minimum of 3 questions and a maximum of 15
    pubDate: z.coerce.date().optional(),
    updatedDate: z.coerce.date().optional(),
    icon: z.enum(['biology', 'chemistry', 'maths']).optional()
  }),
});

// 5. Export a single `collections` object to register your collection(s)
export const collections = { home, docs, flashcards, quiz };

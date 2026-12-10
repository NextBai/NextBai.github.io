import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const localizedText = z.object({
  zh: z.string().trim().min(1),
  en: z.string().trim().min(1),
});

const httpsUrl = z.string().refine((value) => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}, 'Must be a valid absolute HTTPS URL');

const link = z.object({
  label: localizedText,
  url: httpsUrl,
});

const author = z.object({
  name: z.string().min(1),
  isSelf: z.boolean().default(false),
});

export const collections = {
  site: defineCollection({
    loader: glob({ base: './src/content/site', pattern: '**/*.md' }),
    schema: z.object({
      slug: z.string(),
      name: localizedText,
      publishedName: z.string(),
      role: localizedText,
      tagline: localizedText,
      bio: localizedText,
      location: z.string(),
      researchInterests: z.array(localizedText).min(3),
      skills: z.array(z.object({ group: localizedText, items: z.array(z.string()).min(1) })).min(3),
      links: z.array(link).min(4),
      portrait: z.string(),
    }),
  }),
  publications: defineCollection({
    loader: glob({ base: './src/content/publications', pattern: '**/*.md' }),
    schema: z.object({
      slug: z.string(),
      featured: z.boolean().default(false),
      status: z.enum(['conference-paper', 'preprint', 'submission']),
      year: z.number().int().min(2020).max(2100),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      title: localizedText,
      authors: z.array(author).min(1),
      venue: localizedText,
      summary: localizedText,
      source: link,
      links: z.array(link).default([]),
      tags: z.array(z.string()).min(1),
    }),
  }),
  projects: defineCollection({
    loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
    schema: z.object({
      slug: z.string(),
      featured: z.boolean().default(true),
      category: z.enum(['research', 'systems', 'creative', 'team']),
      status: z.enum(['deployed', 'prototype', 'research-prototype', 'design-study', 'team-project']),
      // 對外組合的分層（與深度研究報告 3.4 節的 T1–T5 同一套分類）
      tier: z.enum(['T1', 'T2', 'T3', 'T4', 'T5']),
      // 「已驗證」與「研究宣稱」必須在外觀上可分辨
      evidence: z.enum(['verified', 'research-claim']),
      evidenceNote: localizedText,
      year: z.number().int().min(2020).max(2100),
      title: z.string(),
      tagline: localizedText,
      problem: localizedText,
      approach: localizedText,
      outcome: localizedText,
      role: localizedText,
      highlight: z.object({
        value: z.string().trim().min(1),
        label: localizedText,
        detail: localizedText.optional(),
      }).optional(),
      stack: z.array(z.string()).min(2),
      // 倉庫轉私有後專案可以沒有外部連結，Template 對空清單會略過按鈕
      links: z.array(link).default([]),
    }),
  }),
  timeline: defineCollection({
    loader: glob({ base: './src/content/timeline', pattern: '**/*.md' }),
    schema: z.object({
      slug: z.string(),
      kind: z.enum(['education', 'research', 'award']),
      date: z.string().regex(/^\d{4}(-\d{2})?(-\d{2})?$/),
      endDate: z.string().regex(/^\d{4}(-\d{2})?(-\d{2})?$/).optional(),
      title: localizedText,
      organization: localizedText,
      description: localizedText,
    }),
  }),
  writing: defineCollection({
    loader: glob({ base: './src/content/writing', pattern: '**/*.md' }),
    schema: z.object({
      slug: z.string(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      category: z.enum(['vision', 'models', 'systems']),
      title: localizedText,
      summary: localizedText,
      metric: z.object({
        value: z.string().trim().min(1),
        label: localizedText,
      }).optional(),
      cover: z.string().startsWith('/images/writing/'),
      coverAlt: localizedText,
      urls: z.object({
        zh: httpsUrl,
        en: httpsUrl,
      }),
      tags: z.array(z.string()).min(1),
    }),
  }),
};

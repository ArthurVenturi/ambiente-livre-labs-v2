import { defineContentConfig, defineCollection, z } from '@nuxt/content'

const github = z.object({
  stars: z.number(),
  license: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  htmlUrl: z.string(),
  downloadUrl: z.string(),
  owner: z.object({ login: z.string(), avatarUrl: z.string() }),
  release: z.object({
    tag: z.string(),
    publishedAt: z.string(),
    url: z.string(),
  }).nullable(),
  contributorCount: z.number(),
  contributors: z.array(z.object({
    login: z.string(),
    avatarUrl: z.string(),
    url: z.string(),
    contributions: z.number(),
  })),
})

const conference = z.object({
  name: z.string().nullable().optional(),
  logo: z.string().optional(),
  edition: z.string(),
})

const pluginSchema = z.object({
  kind: z.string().optional(),
  type: z.string(),
  software: z.array(z.string()).min(1),
  publisher: z.string(),
  license: z.string(),
  repository: z.string().regex(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/, 'Must be a GitHub repo URL').optional(),
  version: z.string().optional(),
  categories: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  logo: z.string().optional(),
  verified: z.boolean().default(false),
  featured: z.boolean().default(false).optional(),
  github,
})

const talkSchema = z.object({
  kind: z.enum(['talk', 'resource']).optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  speaker: z.string().optional(),
  category: z.string().optional(),
  date: z.string().optional(),
  conference,
  edition: z.string().optional(),
  pdf: z.string().optional(),
})

export default defineContentConfig({
  collections: {
    content_en: defineCollection({
      type: 'page',
      source: { include: 'en/plugins/**', prefix: '/plugins' },
      schema: pluginSchema,
    }),
    content_pt_BR: defineCollection({
      type: 'page',
      source: { include: 'pt-BR/plugins/**', prefix: '/plugins' },
      schema: pluginSchema,
    }),
    talks_en: defineCollection({
      type: 'page',
      source: { include: 'en/talks/**', prefix: '/talks' },
      schema: talkSchema,
    }),
    talks_pt_BR: defineCollection({
      type: 'page',
      source: { include: 'pt-BR/talks/**', prefix: '/talks' },
      schema: talkSchema,
    }),
  },
})
import { defineCollection, z } from "astro:content";

// Keep one minimal collection so Astro content config is always valid/loaded.
const pages = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string().optional()
  })
});

export const collections = {
  pages
};

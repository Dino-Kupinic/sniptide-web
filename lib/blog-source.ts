import { applyMdxPreset } from "fumadocs-mdx/config"
import { defineCollections } from "fumadocs-mdx/macro"

import { type PostMeta, postSchema, publishedPosts, slugFromPath } from "@/lib/blog"
import { codeTheme } from "@/lib/code-theme"

const collection = defineCollections({
  type: "doc",
  dir: "content/blog",
  schema: postSchema,
  postprocess: { includeProcessedMarkdown: true },

  mdxOptions: applyMdxPreset({
    rehypeCodeOptions: { themes: { light: codeTheme, dark: codeTheme } },
  }),
})

type Entry = (typeof collection.entries)[number]
export type Post = PostMeta & { entry: Entry }

const allPosts: Post[] = collection.entries.map((entry) => ({
  ...postSchema.parse(entry),
  slug: slugFromPath(entry.info.path),
  entry,
}))

export function getPosts(): Post[] {
  return publishedPosts(allPosts)
}

export function getAllPosts(): Post[] {
  return publishedPosts(allPosts, true)
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((post) => post.slug === slug)
}

export function adjacentPosts(slug: string) {
  const posts = getPosts()
  const index = posts.findIndex((post) => post.slug === slug)
  return { newer: index > 0 ? posts[index - 1] : undefined, older: posts[index + 1] }
}

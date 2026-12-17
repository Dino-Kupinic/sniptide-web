import { Badge } from "@sniptide/ui/components/badge"
import { cn } from "@sniptide/ui/lib/utils"
import Image from "next/image"

import {
  categories,
  featuredPost,
  formatPostDate,
  postAuthor,
  postImage,
  type PostMeta,
  postPath,
} from "@/lib/blog"

export type ListPost = PostMeta & { minutes: number }

export const pageSize = 9

const coverLink =
  "outline-none after:absolute after:inset-0 after:z-10 focus-visible:after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-link"

function CategoryDate({ post }: { post: ListPost }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-5 text-muted-foreground tabular-nums">
      <Badge variant="muted" className="rounded-md">
        {categories[post.category]}
      </Badge>
      <time dateTime={post.date}>{formatPostDate(post.date)}</time>
      {post.draft && <span className="text-highlight">Draft</span>}
    </div>
  )
}

function Picture({
  src,
  darkSrc,
  sizes,
  priority,
  className,
}: {
  src: string
  darkSrc?: string
  sizes: string
  priority?: boolean
  className: string
}) {
  const unoptimized = src.endsWith("/opengraph-image")
  return (
    <>
      <Image
        src={src}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={unoptimized}
        className={cn(className, darkSrc && "dark:hidden")}
      />
      {darkSrc && (
        <Image
          src={darkSrc}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          className={cn(className, "hidden dark:block")}
        />
      )}
    </>
  )
}

export function FeaturedPost({ post }: { post: ListPost }) {
  const author = postAuthor(post)
  return (
    <article className="group relative overflow-hidden rounded-lg border bg-sidebar transition-colors hover:border-foreground/20">
      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex min-w-0 flex-col gap-8 px-6 py-8 md:px-12 md:py-12 lg:py-14">
          <div className="flex flex-col gap-5">
            <CategoryDate post={post} />
            <h2 className="font-heading text-[26px] leading-[32px] font-medium tracking-[-0.025em] text-balance md:text-[32px] md:leading-[38px]">
              <a
                href={postPath(post.slug)}
                className={cn(coverLink, "group-hover:text-link focus-visible:text-link")}
              >
                {post.title}
              </a>
            </h2>
            <p className="max-w-[48ch] text-base leading-6.5 text-muted-foreground md:text-lg md:leading-7">
              {post.description}
            </p>
          </div>
          <p className="mt-auto flex items-center gap-2.5 text-sm leading-5 text-muted-foreground tabular-nums">
            <Image
              src={author.avatar}
              alt=""
              width={24}
              height={24}
              className="size-6 rounded-md"
            />
            <span className="text-foreground">{author.name}</span>
            <span aria-hidden="true">·</span>
            <span>{post.minutes} min read</span>
          </p>
        </div>

        <div className="relative aspect-[16/10] min-w-0 overflow-hidden border-t bg-background lg:aspect-auto lg:min-h-[26rem] lg:border-t-0 lg:border-s">
          <Picture
            src={post.cover ?? postImage(post)}
            darkSrc={post.cover ? post.coverDark : undefined}
            sizes="(min-width: 1024px) 60vw, 100vw"
            priority
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        </div>
      </div>
    </article>
  )
}

function PostCard({ post }: { post: ListPost }) {
  return (
    <li className="group relative flex min-w-0 flex-col gap-4">
      <div className="relative aspect-[16/9] overflow-hidden rounded-lg border bg-sidebar transition-colors group-hover:border-foreground/20">
        <Picture
          src={post.cover ?? postImage(post)}
          darkSrc={post.cover ? post.coverDark : undefined}
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col gap-2.5">
        <CategoryDate post={post} />
        <h3 className="font-heading text-xl leading-7 font-medium tracking-[-0.02em] text-balance">
          <a
            href={postPath(post.slug)}
            className={cn(coverLink, "group-hover:text-link focus-visible:text-link")}
          >
            {post.title}
          </a>
        </h3>
        <p className="line-clamp-3 text-base leading-6.5 text-muted-foreground">
          {post.description}
        </p>
      </div>
    </li>
  )
}

export function PostGrid({ posts }: { posts: ListPost[] }) {
  return (
    <ol className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </ol>
  )
}

export function IndexFallback({ posts }: { posts: ListPost[] }) {
  const featured = featuredPost(posts)
  const rest = posts.filter((post) => post !== featured).slice(0, pageSize)
  return (
    <div className="flex flex-col gap-12 md:gap-16">
      {featured && <FeaturedPost post={featured} />}
      {rest.length > 0 && <PostGrid posts={rest} />}
    </div>
  )
}

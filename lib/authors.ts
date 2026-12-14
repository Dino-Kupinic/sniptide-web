export const authors = {
  dino: {
    name: "Dino Kupinic",
    role: "Founder",
    avatar: "/blog/authors/dino.jpg",
    url: "https://github.com/Dino-Kupinic",
  },
} as const

export type AuthorKey = keyof typeof authors
export type Author = (typeof authors)[AuthorKey]

export const authorKeys = Object.keys(authors) as [AuthorKey, ...AuthorKey[]]

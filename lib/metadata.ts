import type { Metadata } from "next"

import { ogImageUrl, siteDescription, siteName, siteTitle, siteUrl } from "@/lib/site"

const ogImage = {
  url: ogImageUrl,
  width: 1200,
  height: 630,
  alt: siteTitle,
  type: "image/png",
}

const twitterImage = {
  url: `${siteUrl}/twitter-image`,
  width: 1200,
  height: 630,
  alt: siteTitle,
}

export const baseOpenGraph = {
  type: "website" as const,
  siteName,
  locale: "en_US",
}

export const baseTwitter = {
  card: "summary_large_image" as const,
  site: "@sniptide",
}

export const homeMetadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    ...baseOpenGraph,
    url: siteUrl,
    title: siteTitle,
    description: siteDescription,
    images: [ogImage],
  },
  twitter: {
    ...baseTwitter,
    title: siteTitle,
    description: siteDescription,
    images: [twitterImage],
  },
}

export function pageMetadata({
  path,
  title,
  absoluteTitle,
  description,
  alternatesTypes,
  robots,
}: {
  path: string
  title?: string
  absoluteTitle?: string
  description: string
  alternatesTypes?: NonNullable<Metadata["alternates"]>["types"]
  robots?: Metadata["robots"]
}): Metadata {
  const fullTitle = absoluteTitle ?? `${title} · ${siteName}`
  const url = `${siteUrl}${path}`
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: {
      canonical: path,
      ...(alternatesTypes ? { types: alternatesTypes } : {}),
    },
    ...(robots ? { robots } : {}),
    openGraph: {
      ...baseOpenGraph,
      url,
      title: fullTitle,
      description,
      images: [ogImage],
    },
    twitter: {
      ...baseTwitter,
      title: fullTitle,
      description,
      images: [twitterImage],
    },
  }
}

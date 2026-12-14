import { documentation } from "@/lib/agent-docs"
import { operator } from "@/lib/legal"
import {
  features,
  logoUrl,
  ogImageUrl,
  repoUrl,
  siteDescription,
  siteName,
  siteTitle,
  siteUrl,
  xUrl,
} from "@/lib/site"

const organizationId = `${siteUrl}/#organization`
const websiteId = `${siteUrl}/#website`
const softwareId = `${siteUrl}/#software`
const screenshotId = `${siteUrl}/#screenshot`

export const screenshotCaption =
  "The Sniptide demo dashboard with connected coding agents, agent activity, and recent pastes."

const npmOrg = "https://www.npmjs.com/org/sniptide"
const organizationProfiles = [
  "https://www.linkedin.com/company/sniptide",
  "https://www.crunchbase.com/organization/sniptide",
  "https://alternativeto.net/software/sniptide/about/",
  "https://www.saashub.com/sniptide",
  "https://stackshare.io/sniptide",
  "https://www.libhunt.com/r/sniptide",
  "https://openhub.net/p/sniptide",
  "https://sourceforge.net/software/product/Sniptide/",
  "https://slashdot.org/software/p/Sniptide/",
  "https://devhunt.org/tool/sniptide",
]
const mcpRegistry =
  "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Dino-Kupinic%2Fsniptide/versions/latest"
const packages = [
  "https://www.npmjs.com/package/@sniptide/cli",
  "https://www.npmjs.com/package/@sniptide/mcp",
  "https://www.npmjs.com/package/@sniptide/sdk",
  "https://pypi.org/project/sniptide/",
  "https://github.com/Dino-Kupinic/sniptide/pkgs/container/sniptide",
  "https://marketplace.visualstudio.com/items?itemName=sniptide.sniptide-vscode",
  "https://chromewebstore.google.com/detail/oamoffbgncajgmeafljmjmjdpeeliecl",
]
const mcpDirectories = [
  "https://glama.ai/mcp/servers/Dino-Kupinic/sniptide",
  "https://mcp.so/servers/sniptide",
  "https://mcpservers.org/servers/dino-kupinic/sniptide",
  "https://mcpfield.com/en/servers/dino-kupinic-sniptide",
  "https://mcprush.com/dino-kupinic/sniptide-mcp",
  "https://protocolprobe.com/mcp/servers/io.github.Dino-Kupinic/sniptide",
]

export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: siteName,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: logoUrl,
        width: 512,
        height: 512,
      },
      description: siteDescription,
      sameAs: [repoUrl, xUrl, npmOrg, ...organizationProfiles],
      contactPoint: {
        "@type": "ContactPoint",
        email: operator.email,
        contactType: "customer support",
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: operator.street,
        addressLocality: "Vienna",
        postalCode: "1150",
        addressCountry: operator.country,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: siteName,
      url: siteUrl,
      description: siteDescription,
      inLanguage: "en",
      publisher: { "@id": organizationId },
    },
    {
      "@type": "SoftwareApplication",
      "@id": softwareId,
      name: siteName,
      url: siteUrl,
      description: siteDescription,
      image: ogImageUrl,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web, Linux (Docker)",
      license: "https://www.gnu.org/licenses/agpl-3.0.html",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: features,
      screenshot: { "@id": screenshotId },
      softwareHelp: { "@type": "WebPage", url: documentation.home.url },
      sameAs: [repoUrl, mcpRegistry, ...packages, ...mcpDirectories],
      publisher: { "@id": organizationId },
    },

    {
      "@type": "WebPage",
      "@id": `${siteUrl}/#webpage`,
      url: siteUrl,
      name: siteTitle,
      description: siteDescription,
      inLanguage: "en",
      isPartOf: { "@id": websiteId },
      about: { "@id": softwareId },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: ogImageUrl,
        width: 1200,
        height: 630,
      },
    },

    {
      "@type": "SoftwareSourceCode",
      "@id": `${siteUrl}/#source`,
      name: siteName,
      codeRepository: repoUrl,
      programmingLanguage: "TypeScript",
      runtimePlatform: "Docker",
      license: "https://www.gnu.org/licenses/agpl-3.0.html",
      targetProduct: { "@id": softwareId },
      publisher: { "@id": organizationId },
    },
  ],
}

export function homeGraph(screenshotSrc: string) {
  return [
    ...structuredData["@graph"],
    {
      "@type": "ImageObject",
      "@id": screenshotId,
      contentUrl: new URL(screenshotSrc, siteUrl).href,
      caption: screenshotCaption,
      encodingFormat: "image/webp",
      width: 1266,
      height: 793,
    },
  ]
}

export function subpageGraph({
  type,
  path,
  name,
  description,
  dateModified,
}: {
  type: "AboutPage" | "ContactPage" | "WebPage" | "TechArticle"
  path: string
  name: string
  description: string
  dateModified?: string
}) {
  const url = `${siteUrl}${path}`
  return [
    {
      "@type": type,
      "@id": `${url}#webpage`,
      url,
      name,
      ...(type === "TechArticle" ? { headline: name } : {}),
      description,
      ...(dateModified ? { dateModified } : {}),
      inLanguage: "en",
      isPartOf: { "@id": websiteId },
      about: { "@id": organizationId },
      ...(type === "TechArticle" ? { publisher: { "@id": organizationId } } : {}),
    },
  ]
}

export function faqPageGraph(
  path: string,
  name: string,
  description: string,
  questions: readonly { question: string; answer: string }[],
) {
  const url = `${siteUrl}${path}`
  return [
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      url,
      name,
      description,
      inLanguage: "en",
      isPartOf: { "@id": websiteId },
      about: { "@id": softwareId },
      mainEntity: questions.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ]
}

export function jsonLdDocuments(graph: object[]) {
  return graph.map((node) => ({ "@context": "https://schema.org", ...node }))
}

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}

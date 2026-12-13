import { describe, expect, test } from "bun:test"

import {
  faqPageGraph,
  homeGraph,
  jsonLdDocuments,
  serializeJsonLd,
  structuredData,
  subpageGraph,
} from "./structured-data"

const graph = structuredData["@graph"]
const byType = (type: string) => graph.find((node) => node["@type"] === type)

describe("structured data", () => {
  test("describes the organization, the website and the software", () => {
    expect(graph.map((node) => node["@type"])).toEqual([
      "Organization",
      "WebSite",
      "SoftwareApplication",
      "WebPage",
      "SoftwareSourceCode",
    ])
    expect(byType("SoftwareApplication")).toMatchObject({
      name: "Sniptide",
      applicationCategory: "DeveloperApplication",
      softwareHelp: { "@type": "WebPage", url: "https://docs.sniptide.com" },
    })
  })

  test("gives the software the same image link previews show", () => {
    expect(byType("SoftwareApplication")).toHaveProperty(
      "image",
      "https://sniptide.com/opengraph-image",
    )
  })

  test("references the organization by an id that exists", () => {
    const organizationId = "https://sniptide.com/#organization"
    expect(byType("Organization")?.["@id"]).toBe(organizationId)
    expect(byType("WebSite")).toHaveProperty("publisher", { "@id": organizationId })
    expect(byType("SoftwareApplication")).toHaveProperty("publisher", { "@id": organizationId })
  })

  test("serializes to JSON that round-trips and can't close a script tag", () => {
    const json = serializeJsonLd({ name: "</script><script>alert(1)</script>" })
    expect(json).not.toContain("<")
    expect(JSON.parse(json)).toEqual({ name: "</script><script>alert(1)</script>" })
    expect(JSON.parse(serializeJsonLd(structuredData))).toEqual(structuredData)
  })

  test("adds the product band screenshot to the home page graph", () => {
    const home = homeGraph("/_next/static/media/demo-preview-light.abc123.webp")
    const image = home.find((node) => node["@type"] === "ImageObject")
    expect(image).toMatchObject({
      "@id": "https://sniptide.com/#screenshot",
      contentUrl: "https://sniptide.com/_next/static/media/demo-preview-light.abc123.webp",
      encodingFormat: "image/webp",
      width: 1266,
      height: 793,
    })
    expect(byType("SoftwareApplication")).toHaveProperty("screenshot", { "@id": image?.["@id"] })
  })

  test("splits the graph into documents with a top-level @context and @type", () => {
    const documents = jsonLdDocuments(homeGraph("/screenshot.webp"))
    expect(documents).toHaveLength(graph.length + 1)
    for (const document of documents) {
      expect(document).toHaveProperty("@context", "https://schema.org")
      expect(document).toHaveProperty("@type")
    }
  })

  test("uses a same-origin ImageObject for Organization.logo and builds subpage/FAQ graphs", () => {
    expect(byType("Organization")).toHaveProperty("logo", {
      "@type": "ImageObject",
      url: "https://sniptide.com/web-app-manifest-512x512.png",
      width: 512,
      height: 512,
    })
    const about = subpageGraph({
      type: "AboutPage",
      path: "/about",
      name: "About Sniptide",
      description: "About Sniptide.",
    })
    expect(about[0]).toMatchObject({
      "@type": "AboutPage",
      url: "https://sniptide.com/about",
      isPartOf: { "@id": "https://sniptide.com/#website" },
      about: { "@id": "https://sniptide.com/#organization" },
    })
    const faq = faqPageGraph("/pricing", "Sniptide pricing", "Free.", [
      { question: "Is it free?", answer: "Yes." },
    ])
    expect(faq[0]).toMatchObject({
      "@type": "FAQPage",
      url: "https://sniptide.com/pricing",
      mainEntity: [
        {
          "@type": "Question",
          name: "Is it free?",
          acceptedAnswer: { "@type": "Answer", text: "Yes." },
        },
      ],
    })
  })

  test("lists every live public profile and listing in Organization and SoftwareApplication sameAs", () => {
    expect(byType("Organization")).toHaveProperty("sameAs", [
      "https://github.com/Dino-Kupinic/sniptide",
      "https://x.com/sniptide",
      "https://www.npmjs.com/org/sniptide",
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
    ])
    expect(byType("SoftwareApplication")).toHaveProperty("sameAs", [
      "https://github.com/Dino-Kupinic/sniptide",
      "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Dino-Kupinic%2Fsniptide/versions/latest",
      "https://www.npmjs.com/package/@sniptide/cli",
      "https://www.npmjs.com/package/@sniptide/mcp",
      "https://www.npmjs.com/package/@sniptide/sdk",
      "https://pypi.org/project/sniptide/",
      "https://github.com/Dino-Kupinic/sniptide/pkgs/container/sniptide",
      "https://marketplace.visualstudio.com/items?itemName=sniptide.sniptide-vscode",
      "https://chromewebstore.google.com/detail/oamoffbgncajgmeafljmjmjdpeeliecl",
      "https://glama.ai/mcp/servers/Dino-Kupinic/sniptide",
      "https://mcp.so/servers/sniptide",
      "https://mcpservers.org/servers/dino-kupinic/sniptide",
      "https://mcpfield.com/en/servers/dino-kupinic-sniptide",
      "https://mcprush.com/dino-kupinic/sniptide-mcp",
      "https://protocolprobe.com/mcp/servers/io.github.Dino-Kupinic/sniptide",
    ])
  })
})

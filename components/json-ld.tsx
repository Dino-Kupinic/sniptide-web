import demoPreviewLight from "@/assets/landing/demo-preview-light.webp"
import { homeGraph, jsonLdDocuments, serializeJsonLd } from "@/lib/structured-data"

export function JsonLd({ graph }: { graph?: object[] } = {}) {
  return jsonLdDocuments(graph ?? homeGraph(demoPreviewLight.src)).map((document, index) => (
    <script
      key={index}
      type="application/ld+json"
      // Static data from lib/structured-data.ts, escaped by serializeJsonLd.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(document) }}
    />
  ))
}

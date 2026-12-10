import { AgentDocPage } from "@/components/agent-doc-page"
import { JsonLd } from "@/components/json-ld"
import { contactDocument as document } from "@/lib/agent-docs"
import { pageMetadata } from "@/lib/metadata"
import { subpageGraph } from "@/lib/structured-data"

export const metadata = pageMetadata({
  path: document.path,
  title: "Contact",
  description: document.description,
})

const graph = subpageGraph({
  type: "ContactPage",
  path: document.path,
  name: document.title,
  description: document.description,
})

export default function Page() {
  return (
    <>
      <JsonLd graph={graph} />
      <AgentDocPage document={document} />
    </>
  )
}

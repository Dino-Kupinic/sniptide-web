import { AgentDocPage } from "@/components/agent-doc-page"
import { JsonLd } from "@/components/json-ld"
import { aboutDocument as document } from "@/lib/agent-docs"
import { pageMetadata } from "@/lib/metadata"
import { subpageGraph } from "@/lib/structured-data"

export const metadata = pageMetadata({
  path: document.path,
  title: "About",
  description: document.description,
})

const graph = subpageGraph({
  type: "AboutPage",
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

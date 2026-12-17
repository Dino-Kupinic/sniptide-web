import { LegalPage } from "@/components/legal-page"
import { operator } from "@/lib/legal"
import { pageMetadata } from "@/lib/metadata"

export const metadata = pageMetadata({
  path: "/impressum",
  title: "Impressum",
  description:
    "Legal disclosure, operator details, and contact point for sniptide.com under Austrian and EU law.",
})

type Row = { label: string; value: React.ReactNode | undefined }

const rows: Row[] = [
  { label: "Operator", value: operator.name },
  { label: "Legal form", value: operator.legalForm },
  {
    label: "Address",
    value: (
      <>
        {operator.street}
        <br />
        {operator.city}
        <br />
        {operator.country}
      </>
    ),
  },
  { label: "Email", value: <a href={`mailto:${operator.email}`}>{operator.email}</a> },
  { label: "Phone", value: operator.phone },
  { label: "Company register", value: operator.register },
  { label: "VAT identification number", value: operator.vatId },
  { label: "Trade authority", value: operator.tradeAuthority },
  { label: "Chamber", value: operator.chamber },
  { label: "Business purpose", value: operator.purpose },
  { label: "Ownership", value: operator.ownership },
]

export default function Impressum() {
  return (
    <LegalPage title="Impressum" updated={false}>
      <p>
        Sniptide is run by a private person, named below. This page gives the information that § 5
        E-Commerce Act (ECG) requires of service providers and the disclosure that § 25 Media Act
        (MedienG) requires of media owners.
      </p>

      <dl className="grid gap-x-8 gap-y-4 md:grid-cols-[13rem_1fr]">
        {rows
          .filter((row) => Boolean(row.value))
          .map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="font-medium">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>

      <h2 className="text-balance">Basic direction of the website</h2>
      <p>
        The website informs visitors about the Sniptide pastebin service and its open-source
        software, and links to the service itself.
      </p>

      <h2 className="text-balance">Contact point under the Digital Services Act</h2>
      <p>
        Authorities of the EU member states, the European Commission and users of the service can
        reach us about the Digital Services Act at the email address above. To report a paste,
        follow the steps in the <a href="/terms#reporting">terms of service</a>.
      </p>

      <h2>Open source</h2>
      <p>
        The Sniptide software is licensed under the AGPL-3.0. The source code is available at{" "}
        <a href="https://github.com/Dino-Kupinic/sniptide">github.com/Dino-Kupinic/sniptide</a>.
      </p>
    </LegalPage>
  )
}

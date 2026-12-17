import { LegalPage } from "@/components/legal-page"
import { minimumAge, operator } from "@/lib/legal"
import { app } from "@/lib/links"
import { pageMetadata } from "@/lib/metadata"

export const metadata = pageMetadata({
  path: "/terms",
  title: "Terms of service",
  description:
    "The rules for using the hosted Sniptide service at sniptide.com and app.sniptide.com.",
})

export default function Terms() {
  return (
    <LegalPage title="Terms of service">
      <p>
        These terms apply to the hosted Sniptide service at sniptide.com and app.sniptide.com, and
        to the extensions, command line tool and MCP server when they connect to it. The service is
        run by the operator named in the <a href="/impressum">Impressum</a>, called
        &quot;Sniptide&quot; and &quot;we&quot; in these terms. The Sniptide software is open source
        under the AGPL-3.0, and that license, not these terms, governs a copy you run on your own
        server.
      </p>

      <h2>Your account</h2>
      <p>
        You need an account to create pastes. Give us a working email address, keep your password
        private, and tell us if you think someone else has access to your account. You are
        responsible for what happens under your account. You must be at least {minimumAge} years old
        and able to enter a contract under the law that applies to you.
      </p>

      <h2>Your content</h2>
      <p>
        You keep all rights to what you paste. You give us the right to store it, copy it between
        our servers and show it to the people you chose through the visibility and link rules you
        set, for as long as it exists. That is all we need the right for.
      </p>
      <p>
        A public paste can be read by anyone. An unlisted paste can be read by anyone who has the
        link, so share the link with care. You can encrypt a paste end-to-end when you create it.
        Its key exists only in the link and in your browsers, so anyone with the full link can read
        it, and we cannot recover it if you lose the key. Keep sensitive details out of its title,
        which is not encrypted. Pastes you do not encrypt are not end-to-end encrypted. Do not store
        data that the law requires you to protect in a particular way.
      </p>

      <h2 className="text-balance">Tokens, extensions and agents</h2>
      <p>
        You can connect the extensions, the command line tool and AI agents to your account with
        OAuth or a personal API token. Keep tokens private and give an agent only the scopes it
        needs. Whatever a connected tool or agent does with your token counts as done under your
        account. Revoke a connection or token in the settings when you no longer use it or think
        someone else has it.
      </p>

      <h2 className="text-balance">What you must not do</h2>
      <p>
        The <a href="/acceptable-use">acceptable use policy</a> lists the content you may not
        publish and the context in which we allow sensitive content. In short, you must not:
      </p>
      <ul>
        <li>Publish content that is illegal where you live or where we operate.</li>
        <li>Publish anything that sexualizes or exploits children, in any form.</li>
        <li>
          Publish malware, phishing pages, or credentials and personal data that belong to someone
          else.
        </li>
        <li>Harass people or use the service to attack other systems.</li>
        <li>
          Get around limits, for example by sending automated requests faster than the API allows,
          or probe the service for weaknesses without our permission.
        </li>
      </ul>

      <h2 id="reporting">Reporting a paste</h2>
      <p>
        To report a paste you believe is illegal or breaks the{" "}
        <a href="/acceptable-use">acceptable use policy</a>, use the{" "}
        <a href={app("/abuse")}>report form</a>, which every shared paste links to as Report abuse.
        You can also write to <a href={`mailto:${operator.email}`}>{operator.email}</a> with the
        link to the paste, why you think it is illegal or breaks the policy, your name and email
        address, and a statement that you are acting in good faith. For an encrypted paste, send the
        full link with its key if you have it, because we cannot read the paste otherwise. We
        confirm that we received your report and tell you what we decided. The same address is our
        point of contact for authorities and for users under Articles 11 and 12 of the Digital
        Services Act, in English and German.
      </p>
      <p>
        When we restrict a paste or an account, we email the account&apos;s owner a statement of
        reasons. It says what we restricted and for how long, the facts behind the decision, whether
        it followed a report, the rule or law it rests on, and how to contest it. We screen public
        and unlisted pastes automatically, and a strong match can hide a paste until a person
        reviews it. A person makes every final decision, and the statement says when automated means
        were involved. You can contest a decision within six months by replying to that email or by
        choosing Appeal a moderation decision in the report form, and a person reviews it again. You
        can also take it to an out-of-court dispute settlement body certified under Article 21 of
        the Digital Services Act, or to court.
      </p>

      <h2 id="copyright">Copyright</h2>
      <p>
        If a paste infringes your copyright, send a notice as described on the{" "}
        <a href="/copyright">copyright page</a>. We remove or disable the paste, tell its owner and
        let them appeal as described under <a href="#reporting">Reporting a paste</a>. We close the
        accounts of people who repeatedly infringe copyright.
      </p>

      <h2 className="text-balance">Availability and changes to the service</h2>
      <p>
        The service is free of charge and we run it with care, but we do not promise it will always
        be available or that nothing will be lost. Keep your own copy of anything you cannot do
        without. You can download any paste from its page, and the command line tool can pull pastes
        and whole collections. We may change or end features, and if we end the whole service we
        announce it in the app and on this page at least 30 days before.
      </p>

      <h2>Ending your use</h2>
      <p>
        You can delete your account in the settings at any time. We can suspend or close an account
        that breaks these terms, and we tell you why when we do.
      </p>

      <h2>Liability</h2>
      <p>
        We are liable without limit for intent, for gross negligence, for injury to life, body or
        health and where the law does not allow us to limit liability. In other cases we are only
        liable for breaching a duty that is essential to the service, and only for the damage that
        was foreseeable. Rights that mandatory consumer law gives you stay as they are.
      </p>

      <h2 className="text-balance">Changes to these terms</h2>
      <p>
        We publish a changed version on this page and announce material changes in the app at least
        30 days before they apply. If you do not agree with a change, you can delete your account
        before it applies.
      </p>

      <h2>Applicable law</h2>
      <p>
        Austrian law applies, excluding its conflict-of-laws rules and the UN Convention on
        Contracts for the International Sale of Goods. If you are a consumer, you keep the
        protection of the mandatory rules of the country where you live. If you use Sniptide for
        your business, the courts in Vienna have exclusive jurisdiction.
      </p>
    </LegalPage>
  )
}

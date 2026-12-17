import { ArrowRightIcon } from "lucide-react"

import { AnnouncementClose } from "@/components/announcement-close"
import { LifeField } from "@/components/life-field"
import { type Announcement, announcementStorageKey } from "@/lib/changelog"

const dismissedScript = `try{var v=localStorage.getItem(${JSON.stringify(announcementStorageKey)});if(v)document.documentElement.dataset.dismissedAnnouncement=v}catch(e){}`

export function AnnouncementBar({ announcement }: { announcement: Announcement }) {
  const { version, title, href, action } = announcement
  const safeVersion = version.replace(/[^\w.-]/g, "")
  return (
    <div id="announcement" className="relative isolate overflow-hidden bg-[#2a26ec] text-white">
      <script dangerouslySetInnerHTML={{ __html: dismissedScript }} />
      <style>{`html[data-dismissed-announcement="${safeVersion}"] #announcement{display:none}`}</style>
      <LifeField
        live="#6a66ff"
        trail="#4541f8"
        density={0.12}
        cellSize={4}
        generationsPerSecond={2}
        className="-z-20 opacity-85"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 backdrop-blur-[1px]" />
      <a
        href={href}
        className="group mx-auto flex min-h-8 max-w-[1440px] items-center justify-center gap-3 py-1.5 pe-12 ps-5 text-center text-sm leading-5 font-medium outline-none focus-visible:underline md:px-14"
      >
        <span className="min-w-0 text-pretty">{title}</span>
        <span aria-hidden className="hidden h-3.5 w-px shrink-0 bg-white/40 sm:block" />
        <span className="hidden shrink-0 items-center gap-1 underline-offset-4 group-hover:underline sm:inline-flex">
          {action}
          <ArrowRightIcon
            aria-hidden
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </span>
      </a>
      <AnnouncementClose version={safeVersion} />
    </div>
  )
}

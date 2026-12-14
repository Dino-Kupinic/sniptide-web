import type { Metadata } from "next"
import { Archivo, Inter } from "next/font/google"
import localFont from "next/font/local"

import "./globals.css"
import { cn } from "@sniptide/ui/lib/utils"

import { ConsentBanner } from "@/components/consent-banner"
import { WebMcp } from "@/components/webmcp"
import { siteDescription, siteName, siteTitle, siteUrl } from "@/lib/site"

const fontHeading = Archivo({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-heading",
})

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  axes: ["opsz"],
})

const fontMono = localFont({
  src: "../assets/fonts/PaperMono[wght].ttf",
  weight: "100 800",
  variable: "--font-mono",
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: `%s · ${siteName}` },
  description: siteDescription,
  applicationName: siteName,
  openGraph: {
    type: "website",
    siteName,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", site: "@sniptide" },

  appleWebApp: { title: siteName },
}

const themeScript = `(() => {
  const query = matchMedia("(prefers-color-scheme: dark)")
  const apply = () => {
    let theme = null
    try { theme = localStorage.getItem("theme") } catch {}
    const dark = theme === "dark" || (theme !== "light" && query.matches)
    document.documentElement.classList.toggle("dark", dark)
  }
  apply()
  query.addEventListener("change", apply)
})()`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"

      suppressHydrationWarning
      className={cn(
        "antialiased font-sans",
        fontSans.variable,
        fontMono.variable,
        fontHeading.variable,
      )}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <WebMcp />
        {children}
        <ConsentBanner />
      </body>
    </html>
  )
}

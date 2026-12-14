"use client"

import { useEffect } from "react"

import { watchPage } from "@/lib/tracking"

export function FunnelTracking() {
  useEffect(() => watchPage(), [])
  return null
}

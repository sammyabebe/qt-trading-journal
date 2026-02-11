import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getSearchParams() {
  if (typeof window === "undefined") {
    // Server-side: return empty params
    return {}
  }
  // Client-side: get from URL
  const params = new URLSearchParams(window.location.search)
  return Object.fromEntries(params.entries())
}

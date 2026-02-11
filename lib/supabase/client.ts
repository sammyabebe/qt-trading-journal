import { createBrowserClient as createBrowserClientSSR } from "@supabase/ssr"

const GLOBAL_KEY = "__supabase_browser_client__"

function getClient(): ReturnType<typeof createBrowserClientSSR> | undefined {
  return (globalThis as any)[GLOBAL_KEY]
}

function setClient(c: ReturnType<typeof createBrowserClientSSR>) {
  ;(globalThis as any)[GLOBAL_KEY] = c
}

function createSingletonClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY",
    )
  }

  return createBrowserClientSSR(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        if (typeof document === "undefined") return undefined
        const value = document.cookie
          .split("; ")
          .find((row) => row.startsWith(`${name}=`))
          ?.split("=")[1]
        return value ? decodeURIComponent(value) : undefined
      },
      set(name: string, value: string, options: any) {
        if (typeof document === "undefined") return
        const cookieOptions = {
          ...options,
          path: "/",
          sameSite: "lax" as const,
        }
        const cookie = `${name}=${encodeURIComponent(value)}; path=${cookieOptions.path}; SameSite=${cookieOptions.sameSite}${cookieOptions.maxAge ? `; Max-Age=${cookieOptions.maxAge}` : ""}${options.domain ? `; Domain=${options.domain}` : ""}`
        document.cookie = cookie
      },
      remove(name: string) {
        if (typeof document === "undefined") return
        document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
      },
    },
  })
}

export function createBrowserClient() {
  const existing = getClient()
  if (existing) {
    return existing
  }
  const newClient = createSingletonClient()
  setClient(newClient)
  return newClient
}

export function createClient() {
  return createBrowserClient()
}

import { createBrowserClient as createBrowserClientSSR } from "@supabase/ssr"

let client: ReturnType<typeof createBrowserClientSSR> | undefined

export function createBrowserClient() {
  if (client) {
    return client
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("[v0] Missing Supabase environment variables")
    throw new Error("Missing Supabase configuration. Please check your environment variables.")
  }

  client = createBrowserClientSSR(supabaseUrl, supabaseAnonKey, {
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
      remove(name: string, options: any) {
        if (typeof document === "undefined") return
        document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
      },
    },
  })

  return client
}

export function createClient() {
  return createBrowserClient()
}

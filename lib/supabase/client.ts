import { createBrowserClient as createBrowserClientSSR } from "@supabase/ssr"

let client: ReturnType<typeof createBrowserClientSSR> | null = null
let isInitializing = false

function getSupabaseConfig() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY")
  }

  return { supabaseUrl, supabaseAnonKey }
}

export function createBrowserClient() {
  // Return existing client if available
  if (client) {
    return client
  }

  // Prevent multiple simultaneous initializations
  if (isInitializing) {
    // Wait for initialization to complete by returning a promise-based approach
    // But for now, create a temporary one
    const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig()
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
        remove(name: string, options: any) {
          if (typeof document === "undefined") return
          document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
        },
      },
    })
  }

  isInitializing = true

  try {
    const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig()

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
  } finally {
    isInitializing = false
  }
}

export function createClient() {
  return createBrowserClient()
}

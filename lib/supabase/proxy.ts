import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
        },
      },
    },
  )

  try {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError || !session) {
      if (request.nextUrl.pathname.startsWith("/dashboard") || request.nextUrl.pathname.startsWith("/protected")) {
        const response = NextResponse.redirect(new URL("/auth/login", request.url))
        const allCookies = request.cookies.getAll()
        allCookies.forEach((cookie) => {
          if (cookie.name.startsWith("sb-")) {
            response.cookies.delete(cookie.name)
          }
        })
        return response
      }
      return supabaseResponse
    }

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        if (request.nextUrl.pathname.startsWith("/dashboard") || request.nextUrl.pathname.startsWith("/protected")) {
          const response = NextResponse.redirect(new URL("/auth/login", request.url))
          const allCookies = request.cookies.getAll()
          allCookies.forEach((cookie) => {
            if (cookie.name.startsWith("sb-")) {
              response.cookies.delete(cookie.name)
            }
          })
          return response
        }
      }
    } catch (userError) {
      console.error("[v0] getUser error:", userError)
      if (request.nextUrl.pathname.startsWith("/dashboard") || request.nextUrl.pathname.startsWith("/protected")) {
        const response = NextResponse.redirect(new URL("/auth/login", request.url))
        const allCookies = request.cookies.getAll()
        allCookies.forEach((cookie) => {
          if (cookie.name.startsWith("sb-")) {
            response.cookies.delete(cookie.name)
          }
        })
        return response
      }
    }
  } catch (error) {
    console.error("[v0] Middleware auth error:", error)
    if (request.nextUrl.pathname.startsWith("/dashboard") || request.nextUrl.pathname.startsWith("/protected")) {
      const response = NextResponse.redirect(new URL("/auth/login", request.url))
      const allCookies = request.cookies.getAll()
      allCookies.forEach((cookie) => {
        if (cookie.name.startsWith("sb-")) {
          response.cookies.delete(cookie.name)
        }
      })
      return response
    }
  }

  return supabaseResponse
}

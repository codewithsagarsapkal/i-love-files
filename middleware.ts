import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // User ka session fetch karo server side par
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const url = request.nextUrl.clone();

  // 1. Agar user logged-in hai aur wo /login ya /signup par jaane ki koshish kare, toh seedha dashboard bhejo
  if (user && (url.pathname === '/login' || url.pathname === '/signup')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // 2. Agar user logged-in NAHI hai aur wo /dashboard par jaane ki koshish kare, toh login page bhejo
  if (!user && url.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 3. 🛡️ ADMIN ROUTES PROTECTION: Agar user /admin par ja raha hai
  if (url.pathname.startsWith('/admin')) {
    // Agar user logged-in hi nahi hai, toh login page par bhejo
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Database se check karo ki user admin hai ya nahi (`is_admin`)
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single();

    // Agar profile nahi milti ya user admin nahi hai, toh use dashboard par wapas bhej do
    if (!profile || !profile.is_admin) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
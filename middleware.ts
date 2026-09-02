import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Saare user requests bina kisi login/auth check ke pass-through ho jayenge
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Static assets (CSS, JS, Images, Favicon) ko bypass karke 
     * sirf baaki pages par middleware run karega.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
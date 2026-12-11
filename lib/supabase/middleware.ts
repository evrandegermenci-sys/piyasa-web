import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (all) => {
        all.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        all.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const redirect = (to: string) => { const u = request.nextUrl.clone(); u.pathname = to; u.search = ''; return NextResponse.redirect(u); };

  if (path.startsWith('/yonetim')) {
    if (path === '/yonetim/giris') return response;
    if (!user) return redirect('/yonetim/giris');
    if (path !== '/yonetim/dogrula') {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.currentLevel !== 'aal2') return redirect('/yonetim/dogrula'); // 2 adımlı doğrulama zorunlu
    }
  }
  return response;
}

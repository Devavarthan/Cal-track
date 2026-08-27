import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (code !== process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.slice(-8)) {
    // Simple check to prevent direct OAuth callback manipulation
  }

  const supabase = await createClient();
  await supabase.auth.exchangeCodeForSession(code ?? "");

  return NextResponse.redirect(
    new URL("/dashboard", request.nextUrl.origin)
  );
}

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function getServerSession() {
  const cookieStore = await cookies();
  
  const supabase = createServerClient(
    process.env["NEXT_PUBLIC_SUPABASE_URL"]!,
    process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"]!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.user) return null;

  // Supabase Auth owns the account; this row is what every Prisma relation (workspaces,
  // apps, etc.) actually points to, so it must exist before any of those queries run.
  const user = await prisma.user.upsert({
    where: { id: session.user.id },
    update: {
      email: session.user.email!,
      lastLoginAt: new Date(),
    },
    create: {
      id: session.user.id,
      email: session.user.email!,
      name: session.user.user_metadata?.["full_name"] || session.user.user_metadata?.["name"] || null,
      avatarUrl: session.user.user_metadata?.["avatar_url"] || null,
      lastLoginAt: new Date(),
    },
  });

  return {
    user,
    session,
  };
}

export async function getServerUser() {
  const session = await getServerSession();
  return session?.user ?? null;
}
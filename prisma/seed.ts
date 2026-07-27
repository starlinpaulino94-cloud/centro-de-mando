import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env["DATABASE_URL"]! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Users are created by Supabase Auth (see src/lib/auth.ts), not seeded here —
  // there's no local password to assign. Sign up through the app first, then
  // this script seeds baseline data for whichever users already exist.
  const users = await prisma.user.findMany({ select: { id: true, email: true } });

  if (users.length === 0) {
    console.log("No users yet. Sign up through the app (Supabase Auth creates the User row on first login), then re-run this script.");
    return;
  }

  for (const user of users) {
    const existing = await prisma.workspace.findFirst({ where: { ownerId: user.id, isPersonal: true } });
    if (existing) continue;

    await prisma.workspace.create({
      data: {
        name: "Personal",
        slug: `personal-${user.id.slice(0, 8)}`,
        isPersonal: true,
        ownerId: user.id,
        members: { create: { userId: user.id, role: "OWNER" } },
        folders: { create: { name: "General", order: 0 } },
      },
    });
    console.log(`Created personal workspace for ${user.email}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

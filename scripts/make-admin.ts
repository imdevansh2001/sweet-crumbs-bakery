import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

// Only someone with the .env file can run this. The website can't.
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Add your email after the command.");
  const changed = await prisma.user.updateMany({
    where: { email },
    data: { role: "ADMIN" },
  });
  console.log(
    changed.count === 1
      ? "Done. This account is now the owner."
      : "No account has this email. Register on the website first.",
  );
}

main()
  .catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

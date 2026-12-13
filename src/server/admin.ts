import { notFound, redirect } from "next/navigation";
import { getSession } from "@/server/auth";

// getSession reads the role from the database, so a removed owner is blocked.
// Do not turn on Better Auth's "cookieCache": it would make the role old.
export async function getAdmin() {
  const session = await getSession();
  return session?.user.role === "ADMIN" ? session.user : null;
}

// Every dashboard page calls this before it reads any data.
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!(await getAdmin())) notFound();
}

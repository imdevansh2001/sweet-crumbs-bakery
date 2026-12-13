import { AdminForm } from "@/components/admin/admin-form";
import { requireAdmin } from "@/server/admin";
import { deleteMessage } from "@/server/admin-actions";
import { db } from "@/server/db";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

// Wait for fresh data before showing this page.
export const instant = false;

export default async function AdminMessages() {
  await requireAdmin();
  const messages = await db.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <>
      <h1 className="font-display text-4xl font-bold">Messages</h1>
      <p>Shows the newest 50.</p>
      {messages.length === 0 && <p>No messages yet.</p>}
      <ul className="flex flex-col gap-4">
        {messages.map((message) => (
          <li
            key={message.id}
            className="flex flex-col gap-3 rounded-xl border border-beige bg-white p-5"
          >
            <p className="break-words font-semibold">
              {message.name}, {message.email}
            </p>
            <p>{dateFormat.format(message.createdAt)}</p>
            <p className="whitespace-pre-wrap break-words">{message.message}</p>
            <AdminForm
              action={deleteMessage}
              button="Delete"
              question="Delete this message? You can’t undo this."
            >
              <input type="hidden" name="id" value={message.id} />
            </AdminForm>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Writes down that a person signed in or changed their login, so the history also shows people and not only their edits. */
export async function logPerson(db: D1Database, user: { id: string; name: string }, action: "login" | "password" | "email") {
  try {
    const row = await db.prepare("SELECT companies FROM internal_users WHERE id = ?").bind(user.id).first<{ companies: string }>();
    const now = new Date().toISOString(), data = JSON.stringify({ action, actor: `user:${user.id}`, actor_name: user.name });
    const companies = (JSON.parse(row?.companies || "[]") as string[]);
    if (!companies.length) return;
    await db.batch(companies.map((company) => db.prepare("INSERT INTO internal_records (company, module, id, data, created_at, updated_at, updated_by, version) VALUES (?, 'audit', ?, ?, ?, ?, ?, 1)").bind(company, `${Date.now()}-${crypto.randomUUID()}`, data, now, now, `user:${user.id}`)));
  } catch (error) {
    console.error("person log failed", error);
  }
}

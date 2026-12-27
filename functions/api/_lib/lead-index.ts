/** One row per message, so every form shows on the dashboard. The message itself is already saved when this runs. */
export async function indexLead(env: unknown, id: string, submittedAt: string) {
  const db = (env as { AICS_IDENTITY_DB?: D1Database }).AICS_IDENTITY_DB;
  if (!db) return;
  try {
    await db.prepare("INSERT OR IGNORE INTO contact_index (contact_id, submitted_at) VALUES (?, ?)").bind(id, submittedAt).run();
  } catch (error) {
    console.error("contact index write failed", error);
  }
}

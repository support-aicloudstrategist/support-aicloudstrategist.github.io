export type SendEnv = { M365_TENANT_ID?: string; M365_CLIENT_ID?: string; M365_CLIENT_SECRET?: string; M365_SENDER?: string; M365_TEST_BASE?: string };

const clean = (value: unknown) => String(value ?? "").replace(/^\uFEFF/, "").trim();

/** Only a stand-in on this same computer is accepted, for tests. */
export const testBase = (env: SendEnv) => (/^http:\/\/127\.0\.0\.1:\d+$/.test(clean(env.M365_TEST_BASE)) ? clean(env.M365_TEST_BASE) : "");

export const canSend = (env: SendEnv) => Boolean(clean(env.M365_TENANT_ID) && clean(env.M365_CLIENT_ID) && clean(env.M365_CLIENT_SECRET) && clean(env.M365_SENDER));

/** Sends one plain email. Not kept in Sent items, because these emails carry one-time links. */
export async function sendMail(env: SendEnv, to: string, subject: string, text: string) {
  const base = testBase(env);
  const signIn = await fetch(`${base || "https://login.microsoftonline.com"}/${clean(env.M365_TENANT_ID)}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: clean(env.M365_CLIENT_ID), client_secret: clean(env.M365_CLIENT_SECRET), scope: "https://graph.microsoft.com/.default" }),
  });
  const { access_token: token } = (await signIn.json().catch(() => ({}))) as { access_token?: string };
  if (!token) throw new Error(`mail sign-in status ${signIn.status}`);
  const sent = await fetch(`${base || "https://graph.microsoft.com"}/v1.0/users/${encodeURIComponent(clean(env.M365_SENDER))}/sendMail`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ message: { subject, body: { contentType: "Text", content: text }, toRecipients: [{ emailAddress: { address: to } }] }, saveToSentItems: false }),
  });
  if (!sent.ok) throw new Error(`mail status ${sent.status}`);
}

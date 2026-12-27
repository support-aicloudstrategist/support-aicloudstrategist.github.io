import { canUse } from "./_lib/access";
import { looksLikeBulkMail } from "./_lib/message-kind";
import { authorizeInternal, canAccessCompany, sha256Hex, type InternalAuthEnv } from "./_lib/internal-auth";

type MailEnv = InternalAuthEnv & {
  M365_TENANT_ID?: string;
  M365_CLIENT_ID?: string;
  M365_CLIENT_SECRET?: string;
  M365_SENDER?: string;
  M365_RECIPIENT?: string;
  /** The inbox to read. Falls back to the address that gets the form notifications. */
  M365_MAILBOX?: string;
  /** Tests only: a stand-in for Microsoft on this computer. */
  M365_TEST_BASE?: string;
};
type GraphMessage = {
  subject?: string;
  bodyPreview?: string;
  receivedDateTime?: string;
  webLink?: string;
  internetMessageHeaders?: Array<{ name?: string; value?: string }>;
  from?: { emailAddress?: { name?: string; address?: string } };
};

const DAYS = 90;
const MAX_PAGES = 3;
const clean = (value: unknown) => String(value ?? "").trim();
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const AUTOMATIC = /^(no-?reply|do-?not-?reply|mailer-daemon|postmaster|bounces?|notifications?|newsletters?|alerts?|microsoft|office365)([+._-].*)?@|[._-]no-?reply@|@([a-z0-9-]+\.)*(microsoft|office365|microsoftonline)\.com$/i;

let tokenCache: { key: string; token: string; expiresAt: number } | null = null;

async function getToken(env: MailEnv, base: string) {
  const [tenant, id, secret] = [clean(env.M365_TENANT_ID), clean(env.M365_CLIENT_ID), clean(env.M365_CLIENT_SECRET)];
  const key = `${base}|${tenant}|${id}`;
  if (tokenCache?.key === key && tokenCache.expiresAt - 60_000 > Date.now()) return tokenCache.token;
  const response = await fetch(`${base || "https://login.microsoftonline.com"}/${tenant}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: secret, scope: "https://graph.microsoft.com/.default" }),
  });
  const data = (await response.json().catch(() => ({}))) as { access_token?: string; expires_in?: number };
  if (!response.ok || !data.access_token) throw new Error("sign_in");
  tokenCache = { key, token: data.access_token, expiresAt: Date.now() + Math.max(60, data.expires_in || 3600) * 1000 };
  return data.access_token;
}

const PROBLEMS: Record<string, string> = {
  not_set: "The support email is not connected yet.",
  sign_in: "Microsoft did not accept the website's sign-in.",
  permission: "Microsoft has not allowed the website to read this mailbox.",
  mailbox: "Microsoft says this mailbox is not active.",
  other: "The support email did not answer. Please try again later.",
};

/** Emails people sent to the support address. Read only: nothing is changed, sent or stored. */
export const onRequestGet: PagesFunction<MailEnv> = async ({ request, env }) => {
  const auth = await authorizeInternal(request, env);
  if (!auth.ok) return reply({ ok: false, code: auth.code, error: auth.error }, auth.status);
  const company = clean(new URL(request.url).searchParams.get("company") || "aics").toLowerCase();
  if (!canAccessCompany(auth.identity, company)) return reply({ ok: false, code: "company_forbidden", error: "Company access is not allowed." }, 403);
  // The older shared reader key was never meant to open the mailbox.
  if (auth.identity.subject === "company-agents-reader" || !canUse(auth.identity, "customers", "view")) return reply({ ok: false, code: "area_forbidden", error: "You do not have access to this part." }, 403);
  if (company !== "aics") return reply({ ok: true, connected: false, items: [] });

  const problem = (code: string) => reply({ ok: true, connected: false, problem: code, message: PROBLEMS[code], items: [] });
  const mailbox = clean(env.M365_MAILBOX || env.M365_RECIPIENT || env.M365_SENDER);
  if (!mailbox || !env.M365_TENANT_ID || !env.M365_CLIENT_ID || !env.M365_CLIENT_SECRET) return problem("not_set");
  const base = /^http:\/\/127\.0\.0\.1:\d+$/.test(clean(env.M365_TEST_BASE)) ? clean(env.M365_TEST_BASE) : "";
  const graph = `${base || "https://graph.microsoft.com"}/v1.0`;

  try {
    const token = await getToken(env, base);
    const since = new Date(Date.now() - DAYS * 864e5).toISOString();
    const query = new URLSearchParams({ $top: "100", $select: "subject,bodyPreview,receivedDateTime,webLink,from,internetMessageHeaders", $filter: `receivedDateTime ge ${since}`, $orderby: "receivedDateTime desc" });
    let next = `${graph}/users/${encodeURIComponent(mailbox)}/mailFolders/inbox/messages?${query}`;
    const found: GraphMessage[] = [];
    for (let page = 0; page < MAX_PAGES && next; page++) {
      const response = await fetch(next, { headers: { Authorization: `Bearer ${token}` } });
      const data = (await response.json().catch(() => ({}))) as { value?: GraphMessage[]; "@odata.nextLink"?: string; error?: { code?: string } };
      if (!response.ok) {
        const code = clean(data.error?.code);
        console.error("support mailbox read failed", response.status, code);
        return problem(/MailboxNotEnabled|ErrorInvalidUser|ResourceNotFound|MailboxInfoStale/i.test(code) ? "mailbox" : response.status === 401 || response.status === 403 ? "permission" : "other");
      }
      found.push(...(data.value || []));
      const link = clean(data["@odata.nextLink"]);
      next = link.startsWith(`${graph}/`) ? link : "";
    }
    const ownDomain = mailbox.split("@")[1]?.toLowerCase();
    const items = [];
    for (const mail of found) {
      const address = clean(mail.from?.emailAddress?.address).toLowerCase();
      // Our own notifications and automatic senders are not customers.
      if (!address || address.endsWith(`@${ownDomain}`) || AUTOMATIC.test(address)) continue;
      items.push({
        person_id: `mail-${(await sha256Hex(address)).slice(0, 24)}`,
        email: address,
        name: clean(mail.from?.emailAddress?.name).slice(0, 160),
        subject: clean(mail.subject).slice(0, 200),
        preview: clean(mail.bodyPreview).slice(0, 400),
        received_at: clean(mail.receivedDateTime),
        ...(looksLikeBulkMail({ email: address, subject: clean(mail.subject), preview: clean(mail.bodyPreview), headers: mail.internetMessageHeaders || [] }) ? { junk: true } : {}),
        link: /^https:\/\/outlook\.(office365|office|live)\.com\//.test(clean(mail.webLink)) ? clean(mail.webLink) : "",
      });
    }
    return reply({ ok: true, connected: true, items });
  } catch (error) {
    return problem(error instanceof Error && error.message === "sign_in" ? "sign_in" : "other");
  }
};

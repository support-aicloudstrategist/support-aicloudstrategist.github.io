type ContactEnv = {
  CONTACT_LOG?: KVNamespace;
  LEAD_LOG?: KVNamespace;
  M365_TENANT_ID?: string;
  M365_CLIENT_ID?: string;
  M365_CLIENT_SECRET?: string;
  M365_SENDER?: string;
  M365_RECIPIENT?: string;
};

type GraphTokenCache = {
  token: string;
  expiresAt: number;
};

let graphTokenCache: GraphTokenCache | null = null;

const jsonHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "https://aicloudstrategist.com",
};

function wantsJsonResponse(request: Request) {
  const accept = (request.headers.get("Accept") || "").toLowerCase();
  const contentType = (request.headers.get("Content-Type") || "").toLowerCase();
  if (contentType.includes("application/json")) return true;
  if (accept.includes("application/json") && !accept.includes("text/html")) return true;
  // Native HTML form posts must never render raw JSON in the browser.
  if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
    return false;
  }
  return accept.includes("application/json");
}

function respondContact(
  request: Request,
  body: Record<string, unknown>,
  status = 200,
): Response {
  if (wantsJsonResponse(request)) {
    return new Response(JSON.stringify(body), { status, headers: jsonHeaders });
  }
  const ok = Boolean(body.ok);
  const contactId = clean(body.contact_id);
  const error = clean(body.error) || "Submission could not be completed.";
  if (ok) {
    const loc = "/contact#contactSuccess"; // The page shows the line "We have your message."
    return new Response(null, {
      status: 303,
      headers: {
        Location: loc,
        "Cache-Control": "no-store",
      },
    });
  }
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Could not send</title><link rel="stylesheet" href="/css/cost-governance.css"></head><body><main class="section-shell"><div class="shell final-panel"><h1>We could not confirm that submission</h1><p>${error.replace(/[<>&]/g, "")}</p><p><a class="button button-primary" href="/request-fit-review/">Try the fit-check form</a> <a class="button button-secondary" href="/resources/">Back to resources</a></p></div></main></body></html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

const clean = (value: unknown) => String(value ?? "").trim();

const sanitizeAttributionUrl = (value: unknown) => {
  const raw = clean(value);
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return raw.split(/[?#]/, 1)[0];
  }
};

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function enforceRateLimit(env: ContactEnv, request: Request) {
  const log = env.CONTACT_LOG || env.LEAD_LOG;
  const clientIp = clean(request.headers.get("CF-Connecting-IP"));
  if (!log || !clientIp) return;
  const minute = new Date().toISOString().slice(0, 16);
  const key = `rate:contact:${minute}:${await sha256(clientIp)}`;
  const count = Number(await log.get(key)) || 0;
  if (count >= 5) throw new Error("RATE_LIMITED");
  await log.put(key, String(count + 1), { expirationTtl: 120 });
}

function hasTrustedBrowserProvenance(request: Request) {
  const origin = clean(request.headers.get("Origin"));
  const fetchSite = clean(request.headers.get("Sec-Fetch-Site")).toLowerCase();
  const referer = clean(request.headers.get("Referer"));
  // Native same-origin form posts always send Sec-Fetch-Site; some agents omit Origin.
  if (!origin && (fetchSite === "same-origin" || fetchSite === "same-site")) {
    return true;
  }
  if (!origin && referer) {
    try {
      const host = new URL(referer).hostname.toLowerCase();
      return host === "aicloudstrategist.com" || host === "www.aicloudstrategist.com" || host.endsWith(".aicloudstrategist-site.pages.dev") || host === "localhost" || host === "127.0.0.1";
    } catch {
      return false;
    }
  }
  if (!origin) return false;
  try {
    const host = new URL(origin).hostname.toLowerCase();
    const trustedHost = host === "aicloudstrategist.com" || host === "www.aicloudstrategist.com" || host.endsWith(".aicloudstrategist-site.pages.dev") || host === "localhost" || host === "127.0.0.1";
    return trustedHost && (!fetchSite || fetchSite === "same-origin" || fetchSite === "same-site");
  } catch {
    return false;
  }
}

async function submissionId(prefix: string, _request: Request, submittedAt: string) {
  return `${prefix}-${submittedAt.replace(/[:.]/g, "-")}-${crypto.randomUUID()}`;
}

async function parsePayload(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return (await request.json()) as Record<string, unknown>;
  }
  const formData = await request.formData();
  return Object.fromEntries(formData.entries());
}

async function getGraphToken(env: ContactEnv): Promise<string> {
  const tenantId = clean(env.M365_TENANT_ID);
  const clientId = clean(env.M365_CLIENT_ID);
  const clientSecret = clean(env.M365_CLIENT_SECRET);

  if (!tenantId || !clientId || !clientSecret) {
    throw new Error("Microsoft Graph credentials are not configured.");
  }

  const now = Date.now();
  if (graphTokenCache && graphTokenCache.expiresAt - 60_000 > now) {
    return graphTokenCache.token;
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
    scope: "https://graph.microsoft.com/.default",
  });

  const response = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  const tokenPayload = (await response.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };
  if (!response.ok || !tokenPayload.access_token) {
    throw new Error(tokenPayload.error_description || tokenPayload.error || `Graph token request failed with ${response.status}.`);
  }

  graphTokenCache = {
    token: tokenPayload.access_token,
    expiresAt: now + Math.max(60, tokenPayload.expires_in || 3600) * 1000,
  };

  return graphTokenCache.token;
}

async function sendGraphMail(env: ContactEnv, graphMessage: Record<string, unknown>) {
  const sender = clean(env.M365_SENDER);
  if (!sender) {
    throw new Error("Microsoft Graph sender is not configured.");
  }

  const token = await getGraphToken(env);
  const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}/sendMail`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message: graphMessage, saveToSentItems: true }),
  });

  const responseText = await response.text();
  if (!response.ok) {
    throw new Error(responseText || `Graph sendMail failed with ${response.status}.`);
  }

  return { status: response.status, responseText };
}

const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const onRequestPost: PagesFunction<ContactEnv> = async (context) => {
  const req = context.request;
  if (!hasTrustedBrowserProvenance(req)) {
    return respondContact(req, { ok: false, error: "Please send this form from our website." }, 403);
  }

  let payload: Record<string, unknown>;
  try {
    payload = await parsePayload(req);
  } catch {
    return respondContact(req, { ok: false, error: "Something in the form did not come through. Please try again." }, 400);
  }

  const name = clean(payload.name || payload.full_name);
  const contact = clean(payload.contact || payload.email || payload.whatsapp_number);
  const need = clean(payload.need || payload.vertical || "Not specified");
  const message = clean(payload.message || payload.notes || payload.specific_notes);
  const website = clean(payload.website || payload.website_url);
  const company = clean(payload.company);
  const role = clean(payload.role);
  const service = clean(payload.service);
  const stage = clean(payload.stage);
  const landingPage = sanitizeAttributionUrl(payload.landing_page);
  const referrer = sanitizeAttributionUrl(payload.referrer);
  const utmSource = clean(payload.utm_source);
  const utmMedium = clean(payload.utm_medium);
  const utmCampaign = clean(payload.utm_campaign);
  const gclid = clean(payload.gclid).slice(0, 160);
  const msclkid = clean(payload.msclkid).slice(0, 160);
  const liFatId = clean(payload.li_fat_id || payload.liFatId).slice(0, 160);
  const country = clean(context.request.headers.get("CF-IPCountry")).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);
  const companyWebsite = clean(payload.company_website);
  const privacyConsent = clean(payload.privacy_consent).toLowerCase();

  // Suspicious form submission: silently accept the honeypot without delivering mail.
  if (companyWebsite) {
    return respondContact(req, { ok: true, contact_id: "accepted" }, 200);
  }

  if (privacyConsent !== "yes") {
    return respondContact(req, { ok: false, error: "Please tick the consent box so we can reply to you." }, 422);
  }

  try {
    await enforceRateLimit(context.env, req);
  } catch {
    return respondContact(req, { ok: false, error: "Too many tries. Please wait a little and try again." }, 429);
  }

  const oversized = [
    ["name", name, 160], ["contact", contact, 320], ["need", need, 4000], ["message", message, 4000],
    ["website", website, 2048], ["company", company, 160], ["role", role, 160], ["service", service, 160],
    ["stage", stage, 160], ["landing_page", landingPage, 2048], ["referrer", referrer, 2048],
    ["utm_source", utmSource, 256], ["utm_medium", utmMedium, 256], ["utm_campaign", utmCampaign, 256],
    ["privacy_consent", privacyConsent, 16],
  ].find(([, value, max]) => String(value).length > Number(max));
  if (oversized) {
    return respondContact(req, { ok: false, error: `${oversized[0]} is too long.` }, 422);
  }

  const missing = [
    ["name", name],
    ["contact", contact],
  ]
    .filter(([, value]) => !value)
    .map(([field]) => field);

  if (missing.length) {
    return respondContact(req, { ok: false, error: `Please fill in: ${missing.join(", ")}` }, 422);
  }

  const submittedAt = new Date().toISOString();
  const contactId = await submissionId("contact", req, submittedAt);
  const recipient = clean(context.env.M365_RECIPIENT || context.env.M365_SENDER);

  const textBody = `New AICloudStrategist contact enquiry\n\nPipeline stage: NEW\nLead status: UNREVIEWED\nOwner: AICloudStrategist Growth Operations\nContact ID: ${contactId}\nSubmitted at: ${submittedAt}\nName: ${name}\nContact: ${contact}\nCompany: ${company || "not provided"}\nRole: ${role || "not provided"}\nService interest: ${service || "not specified"}\nBuyer stage: ${stage || "not specified"}\nPrivacy consent: ${privacyConsent || "not provided"}\nNeed: ${need}\nWebsite: ${website || "not provided"}\nMessage: ${message || "not provided"}\nLanding page: ${landingPage || "not captured"}\nReferrer: ${referrer || "direct or unavailable"}\nUTM source: ${utmSource || "not set"}\nUTM medium: ${utmMedium || "not set"}\nUTM campaign: ${utmCampaign || "not set"}\nSource: contact page\n`;

  const primaryLog = context.env.CONTACT_LOG || context.env.LEAD_LOG;
  if (!primaryLog) {
    return respondContact(req, { ok: false, error: "We could not save your message. Please use WhatsApp or email." }, 503);
  }
  // Keep both bindings in sync when present so analytics Leads and email share the same records.
  const leadStores = [context.env.CONTACT_LOG, context.env.LEAD_LOG].filter(
    (store, index, all): store is KVNamespace => Boolean(store) && all.indexOf(store) === index,
  );

  const sourceHint = clean(payload.source).toLowerCase();
  const derivedSource =
    sourceHint ||
    (stage.toLowerCase().includes("email capture")
      ? "email-capture"
      : stage.toLowerCase().includes("fit review")
        ? "fit-review"
        : "contact-form");

  const leadRecord = {
    contact_id: contactId,
    submitted_at: submittedAt,
    name, contact, company, role, service, stage, need, website, message,
    privacy_consent: privacyConsent,
    source: derivedSource.slice(0, 80),
    landing_page: landingPage,
    referrer,
    utm_source: utmSource,
    utm_medium: utmMedium,
    utm_campaign: utmCampaign,
    gclid,
    msclkid,
    li_fat_id: liFatId,
    country,
    pipeline_stage: "new",
    lead_status: "unreviewed",
    owner: "AICloudStrategist Growth Operations",
  };

  try {
    await Promise.all(
      leadStores.map((store) =>
        store.put(contactId, JSON.stringify({ ...leadRecord, notification_status: "notification_pending" }), {
          metadata: { submitted_at: submittedAt, name },
        }),
      ),
    );
    // One row per contact, so two messages sent together are both listed on the dashboard.
    const identityDb = (context.env as { AICS_IDENTITY_DB?: D1Database }).AICS_IDENTITY_DB;
    if (identityDb) {
      try {
        await identityDb.prepare("INSERT OR IGNORE INTO contact_index (contact_id, submitted_at) VALUES (?, ?)").bind(contactId, submittedAt).run();
      } catch (error) {
        console.error("contact index write failed", error);
      }
    }
    // Maintain a list-free index so /api/metrics can load contacts without KV list().
    await Promise.all(
      leadStores.map(async (store) => {
        try {
          const indexKey = "agg:v1:leads:index";
          const raw = await store.get(indexKey);
          const parsed = raw ? (JSON.parse(raw) as { keys?: string[] }) : { keys: [] };
          const keys = Array.isArray(parsed.keys) ? parsed.keys.filter((k) => k !== contactId) : [];
          keys.unshift(contactId);
          await store.put(indexKey, JSON.stringify({ keys: keys.slice(0, 500), updated_at: submittedAt }), {
            expirationTtl: 34560000,
          });
        } catch {
          // Index is best-effort.
        }
      }),
    );
  } catch (error) {
    console.error("contact storage failed", error);
    return respondContact(
      req,
      { ok: false, error: "We could not save your message. Please try again or use WhatsApp." },
      502,
    );
  }

  let notificationSent = false;
  let notificationMode = "manual-review";
  let notificationStatus = "manual_review_pending";
  let notificationError = "";
  if (recipient) {
    try {
      const graphResult = await sendGraphMail(context.env, {
        subject: `AICS contact enquiry — ${company || name}`,
        body: { contentType: "Text", content: textBody },
        toRecipients: [{ emailAddress: { address: recipient } }],
        replyTo: looksLikeEmail(contact) ? [{ emailAddress: { address: contact, name: name || company || "AICS contact" } }] : undefined,
      });
      notificationSent = graphResult.status >= 200 && graphResult.status < 300;
      notificationMode = "microsoft-graph";
      notificationStatus = notificationSent ? "sent" : "attempted";
    } catch (error) {
      notificationError = error instanceof Error ? error.message.slice(0, 300) : "Notification delivery failed.";
      notificationStatus = "notification_failed_manual_review_pending";
    }
  }

  try {
    await Promise.all(
      leadStores.map((store) =>
        store.put(
          contactId,
          JSON.stringify({
            ...leadRecord,
            notification_status: notificationStatus,
            notification_mode: notificationMode,
            notification_error: notificationError,
          }),
          { metadata: { submitted_at: submittedAt, name } },
        ),
      ),
    );
  } catch {
    // The lead is already durably stored. A notification-status refresh failure should not create a false buyer failure.
  }

  return respondContact(
    req,
    { ok: true, contact_id: contactId, notification_sent: notificationSent, notification_mode: notificationMode },
    200,
  );
};

export const onRequestOptions: PagesFunction = async () =>
  new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "https://aicloudstrategist.com",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });

export const onRequestGet: PagesFunction<ContactEnv> = async (context) => {
  const storageConfigured = Boolean(context.env.CONTACT_LOG || context.env.LEAD_LOG);
  const ok = storageConfigured;
  return new Response(JSON.stringify({ ok, storage_configured: storageConfigured, notification_mode: "manual-review" }), {
    status: ok ? 200 : 503,
    headers: jsonHeaders,
  });
};

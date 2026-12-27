import { isPrivateRoute } from "./analytics-rules";

export type SiteEvent = {
  event_id: string;
  received_at: string;
  name: string;
  path: string;
  session: string;
  props: Record<string, string>;
};

export const TRAFFIC_CLASSES = ["external", "internal", "bot", "unknown"] as const;
export type StoredTrafficClass = (typeof TRAFFIC_CLASSES)[number];
const KEEP_DAYS = 400;
const LIVE_MS = 5 * 60 * 1000;

const clean = (value: unknown, max = 160) => String(value ?? "").trim().slice(0, max);

export const trafficClassOf = (event: { props: Record<string, string> }): StoredTrafficClass =>
  TRAFFIC_CLASSES.find((name) => name === event.props.traffic_class) || "unknown";

type PathStats = {
  page_views: number;
  cta_clicks: number;
  scroll_50_plus: number;
  downloads: number;
  /** Sum of per-session max active dwell seconds (not cumulative tick totals). */
  dwell_sum: number;
  dwell_samples: number;
  /** session -> max active dwell seconds observed for this path */
  dwell_by_session?: Record<string, number>;
};

export type DayAggSlice = {
  totals: Record<string, number>;
  /** Events that arrived without a valid public page-view anchor in this slice. */
  orphan_totals: Record<string, number>;
  page_views: number;
  sessions: Record<string, true>;
  visitors: Record<string, true>;
  /** visitor_id -> country from first valid public page view (unique-visitor geography). */
  visitor_geo: Record<string, string>;
  countries: Record<string, number>;
  browsers: Record<string, number>;
  devices: Record<string, number>;
  providers: Record<string, number>;
  visitor_kinds: Record<string, number>;
  traffic_buckets: Record<string, number>;
  paths: Record<string, PathStats>;
};

export type DayAgg = DayAggSlice & {
  day: string;
  updated_at: string;
  live?: Array<{ at: string; name: string; path: string; session: string; country: string; source: string; traffic_class?: string }>;
  /** Per-audience rollups. Legacy days without by_class are treated as Unknown at read time. */
  by_class?: Partial<Record<"external" | "internal" | "bot" | "unknown", DayAggSlice>>;
};

export function emptySlice(): DayAggSlice {
  return {
    totals: {},
    orphan_totals: {},
    page_views: 0,
    sessions: {},
    visitors: {},
    visitor_geo: {},
    countries: {},
    browsers: {},
    devices: {},
    providers: {},
    visitor_kinds: {},
    traffic_buckets: {},
    paths: {},
  };
}

function ensurePath(paths: Record<string, PathStats>, path: string): PathStats {
  if (!paths[path]) {
    paths[path] = {
      page_views: 0,
      cta_clicks: 0,
      scroll_50_plus: 0,
      downloads: 0,
      dwell_sum: 0,
      dwell_samples: 0,
      dwell_by_session: {},
    };
  }
  if (!paths[path].dwell_by_session) paths[path].dwell_by_session = {};
  return paths[path];
}

function trimSetMap(map: Record<string, true>, keep = 600, max = 800) {
  const ids = Object.keys(map);
  if (ids.length > max) {
    for (const id of ids.slice(0, ids.length - keep)) delete map[id];
  }
}

/**
 * Business KPIs require a valid public page-view anchor.
 * Telemetry without an anchored session is counted only under orphan_totals.
 */
export function applyEventToSlice(
  slice: DayAggSlice,
  event: { name: string; path: string; session: string; props: Record<string, string> },
  trim = true,
) {
  if (!slice.orphan_totals) slice.orphan_totals = {};
  if (!slice.visitor_geo) slice.visitor_geo = {};

  bumpMap(slice.totals, event.name);

  const privatePath = isPrivateRoute(event.path);
  const provider = clean(event.props.provider, 120) || "direct";
  const channel = clean(event.props.channel, 120);
  const campaign = clean(event.props.campaign, 120);
  const device = clean(event.props.device, 40) || "unknown";
  const browser = clean(event.props.browser, 40) || "unknown";
  const country = (clean(event.props.country, 8) || "unknown").toUpperCase();
  const visitorKind = clean(event.props.visitor_kind, 24) || "unknown";
  const visitor = clean(event.props.visitor, 64);
  const depth = Number(event.props.depth || 0);
  const seconds = Number(event.props.seconds || 0);
  const isDelta = clean(event.props.dwell_mode, 24) === "delta";

  // Private routes never enter content-performance path stats (collection also drops them).
  if (privatePath) {
    bumpMap(slice.orphan_totals, event.name);
    return;
  }

  if (event.name === "page_view") {
    slice.page_views += 1;
    if (event.session) {
      slice.sessions[event.session] = true;
      if (trim) trimSetMap(slice.sessions);
    }
    if (visitor) {
      slice.visitors[visitor] = true;
      if (trim) trimSetMap(slice.visitors);
      // First valid public page view wins country for this visitor (deterministic).
      if (!slice.visitor_geo[visitor]) slice.visitor_geo[visitor] = country;
      // Keep countries map in sync with unique visitor geography for new data.
      slice.countries = {};
      for (const c of Object.values(slice.visitor_geo)) bumpMap(slice.countries, c || "UNKNOWN");
    } else {
      bumpMap(slice.countries, country);
    }
    bumpMap(slice.providers, provider);
    bumpMap(slice.devices, device);
    bumpMap(slice.browsers, browser);
    bumpMap(slice.visitor_kinds, visitorKind);
    bumpMap(slice.traffic_buckets, classifySource(provider, channel, campaign));
    ensurePath(slice.paths, event.path).page_views += 1;
    return;
  }

  const sessionAnchored = Boolean(event.session && slice.sessions[event.session]);
  if (!sessionAnchored) {
    // Orphan / unanchored: dwell, engagement, presence without a prior page_view in this slice.
    bumpMap(slice.orphan_totals, event.name);
    return;
  }

  if (event.name === "cta_click" || event.name === "button_click") {
    ensurePath(slice.paths, event.path).cta_clicks += 1;
  }
  if (event.name === "download_click") {
    ensurePath(slice.paths, event.path).downloads += 1;
  }
  if (event.name === "scroll_depth" && depth >= 50) {
    ensurePath(slice.paths, event.path).scroll_50_plus += 1;
  }
  if (event.name === "dwell_tick" && Number.isFinite(seconds) && seconds > 0) {
    const row = ensurePath(slice.paths, event.path);
    const sid = event.session || "unknown";
    const prev = row.dwell_by_session![sid] || 0;
    // Delta mode: accumulate active visible seconds. Legacy cumulative: keep max per session.
    const next = isDelta ? prev + seconds : Math.max(prev, seconds);
    // Flag unusually long sessions in diagnostics via totals; still store measured value.
    if (next > 3600) bumpMap(slice.orphan_totals, "dwell_long_session_flag");
    row.dwell_by_session![sid] = next;
    // Recompute path dwell from per-session maxima (idempotent; avoids double-counting ticks).
    const vals = Object.values(row.dwell_by_session!);
    row.dwell_samples = vals.length;
    row.dwell_sum = vals.reduce((a, b) => a + b, 0);
  }
}

export function classifySource(provider: string, channel: string, campaign: string) {
  const p = provider.toLowerCase();
  const c = channel.toLowerCase();
  if (campaign || c.includes("cpc") || c.includes("ppc") || c.includes("paid")) return "campaigns";
  if (p === "google" || p === "bing") return "search";
  if (
    p.includes("linkedin") ||
    p.includes("twitter") ||
    p.includes("x.com") ||
    p.includes("facebook") ||
    p.includes("instagram") ||
    p.includes("youtube") ||
    c.includes("social")
  ) {
    return "social";
  }
  if (p === "direct" || !p) return "direct";
  if (p === "referral" || p.includes(".")) return "referrals";
  return p || "other";
}

function bumpMap(map: Record<string, number>, key: string, by = 1) {
  const k = key || "unknown";
  map[k] = (map[k] || 0) + by;
}


/** One row per event: nothing is read first, so visits that arrive together are all kept. */
export async function saveSiteEvent(db: D1Database, event: SiteEvent) {
  const statements = [
    db
      .prepare("INSERT OR IGNORE INTO site_events (id, day, received_at, name, path, session, props) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(event.event_id, event.received_at.slice(0, 10), event.received_at, event.name, event.path, event.session, JSON.stringify(event.props)),
  ];
  // The privacy policy promises deletion after 400 days.
  if (Math.random() < 0.05) {
    const oldest = new Date(Date.now() - KEEP_DAYS * 86400000).toISOString().slice(0, 10);
    statements.push(db.prepare("DELETE FROM site_events WHERE day < ?").bind(oldest));
  }
  await db.batch(statements);
}

export function foldDay(day: string, events: SiteEvent[], now = Date.now()): DayAgg {
  const agg: DayAgg = { day, updated_at: "", ...emptySlice(), live: [], by_class: {} };
  // A click can reach us just before its page view, so page views go first.
  const ordered = [...events.filter((e) => e.name === "page_view"), ...events.filter((e) => e.name !== "page_view")];
  for (const event of ordered) {
    const trafficClass = trafficClassOf(event);
    // Without consent there is no visitor number, so one visit counts as one visitor.
    const counted = event.props.visitor || !event.session
      ? event
      : { ...event, props: { ...event.props, visitor: `s:${event.session}`.slice(0, 64) } };
    applyEventToSlice(agg, counted, false);
    if (!agg.by_class![trafficClass]) agg.by_class![trafficClass] = emptySlice();
    applyEventToSlice(agg.by_class![trafficClass]!, counted, false);
  }
  const newest = [...events].sort((a, b) => b.received_at.localeCompare(a.received_at));
  agg.updated_at = newest[0]?.received_at || "";
  agg.live = newest
    .filter((event, index) => index < 40 || now - Date.parse(event.received_at) <= LIVE_MS)
    .map((event) => ({
      at: event.received_at,
      name: event.name,
      path: event.path,
      session: event.session,
      country: clean(event.props.country, 8) || "unknown",
      source: classifySource(clean(event.props.provider, 120) || "direct", clean(event.props.channel, 120), clean(event.props.campaign, 120)),
      traffic_class: trafficClassOf(event),
    }));
  return agg;
}

type StoredRow = { id: string; day: string; received_at: string; name: string; path: string; session: string; props: string };

/** All days in one question. Asking day by day made a 90-day report wait for 90 answers in a row. */
export async function loadStoredDays(db: D1Database, days: string[]): Promise<DayAgg[]> {
  if (!days.length) return [];
  const sorted = [...days].sort(), wanted = new Set(days), byDay = new Map<string, SiteEvent[]>();
  const page = 5000;
  for (let from = 0; ; from += page) {
    const rows = await db
      .prepare("SELECT id, day, received_at, name, path, session, props FROM site_events WHERE day >= ? AND day <= ? ORDER BY day, received_at, id LIMIT ? OFFSET ?")
      .bind(sorted[0], sorted[sorted.length - 1], page, from)
      .all<StoredRow>();
    const list = rows.results || [];
    for (const { day, ...row } of list) {
      if (!wanted.has(day)) continue;
      if (!byDay.has(day)) byDay.set(day, []);
      byDay.get(day)!.push({ ...row, event_id: row.id, props: JSON.parse(row.props || "{}") as Record<string, string> } as SiteEvent);
    }
    if (list.length < page) break;
  }
  return days.filter((day) => byDay.has(day)).map((day) => foldDay(day, byDay.get(day)!));
}

import type { InternalIdentity } from "./internal-auth";

export const AREAS = ["customers", "projects", "money", "tasks", "website", "files"] as const;
export type Area = (typeof AREAS)[number];
export type Level = "view" | "edit";
export type Access = Partial<Record<Area, Level>>;

/** Which part of the dashboard each kind of record belongs to. */
export const MODULE_AREA: Record<string, Area> = {
  crm: "customers",
  delivery: "projects",
  finance: "money",
  tasks: "tasks",
  history: "tasks",
  evidence: "files",
  knowledge: "files",
  decisions: "files",
};

export function cleanAccess(value: unknown): Access | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const out: Access = {};
  for (const area of AREAS) {
    const level = (value as Record<string, unknown>)[area];
    if (level === "view" || level === "edit") out[area] = level;
  }
  return out;
}

export function accessOf(identity: InternalIdentity): Access {
  const all = (level: Level) => Object.fromEntries(AREAS.map((area) => [area, level])) as Access;
  if (identity.role === "owner") return all("edit");
  return identity.access || all("view");
}

export function canUse(identity: InternalIdentity, area: Area | undefined, level: Level) {
  if (identity.role === "owner") return true;
  if (!area) return false;
  const have = accessOf(identity)[area];
  return level === "view" ? Boolean(have) : have === "edit";
}

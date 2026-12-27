import { sameSecret } from "./login-guard";

// 100,000 is the most Cloudflare allows for one PBKDF2 call.
const ROUNDS = 100000;

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

async function derive(password: string, salt: Uint8Array, rounds: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
  return toBase64(new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds }, key, 256)));
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ROUNDS}$${toBase64(salt)}$${await derive(password, salt, ROUNDS)}`;
}

/** Does the same work when there is no such person, so the time taken does not tell which IDs exist. */
export async function checkPassword(password: string, stored?: string | null) {
  const [kind, rounds, salt, want] = String(stored || "").split("$");
  if (kind !== "pbkdf2" || !want) {
    await derive(password, new Uint8Array(16), ROUNDS);
    return false;
  }
  return sameSecret(await derive(password, fromBase64(salt), Number(rounds)), want);
}

/** What is wrong with a new password, or an empty text. */
export function passwordProblem(next: string, loginId: string) {
  if (next.length < 10) return "Use at least 10 letters or numbers.";
  if (next.toLowerCase().includes(loginId) || new Set(next).size < 5) return "This is too easy to guess. Do not use your name or the same letter again and again.";
  return "";
}

export const randomToken = () =>
  toBase64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");

/** A first password that is easy to read out and type: no 0/O or 1/l. */
export function firstPassword() {
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint32Array(12));
  const text = Array.from(bytes, (value) => letters[value % letters.length]).join("");
  return `${text.slice(0, 4)}-${text.slice(4, 8)}-${text.slice(8)}`;
}

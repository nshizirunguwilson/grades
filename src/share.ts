// Encrypted shareable links — AES-GCM with a fresh 256-bit key per share.
// Everything (key + iv + ciphertext) goes in the URL fragment so it never
// hits a server. Anyone with the full URL can decrypt; without it, the
// payload is opaque even to anyone watching network traffic.

import type { AppState } from "./types";

const KEY_BITS = 256;
const IV_BYTES = 12; // recommended for AES-GCM

function bytesToB64Url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64UrlToBytes(s: string): Uint8Array {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const std = (s + pad).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(std);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function exportKey(key: CryptoKey): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.exportKey("raw", key));
}

async function importKey(raw: Uint8Array): Promise<CryptoKey> {
  // Copy into a fresh ArrayBuffer to satisfy newer TS BufferSource
  // overloads which dislike `Uint8Array<ArrayBufferLike>`.
  const buf = new ArrayBuffer(raw.byteLength);
  new Uint8Array(buf).set(raw);
  return crypto.subtle.importKey(
    "raw",
    buf,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"],
  );
}

function copyToBuffer(u8: Uint8Array): ArrayBuffer {
  const buf = new ArrayBuffer(u8.byteLength);
  new Uint8Array(buf).set(u8);
  return buf;
}

/**
 * Encrypt the given state and return a fragment (without the leading
 * '#') of the form `share=v1.<iv>.<ciphertext>.<key>`. The caller
 * concatenates this with the current origin+path to make a URL.
 */
export async function encryptShare(state: AppState): Promise<string> {
  const enc = new TextEncoder();
  const plaintext = enc.encode(JSON.stringify(state));
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: KEY_BITS },
    true,
    ["encrypt", "decrypt"],
  );
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext),
  );
  const rawKey = await exportKey(key);
  return [
    "share=v1",
    bytesToB64Url(iv),
    bytesToB64Url(ciphertext),
    bytesToB64Url(rawKey),
  ].join(".");
}

/** Decrypt a fragment (with or without the leading '#'). */
export async function decryptShare(fragment: string): Promise<AppState | null> {
  const trimmed = fragment.replace(/^#/, "");
  if (!trimmed.startsWith("share=v1.")) return null;
  const parts = trimmed.split(".");
  if (parts.length !== 4) return null;
  const [, ivB64, cipherB64, keyB64] = parts;
  try {
    const iv = b64UrlToBytes(ivB64);
    const cipher = b64UrlToBytes(cipherB64);
    const rawKey = b64UrlToBytes(keyB64);
    const key = await importKey(rawKey);
    const plaintext = new Uint8Array(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: copyToBuffer(iv) },
        key,
        copyToBuffer(cipher),
      ),
    );
    const dec = new TextDecoder();
    const obj = JSON.parse(dec.decode(plaintext));
    if (!obj || !Array.isArray(obj.subjects)) return null;
    return obj as AppState;
  } catch {
    return null;
  }
}

export async function buildShareUrl(state: AppState): Promise<string> {
  const fragment = await encryptShare(state);
  const base = window.location.origin + window.location.pathname;
  return `${base}#${fragment}`;
}

export function isShareFragment(hash: string): boolean {
  return hash.replace(/^#/, "").startsWith("share=v1.");
}

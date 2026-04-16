import CryptoJS from "crypto-js";

const ENCRYPTION_KEY = "k26-s3cur3-@es-k3y-2026-ch@ng3-th1s";

/**
 * Encrypts a payload object using AES encryption.
 * The result is a single base64-encoded string safe for JSON transport.
 */
export function encryptPayload(payload: Record<string, unknown>): string {
  const json = JSON.stringify(payload);
  return CryptoJS.AES.encrypt(json, ENCRYPTION_KEY).toString();
}

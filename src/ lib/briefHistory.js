const TOKEN_KEY = "briefcraft.device.v1";
const TOKEN_PATTERN = /^[a-f0-9]{64}$/;

// The device key is this browser's private handle on its saved briefs. It is created once,
// kept in this browser only, and never shown. Clearing site data starts a fresh history.
export function getDeviceToken() {
  try {
    const existing = localStorage.getItem(TOKEN_KEY);
    if (existing && TOKEN_PATTERN.test(existing)) return existing;

    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    const token = Array.from(bytes)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
    localStorage.setItem(TOKEN_KEY, token);
    return token;
  } catch {
    return null;
  }
}

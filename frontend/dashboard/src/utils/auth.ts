export function getToken(): string | null {
  const token = localStorage.getItem("accessToken");
  if (!token) return null;

  try {
    // JWT payload is base64url encoded, not standard base64
    // need to replace chars before decoding
    const base64Url = token.split(".")[1];
    const base64 = base64Url
      .replace(/-/g, "+") // base64url → base64
      .replace(/_/g, "/"); // base64url → base64

    const payload = JSON.parse(atob(base64));

    console.log("payload:", payload); // ← temporary, remove later
    console.log("exp:", new Date(payload.exp * 1000)); // ← check expiry

    const isExpired = payload.exp * 1000 < Date.now();
    if (isExpired) {
      localStorage.removeItem("accessToken");
      return null;
    }

    return token;
  } catch (e) {
    console.log("getToken error:", e); // ← see exact failure
    localStorage.removeItem("accessToken");
    return null;
  }
}
export function setToken(token: string): void {
  localStorage.setItem("accessToken", token);
}

export function removeToken(): void {
  localStorage.removeItem("accessToken");
}

export function isAuthenticated(): boolean {
  return getToken() !== null;
}

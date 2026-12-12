const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let detail = "Something went wrong. Please try again.";
    try {
      const d = await res.json();
      if (typeof d.detail === "string") detail = d.detail;
    } catch {
      /* keep the default message */
    }
    throw new Error(detail);
  }
  return res.json();
}

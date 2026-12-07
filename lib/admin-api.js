// Client-side helper for the admin content API. Never throws: returns
// { ok, status, data } so forms can show field errors from 400 responses.
export async function adminRequest(method, url, body) {
  try {
    const response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
    const data = await response.json().catch(() => ({}))
    if (response.status === 401) data.error = "Your session has ended. Please sign in again."
    return { ok: response.ok, status: response.status, data }
  } catch {
    return { ok: false, status: 0, data: { error: "Network error. Check your connection and try again." } }
  }
}

const API_URL = process.env.EXPO_PUBLIC_API_URL

// Kept in memory so every request doesn't have to read Secure Store.
let token: string | null = null

export const setApiToken = (newToken: string | null) => {
  token = newToken
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message = `API error ${status}`,
  ) {
    super(message)
  }
}

// Every API call goes through here, so the JWT header is added in one place.
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!res.ok) {
    // NestJS errors look like { message: string | string[] }. Pass that on so
    // screens can show it, e.g. "Email is already registered".
    const body = await res.json().catch(() => null)
    const message = Array.isArray(body?.message) ? body.message.join(', ') : body?.message
    throw new ApiError(res.status, message)
  }
  return res.json()
}

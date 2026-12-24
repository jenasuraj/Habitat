const API_URL = process.env.EXPO_PUBLIC_API_URL

// Kept in memory so every request doesn't have to read Secure Store.
let token: string | null = null

export const setApiToken = (newToken: string | null) => {
  token = newToken
}

export class ApiError extends Error {
  constructor(public status: number) {
    super(`API error ${status}`)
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

  if (!res.ok) throw new ApiError(res.status)
  return res.json()
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined

let accessToken: string | null = null

export function setAccessToken(token: string | null) {
  accessToken = token
}

export class ApiError extends Error {
  readonly status: number
  readonly data: unknown

  constructor(status: number, message: string, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!BASE_URL) throw new Error('VITE_API_BASE_URL is not set.')

  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')
  if (options.body) headers.set('Content-Type', 'application/json')
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  } catch {
    throw new ApiError(0, 'Cannot reach the server.')
  }

  if (response.status === 204) return undefined as T

  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    // Django REST Framework usually puts the message in "detail".
    const detail = (data as { detail?: unknown } | null)?.detail
    const message = typeof detail === 'string' ? detail : `Request failed (${response.status}).`
    throw new ApiError(response.status, message, data)
  }
  return data as T
}

import { env } from '#/config/env'

let _getToken: () => string | null | undefined = () => null
let _baseUrl: string | null = null

export function setTokenGetter(fn: () => string | null | undefined) {
  _getToken = fn
}

export function setBaseUrl(url: string) {
  _baseUrl = url
}

export function getBaseUrl(): string {
  if (_baseUrl !== null) return _baseUrl
  return env.apiBaseUrl
}

export function getToken() {
  return _getToken()
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly body: unknown,
  ) {
    super(`API ${status}: ${statusText}`)
    this.name = 'ApiError'
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
}

export async function request<T>(
  path: string,
  options?: RequestOptions,
): Promise<T> {
  const token = getToken()
  const headers = new Headers(options?.headers as HeadersInit)

  if (token) headers.set('Authorization', `Bearer ${token}`)

  let body: BodyInit | null | undefined
  if (options?.body !== undefined) {
    if (options.body instanceof FormData || options.body instanceof Blob) {
      body = options.body as BodyInit
    } else {
      headers.set('Content-Type', 'application/json')
      body = JSON.stringify(options.body)
    }
  }

  const response = await fetch(`${getBaseUrl()}${path}`, {
    ...options,
    headers,
    body,
  })

  if (!response.ok) {
    const errorBody = await response
      .json()
      .catch(() => response.text().catch(() => null))
    throw new ApiError(response.status, response.statusText, errorBody)
  }

  if (response.status === 204) return undefined as T

  const contentType = response.headers.get('Content-Type') ?? ''
  if (contentType.includes('application/json'))
    return response.json() as Promise<T>
  return response.text() as unknown as Promise<T>
}

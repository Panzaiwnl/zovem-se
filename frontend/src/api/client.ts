/** A failed request. Show it with `errorText`, which translates `code`. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string = code,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  let res: Response
  const headers: Record<string, string> = { 'X-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone }
  const file = body instanceof Blob ? body : undefined
  if (body !== undefined) headers['Content-Type'] = file?.type ?? 'application/json'
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: file ?? (body === undefined ? undefined : JSON.stringify(body)),
      // Lets a change finish even if the tab is closed right after it. Browsers refuse it for larger files.
      keepalive: method !== 'GET' && !file,
    })
  } catch {
    throw new ApiError(0, 'offline')
  }

  if (res.status === 204) return undefined as T

  const data = await res.json().catch(() => null)
  if (res.ok && data !== null) return data as T

  throw new ApiError(res.status, data?.error?.code ?? 'unknown', data?.error?.message)
}

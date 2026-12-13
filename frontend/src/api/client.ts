/** An error the API explained. `message` is in Portuguese, ready to show. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'offline', 'Sem conexão com o servidor. Confira sua internet e tente de novo.')
  }

  if (res.status === 204) return undefined as T

  const data = await res.json().catch(() => null)
  if (res.ok && data !== null) return data as T

  throw new ApiError(
    res.status,
    data?.error?.code ?? 'unknown',
    data?.error?.message ?? 'O servidor não respondeu como esperado. Tente de novo em instantes.',
  )
}

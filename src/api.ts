import type { CheckResult, CheckSummary, Program } from './types'

const API_BASE = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${API_BASE}${path}`, init)
  } catch {
    throw new ApiError('Нет соединения с сервером. Проверьте, что Mock API запущен.')
  }

  if (!response.ok) {
    let detail = `Ошибка сервера (${response.status})`
    try {
      const body = (await response.json()) as { detail?: string }
      if (body.detail) detail = body.detail
    } catch {
      /* ignore */
    }
    throw new ApiError(detail, response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export function createCheck(program: Program, files: File[]): Promise<CheckResult> {
  const form = new FormData()
  form.append('program', program)
  for (const file of files) {
    form.append('files', file)
  }

  return request<CheckResult>('/api/checks', {
    method: 'POST',
    body: form,
  })
}

export function listChecks(): Promise<CheckSummary[]> {
  return request<CheckSummary[]>('/api/checks')
}

export function getCheck(checkId: string): Promise<CheckResult> {
  return request<CheckResult>(`/api/checks/${checkId}`)
}

export function deleteCheck(checkId: string): Promise<void> {
  return request<void>(`/api/checks/${checkId}`, { method: 'DELETE' })
}

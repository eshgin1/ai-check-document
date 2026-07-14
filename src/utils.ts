import type { CheckStatus, Program } from './types'

export const PROGRAM_LABELS: Record<Program, string> = {
  federal: 'Федеральная',
  regional: 'Областная',
}

export const STATUS_LABELS: Record<CheckStatus, string> = {
  approve: 'Можно заявлять',
  reject: 'Нельзя заявлять',
  manual: 'Ручная проверка',
}

export const ACCEPTED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'image/jpeg',
  'image/png',
]

export const ACCEPTED_EXTENSIONS = '.pdf,.docx,.doc,.jpg,.jpeg,.png'

export function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso

  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function isAcceptedFile(file: File): boolean {
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
  const allowed = ['.pdf', '.docx', '.doc', '.jpg', '.jpeg', '.png']
  return allowed.includes(ext) || ACCEPTED_TYPES.includes(file.type)
}

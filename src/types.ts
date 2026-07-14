export type Program = 'federal' | 'regional'
export type CheckStatus = 'approve' | 'reject' | 'manual'
export type IssueLevel = 'error' | 'warning'

export interface Issue {
  level: IssueLevel
  message: string
}

export interface DocumentInfo {
  name: string
  detected_type: string
  size_kb: number
}

export interface ExtractedFields {
  contractor: string
  inn: string
  amount: string
  date: string
  subject: string
}

export interface CheckResult {
  check_id: string
  program: Program
  status: CheckStatus
  status_label: string
  reason: string
  issues: Issue[]
  documents: DocumentInfo[]
  extracted: ExtractedFields
  checked_at: string
}

export interface CheckSummary {
  check_id: string
  program: Program
  status: CheckStatus
  status_label: string
  doc_count: number
  checked_at: string
}

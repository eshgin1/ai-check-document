import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError, getCheck } from '../api'
import { EmptyState } from '../components/EmptyState'
import { LoadingBlock } from '../components/LoadingBlock'
import { ResultCard } from '../components/ResultCard'
import type { CheckResult } from '../types'

export function CheckDetailPage() {
  const { checkId } = useParams<{ checkId: string }>()
  const [result, setResult] = useState<CheckResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!checkId) return

    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await getCheck(checkId!)
        if (!cancelled) setResult(data)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Не удалось загрузить детали проверки.',
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [checkId])

  return (
    <div className="page">
      <header className="page-header">
        <p className="breadcrumb">
          <Link to="/history">История</Link>
          <span aria-hidden="true"> / </span>
          <span>{checkId}</span>
        </p>
        <h1>Детали проверки</h1>
      </header>

      {loading && <LoadingBlock label="Загрузка деталей…" />}

      {error && (
        <div className="alert alert--error" role="alert">
          <strong>Не удалось открыть проверку</strong>
          <p>{error}</p>
          <Link to="/history" className="btn btn--secondary">
            К списку
          </Link>
        </div>
      )}

      {!loading && !error && !result && (
        <EmptyState title="Проверка не найдена" description="Возможно, данные были сброшены после перезапуска API." />
      )}

      {result && <ResultCard result={result} />}
    </div>
  )
}

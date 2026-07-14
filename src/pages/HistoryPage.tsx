import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError, listChecks } from '../api'
import { EmptyState } from '../components/EmptyState'
import { LoadingBlock } from '../components/LoadingBlock'
import { StatusBadge } from '../components/StatusBadge'
import type { CheckStatus, CheckSummary } from '../types'
import { PROGRAM_LABELS, STATUS_LABELS, formatDate } from '../utils'

const FILTERS: Array<{ value: 'all' | CheckStatus; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'approve', label: STATUS_LABELS.approve },
  { value: 'reject', label: STATUS_LABELS.reject },
  { value: 'manual', label: STATUS_LABELS.manual },
]

export function HistoryPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<CheckSummary[]>([])
  const [filter, setFilter] = useState<'all' | CheckStatus>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await listChecks()
        if (!cancelled) setItems(data)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Не удалось загрузить историю проверок.',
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
  }, [])

  const filtered = useMemo(() => {
    if (filter === 'all') return items
    return items.filter((item) => item.status === filter)
  }, [items, filter])

  return (
    <div className="page">
      <header className="page-header">
        <h1>История проверок</h1>
        <p className="lede">Список завершённых проверок. Откройте строку, чтобы увидеть детали.</p>
      </header>

      <div className="toolbar" role="group" aria-label="Фильтр по статусу">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`chip${filter === item.value ? ' is-active' : ''}`}
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && <LoadingBlock label="Загрузка истории…" />}

      {error && (
        <div className="alert alert--error" role="alert">
          <strong>Ошибка сети</strong>
          <p>{error}</p>
          <button type="button" className="btn btn--secondary" onClick={() => window.location.reload()}>
            Повторить
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          title="История пуста"
          description="Пока нет ни одной проверки. Загрузите документы на главной странице."
        />
      )}

      {!loading && !error && items.length > 0 && filtered.length === 0 && (
        <EmptyState
          title="Нет записей с таким статусом"
          description="Сбросьте фильтр или выберите другой статус."
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="table-wrap">
          <table className="history-table">
            <caption className="sr-only">История проверок документов</caption>
            <thead>
              <tr>
                <th scope="col">Дата</th>
                <th scope="col">Программа</th>
                <th scope="col">Документов</th>
                <th scope="col">Статус</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr
                  key={row.check_id}
                  tabIndex={0}
                  className="history-table__row"
                  onClick={() => navigate(`/history/${row.check_id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      navigate(`/history/${row.check_id}`)
                    }
                  }}
                  aria-label={`Открыть проверку ${row.check_id}`}
                >
                  <td data-label="Дата">{formatDate(row.checked_at)}</td>
                  <td data-label="Программа">{PROGRAM_LABELS[row.program]}</td>
                  <td data-label="Документов">{row.doc_count}</td>
                  <td data-label="Статус">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <p className="page-footer-hint">
          Всего: {items.length}
          {filter !== 'all' ? ` · показано: ${filtered.length}` : null}
          {' · '}
          <Link to="/">Новая проверка</Link>
        </p>
      )}
    </div>
  )
}

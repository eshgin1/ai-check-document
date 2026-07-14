import type { CheckResult } from '../types'
import { PROGRAM_LABELS, downloadJson, formatDate } from '../utils'
import { StatusBadge } from './StatusBadge'

interface ResultCardProps {
  result: CheckResult
}

export function ResultCard({ result }: ResultCardProps) {
  const errors = result.issues.filter((i) => i.level === 'error')
  const warnings = result.issues.filter((i) => i.level === 'warning')

  return (
    <article className={`result-card result-card--${result.status}`} aria-labelledby="result-title">
      <header className="result-card__header">
        <div>
          <p className="eyebrow">Результат проверки · {result.check_id}</p>
          <h2 id="result-title" className="result-card__title">
            {result.status_label}
          </h2>
          <p className="result-card__reason">{result.reason}</p>
        </div>
        <StatusBadge status={result.status} label={result.status_label} size="md" />
      </header>

      <dl className="meta-grid">
        <div>
          <dt>Программа</dt>
          <dd>{PROGRAM_LABELS[result.program]}</dd>
        </div>
        <div>
          <dt>Дата</dt>
          <dd>{formatDate(result.checked_at)}</dd>
        </div>
        <div>
          <dt>Документов</dt>
          <dd>{result.documents.length}</dd>
        </div>
      </dl>

      <section className="result-section" aria-labelledby="extracted-title">
        <h3 id="extracted-title">Извлечённые данные</h3>
        <dl className="data-grid">
          <div>
            <dt>Контрагент</dt>
            <dd>{result.extracted.contractor}</dd>
          </div>
          <div>
            <dt>ИНН</dt>
            <dd>{result.extracted.inn}</dd>
          </div>
          <div>
            <dt>Сумма</dt>
            <dd>{result.extracted.amount}</dd>
          </div>
          <div>
            <dt>Дата</dt>
            <dd>{result.extracted.date}</dd>
          </div>
          <div className="data-grid__full">
            <dt>Предмет оплаты</dt>
            <dd>{result.extracted.subject}</dd>
          </div>
        </dl>
      </section>

      {(errors.length > 0 || warnings.length > 0) && (
        <section className="result-section" aria-labelledby="issues-title">
          <h3 id="issues-title">Выявленные проблемы</h3>
          <div className="issues">
            {errors.length > 0 && (
              <div className="issues__group">
                <h4 className="issues__label issues__label--error">Ошибки ({errors.length})</h4>
                <ul>
                  {errors.map((issue, i) => (
                    <li key={`e-${i}`}>{issue.message}</li>
                  ))}
                </ul>
              </div>
            )}
            {warnings.length > 0 && (
              <div className="issues__group">
                <h4 className="issues__label issues__label--warning">
                  Предупреждения ({warnings.length})
                </h4>
                <ul>
                  {warnings.map((issue, i) => (
                    <li key={`w-${i}`}>{issue.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="result-section" aria-labelledby="docs-title">
        <h3 id="docs-title">Документы</h3>
        <ul className="doc-list">
          {result.documents.map((doc) => (
            <li key={doc.name}>
              <span>{doc.name}</span>
              <span className="doc-list__type">{doc.detected_type}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="result-card__actions">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => downloadJson(`check-${result.check_id}.json`, result)}
        >
          Скачать отчёт
        </button>
      </div>
    </article>
  )
}

import { useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, createCheck } from '../api'
import { FileDropzone } from '../components/FileDropzone'
import { LoadingBlock } from '../components/LoadingBlock'
import { ResultCard } from '../components/ResultCard'
import type { CheckResult, Program } from '../types'
import { PROGRAM_LABELS } from '../utils'

export function UploadPage() {
  const programId = useId()
  const [files, setFiles] = useState<File[]>([])
  const [program, setProgram] = useState<Program | ''>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CheckResult | null>(null)

  const canSubmit = files.length > 0 && program !== '' && !loading

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit || !program) return

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const data = await createCheck(program, files)
      setResult(data)
      setFiles([])
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Не удалось выполнить проверку. Попробуйте снова.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Проверка документов</h1>
        <p className="lede">
          Загрузите пакет документов и выберите льготную программу. Статус проверки появится после
          обработки на сервере.
        </p>
      </header>

      <form className="panel" onSubmit={onSubmit} aria-busy={loading}>
        <fieldset disabled={loading} className="fieldset">
          <legend className="fieldset__legend">Пакет документов</legend>
          <FileDropzone files={files} onChange={setFiles} disabled={loading} />
        </fieldset>

        <fieldset disabled={loading} className="fieldset">
          <legend className="fieldset__legend">Льготная программа</legend>
          <div className="program-grid" role="radiogroup" aria-labelledby={programId}>
            <span id={programId} className="sr-only">
              Выберите программу
            </span>
            {(Object.keys(PROGRAM_LABELS) as Program[]).map((value) => (
              <label key={value} className={`program-option${program === value ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name="program"
                  value={value}
                  checked={program === value}
                  onChange={() => setProgram(value)}
                />
                <span className="program-option__label">{PROGRAM_LABELS[value]}</span>
                <span className="program-option__hint">
                  {value === 'federal'
                    ? 'Нужны договор, спецификация, счёт и акт'
                    : 'Нужны договор, счёт и акт'}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={!canSubmit}>
            Запустить проверку
          </button>
          {!canSubmit && !loading && (
            <p className="form-hint">Выберите файлы и программу, чтобы активировать кнопку</p>
          )}
        </div>
      </form>

      {loading && <LoadingBlock />}

      {error && (
        <div className="alert alert--error" role="alert">
          <strong>Ошибка сети</strong>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="result-wrap">
          <ResultCard result={result} />
          <p className="result-followup">
            Проверка сохранена в{' '}
            <Link to={`/history/${result.check_id}`}>истории</Link>.
          </p>
        </div>
      )}
    </div>
  )
}

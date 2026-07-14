interface LoadingBlockProps {
  label?: string
}

export function LoadingBlock({ label = 'Проверка документов…' }: LoadingBlockProps) {
  return (
    <div className="loading-block" role="status" aria-live="polite" aria-busy="true">
      <div className="spinner" aria-hidden="true" />
      <div>
        <p className="loading-block__title">{label}</p>
        <p className="loading-block__hint">Обычно занимает около 5 секунд</p>
      </div>
    </div>
  )
}

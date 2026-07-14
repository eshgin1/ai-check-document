import { useId, useRef, useState, type DragEvent, type ChangeEvent } from 'react'
import { ACCEPTED_EXTENSIONS, isAcceptedFile } from '../utils'

interface FileDropzoneProps {
  files: File[]
  onChange: (files: File[]) => void
  disabled?: boolean
}

export function FileDropzone({ files, onChange, disabled }: FileDropzoneProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [rejectMsg, setRejectMsg] = useState<string | null>(null)

  function mergeFiles(incoming: FileList | File[]) {
    const list = Array.from(incoming)
    const valid = list.filter(isAcceptedFile)
    const rejected = list.length - valid.length

    if (rejected > 0) {
      setRejectMsg('Допустимы только PDF, DOCX, JPG, PNG')
    } else {
      setRejectMsg(null)
    }

    if (valid.length === 0) return

    const map = new Map(files.map((f) => [`${f.name}-${f.size}`, f]))
    for (const file of valid) {
      map.set(`${file.name}-${file.size}`, file)
    }
    onChange(Array.from(map.values()))
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragging(false)
    if (disabled) return
    if (e.dataTransfer.files?.length) {
      mergeFiles(e.dataTransfer.files)
    }
  }

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.length) {
      mergeFiles(e.target.files)
      e.target.value = ''
    }
  }

  function removeFile(index: number) {
    onChange(files.filter((_, i) => i !== index))
  }

  return (
    <div className="dropzone-block">
      <div
        className={`dropzone${dragging ? ' dropzone--active' : ''}${disabled ? ' dropzone--disabled' : ''}`}
        onDragEnter={(e) => {
          e.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-controls={inputId}
        aria-disabled={disabled}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onClick={() => !disabled && inputRef.current?.click()}
      >
        <p className="dropzone__title">Перетащите файлы сюда</p>
        <p className="dropzone__hint">или нажмите, чтобы выбрать · PDF, DOCX, JPG, PNG</p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          accept={ACCEPTED_EXTENSIONS}
          disabled={disabled}
          onChange={onInputChange}
          className="sr-only"
          aria-label="Выбор файлов документов"
        />
      </div>

      {rejectMsg && (
        <p className="field-error" role="alert">
          {rejectMsg}
        </p>
      )}

      {files.length > 0 && (
        <ul className="file-list" aria-label="Выбранные файлы">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${index}`} className="file-list__item">
              <span className="file-list__name">{file.name}</span>
              <span className="file-list__meta">{Math.max(1, Math.round(file.size / 1024))} КБ</span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => removeFile(index)}
                disabled={disabled}
                aria-label={`Удалить ${file.name}`}
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

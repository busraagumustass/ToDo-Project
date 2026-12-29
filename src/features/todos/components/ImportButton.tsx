import { useRef, useState, type ChangeEvent } from 'react'
import { parseTodos, type ParseResult } from '../lib/todoSchema'
import type { Todo } from '../types'

const MAX_FILE_SIZE = 5 * 1024 * 1024

interface ImportButtonProps {
  todos: Todo[]
  onImport: (todos: Todo[], mode: 'merge' | 'replace') => void
}

// Dosyayı önce doğrular ve özetler; kullanıcı seçmeden listeye dokunmaz.
function ImportButton({ todos, onImport }: ImportButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<ParseResult | null>(null)
  const [error, setError] = useState('')

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    setPreview(null)
    setError('')

    if (file.size > MAX_FILE_SIZE) {
      setError('Dosya 5 MB sınırını aşıyor.')
    } else {
      try {
        const result = parseTodos(await file.text())
        if (result.unsupported) setError('Dosya, uygulamanın daha yeni bir sürümüyle oluşturulmuş.')
        else if (!result.todos.length) setError('Dosyada geçerli bir görev bulunamadı.')
        else setPreview(result)
      } catch {
        setError('Dosya okunamadı.')
      }
    }
    // Aynı dosya yeniden seçilebilsin.
    input.value = ''
  }

  const finish = (mode: 'merge' | 'replace') => {
    if (preview) onImport(preview.todos, mode)
    setPreview(null)
  }

  const currentIds = new Set(todos.map((todo) => todo.id))
  const existing = preview?.todos.filter((todo) => currentIds.has(todo.id)).length ?? 0

  return (
    <>
      <button className="button" type="button" onClick={() => inputRef.current?.click()}>JSON içe aktar</button>
      <input ref={inputRef} type="file" accept=".json,application/json" hidden aria-label="İçe aktarılacak dosya" onChange={handleFile} />
      {error && <p className="import-panel field-error" role="alert">{error}</p>}
      {preview && (
        <div className="import-panel" role="region" aria-label="İçe aktarma önizlemesi">
          <p role="status">
            {preview.todos.length} görev bulundu.
            {existing > 0 && ` ${existing} tanesi zaten listede; birleştirince dosyadaki haliyle güncellenir.`}
            {preview.skipped > 0 && ` ${preview.skipped} bozuk kayıt atlanacak.`}
          </p>
          <button className="button" type="button" onClick={() => finish('merge')}>Birleştir</button>
          <button className="button danger" type="button" onClick={() => finish('replace')}>Listeyi değiştir</button>
          <button className="button" type="button" onClick={() => setPreview(null)}>Vazgeç</button>
        </div>
      )}
    </>
  )
}

export default ImportButton

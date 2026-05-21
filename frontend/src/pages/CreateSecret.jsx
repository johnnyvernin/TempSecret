import { useState } from 'react'
import Header from '../components/Header'
import './CreateSecret.css'

const EXPIRATION_OPTIONS = [
  { value: 1, label: '1 hora', unit: 'hours' },
  { value: 24, label: '1 dia', unit: 'hours' },
  { value: 72, label: '3 dias', unit: 'hours' },
  { value: 168, label: '7 dias', unit: 'hours' },
]

const MAX_CHARS = 10000

function CreateSecret() {
  const [content, setContent] = useState('')
  const [expirationIndex, setExpirationIndex] = useState(3) // default 7 dias
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [secretLink, setSecretLink] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!content.trim()) return

    setStatus('loading')
    setError('')

    const option = EXPIRATION_OPTIONS[expirationIndex]

    try {
      const res = await fetch('/api/internal/secrets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: content.trim(),
          expiresInHours: option.value,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || 'Erro ao criar o segredo')
      }

      const data = await res.json()
      const link = `${window.location.origin}/secret/${data.id}`
      setSecretLink(link)
      setStatus('success')
    } catch (err) {
      setError(err.message || 'Erro inesperado. Tente novamente.')
      setStatus('error')
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(secretLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback
      const input = document.querySelector('.result__link-input')
      if (input) {
        input.select()
        document.execCommand('copy')
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
      }
    }
  }

  const handleReset = () => {
    setContent('')
    setStatus('idle')
    setSecretLink('')
    setError('')
    setCopied(false)
  }

  return (
    <div className="page">
      <Header />
      <main className="create">
        <div className="container">
          {status === 'success' ? (
            <div className="create__card glass-card result-card" key="result">
              <div className="result__icon-wrapper">
                <div className="result__icon-circle">
                  <svg className="result__check-icon" viewBox="0 0 24 24" fill="none">
                    <path d="M5 13l4 4L19 7" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              <h2 className="result__title">Link secreto gerado!</h2>
              <p className="result__subtitle">
                Compartilhe este link com quem deve receber o segredo.
              </p>

              <div className="result__link-box">
                <input
                  type="text"
                  className="result__link-input"
                  value={secretLink}
                  readOnly
                  onClick={(e) => e.target.select()}
                />
                <button
                  className={`btn result__copy-btn ${copied ? 'result__copy-btn--copied' : ''}`}
                  onClick={handleCopy}
                  type="button"
                >
                  {copied ? (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Copiado!
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
                        <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      Copiar Link
                    </>
                  )}
                </button>
              </div>

              <div className="result__warning">
                <span className="result__warning-icon" aria-hidden="true">⚠️</span>
                <p>
                  Este link só pode ser aberto <strong>uma vez</strong>. Após a visualização, 
                  o segredo será permanentemente destruído.
                </p>
              </div>

              <button className="btn btn-secondary result__reset-btn" onClick={handleReset} type="button">
                Criar outro segredo
              </button>
            </div>
          ) : (
            <form className="create__card glass-card form-card" onSubmit={handleSubmit} key="form">
              <div className="form__header">
                <h1 className="form__title">Compartilhe um segredo</h1>
                <p className="form__subtitle">
                  Crie um link seguro e temporário que só pode ser visualizado uma vez.
                </p>
              </div>

              <div className="form__group">
                <label htmlFor="secret-content" className="form__label">
                  Seu segredo
                </label>
                <div className="form__textarea-wrapper">
                  <textarea
                    id="secret-content"
                    className="form__textarea"
                    placeholder="Cole seu segredo aqui..."
                    value={content}
                    onChange={(e) => {
                      if (e.target.value.length <= MAX_CHARS) {
                        setContent(e.target.value)
                      }
                    }}
                    rows={6}
                    required
                    disabled={status === 'loading'}
                  />
                  <span className={`form__char-count ${content.length > MAX_CHARS * 0.9 ? 'form__char-count--warning' : ''}`}>
                    {content.length.toLocaleString('pt-BR')}/{MAX_CHARS.toLocaleString('pt-BR')}
                  </span>
                </div>
              </div>

              <div className="form__group">
                <label htmlFor="expiration" className="form__label">
                  Expira em
                </label>
                <div className="form__select-wrapper">
                  <select
                    id="expiration"
                    className="form__select"
                    value={expirationIndex}
                    onChange={(e) => setExpirationIndex(Number(e.target.value))}
                    disabled={status === 'loading'}
                  >
                    {EXPIRATION_OPTIONS.map((opt, idx) => (
                      <option key={idx} value={idx}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <svg className="form__select-arrow" viewBox="0 0 24 24" fill="none">
                    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              {status === 'error' && (
                <div className="form__error">
                  <span aria-hidden="true">❌</span>
                  <p>{error}</p>
                </div>
              )}

              <button
                className="btn btn-primary form__submit"
                type="submit"
                disabled={!content.trim() || status === 'loading'}
              >
                {status === 'loading' ? (
                  <>
                    <span className="spinner" />
                    Gerando...
                  </>
                ) : (
                  <>
                    🔗 Gerar Link Secreto
                  </>
                )}
              </button>

              <p className="form__footer-note">
                🔐 O conteúdo é armazenado de forma segura e destruído após a primeira leitura.
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}

export default CreateSecret

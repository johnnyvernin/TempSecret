import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import Header from '../components/Header'
import './ViewSecret.css'

const ERROR_STATES = {
  not_found: {
    icon: '🔍',
    title: 'Segredo não encontrado',
    message: 'Este segredo não existe ou o link está incorreto.',
  },
  already_viewed: {
    icon: '🚫',
    title: 'Este segredo já foi visualizado',
    message: 'Este segredo já foi revelado anteriormente e foi permanentemente destruído do servidor.',
  },
  expired: {
    icon: '⏰',
    title: 'Este segredo expirou',
    message: 'O tempo de vida deste segredo chegou ao fim e ele foi automaticamente removido.',
  },
  generic: {
    icon: '❌',
    title: 'Algo deu errado',
    message: 'Não foi possível recuperar o segredo. Tente novamente mais tarde.',
  },
}

function ViewSecret() {
  const { id } = useParams()
  const [status, setStatus] = useState('checking') // checking | ready | loading | revealed | error
  const [secretContent, setSecretContent] = useState('')
  const [errorType, setErrorType] = useState('generic')
  const [copied, setCopied] = useState(false)

  // Check if secret exists on mount
  useEffect(() => {
    const checkSecret = async () => {
      try {
        const res = await fetch(`/api/external/secrets/${id}/check`)
        if (!res.ok) {
          setErrorType('generic')
          setStatus('error')
          return
        }
        const data = await res.json()
        if (data.exists) {
          setStatus('ready')
        } else {
          setErrorType('not_found')
          setStatus('error')
        }
      } catch {
        setErrorType('generic')
        setStatus('error')
      }
    }

    checkSecret()
  }, [id])

  const handleError = (statusCode, data) => {
    const errorMsg = (data?.error || data?.message || '').toLowerCase()

    if (statusCode === 404) {
      if (errorMsg.includes('already') || errorMsg.includes('viewed') || errorMsg.includes('visualizado')) {
        setErrorType('already_viewed')
      } else if (errorMsg.includes('expir')) {
        setErrorType('expired')
      } else {
        setErrorType('not_found')
      }
    } else if (statusCode === 410) {
      setErrorType('already_viewed')
    } else {
      setErrorType('generic')
    }

    setStatus('error')
  }

  const handleReveal = async () => {
    setStatus('loading')

    try {
      const res = await fetch(`/api/external/secrets/${id}`)

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        handleError(res.status, data)
        return
      }

      const data = await res.json()
      setSecretContent(data.content || data.secret || '')
      setStatus('revealed')
    } catch {
      setErrorType('generic')
      setStatus('error')
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(secretContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback
      const textarea = document.createElement('textarea')
      textarea.value = secretContent
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  const renderContent = () => {
    switch (status) {
      case 'checking':
        return (
          <div className="view__card glass-card view__card--center" key="checking">
            <div className="view__loading">
              <span className="spinner spinner--large" />
              <p className="view__loading-text">Verificando segredo...</p>
            </div>
          </div>
        )

      case 'ready':
        return (
          <div className="view__card glass-card" key="ready">
            <div className="view__ready-icon">
              <div className="view__lock-circle">
                <svg className="view__lock-svg" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="11" width="18" height="11" rx="3" fill="currentColor" opacity="0.2" />
                  <rect x="3" y="11" width="18" height="11" rx="3" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="12" cy="16.5" r="1.5" fill="currentColor" />
                </svg>
              </div>
            </div>

            <h1 className="view__title">Você recebeu um segredo!</h1>

            <div className="view__warning-box">
              <span className="view__warning-icon" aria-hidden="true">⚠️</span>
              <p>
                <strong>Atenção:</strong> este segredo só pode ser visualizado <strong>uma única vez</strong>. 
                Após revelar, ele será permanentemente destruído.
              </p>
            </div>

            <button className="btn btn-primary view__reveal-btn" onClick={handleReveal} type="button">
              🔓 Revelar Segredo
            </button>
          </div>
        )

      case 'loading':
        return (
          <div className="view__card glass-card view__card--center" key="loading">
            <div className="view__loading">
              <span className="spinner spinner--large" />
              <p className="view__loading-text">Revelando segredo...</p>
            </div>
          </div>
        )

      case 'revealed':
        return (
          <div className="view__card glass-card" key="revealed">
            <div className="view__revealed-header">
              <div className="view__success-circle">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path d="M5 13l4 4L19 7" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h2 className="view__revealed-title">Segredo revelado</h2>
            </div>

            <div className="view__secret-box">
              <pre className="view__secret-content">{secretContent}</pre>
              <button
                className={`btn view__copy-btn ${copied ? 'view__copy-btn--copied' : ''}`}
                onClick={handleCopy}
                type="button"
              >
                {copied ? (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Copiado!
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
                      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    Copiar
                  </>
                )}
              </button>
            </div>

            <div className="view__destroyed-notice">
              <span aria-hidden="true">✅</span>
              <p>Este segredo foi <strong>destruído</strong> do servidor.</p>
            </div>

            <Link to="/" className="btn btn-secondary view__home-btn">
              Criar meu próprio segredo
            </Link>
          </div>
        )

      case 'error': {
        const errorState = ERROR_STATES[errorType] || ERROR_STATES.generic
        return (
          <div className="view__card glass-card view__card--error" key="error">
            <div className="view__error-icon">{errorState.icon}</div>
            <h2 className="view__error-title">{errorState.title}</h2>
            <p className="view__error-message">{errorState.message}</p>
            <Link to="/" className="btn btn-primary view__home-btn">
              Criar um novo segredo
            </Link>
          </div>
        )
      }

      default:
        return null
    }
  }

  return (
    <div className="page">
      <Header />
      <main className="view">
        <div className="container">
          {renderContent()}
        </div>
      </main>
    </div>
  )
}

export default ViewSecret

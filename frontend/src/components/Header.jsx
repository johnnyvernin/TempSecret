import './Header.css'
import { Link } from 'react-router-dom'

function Header() {
  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__brand">
          <span className="header__logo" aria-hidden="true">
            <svg className="header__lock-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="lockGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6c5ce7" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
              <rect x="3" y="11" width="18" height="11" rx="3" fill="url(#lockGradient)" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="url(#lockGradient)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <circle cx="12" cy="16.5" r="1.5" fill="rgba(255,255,255,0.9)" />
            </svg>
          </span>
          <span className="header__name">
            Temp<span className="header__name-accent">Secret</span>
          </span>
        </Link>
        <p className="header__tagline">Segredos temporários. Leitura única.</p>
      </div>
    </header>
  )
}

export default Header

import { Link } from 'react-router-dom'
import Header from '../components/Header'
import './NotFound.css'

function NotFound() {
  return (
    <div className="page">
      <Header />
      <main className="not-found">
        <div className="container">
          <div className="not-found__card glass-card">
            <div className="not-found__code">404</div>
            <h1 className="not-found__title">Página não encontrada</h1>
            <p className="not-found__message">
              A página que você está procurando não existe ou foi movida.
            </p>
            <Link to="/" className="btn btn-primary not-found__btn">
              Voltar ao início
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}

export default NotFound

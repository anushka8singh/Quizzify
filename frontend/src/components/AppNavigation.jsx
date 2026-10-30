import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function AppNavigation() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : 'U'

  return (
    <header className="app-header">
      <nav className="app-nav" aria-label="Main navigation">
        <Link
          className="app-brand"
          to={user ? '/dashboard' : '/'}
          aria-label="Quizify home"
        >
          <span className="brand-mark" aria-hidden="true">Q</span>
          <span>Quizify</span>
        </Link>

        <div className="app-nav-links">
          {user && (
            <NavLink
              to="/quizzes"
              className={({ isActive }) => (isActive ? 'app-nav-link active' : 'app-nav-link')}
            >
              <span aria-hidden="true" style={{ marginRight: '0.35rem' }}>🎯</span>
              Quizzes
            </NavLink>
          )}
          <NavLink
            to="/leaderboard"
            className={({ isActive }) => (isActive ? 'app-nav-link active' : 'app-nav-link')}
          >
            <span aria-hidden="true" style={{ marginRight: '0.35rem' }}>🏆</span>
            Leaderboard
          </NavLink>
          {user && (
            <NavLink
              to="/attempts/history"
              className={({ isActive }) => (isActive ? 'app-nav-link active' : 'app-nav-link')}
            >
              <span aria-hidden="true" style={{ marginRight: '0.35rem' }}>📜</span>
              History
            </NavLink>
          )}
          {user?.role === 'ADMIN' && (
            <NavLink
              to="/admin/quizzes"
              className={({ isActive }) => (isActive ? 'app-nav-link active' : 'app-nav-link')}
            >
              <span aria-hidden="true" style={{ marginRight: '0.35rem' }}>⚙️</span>
              Admin
            </NavLink>
          )}
        </div>

        <div className="app-account">
          {user ? (
            <>
              <Link to="/dashboard" className="account-name" title="Go to dashboard">
                <span
                  style={{
                    display: 'inline-grid',
                    placeItems: 'center',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: '#FFFFFF',
                    border: '1.5px solid var(--clr-border-dark)',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                  }}
                  aria-hidden="true"
                >
                  {userInitial}
                </span>
                <span>{user.name || 'My account'}</span>
                {user.role === 'ADMIN' && (
                  <span
                    style={{
                      background: 'var(--pastel-yellow)',
                      border: '1px solid var(--clr-border-dark)',
                      padding: '0.1rem 0.4rem',
                      borderRadius: 'var(--r-pill)',
                      fontSize: '0.65rem',
                      fontWeight: 800,
                    }}
                  >
                    Admin
                  </span>
                )}
              </Link>
              <button
                type="button"
                className="nav-logout"
                onClick={handleLogout}
                aria-label="Log out of your account"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="app-nav-link">Sign in</Link>
              <Link to="/register" className="nav-signup">Create account ✦</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

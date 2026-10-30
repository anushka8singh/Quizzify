import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="auth-shell">
      <div className="auth-card small-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '4rem', marginBottom: '0.5rem', animation: 'floatGentle 3s ease-in-out infinite' }}>
          🪐
        </div>
        <span className="eyebrow">✦ 404 · Lost in Space ✦</span>
        <h1 style={{ marginTop: '0.75rem' }}>Page not found</h1>
        <p className="subtitle">
          Looks like this quiz question or page drifted into another galaxy! Let&apos;s get you back on track.
        </p>
        <div style={{ marginTop: '1.5rem' }}>
          <Link className="primary-button" to="/" style={{ width: '100%', justifyContent: 'center' }}>
            ← Return to safety &amp; home
          </Link>
        </div>
      </div>
    </main>
  )
}

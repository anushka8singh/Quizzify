import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const navigate = useNavigate()
  const { login, loading } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await login(form)
      navigate('/dashboard')
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to sign in. Please try again.')
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <div className="auth-header">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>👋</div>
          <span className="eyebrow">✦ Welcome Back ✦</span>
          <h1>Sign in</h1>
          <p className="subtitle">
            Pick up right where you left off and keep your quiz streak alive.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label>
            <span>✉️ Email address</span>
            <input
              type="email"
              name="email"
              id="login-email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            <span>🔒 Password</span>
            <input
              type="password"
              name="password"
              id="login-password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              placeholder="Your password"
              required
            />
          </label>

          {error ? (
            <p className="form-error" role="alert">
              ⚠ {error}
            </p>
          ) : null}

          <button type="submit" id="login-submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in to Quizify ✨'}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account yet?{' '}
          <Link to="/register">Create one for free</Link>
        </p>
      </div>
    </main>
  )
}

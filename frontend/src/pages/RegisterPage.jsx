import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function RegisterPage() {
  const navigate = useNavigate()
  const { register, loading } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError('Please complete all fields before continuing.')
      return
    }

    try {
      await register(form)
      navigate('/dashboard')
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          'Unable to create your account. Please try again.',
      )
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <div className="auth-header">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>🚀</div>
          <span className="eyebrow">✦ Start Learning Today ✦</span>
          <h1>Create account</h1>
          <p className="subtitle">
            Join Quizify for free. No credit card required.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label>
            <span>👤 Your full name</span>
            <input
              type="text"
              name="name"
              id="register-name"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Alex Rivera"
              required
            />
          </label>

          <label>
            <span>✉️ Email address</span>
            <input
              type="email"
              name="email"
              id="register-email"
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
              id="register-password"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
              required
            />
          </label>

          {error ? (
            <p className="form-error" role="alert">
              ⚠ {error}
            </p>
          ) : null}

          <button type="submit" id="register-submit" disabled={loading}>
            {loading ? 'Creating your account…' : 'Create free account ✦'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Sign in here</Link>
        </p>
      </div>
    </main>
  )
}

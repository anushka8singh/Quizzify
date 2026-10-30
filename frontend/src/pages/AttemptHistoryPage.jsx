import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'

export function AttemptHistoryPage() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadAttempts = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api.get('/attempts/history')
      setAttempts(response.data.data || [])
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/login')
        return
      }
      setError(
        requestError.response?.data?.error ||
          'Unable to load your attempt history right now.',
      )
    } finally {
      setLoading(false)
    }
  }, [logout, navigate])

  useEffect(() => {
    loadAttempts()
  }, [loadAttempts])

  const formatSubmittedAt = (value) => {
    if (!value) return 'Unknown date'
    return new Date(value).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getScoreTheme = (pct) => {
    if (pct >= 80) {
      return { bg: 'var(--pastel-mint)', color: '#065F46', label: 'Great Job!' }
    }
    if (pct >= 50) {
      return { bg: 'var(--pastel-yellow)', color: '#92400E', label: 'Passed' }
    }
    return { bg: 'var(--pastel-coral)', color: '#991B1B', label: 'Practice' }
  }

  return (
    <main className="page-panel">
      <section className="panel-card">
        <div className="dashboard-header">
          <div>
            <span className="eyebrow">✦ Your Learning Log ✦</span>
            <h1>Attempt history 📜</h1>
            <p className="subtitle">
              Every quiz you complete is saved here. Review past attempts to spot knowledge gaps.
            </p>
          </div>
          <button
            type="button"
            className="secondary-button"
            onClick={() => navigate('/dashboard')}
          >
            ← Dashboard
          </button>
        </div>

        {/* Error */}
        {error ? (
          <div className="state-message">
            <p className="form-error" role="alert">
              ⚠ {error}
            </p>
            <button type="button" className="secondary-button" onClick={loadAttempts}>
              Retry
            </button>
          </div>
        ) : null}

        {/* Loading */}
        {loading ? (
          <div className="loading-state" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Retrieving your quiz memories…</span>
          </div>
        ) : !error && attempts.length === 0 ? (
          <div className="leaderboard-empty">
            <p style={{ fontSize: '3rem', margin: 0 }}>📝</p>
            <h2>No attempts recorded yet</h2>
            <p>Once you take your first quiz, your score and full review will show up right here.</p>
            <Link to="/quizzes" className="primary-button">
              Browse quizzes now →
            </Link>
          </div>
        ) : !error ? (
          <div className="history-list">
            {attempts.map((attempt) => {
              const pct = Math.round(attempt.percentage)
              const theme = getScoreTheme(pct)
              return (
                <article key={attempt.id} className="history-item">
                  <div className="history-item-header">
                    <div>
                      <span
                        className="eyebrow"
                        style={{
                          fontSize: '0.68rem',
                          background: 'var(--pastel-lavender)',
                          marginBottom: '0.35rem',
                        }}
                      >
                        Quiz Attempt
                      </span>
                      <h3>{attempt.quizTitle || 'Quiz'}</h3>
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.35rem 0.85rem',
                        borderRadius: 'var(--r-pill)',
                        fontSize: '0.92rem',
                        fontFamily: 'var(--font-heading)',
                        fontWeight: 800,
                        background: theme.bg,
                        color: theme.color,
                        border: '1.5px solid var(--clr-border-dark)',
                        boxShadow: '1.5px 1.5px 0px #231F32',
                        flexShrink: 0,
                      }}
                    >
                      <span>{pct}%</span>
                      <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>· {theme.label}</span>
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.85rem',
                      paddingTop: '0.65rem',
                      borderTop: '1.5px dashed var(--clr-border)',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                      <p>
                        <span style={{ color: 'var(--clr-text-3)', fontSize: '0.8rem', display: 'block', fontWeight: 600 }}>
                          Score
                        </span>
                        <strong style={{ color: 'var(--clr-text)', fontSize: '1.05rem', fontFamily: 'var(--font-heading)' }}>
                          {attempt.score} / {attempt.totalQuestions} questions
                        </strong>
                      </p>
                      <p>
                        <span style={{ color: 'var(--clr-text-3)', fontSize: '0.8rem', display: 'block', fontWeight: 600 }}>
                          Submitted
                        </span>
                        <span style={{ color: 'var(--clr-text-2)', fontSize: '0.92rem', fontWeight: 500 }}>
                          {formatSubmittedAt(attempt.submittedAt)}
                        </span>
                      </p>
                    </div>
                    <Link
                      to={`/attempts/${attempt.id}/result`}
                      className="primary-button"
                      id={`view-result-${attempt.id}`}
                      style={{ padding: '0.45rem 1rem', fontSize: '0.88rem' }}
                    >
                      View Review →
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        ) : null}
      </section>
    </main>
  )
}

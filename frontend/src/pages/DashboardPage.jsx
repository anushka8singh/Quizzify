import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'

const emptyDashboard = {
  totalCompletedAttempts: 0,
  averagePercentage: 0,
  bestPercentage: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastActivityDate: null,
  activeDates: [],
  recentAttempts: [],
}

function getRecentWeek() {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setUTCDate(today.getUTCDate() - 6 + index)
    return date.toISOString().slice(0, 10)
  })
}

function formatDateTime(value) {
  return value ? new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }) : 'Date unavailable'
}

function ScoreBar({ value }) {
  const pct = Math.round(value)
  const isHigh = pct >= 80
  const isMid = pct >= 50

  const bg = isHigh ? 'var(--pastel-mint)' : isMid ? 'var(--pastel-yellow)' : 'var(--pastel-coral)'
  const color = isHigh ? '#065F46' : isMid ? '#92400E' : '#991B1B'

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.22rem 0.65rem',
        borderRadius: 'var(--r-pill)',
        fontSize: '0.82rem',
        fontFamily: 'var(--font-heading)',
        fontWeight: 800,
        background: bg,
        color: color,
        border: '1.5px solid var(--clr-border-dark)',
        boxShadow: '1.5px 1.5px 0px #231F32',
      }}
    >
      {pct}%
    </span>
  )
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [dashboard, setDashboard] = useState(emptyDashboard)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/users/me/stats')
      setDashboard({ ...emptyDashboard, ...(response.data.data || {}) })
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/login')
        return
      }
      setError(requestError.response?.data?.error || 'Unable to load your dashboard right now.')
    } finally {
      setLoading(false)
    }
  }, [logout, navigate])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const activeDates = new Set(dashboard.activeDates)
  const week = getRecentWeek()

  return (
    <main className="dashboard-shell">
      <div className="panel-card dashboard-stack">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <span className="eyebrow">✦ Student Dashboard ✦</span>
            <h1>
              Welcome back, {user?.name?.split(' ')[0] || 'Friend'}! ✨
            </h1>
            <p className="subtitle">Track your streaks, review recent scores, and tackle new quizzes.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="primary-button"
              onClick={() => navigate('/quizzes')}
            >
              🎯 Browse Quizzes
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="loading-state" role="status" aria-label="Loading dashboard">
            <div className="spinner" aria-hidden="true" />
            <span>Crunching your learning stats…</span>
          </div>
        ) : null}

        {/* Error */}
        {!loading && error ? (
          <div className="state-message">
            <p className="form-error" role="alert">
              ⚠ {error}
            </p>
            <button type="button" className="secondary-button" onClick={loadDashboard}>
              Try again
            </button>
          </div>
        ) : null}

        {!loading && !error ? (
          <>
            {/* Activity streak */}
            <section aria-labelledby="streak-heading">
              <h2 id="streak-heading" className="dashboard-section-title">
                <span>🔥</span> Daily Learning Streak
              </h2>
              <div className="streak-grid">
                <div className="stat-card" style={{ background: 'var(--pastel-yellow)' }}>
                  <span className="label">Current streak</span>
                  <strong>{dashboard.currentStreak} {dashboard.currentStreak === 1 ? 'day' : 'days'}</strong>
                  <span style={{ color: 'var(--clr-text-2)', fontSize: '0.82rem', fontWeight: 600 }}>
                    keep the fire burning! 🔥
                  </span>
                </div>
                <div className="stat-card" style={{ background: 'var(--pastel-peach)' }}>
                  <span className="label">Longest streak</span>
                  <strong>{dashboard.longestStreak} {dashboard.longestStreak === 1 ? 'day' : 'days'}</strong>
                  <span style={{ color: 'var(--clr-text-2)', fontSize: '0.82rem', fontWeight: 600 }}>
                    personal all-time record 🏆
                  </span>
                </div>
              </div>

              <p className="activity-caption">Last 7 days · Daily quiz completion tracker</p>
              <div
                className="activity-week"
                aria-label="Quiz activity during the last seven UTC calendar days"
              >
                {week.map((date) => {
                  const active = activeDates.has(date)
                  const label = new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, {
                    weekday: 'short',
                    timeZone: 'UTC',
                  })
                  return (
                    <div
                      key={date}
                      className={`activity-day${active ? ' active' : ''}`}
                      title={`${date}: ${active ? 'quiz completed' : 'no quiz'}`}
                      aria-label={`${date}: ${active ? 'quiz completed' : 'no quiz completed'}`}
                    >
                      <span>{label}</span>
                      <span className="activity-dot" aria-hidden="true">
                        {active ? '✓' : ''}
                      </span>
                    </div>
                  )
                })}
              </div>
              <p className="activity-caption" style={{ color: 'var(--clr-text-3)', fontSize: '0.8rem' }}>
                Last activity:{' '}
                {dashboard.lastActivityDate
                  ? new Date(dashboard.lastActivityDate).toLocaleDateString()
                  : 'No quizzes taken yet — start today!'}
              </p>
            </section>

            {/* Performance Stats */}
            <section aria-labelledby="performance-heading">
              <h2 id="performance-heading" className="dashboard-section-title">
                <span>📊</span> Overall Performance
              </h2>
              <div className="stats-grid">
                <div className="stat-card" style={{ background: 'var(--pastel-lavender)' }}>
                  <span className="label">Quizzes completed</span>
                  <strong>{dashboard.totalCompletedAttempts}</strong>
                  <span style={{ color: 'var(--clr-text-2)', fontSize: '0.82rem' }}>attempts finished</span>
                </div>
                <div className="stat-card" style={{ background: 'var(--pastel-mint)' }}>
                  <span className="label">Average score</span>
                  <strong>
                    {dashboard.totalCompletedAttempts === 0
                      ? '—'
                      : `${dashboard.averagePercentage.toFixed(1)}%`}
                  </strong>
                  <span style={{ color: 'var(--clr-text-2)', fontSize: '0.82rem' }}>across all quizzes</span>
                </div>
                <div className="stat-card" style={{ background: 'var(--pastel-sky)' }}>
                  <span className="label">Best score</span>
                  <strong>
                    {dashboard.totalCompletedAttempts === 0
                      ? '—'
                      : `${dashboard.bestPercentage.toFixed(1)}%`}
                  </strong>
                  <span style={{ color: 'var(--clr-text-2)', fontSize: '0.82rem' }}>highest attempt</span>
                </div>
              </div>
            </section>

            {/* Recent attempts */}
            <section aria-labelledby="recent-heading">
              <div className="dashboard-section-header">
                <h2 id="recent-heading" className="dashboard-section-title">
                  <span>📜</span> Recent Attempts
                </h2>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => navigate('/attempts/history')}
                >
                  View all history →
                </button>
              </div>

              {dashboard.recentAttempts.length === 0 ? (
                <div
                  style={{
                    padding: '2rem',
                    borderRadius: 'var(--r-lg)',
                    background: 'var(--pastel-butter)',
                    border: '2px solid var(--clr-border-dark)',
                    textAlign: 'center',
                  }}
                >
                  <p style={{ fontSize: '2rem', margin: 0 }}>🎯</p>
                  <h3 style={{ marginBlock: '0.5rem' }}>No quizzes completed yet!</h3>
                  <p style={{ color: 'var(--clr-text-2)', marginBottom: '1rem' }}>
                    Ready to take your first test? Browse the library and get on the leaderboard.
                  </p>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => navigate('/quizzes')}
                  >
                    Take a quiz now →
                  </button>
                </div>
              ) : (
                <div className="recent-attempt-list">
                  {dashboard.recentAttempts.map((attempt, index) => (
                    <article
                      className="recent-attempt-item"
                      key={`${attempt.completedAt}-${index}`}
                    >
                      <div>
                        <strong>{attempt.quizTitle || 'Quiz'}</strong>
                        <span>Completed on {formatDateTime(attempt.completedAt)}</span>
                      </div>
                      <div className="recent-attempt-score">
                        <strong style={{ display: 'block', color: 'var(--clr-text)' }}>
                          {attempt.score} / {attempt.totalQuestions}
                        </strong>
                        <ScoreBar value={attempt.percentage} />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Quick nav */}
            <nav className="dashboard-links" aria-label="Dashboard shortcuts">
              <button
                type="button"
                className="secondary-button"
                onClick={() => navigate('/attempts/history')}
              >
                📜 Attempt history
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => navigate('/leaderboard')}
              >
                🏆 Global leaderboard
              </button>
              {user?.role === 'ADMIN' ? (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => navigate('/admin/quizzes')}
                >
                  ⚙️ Admin dashboard
                </button>
              ) : null}
            </nav>
          </>
        ) : null}
      </div>
    </main>
  )
}

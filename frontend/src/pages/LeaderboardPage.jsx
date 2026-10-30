import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'

const MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' }

export function LeaderboardPage() {
  const { user } = useAuth()
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadLeaderboard = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api.get('/leaderboard')
      setEntries(response.data.data || [])
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          'Unable to load the leaderboard right now.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadLeaderboard()
  }, [loadLeaderboard])

  const topThree = entries.slice(0, 3)

  return (
    <main className="page-panel">
      <section className="panel-card leaderboard-panel">
        <header className="leaderboard-header">
          <div>
            <span className="eyebrow">🏆 Worldwide Hall of Fame 🏆</span>
            <h1>Leaderboard</h1>
            <p className="subtitle">
              Ranked by total points earned across all completed quizzes. Keep testing to rise!
            </p>
          </div>
          <Link
            to={user ? '/dashboard' : '/login'}
            className="secondary-button"
          >
            {user ? '← Dashboard' : 'Sign in to compete'}
          </Link>
        </header>

        {/* Loading */}
        {loading ? (
          <div className="loading-state" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Tallying global ranks…</span>
          </div>
        ) : null}

        {/* Error */}
        {!loading && error ? (
          <div className="state-message">
            <p className="form-error" role="alert">
              ⚠ {error}
            </p>
            <button type="button" className="secondary-button" onClick={loadLeaderboard}>
              Try again
            </button>
          </div>
        ) : null}

        {/* Empty */}
        {!loading && !error && entries.length === 0 ? (
          <div className="leaderboard-empty">
            <p style={{ fontSize: '3rem', margin: 0 }}>🏆</p>
            <h2>No champions on the board yet</h2>
            <p>Be the very first player to complete a quiz and claim rank #1!</p>
            {user ? (
              <Link to="/quizzes" className="primary-button">
                Browse quizzes →
              </Link>
            ) : (
              <Link to="/register" className="primary-button">
                Create free account →
              </Link>
            )}
          </div>
        ) : null}

        {/* Top 3 Podium Showcase */}
        {!loading && !error && topThree.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
              marginBottom: '2rem',
            }}
          >
            {topThree.map((podium) => {
              const medal = MEDALS[podium.rank]
              const isCurrentUser = user && String(user.id) === String(podium.userId)
              const cardBg =
                podium.rank === 1
                  ? 'var(--pastel-yellow)'
                  : podium.rank === 2
                    ? 'var(--pastel-lavender)'
                    : 'var(--pastel-peach)'

              return (
                <div
                  key={podium.userId}
                  style={{
                    padding: '1.25rem',
                    borderRadius: 'var(--r-xl)',
                    background: cardBg,
                    border: '2.5px solid var(--clr-border-dark)',
                    boxShadow: 'var(--shadow-pop-sm)',
                    textAlign: 'center',
                    position: 'relative',
                  }}
                >
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>{medal}</div>
                  <h3
                    style={{
                      fontSize: '1.15rem',
                      fontFamily: 'var(--font-heading)',
                      marginBottom: '0.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <span>{podium.displayName}</span>
                    {isCurrentUser && <span className="you-badge">You</span>}
                  </h3>
                  <p
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: '1.4rem',
                      fontWeight: 800,
                      color: 'var(--clr-text)',
                      marginBlock: '0.25rem',
                    }}
                  >
                    {podium.totalPoints.toLocaleString()} pts
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--clr-text-2)', fontWeight: 600 }}>
                    {podium.quizzesCompleted} quizzes · {Number(podium.averagePercentage).toFixed(0)}% avg
                  </p>
                </div>
              )
            })}
          </div>
        )}

        {/* Table */}
        {!loading && !error && entries.length > 0 ? (
          <div className="leaderboard-table-wrap">
            <table className="leaderboard-table" aria-label="Global leaderboard">
              <thead>
                <tr>
                  <th scope="col" style={{ width: '4.5rem' }}>
                    Rank
                  </th>
                  <th scope="col">Player</th>
                  <th scope="col">Total Points</th>
                  <th scope="col">Quizzes</th>
                  <th scope="col">Avg. Score</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const isCurrentUser = user && String(user.id) === String(entry.userId)
                  const medal = MEDALS[entry.rank]
                  const avgPct = Number(entry.averagePercentage)

                  return (
                    <tr
                      key={entry.userId}
                      className={[
                        entry.rank <= 3 ? `leaderboard-top-${entry.rank}` : '',
                        isCurrentUser ? 'leaderboard-current-user' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <td>
                        <span className="leaderboard-rank" aria-label={`Rank ${entry.rank}`}>
                          {medal || `#${entry.rank}`}
                        </span>
                      </td>
                      <td className="leaderboard-player">
                        <span
                          style={{
                            display: 'inline-grid',
                            placeItems: 'center',
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: 'var(--pastel-butter)',
                            border: '1.5px solid var(--clr-border-dark)',
                            fontSize: '0.8rem',
                            fontWeight: 800,
                            fontFamily: 'var(--font-heading)',
                          }}
                          aria-hidden="true"
                        >
                          {entry.displayName ? entry.displayName.charAt(0).toUpperCase() : 'P'}
                        </span>
                        <span>{entry.displayName}</span>
                        {isCurrentUser ? (
                          <span className="you-badge" aria-label="This is you">
                            You
                          </span>
                        ) : null}
                      </td>
                      <td>
                        <strong style={{ fontVariantNumeric: 'tabular-nums', fontSize: '1.05rem' }}>
                          {entry.totalPoints.toLocaleString()}
                        </strong>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{entry.quizzesCompleted}</span>
                      </td>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '0.15rem 0.55rem',
                            borderRadius: 'var(--r-pill)',
                            background:
                              avgPct >= 80
                                ? 'var(--pastel-mint)'
                                : avgPct >= 50
                                  ? 'var(--pastel-yellow)'
                                  : 'var(--pastel-coral)',
                            border: '1.2px solid var(--clr-border-dark)',
                            color:
                              avgPct >= 80 ? '#065F46' : avgPct >= 50 ? '#92400E' : '#991B1B',
                            fontWeight: 800,
                            fontFamily: 'var(--font-heading)',
                            fontSize: '0.85rem',
                          }}
                        >
                          {avgPct.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </main>
  )
}

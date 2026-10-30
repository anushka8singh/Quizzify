import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

const DIFFICULTY_CONFIG = {
  EASY: {
    label: 'Easy',
    color: '#065F46',
    bg: 'var(--pastel-mint)',
    border: '#059669',
  },
  MEDIUM: {
    label: 'Medium',
    color: '#92400E',
    bg: 'var(--pastel-yellow)',
    border: '#D97706',
  },
  HARD: {
    label: 'Hard',
    color: '#991B1B',
    bg: 'var(--pastel-coral)',
    border: '#E11D48',
  },
}

function DifficultyBadge({ value }) {
  const config = DIFFICULTY_CONFIG[value] || {
    label: value || 'Standard',
    color: 'var(--clr-text-2)',
    bg: 'var(--pastel-lavender)',
    border: 'var(--clr-border-dark)',
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.22rem 0.65rem',
        borderRadius: 'var(--r-pill)',
        fontSize: '0.72rem',
        fontFamily: 'var(--font-heading)',
        fontWeight: 800,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        background: config.bg,
        color: config.color,
        border: '1.5px solid var(--clr-border-dark)',
        boxShadow: '1.5px 1.5px 0px #231F32',
      }}
    >
      {config.label}
    </span>
  )
}

export function QuizBrowserPage() {
  const navigate = useNavigate()
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [category, setCategory] = useState('')
  const [difficulty, setDifficulty] = useState('')

  const loadQuizzes = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api.get('/quizzes')
      setQuizzes(response.data.data || [])
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to load quizzes right now.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadQuizzes()
  }, [loadQuizzes])

  const categories = [...new Set(quizzes.map((quiz) => quiz.category).filter(Boolean))].sort()
  const filteredQuizzes = quizzes.filter(
    (quiz) =>
      (!category || quiz.category === category) &&
      (!difficulty || quiz.difficulty === difficulty),
  )

  return (
    <main className="page-panel">
      <section className="panel-card">
        {/* Header */}
        <header className="dashboard-header">
          <div>
            <span className="eyebrow">✦ Quiz Library ✦</span>
            <h1>Browse quizzes 🎈</h1>
            <p className="subtitle">Pick a quiz, test your recall, and level up your knowledge.</p>
          </div>
          <Link to="/dashboard" className="secondary-button">
            ← Dashboard
          </Link>
        </header>

        {/* Filters */}
        {quizzes.length > 0 && (
          <div className="quiz-filters" aria-label="Filter quizzes">
            <label>
              <span>🏷️ Filter by Category</span>
              <select
                id="filter-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="">All categories ({quizzes.length})</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>⚡ Filter by Difficulty</span>
              <select
                id="filter-difficulty"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
              >
                <option value="">All difficulty levels</option>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </label>
            {(category || difficulty) && (
              <label style={{ justifyContent: 'flex-end', marginBottom: 0 }}>
                <span style={{ visibility: 'hidden' }}>—</span>
                <button
                  type="button"
                  className="secondary-button"
                  style={{ minHeight: '48px' }}
                  onClick={() => {
                    setCategory('')
                    setDifficulty('')
                  }}
                >
                  ✕ Clear filters
                </button>
              </label>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="loading-state" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Finding awesome quizzes for you…</span>
          </div>
        ) : null}

        {/* Error State */}
        {!loading && error ? (
          <div className="state-message">
            <p className="form-error" role="alert">
              ⚠ {error}
            </p>
            <button type="button" className="secondary-button" onClick={loadQuizzes}>
              Try again
            </button>
          </div>
        ) : null}

        {/* No quizzes at all */}
        {!loading && !error && quizzes.length === 0 ? (
          <div className="leaderboard-empty">
            <p style={{ fontSize: '3rem', margin: 0 }}>📚</p>
            <h2>No published quizzes yet</h2>
            <p>New quizzes will appear here once published by an admin.</p>
            <Link to="/dashboard" className="secondary-button">
              ← Return to dashboard
            </Link>
          </div>
        ) : null}

        {/* No filter match */}
        {!loading && !error && quizzes.length > 0 && filteredQuizzes.length === 0 ? (
          <div className="leaderboard-empty">
            <p style={{ fontSize: '3rem', margin: 0 }}>🔍</p>
            <h2>No matching quizzes found</h2>
            <p>Try selecting a different category or difficulty level.</p>
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setCategory('')
                setDifficulty('')
              }}
            >
              Reset filters
            </button>
          </div>
        ) : null}

        {/* Quiz grid */}
        {!loading && !error && filteredQuizzes.length > 0 ? (
          <div className="browser-quiz-grid">
            {filteredQuizzes.map((quiz) => (
              <article className="browser-quiz-card" key={quiz.id}>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    {quiz.category ? (
                      <span
                        className="eyebrow"
                        style={{
                          fontSize: '0.68rem',
                          margin: 0,
                          background: 'var(--pastel-lavender)',
                        }}
                      >
                        {quiz.category}
                      </span>
                    ) : (
                      <span />
                    )}
                    <DifficultyBadge value={quiz.difficulty} />
                  </div>
                  <h2>{quiz.title}</h2>
                  <p>{quiz.description || 'Test your knowledge and practice key concepts.'}</p>
                </div>
                <div>
                  <div className="browser-quiz-meta">
                    <span>📝 {quiz.questionCount} {quiz.questionCount === 1 ? 'question' : 'questions'}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--clr-text-2)' }}>Ready to play</span>
                  </div>
                  <button
                    type="button"
                    className="primary-button"
                    id={`start-quiz-${quiz.id}`}
                    style={{ width: '100%', marginTop: '0.85rem' }}
                    onClick={() => navigate(`/quizzes/${quiz.id}/take`)}
                  >
                    Start quiz →
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </main>
  )
}

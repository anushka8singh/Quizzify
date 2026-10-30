import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'

function getStatusLabel(answer) {
  if (answer.unanswered) return 'Unanswered'
  if (answer.correct) return 'Correct ✓'
  return 'Incorrect ✗'
}

function ScoreRing({ percentage }) {
  const pct = Math.round(percentage)
  const color = pct >= 80 ? '#10B981' : pct >= 50 ? '#7C3AED' : '#EF4444'
  const circumference = 2 * Math.PI * 45
  const offset = circumference - (pct / 100) * circumference

  const celebrationText =
    pct >= 80 ? '🎉 Outstanding!' : pct >= 50 ? '👏 Well Done!' : '💪 Keep Practicing!'

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.75rem',
        padding: '1.75rem',
        borderRadius: 'var(--r-xl)',
        background: 'var(--pastel-lavender)',
        border: '2.5px solid var(--clr-border-dark)',
        boxShadow: 'var(--shadow-pop)',
        textAlign: 'center',
      }}
    >
      <svg width="120" height="120" viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="#FFFFFF"
          stroke="var(--clr-border-dark)"
          strokeWidth="6"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dashoffset 0.8s var(--ease-out)' }}
        />
        <text
          x="50"
          y="52"
          dominantBaseline="middle"
          textAnchor="middle"
          fill="var(--clr-text)"
          fontSize="20"
          fontWeight="800"
          fontFamily="var(--font-heading)"
        >
          {pct}%
        </text>
      </svg>
      <div>
        <span
          style={{
            display: 'block',
            fontFamily: 'var(--font-heading)',
            fontSize: '1.1rem',
            fontWeight: 800,
            color: 'var(--clr-text)',
          }}
        >
          {celebrationText}
        </span>
        <span style={{ color: 'var(--clr-text-2)', fontSize: '0.85rem', fontWeight: 600 }}>
          Your Final Score
        </span>
      </div>
    </div>
  )
}

export function AttemptResultPage() {
  const { attemptId } = useParams()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadResult = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get(`/attempts/${attemptId}/result`)
      setResult(response.data.data)
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/login')
        return
      }
      setError(requestError.response?.data?.error || 'Unable to load this result right now.')
    } finally {
      setLoading(false)
    }
  }, [attemptId, logout, navigate])

  useEffect(() => {
    if (attemptId) {
      loadResult()
    }
  }, [attemptId, loadResult])

  const summary = useMemo(() => {
    if (!result) return { correct: 0, incorrect: 0, unanswered: 0 }
    const correct = result.answers.filter((a) => a.correct).length
    const incorrect = result.answers.filter((a) => !a.unanswered && !a.correct).length
    const unanswered = result.answers.filter((a) => a.unanswered).length
    return { correct, incorrect, unanswered }
  }, [result])

  if (loading) {
    return (
      <main className="page-panel">
        <section className="panel-card quiz-take-panel">
          <div className="loading-state" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Calculating your score and insights…</span>
          </div>
        </section>
      </main>
    )
  }

  if (error) {
    return (
      <main className="page-panel">
        <section className="panel-card quiz-take-panel">
          <div className="dashboard-header">
            <div>
              <span className="eyebrow">Result</span>
              <h1>Unable to load result</h1>
            </div>
          </div>
          <p className="form-error" role="alert" style={{ marginBlock: '1rem' }}>
            ⚠ {error}
          </p>
          <div className="action-row">
            <button type="button" className="secondary-button" onClick={loadResult}>
              Retry
            </button>
            <button
              type="button"
              className="primary-button"
              onClick={() => navigate('/attempts/history')}
            >
              Back to history
            </button>
          </div>
        </section>
      </main>
    )
  }

  if (!result) return null

  return (
    <main className="page-panel">
      <section className="panel-card">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <span className="eyebrow">✦ Quiz Breakdown ✦</span>
            <h1>{result.quizTitle || 'Quiz result'}</h1>
            <p className="subtitle">
              Review your answers below to reinforce your learning and see where you can improve.
            </p>
          </div>
          <button
            type="button"
            className="secondary-button"
            onClick={() => navigate('/attempts/history')}
          >
            ← Attempt History
          </button>
        </div>

        {/* Score Ring Hero + Stat Tiles */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.5rem',
            alignItems: 'center',
            marginBlock: '1.75rem',
          }}
        >
          <ScoreRing percentage={result.percentage} />

          <div className="result-summary" style={{ margin: 0 }}>
            <div className="summary-tile">
              <span className="label">Total Score</span>
              <strong>
                {result.score} / {result.totalQuestions}
              </strong>
            </div>
            <div className="summary-tile">
              <span className="label">Correct</span>
              <strong style={{ color: '#065F46' }}>{summary.correct}</strong>
            </div>
            <div className="summary-tile">
              <span className="label">Incorrect</span>
              <strong style={{ color: '#991B1B' }}>{summary.incorrect}</strong>
            </div>
            <div className="summary-tile">
              <span className="label">Unanswered</span>
              <strong style={{ color: '#92400E' }}>{summary.unanswered}</strong>
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="action-row" style={{ marginTop: '1.25rem', marginBottom: '2rem' }}>
          <button
            type="button"
            className="primary-button"
            onClick={() => navigate('/dashboard')}
          >
            ← Back to Dashboard
          </button>
          <Link to="/quizzes" className="secondary-button">
            Browse More Quizzes 🎯
          </Link>
          <Link to="/leaderboard" className="secondary-button">
            View Leaderboard 🏆
          </Link>
        </div>

        {/* Answers breakdown */}
        <div
          style={{
            marginTop: '2rem',
            paddingTop: '1.75rem',
            borderTop: '2px dashed var(--clr-border)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.25rem',
            }}
          >
            <h2
              style={{
                fontSize: '1.35rem',
                fontFamily: 'var(--font-heading)',
                color: 'var(--clr-text)',
              }}
            >
              Question-by-Question Review ({result.answers.length})
            </h2>
          </div>

          <div className="result-answers">
            {result.answers.map((answer, index) => {
              const statusClass = answer.unanswered
                ? 'unanswered'
                : answer.correct
                  ? 'correct'
                  : 'incorrect'
              const optionValues = [
                { label: 'A', value: answer.optionA },
                { label: 'B', value: answer.optionB },
                { label: 'C', value: answer.optionC },
                { label: 'D', value: answer.optionD },
              ]

              return (
                <article key={answer.questionId || index} className="answer-item">
                  <div className="answer-item-header">
                    <h3 style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                      <span
                        style={{
                          display: 'inline-grid',
                          placeItems: 'center',
                          padding: '0.2rem 0.55rem',
                          borderRadius: 'var(--r-xs)',
                          background: 'var(--pastel-lavender)',
                          border: '1.5px solid var(--clr-border-dark)',
                          color: 'var(--clr-text)',
                          fontSize: '0.8rem',
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      >
                        Q{index + 1}
                      </span>
                      <span>{answer.questionText}</span>
                    </h3>
                    <span className={`status-badge ${statusClass}`}>
                      {getStatusLabel(answer)}
                    </span>
                  </div>

                  <ul className="option-list">
                    {optionValues.map(({ label, value }) => {
                      const isCorrect = answer.correctOption === label
                      const isSelected = answer.selectedOption === label
                      return (
                        <li
                          key={label}
                          className={[
                            isCorrect ? 'correct' : '',
                            isSelected ? 'selected' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          style={{
                            border: isCorrect
                              ? '2px solid #059669'
                              : isSelected
                                ? '2px solid #DC2626'
                                : '1.5px solid var(--clr-border)',
                          }}
                        >
                          <span
                            style={{
                              display: 'inline-block',
                              marginRight: '0.65rem',
                              fontWeight: 800,
                              fontSize: '0.88rem',
                              fontFamily: 'var(--font-heading)',
                            }}
                          >
                            {label}.
                          </span>
                          <span>{value}</span>
                          {isCorrect && (
                            <strong className="answer-indicator">
                              ✓ Correct Answer
                            </strong>
                          )}
                          {isSelected && !isCorrect && (
                            <strong
                              style={{
                                marginLeft: '0.5rem',
                                color: '#991B1B',
                                fontSize: '0.82em',
                                fontWeight: 800,
                                fontFamily: 'var(--font-heading)',
                              }}
                            >
                              ✗ Your Choice
                            </strong>
                          )}
                        </li>
                      )
                    })}
                  </ul>

                  {answer.explanation ? (
                    <div className="answer-meta">
                      <p>
                        <strong style={{ color: 'var(--clr-text)' }}>
                          💡 Explanation:
                        </strong>{' '}
                        {answer.explanation}
                      </p>
                    </div>
                  ) : null}
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}

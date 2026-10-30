import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'

const optionLabels = ['A', 'B', 'C', 'D']

const OPTION_BADGE_COLORS = {
  A: { bg: 'var(--pastel-peach)', activeBg: '#FFAE80' },
  B: { bg: 'var(--pastel-sky)', activeBg: '#93C5FD' },
  C: { bg: 'var(--pastel-mint)', activeBg: '#7DE4B0' },
  D: { bg: 'var(--pastel-lilac)', activeBg: '#BFA0F5' },
}

export function QuizTakingPage() {
  const { quizId } = useParams()
  const navigate = useNavigate()
  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [questionIndex, setQuestionIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadQuiz = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get(`/quizzes/${quizId}`)
      setQuiz(response.data.data)
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to load this quiz right now.')
    } finally {
      setLoading(false)
    }
  }, [quizId])

  useEffect(() => {
    loadQuiz()
  }, [loadQuiz])

  const selectAnswer = (questionId, selectedOption) => {
    setAnswers((current) => ({ ...current, [questionId]: selectedOption }))
  }

  const handleSubmit = async () => {
    if (submitting || !quiz) return

    setSubmitting(true)
    setError('')
    try {
      const payload = quiz.questions.map((question) => ({
        questionId: question.id,
        selectedOption: answers[question.id] || null,
      }))
      const response = await api.post(`/quizzes/${quizId}/attempts`, payload)
      navigate(`/attempts/${response.data.data.id}/result`, { replace: true })
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
          'Unable to submit your quiz. Please try again.',
      )
      setSubmitting(false)
    }
  }

  const confirmSubmit = () => {
    const answered = quiz.questions.filter((q) => answers[q.id]).length
    const total = quiz.questions.length
    const unanswered = total - answered

    const message =
      unanswered > 0
        ? `You have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}. Submit anyway?`
        : 'Ready to submit your answers? You cannot change them after submission.'

    if (window.confirm(message)) {
      handleSubmit()
    }
  }

  if (loading) {
    return (
      <main className="page-panel">
        <section className="panel-card quiz-take-panel">
          <div className="loading-state" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Getting quiz ready for you…</span>
          </div>
        </section>
      </main>
    )
  }

  if (error && !quiz) {
    return (
      <main className="page-panel">
        <section className="panel-card quiz-take-panel">
          <div style={{ textAlign: 'center', padding: '1.5rem' }}>
            <p style={{ fontSize: '3rem', margin: 0 }}>⚠️</p>
            <h1 style={{ marginBlock: '0.75rem' }}>Quiz unavailable</h1>
            <p className="form-error" role="alert">
              {error}
            </p>
            <div className="action-row" style={{ justifyContent: 'center' }}>
              <button type="button" className="primary-button" onClick={loadQuiz}>
                Retry
              </button>
              <Link to="/quizzes" className="secondary-button">
                ← Back to quizzes
              </Link>
            </div>
          </div>
        </section>
      </main>
    )
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <main className="page-panel">
        <section className="panel-card quiz-take-panel">
          <div className="leaderboard-empty">
            <p style={{ fontSize: '3rem', margin: 0 }}>📭</p>
            <h1>No questions found</h1>
            <p>This quiz doesn&apos;t have any questions published yet.</p>
            <Link to="/quizzes" className="secondary-button">
              ← Back to quizzes
            </Link>
          </div>
        </section>
      </main>
    )
  }

  const question = quiz.questions[questionIndex]
  const progress = ((questionIndex + 1) / quiz.questions.length) * 100
  const answeredCount = quiz.questions.filter((q) => answers[q.id]).length

  return (
    <main className="page-panel">
      <section className="panel-card quiz-take-panel">
        {/* Header */}
        <header className="quiz-take-header">
          <div>
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                flexWrap: 'wrap',
                marginBottom: '0.5rem',
                alignItems: 'center',
              }}
            >
              {quiz.category && (
                <span
                  className="eyebrow"
                  style={{
                    fontSize: '0.7rem',
                    background: 'var(--pastel-lavender)',
                    margin: 0,
                  }}
                >
                  {quiz.category}
                </span>
              )}
              <span
                className="eyebrow"
                style={{
                  fontSize: '0.7rem',
                  background: 'var(--pastel-yellow)',
                  margin: 0,
                }}
              >
                {quiz.difficulty}
              </span>
            </div>
            <h1>{quiz.title}</h1>
          </div>
          <Link to="/quizzes" className="secondary-button">
            ✕ Exit quiz
          </Link>
        </header>

        {/* Playful Progress Bar */}
        <div className="quiz-progress">
          <div className="quiz-progress-label">
            <span>
              🎯 Question {questionIndex + 1} of {quiz.questions.length}
            </span>
            <span>
              {answeredCount} of {quiz.questions.length} answered ({Math.round(progress)}%)
            </span>
          </div>
          <div
            className="quiz-progress-track"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={quiz.questions.length}
            aria-valuenow={questionIndex + 1}
          >
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Global Error Banner */}
        {error ? (
          <p className="form-error" role="alert" style={{ marginBottom: '1rem' }}>
            ⚠ {error}
          </p>
        ) : null}

        {/* Question Card */}
        <fieldset className="take-question">
          <legend>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '0.5rem',
                padding: '0.2rem 0.6rem',
                borderRadius: 'var(--r-xs)',
                background: 'var(--pastel-butter)',
                border: '1.5px solid var(--clr-border-dark)',
                fontSize: '0.85rem',
                fontWeight: 800,
              }}
            >
              Q{questionIndex + 1}
            </span>
            {question.questionText}
          </legend>

          <div className="answer-choice-list">
            {optionLabels.map((label) => {
              const selected = answers[question.id] === label
              const badgeTheme = OPTION_BADGE_COLORS[label] || {
                bg: 'var(--pastel-lavender)',
                activeBg: 'var(--pastel-lavender-deep)',
              }

              return (
                <label
                  key={label}
                  className={`answer-choice${selected ? ' selected' : ''}`}
                  id={`choice-${question.id}-${label}`}
                >
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={label}
                    checked={selected}
                    onChange={() => selectAnswer(question.id, label)}
                  />
                  <span
                    className="answer-choice-letter"
                    style={{
                      background: selected ? badgeTheme.activeBg : badgeTheme.bg,
                    }}
                  >
                    {label}
                  </span>
                  <span style={{ flex: 1 }}>{question[`option${label}`]}</span>
                  {selected && (
                    <span
                      style={{
                        marginLeft: 'auto',
                        padding: '0.15rem 0.6rem',
                        borderRadius: 'var(--r-pill)',
                        background: '#FFFFFF',
                        border: '1.5px solid var(--clr-border-dark)',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        color: 'var(--clr-text)',
                      }}
                    >
                      ✓ Selected
                    </span>
                  )}
                </label>
              )
            })}
          </div>
        </fieldset>

        {/* Navigation & Question Jumpers */}
        <div className="quiz-take-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setQuestionIndex((i) => Math.max(i - 1, 0))}
            disabled={questionIndex === 0 || submitting}
          >
            ← Previous
          </button>

          {/* Dot Number Bubbles */}
          <div
            style={{
              display: 'flex',
              gap: '0.45rem',
              flexWrap: 'wrap',
              justifyContent: 'center',
              flex: 1,
              padding: '0.5rem',
            }}
            aria-label="Question navigation"
          >
            {quiz.questions.map((q, i) => {
              const isAnswered = Boolean(answers[q.id])
              const isCurrent = i === questionIndex

              let btnBg = 'var(--clr-surface-2)'
              let btnBorder = '1.5px solid var(--clr-border)'
              let btnColor = 'var(--clr-text-2)'

              if (isCurrent) {
                btnBg = 'var(--pastel-yellow)'
                btnBorder = '2.2px solid var(--clr-border-dark)'
                btnColor = 'var(--clr-text)'
              } else if (isAnswered) {
                btnBg = 'var(--pastel-mint)'
                btnBorder = '1.8px solid var(--clr-border-dark)'
                btnColor = '#065F46'
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  aria-label={`Go to question ${i + 1}${isAnswered ? ' (answered)' : ''}`}
                  onClick={() => setQuestionIndex(i)}
                  style={{
                    width: '2.1rem',
                    height: '2.1rem',
                    borderRadius: '10px',
                    border: btnBorder,
                    background: btnBg,
                    color: btnColor,
                    fontSize: '0.85rem',
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: isCurrent ? '2px 2px 0px #231F32' : 'none',
                    transform: isCurrent ? 'scale(1.1)' : 'none',
                    transition: 'all var(--t-fast) var(--ease-spring)',
                  }}
                >
                  {i + 1}
                </button>
              )
            })}
          </div>

          {questionIndex < quiz.questions.length - 1 ? (
            <button
              type="button"
              className="primary-button"
              onClick={() => setQuestionIndex((i) => i + 1)}
              disabled={submitting}
            >
              Next →
            </button>
          ) : (
            <button
              type="button"
              id="submit-quiz"
              className="primary-button"
              onClick={confirmSubmit}
              disabled={submitting}
            >
              {submitting ? 'Submitting…' : 'Submit quiz ✨'}
            </button>
          )}
        </div>
      </section>
    </main>
  )
}

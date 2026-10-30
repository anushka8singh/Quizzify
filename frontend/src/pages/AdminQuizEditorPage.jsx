import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'

const emptyQuiz = { title: '', description: '', category: '', difficulty: 'EASY' }
const emptyQuestion = {
  questionText: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctOption: 'A',
  explanation: '',
}

const OPTION_THEMES = {
  A: { bg: 'var(--pastel-peach)', color: '#9A3412' },
  B: { bg: 'var(--pastel-sky)', color: '#0369A1' },
  C: { bg: 'var(--pastel-mint)', color: '#065F46' },
  D: { bg: 'var(--pastel-lilac)', color: '#6B21A8' },
}

export function AdminQuizEditorPage() {
  const navigate = useNavigate()
  const { quizId } = useParams()
  const isNewQuiz = !quizId

  const [quiz, setQuiz] = useState(emptyQuiz)
  const [questions, setQuestions] = useState([])
  const [questionForm, setQuestionForm] = useState(emptyQuestion)
  const [editingQuestionId, setEditingQuestionId] = useState(null)
  const [loading, setLoading] = useState(!isNewQuiz)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  useEffect(() => {
    if (isNewQuiz) {
      setLoading(false)
      return
    }

    const loadQuiz = async () => {
      try {
        setLoading(true)
        const response = await api.get(`/admin/quizzes/${quizId}`)
        const detail = response.data.data
        setQuiz({
          title: detail.title,
          description: detail.description || '',
          category: detail.category,
          difficulty: detail.difficulty,
        })
        setQuestions(detail.questions || [])
      } catch (requestError) {
        setError(requestError.response?.data?.error || 'Unable to load quiz.')
      } finally {
        setLoading(false)
      }
    }

    loadQuiz()
  }, [quizId, isNewQuiz])

  const publishable = useMemo(() => questions.length > 0, [questions])

  const handleQuizChange = (event) => {
    const { name, value } = event.target
    setQuiz((current) => ({ ...current, [name]: value }))
  }

  const handleQuestionChange = (event) => {
    const { name, value } = event.target
    setQuestionForm((current) => ({ ...current, [name]: value }))
  }

  const clearSuccess = () => setSuccessMsg('')

  const saveQuiz = async () => {
    setError('')
    setSuccessMsg('')
    setSubmitting(true)

    try {
      if (isNewQuiz) {
        const response = await api.post('/admin/quizzes', quiz)
        const createdQuiz = response.data.data
        navigate(`/admin/quizzes/${createdQuiz.id}/edit`, { replace: true })
        return
      }

      await api.put(`/admin/quizzes/${quizId}`, quiz)
      const response = await api.get(`/admin/quizzes/${quizId}`)
      const detail = response.data.data
      setQuiz({
        title: detail.title,
        description: detail.description || '',
        category: detail.category,
        difficulty: detail.difficulty,
      })
      setQuestions(detail.questions || [])
      setSuccessMsg('Quiz details saved successfully! ✨')
      setTimeout(clearSuccess, 3000)
    } catch (requestError) {
      const details = requestError.response?.data?.details
      setError(
        details
          ? Object.values(details).join(' ')
          : requestError.response?.data?.error || 'Unable to save quiz.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleQuestionSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccessMsg('')

    try {
      const payload = {
        questionText: questionForm.questionText,
        optionA: questionForm.optionA,
        optionB: questionForm.optionB,
        optionC: questionForm.optionC,
        optionD: questionForm.optionD,
        correctOption: questionForm.correctOption,
        explanation: questionForm.explanation,
      }

      if (editingQuestionId) {
        const response = await api.put(
          `/admin/quizzes/${quizId}/questions/${editingQuestionId}`,
          payload,
        )
        setQuestions((current) =>
          current.map((q) => (q.id === editingQuestionId ? response.data.data : q)),
        )
        setSuccessMsg('Question updated successfully!')
      } else {
        const response = await api.post(`/admin/quizzes/${quizId}/questions`, payload)
        setQuestions((current) => [...current, response.data.data])
        setSuccessMsg('New question added to quiz! ✨')
      }

      setQuestionForm(emptyQuestion)
      setEditingQuestionId(null)
      setTimeout(clearSuccess, 3000)
    } catch (requestError) {
      const details = requestError.response?.data?.details
      setError(
        details
          ? Object.values(details).join(' ')
          : requestError.response?.data?.error || 'Unable to save question.',
      )
    }
  }

  const editQuestion = (question) => {
    setEditingQuestionId(question.id)
    setQuestionForm({
      questionText: question.questionText,
      optionA: question.optionA,
      optionB: question.optionB,
      optionC: question.optionC,
      optionD: question.optionD,
      correctOption: question.correctOption,
      explanation: question.explanation || '',
    })
    document.getElementById('question-form-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  const deleteQuestion = async (questionId) => {
    if (!window.confirm('Delete this question?')) return

    try {
      await api.delete(`/admin/quizzes/${quizId}/questions/${questionId}`)
      setQuestions((current) => current.filter((q) => q.id !== questionId))
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to delete question.')
    }
  }

  const publishQuiz = async () => {
    if (!publishable) {
      setError('Please add at least one question before publishing.')
      return
    }

    try {
      await api.patch(`/admin/quizzes/${quizId}/publish`)
      navigate('/admin/quizzes')
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to publish quiz.')
    }
  }

  if (loading) {
    return (
      <main className="admin-shell">
        <div className="loading-state" role="status">
          <div className="spinner" aria-hidden="true" />
          <span>Loading quiz editor studio…</span>
        </div>
      </main>
    )
  }

  return (
    <main className="admin-shell">
      <section className="admin-panel">
        {/* Header */}
        <div className="admin-header">
          <div>
            <span className="eyebrow">✦ Quiz Workshop ✦</span>
            <h1>{isNewQuiz ? 'Create new quiz ✍️' : 'Edit quiz ✍️'}</h1>
            <p className="subtitle">
              {isNewQuiz
                ? 'Set up the quiz title, topic, and difficulty to get started.'
                : 'Fine-tune metadata and manage interactive questions.'}
            </p>
          </div>
          <div className="admin-actions">
            <Link to="/admin/quizzes" className="secondary-button">
              ← All quizzes
            </Link>
            {!isNewQuiz && (
              <button
                type="button"
                id="publish-quiz-btn"
                className="primary-button"
                onClick={publishQuiz}
                disabled={!publishable}
                title={!publishable ? 'Add at least one question first' : 'Publish this quiz'}
              >
                Publish quiz ✨
              </button>
            )}
          </div>
        </div>

        {/* Global error/success notifications */}
        {error ? (
          <div className="state-message">
            <p className="form-error" role="alert">
              ⚠ {error}
            </p>
          </div>
        ) : null}

        {successMsg ? (
          <div
            style={{
              padding: '0.85rem 1.25rem',
              borderRadius: 'var(--r-md)',
              background: 'var(--pastel-mint)',
              color: '#065F46',
              fontFamily: 'var(--font-heading)',
              fontWeight: 700,
              fontSize: '0.95rem',
              marginBottom: '1.25rem',
              border: '2px solid var(--clr-border-dark)',
              boxShadow: 'var(--shadow-pop-sm)',
            }}
            role="status"
          >
            ✓ {successMsg}
          </div>
        ) : null}

        {/* Quiz Metadata Card */}
        <div
          style={{
            padding: '1.75rem',
            border: '2.5px solid var(--clr-border-dark)',
            borderRadius: 'var(--r-xl)',
            background: '#FFFFFF',
            boxShadow: 'var(--shadow-pop)',
            marginBottom: '2rem',
          }}
        >
          <h2
            style={{
              margin: '0 0 1.25rem',
              fontSize: '1.25rem',
              fontFamily: 'var(--font-heading)',
              color: 'var(--clr-text)',
            }}
          >
            📋 Quiz Overview &amp; Settings
          </h2>
          <div className="form-grid">
            <label>
              <span>🏷️ Quiz Title</span>
              <input
                id="quiz-title"
                name="title"
                value={quiz.title}
                onChange={handleQuizChange}
                placeholder="e.g. JavaScript Essentials"
              />
            </label>
            <label>
              <span>📚 Category / Topic</span>
              <input
                id="quiz-category"
                name="category"
                value={quiz.category}
                onChange={handleQuizChange}
                placeholder="e.g. Web Development"
              />
            </label>
            <label>
              <span>⚡ Difficulty Level</span>
              <select
                id="quiz-difficulty"
                name="difficulty"
                value={quiz.difficulty}
                onChange={handleQuizChange}
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </label>
          </div>

          <label className="wide-field" style={{ marginBottom: 0 }}>
            <span>📝 Short Description</span>
            <textarea
              id="quiz-description"
              name="description"
              value={quiz.description}
              onChange={handleQuizChange}
              rows={3}
              placeholder="Give learners a brief summary of what to expect…"
            />
          </label>

          <div className="panel-actions">
            <button
              type="button"
              id="save-quiz-btn"
              className="primary-button"
              onClick={saveQuiz}
              disabled={submitting}
            >
              {submitting
                ? 'Saving…'
                : isNewQuiz
                  ? 'Create quiz & continue →'
                  : 'Save quiz details'}
            </button>
          </div>
        </div>

        {/* Question Section — Only available after quiz is saved */}
        {!isNewQuiz && (
          <>
            <div id="question-form-section" className="question-editor">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '1.5rem' }}>🎯</span>
                <h2>{editingQuestionId ? 'Edit question' : 'Add a new question'}</h2>
              </div>
              <form onSubmit={handleQuestionSubmit} className="question-form" noValidate>
                <label className="wide-field" style={{ marginBottom: '0.5rem' }}>
                  <span>Question text</span>
                  <textarea
                    id="question-text"
                    name="questionText"
                    value={questionForm.questionText}
                    onChange={handleQuestionChange}
                    rows={3}
                    placeholder="e.g. What is the output of typeof NaN in JavaScript?"
                    required
                  />
                </label>

                <div className="option-grid">
                  {['A', 'B', 'C', 'D'].map((letter) => {
                    const theme = OPTION_THEMES[letter]
                    return (
                      <label key={letter}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span
                            style={{
                              display: 'inline-grid',
                              placeItems: 'center',
                              width: '22px',
                              height: '22px',
                              borderRadius: '6px',
                              background: theme.bg,
                              color: theme.color,
                              fontSize: '0.75rem',
                              fontWeight: 800,
                              border: '1.2px solid var(--clr-border-dark)',
                            }}
                          >
                            {letter}
                          </span>
                          Option {letter}
                        </span>
                        <input
                          id={`option-${letter.toLowerCase()}`}
                          name={`option${letter}`}
                          value={questionForm[`option${letter}`]}
                          onChange={handleQuestionChange}
                          placeholder={`Answer option ${letter}`}
                          required
                        />
                      </label>
                    )
                  })}
                </div>

                <label
                  style={{
                    maxWidth: '260px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    color: 'var(--clr-text)',
                  }}
                >
                  <span>✓ Correct Answer</span>
                  <select
                    id="correct-option"
                    name="correctOption"
                    value={questionForm.correctOption}
                    onChange={handleQuestionChange}
                    style={{
                      minHeight: '48px',
                      border: '2px solid var(--clr-border-dark)',
                      borderRadius: 'var(--r-sm)',
                      padding: '0.5rem 0.8rem',
                      background: 'var(--pastel-mint)',
                      color: '#065F46',
                      fontWeight: 800,
                    }}
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </label>

                <label className="wide-field" style={{ marginBottom: 0 }}>
                  <span>
                    💡 Explanation{' '}
                    <span style={{ fontWeight: 400, color: 'var(--clr-text-3)' }}>
                      (shown to learners after quiz completion)
                    </span>
                  </span>
                  <textarea
                    id="question-explanation"
                    name="explanation"
                    value={questionForm.explanation}
                    onChange={handleQuestionChange}
                    rows={2}
                    placeholder="Explain why this answer is correct to help students learn…"
                  />
                </label>

                <div className="panel-actions">
                  <button type="submit" id="save-question-btn" className="primary-button">
                    {editingQuestionId ? 'Update question ✨' : '+ Add question to quiz'}
                  </button>
                  {editingQuestionId && (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => {
                        setEditingQuestionId(null)
                        setQuestionForm(emptyQuestion)
                      }}
                    >
                      Cancel edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Questions List */}
            <div className="questions-list">
              <h2 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-heading)' }}>
                Questions in this Quiz ({questions.length})
              </h2>
              {questions.length === 0 ? (
                <div
                  style={{
                    padding: '2rem',
                    borderRadius: 'var(--r-lg)',
                    background: 'var(--pastel-butter)',
                    border: '2px solid var(--clr-border-dark)',
                    textAlign: 'center',
                  }}
                >
                  <p style={{ fontSize: '2rem', margin: 0 }}>💡</p>
                  <h3 style={{ marginBlock: '0.4rem' }}>No questions added yet</h3>
                  <p style={{ color: 'var(--clr-text-2)' }}>
                    Fill out the form above to add your first question and make this quiz ready to publish!
                  </p>
                </div>
              ) : (
                questions.map((question, idx) => (
                  <div
                    key={question.id}
                    className="question-item"
                    id={`question-item-${question.id}`}
                  >
                    <div className="question-item-header">
                      <strong style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <span
                          style={{
                            display: 'inline-grid',
                            placeItems: 'center',
                            padding: '0.2rem 0.55rem',
                            borderRadius: 'var(--r-xs)',
                            background: 'var(--pastel-lavender)',
                            border: '1.5px solid var(--clr-border-dark)',
                            color: 'var(--clr-text)',
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          Q{idx + 1}
                        </span>
                        <span>{question.questionText}</span>
                      </strong>
                      <div className="question-actions">
                        <button
                          type="button"
                          className="secondary-button"
                          id={`edit-question-${question.id}`}
                          style={{
                            minHeight: '36px',
                            padding: '0.3rem 0.75rem',
                            fontSize: '0.85rem',
                          }}
                          onClick={() => editQuestion(question)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          type="button"
                          className="danger-button"
                          id={`delete-question-${question.id}`}
                          style={{
                            minHeight: '36px',
                            padding: '0.3rem 0.75rem',
                            fontSize: '0.85rem',
                          }}
                          onClick={() => deleteQuestion(question.id)}
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    <ul>
                      {['A', 'B', 'C', 'D'].map((letter) => {
                        const isCorrect = question.correctOption === letter
                        return (
                          <li
                            key={letter}
                            style={{
                              background: isCorrect ? 'var(--pastel-mint)' : 'var(--clr-surface-2)',
                              border: isCorrect
                                ? '1.8px solid #059669'
                                : '1.5px solid var(--clr-border)',
                              fontWeight: isCorrect ? 700 : 500,
                              color: isCorrect ? '#065F46' : 'inherit',
                            }}
                          >
                            <span style={{ fontWeight: 800, marginRight: '0.35rem' }}>
                              {letter}.
                            </span>{' '}
                            {question[`option${letter}`]}{' '}
                            {isCorrect && ' ✓'}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </section>
    </main>
  )
}

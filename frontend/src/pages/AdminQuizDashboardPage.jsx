import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

export function AdminQuizDashboardPage() {
  const navigate = useNavigate()
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadQuizzes = async () => {
    try {
      setLoading(true)
      const response = await api.get('/admin/quizzes')
      setQuizzes(response.data.data || [])
      setError('')
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to load quizzes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQuizzes()
  }, [])

  const handlePublishToggle = async (quiz) => {
    try {
      const endpoint = quiz.published
        ? `/admin/quizzes/${quiz.id}/unpublish`
        : `/admin/quizzes/${quiz.id}/publish`
      await api.patch(endpoint)
      await loadQuizzes()
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to update quiz status.')
    }
  }

  const handleDelete = async (quizId) => {
    if (!window.confirm('Delete this quiz and all its questions? This cannot be undone.')) return

    try {
      await api.delete(`/admin/quizzes/${quizId}`)
      await loadQuizzes()
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to delete quiz.')
    }
  }

  const published = quizzes.filter((q) => q.published).length
  const drafts = quizzes.filter((q) => !q.published).length

  return (
    <main className="admin-shell">
      <section className="admin-panel">
        <div className="admin-header">
          <div>
            <span className="eyebrow">✦ Admin Studio ✦</span>
            <h1>Quiz dashboard ⚙️</h1>
            <p className="subtitle">
              Draft new interactive quizzes, edit existing questions, and publish to the world.
            </p>
          </div>
          <div className="admin-actions">
            <Link to="/dashboard" className="secondary-button">
              ← Dashboard
            </Link>
            <button
              type="button"
              id="create-quiz-btn"
              className="primary-button"
              onClick={() => navigate('/admin/quizzes/new')}
            >
              + Create New Quiz ✨
            </button>
          </div>
        </div>

        {/* Stats Strip */}
        {!loading && quizzes.length > 0 && (
          <div className="streak-grid" style={{ marginBottom: '2rem' }}>
            <div className="stat-card" style={{ background: 'var(--pastel-lavender)' }}>
              <span className="label">Total Quizzes</span>
              <strong>{quizzes.length}</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--clr-text-2)' }}>created so far</span>
            </div>
            <div className="stat-card" style={{ background: 'var(--pastel-mint)' }}>
              <span className="label">Published Live</span>
              <strong style={{ color: '#065F46' }}>{published}</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--clr-text-2)' }}>visible to learners</span>
            </div>
            <div className="stat-card" style={{ background: 'var(--pastel-yellow)' }}>
              <span className="label">Drafts in Progress</span>
              <strong style={{ color: '#92400E' }}>{drafts}</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--clr-text-2)' }}>unpublished</span>
            </div>
          </div>
        )}

        {/* Error */}
        {error ? (
          <div className="state-message">
            <p className="form-error" role="alert">
              ⚠ {error}
            </p>
            <button type="button" className="secondary-button" onClick={loadQuizzes}>
              Retry
            </button>
          </div>
        ) : null}

        {/* Loading */}
        {loading ? (
          <div className="loading-state" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Loading admin quiz controls…</span>
          </div>
        ) : quizzes.length === 0 ? (
          <div className="empty-state-box">
            <p style={{ fontSize: '3rem', margin: 0 }}>📋</p>
            <h2>No quizzes in the system yet</h2>
            <p>Create your very first quiz challenge to start building the curriculum.</p>
            <button
              type="button"
              className="primary-button"
              onClick={() => navigate('/admin/quizzes/new')}
            >
              + Create your first quiz ✨
            </button>
          </div>
        ) : (
          <div className="quiz-grid">
            {quizzes.map((quiz) => (
              <article key={quiz.id} className="quiz-card" id={`quiz-card-${quiz.id}`}>
                <div className="quiz-card-header">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                      <span
                        className="eyebrow"
                        style={{
                          fontSize: '0.65rem',
                          background: 'var(--pastel-lavender)',
                          margin: 0,
                        }}
                      >
                        {quiz.category || 'General'}
                      </span>
                      <span
                        className="eyebrow"
                        style={{
                          fontSize: '0.65rem',
                          background: 'var(--pastel-butter)',
                          margin: 0,
                        }}
                      >
                        {quiz.difficulty}
                      </span>
                    </div>
                    <h2>{quiz.title}</h2>
                  </div>
                  <span
                    className={quiz.published ? 'status-badge published' : 'status-badge draft'}
                  >
                    {quiz.published ? 'Published ✓' : 'Draft ✏️'}
                  </span>
                </div>

                <p className="quiz-description">{quiz.description || 'No description provided.'}</p>

                <div className="quiz-stats">
                  <span>📝 {quiz.questionCount} {quiz.questionCount === 1 ? 'question' : 'questions'}</span>
                  <span>Updated {new Date(quiz.updatedAt).toLocaleDateString()}</span>
                </div>

                <div className="quiz-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    id={`edit-quiz-${quiz.id}`}
                    style={{ flex: 1 }}
                    onClick={() => navigate(`/admin/quizzes/${quiz.id}/edit`)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    id={`toggle-publish-${quiz.id}`}
                    style={{ flex: 1, background: quiz.published ? 'var(--pastel-peach)' : 'var(--pastel-yellow)' }}
                    onClick={() => handlePublishToggle(quiz)}
                  >
                    {quiz.published ? 'Unpublish' : 'Publish ✨'}
                  </button>
                  <button
                    type="button"
                    className="danger-button"
                    id={`delete-quiz-${quiz.id}`}
                    onClick={() => handleDelete(quiz.id)}
                  >
                    🗑️
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

import { Link } from 'react-router-dom'

export function LandingPage() {
  return (
    <main className="landing-shell">
      <section className="landing-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
          <span className="eyebrow">✦ Fun &amp; Interactive Learning ✦</span>
        </div>

        <h1>Test your skills. Level up your knowledge! 🚀</h1>

        <p>
          Quizify is where curious minds sharpen their skills. Tackle quizzes across
          technical topics, review your answers with rich explanations, and climb the global leaderboard.
        </p>

        <div className="landing-actions">
          <Link className="primary-button" to="/register">
            Get started — it&apos;s free ✨
          </Link>
          <Link className="secondary-button" to="/leaderboard">
            <span>🏆</span> View leaderboard
          </Link>
        </div>

        {/* Playful Feature Highlight Badges */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
            marginTop: '2.5rem',
            textAlign: 'left',
          }}
        >
          <div
            style={{
              padding: '1.25rem',
              borderRadius: 'var(--r-lg)',
              background: 'var(--pastel-lavender)',
              border: '2px solid var(--clr-border-dark)',
              boxShadow: 'var(--shadow-pop-sm)',
            }}
          >
            <div style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>🎯</div>
            <h2 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Bite-Sized Quizzes</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--clr-text-2)', lineHeight: 1.5 }}>
              Curated questions with multiple levels to challenge your memory and logic.
            </p>
          </div>

          <div
            style={{
              padding: '1.25rem',
              borderRadius: 'var(--r-lg)',
              background: 'var(--pastel-butter)',
              border: '2px solid var(--clr-border-dark)',
              boxShadow: 'var(--shadow-pop-sm)',
            }}
          >
            <div style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>💡</div>
            <h2 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Instant Insights</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--clr-text-2)', lineHeight: 1.5 }}>
              Review correct answers and clear explanations for every single question.
            </p>
          </div>

          <div
            style={{
              padding: '1.25rem',
              borderRadius: 'var(--r-lg)',
              background: 'var(--pastel-mint)',
              border: '2px solid var(--clr-border-dark)',
              boxShadow: 'var(--shadow-pop-sm)',
            }}
          >
            <div style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>🔥</div>
            <h2 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Streak &amp; Ranks</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--clr-text-2)', lineHeight: 1.5 }}>
              Keep up a daily streak, earn points, and climb the worldwide rankings.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

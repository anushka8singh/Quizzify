import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { GuestRoute } from './components/GuestRoute'
import { AdminRoute } from './components/AdminRoute'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { DashboardPage } from './pages/DashboardPage'
import { AdminQuizDashboardPage } from './pages/AdminQuizDashboardPage'
import { AdminQuizEditorPage } from './pages/AdminQuizEditorPage'
import { AttemptHistoryPage } from './pages/AttemptHistoryPage'
import { AttemptResultPage } from './pages/AttemptResultPage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { QuizBrowserPage } from './pages/QuizBrowserPage'
import { QuizTakingPage } from './pages/QuizTakingPage'
import { LandingPage } from './pages/LandingPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { AppNavigation } from './components/AppNavigation'
import './App.css'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/attempts/history"
        element={
          <ProtectedRoute>
            <AttemptHistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/attempts/:attemptId/result"
        element={
          <ProtectedRoute>
            <AttemptResultPage />
          </ProtectedRoute>
        }
      />
      <Route path="/leaderboard" element={<LeaderboardPage />} />
      <Route
        path="/quizzes"
        element={
          <ProtectedRoute>
            <QuizBrowserPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/quizzes/:quizId/take"
        element={
          <ProtectedRoute>
            <QuizTakingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/quizzes"
        element={
          <AdminRoute>
            <AdminQuizDashboardPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/quizzes/new"
        element={
          <AdminRoute>
            <AdminQuizEditorPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/quizzes/:quizId/edit"
        element={
          <AdminRoute>
            <AdminQuizEditorPage />
          </AdminRoute>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppNavigation />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import WelcomePage from './pages/WelcomePage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import TarotPage from './pages/fortune/TarotPage';
import HoroscopePage from './pages/fortune/HoroscopePage';
import Magic8BallPage from './pages/fortune/Magic8BallPage';
import FortuneCookiePage from './pages/fortune/FortuneCookiePage';
import NumerologyPage from './pages/fortune/NumerologyPage';
import CoffeeFortunePage from './pages/fortune/CoffeeFortunePage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import Layout from './components/common/Layout';
import AIChat from './components/fortune/AIChat';
import NotificationContainer from './components/common/NotificationContainer';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/app/dashboard" />;
  }

  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={<WelcomePage />}
      />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      {/* Legacy route redirects */}
      <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
      <Route path="/tarot" element={<Navigate to="/app/tarot" replace />} />
      <Route path="/horoscope" element={<Navigate to="/app/horoscope" replace />} />
      <Route path="/magic8ball" element={<Navigate to="/app/magic8ball" replace />} />
      <Route path="/fortunecookie" element={<Navigate to="/app/fortunecookie" replace />} />
      <Route path="/coffeefortune" element={<Navigate to="/app/coffeefortune" replace />} />
      <Route path="/numerology" element={<Navigate to="/app/numerology" replace />} />
      <Route path="/history" element={<Navigate to="/app/history" replace />} />
      <Route path="/profile" element={<Navigate to="/app/profile" replace />} />
      
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/app/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="tarot" element={<TarotPage />} />
        <Route path="horoscope" element={<HoroscopePage />} />
        <Route path="magic8ball" element={<Magic8BallPage />} />
        <Route path="fortunecookie" element={<FortuneCookiePage />} />
        <Route path="coffeefortune" element={<CoffeeFortunePage />} />
        <Route path="numerology" element={<NumerologyPage />} />
        <Route path="ai-chat" element={<AIChat />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <LanguageProvider>
        <AuthProvider>
          <AppRoutes />
          <NotificationContainer />
        </AuthProvider>
      </LanguageProvider>
    </Router>
  );
}

export default App;

import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import LoadingSkeleton from './components/LoadingSkeleton.jsx';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import RoomsPage from './pages/RoomsPage.jsx';
import TenantsPage from './pages/TenantsPage.jsx';
import RentPage from './pages/RentPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useApp();
  if (authLoading) return <LoadingSkeleton type="page" />;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AuthRoute({ children }) {
  const { isAuthenticated, authLoading } = useApp();
  if (authLoading) return <LoadingSkeleton type="page" />;
  return !isAuthenticated ? children : <Navigate to="/" replace />;
}

export default function App() {
  const { appLoading } = useApp();

  if (appLoading) return <LoadingSkeleton type="page" />;

  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<AuthRoute><LoginPage /></AuthRoute>} />
        <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
        <Route path="/rooms" element={<ProtectedRoute><Layout><RoomsPage /></Layout></ProtectedRoute>} />
        <Route path="/tenants" element={<ProtectedRoute><Layout><TenantsPage /></Layout></ProtectedRoute>} />
        <Route path="/rent" element={<ProtectedRoute><Layout><RentPage /></Layout></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Layout><NotificationsPage /></Layout></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Layout><SettingsPage /></Layout></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  );
}

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Snippets } from './pages/Snippets';
import { SnippetDetail } from './pages/SnippetDetail';
import { Submit } from './pages/Submit';
import { About } from './pages/About';
import { Profile } from './pages/Profile';
import { Admin } from './pages/Admin';
import { AuthCallback } from './pages/AuthCallback';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useEffect } from 'react';
import './App.css';

// Component to handle WorkOS callbacks at root path
function RootHandler() {
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');
    
    // Check if this is a WorkOS callback
    if (code && state) {
      try {
        const stateData = JSON.parse(state);
        if (stateData.source === 'workos') {
          // Redirect to auth callback page with parameters
          window.location.href = `/auth/callback${window.location.search}`;
          return;
        }
      } catch (e) {
        // Invalid state, continue to Home
      }
    }
  }, []);
  
  return <Home />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Layout>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<RootHandler />} />
              <Route path="/snippets" element={<Snippets />} />
              <Route path="/snippets/:id" element={<SnippetDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/auth/callback" element={<AuthCallback />} />
              
              {/* Protected routes */}
              <Route path="/submit" element={
                <ProtectedRoute>
                  <Submit />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              
              {/* Admin routes */}
              <Route path="/admin" element={
                <ProtectedRoute requireAdmin>
                  <Admin />
                </ProtectedRoute>
              } />
            </Routes>
          </Layout>
          <Toaster position="top-right" richColors />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

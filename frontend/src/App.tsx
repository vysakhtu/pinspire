import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Auth } from './pages/Auth';
import { Profile } from './pages/Profile';
import { CreatePin } from './pages/CreatePin';
import { PinDetail } from './pages/PinDetail';

const AppContent: React.FC = () => {
  const location = useLocation();
  const { loading } = useAuth();

  // Hide navigation bar on the Auth page for a cleaner visual layout
  const showNavbar = location.pathname !== '/auth';

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: 'var(--bg-main)',
        color: 'var(--text-main)',
        fontFamily: 'var(--font-body)'
      }}>
        <div style={{
          backgroundColor: 'var(--primary)',
          color: '#fff',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          fontSize: '28px',
          fontFamily: 'var(--font-display)',
          boxShadow: '0 4px 10px rgba(230, 0, 35, 0.3)',
          animation: 'pulse 1.2s infinite ease-in-out',
          marginBottom: '16px'
        }}>
          P
        </div>
        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>Loading Pinspire...</span>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {showNavbar && <Navbar />}
      
      <main style={{ flex: 1, width: '100%' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/profile/:username" element={<Profile />} />
          <Route path="/create" element={<CreatePin />} />
          <Route path="/pin/:id" element={<PinDetail />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, LogOut, Plus } from 'lucide-react';

interface NavbarProps {
  onSearchChange?: (search: string) => void;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  // Synchronize input with URL query param changes
  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/');
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    navigate('/');
  };

  return (
    <nav className="glass" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 24px',
      margin: '0 0 16px 0',
      borderRadius: '0 0 var(--radius-md) var(--radius-md)',
      height: '80px'
    }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
        <div style={{
          backgroundColor: 'var(--primary)',
          color: '#fff',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          fontSize: '22px',
          fontFamily: 'var(--font-display)',
          boxShadow: '0 4px 10px rgba(230, 0, 35, 0.3)'
        }}>
          P
        </div>
        <span style={{
          fontWeight: 800,
          fontSize: '22px',
          fontFamily: 'var(--font-display)',
          color: 'var(--text-main)',
          letterSpacing: '-0.5px',
          display: 'none',
          WebkitUserSelect: 'none',
          userSelect: 'none'
        }} className="logo-text">
          Pinspire
        </span>
      </Link>

      <style>{`
        @media (min-width: 600px) {
          .logo-text { display: inline !important; }
        }
      `}</style>

      {/* Navigation Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginLeft: '16px' }}>
        <Link to="/" className="btn btn-ghost" style={{ fontWeight: 600, padding: '10px 16px' }}>
          Explore
        </Link>
        {isAuthenticated && (
          <Link to="/create" className="btn btn-primary" style={{ display: 'flex', gap: '6px', padding: '10px 18px' }}>
            <Plus size={18} />
            <span>Create</span>
          </Link>
        )}
      </div>

      {/* Search Input bar */}
      <form onSubmit={handleSearchSubmit} style={{
        flex: 1,
        margin: '0 20px',
        position: 'relative',
        maxWidth: '700px'
      }}>
        <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
          <Search size={18} />
        </div>
        <input
          type="text"
          placeholder="Search for ideas, designs, photography..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-field"
          style={{
            paddingLeft: '46px',
            borderRadius: '24px',
            border: 'none',
            fontSize: '15px'
          }}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClearSearch}
            style={{
              position: 'absolute',
              right: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-light)',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px'
            }}
          >
            Clear
          </button>
        )}
      </form>

      {/* Profile & Auth Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {isAuthenticated && user ? (
          <>
            <Link to={`/profile/${user.username}`} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px',
              borderRadius: '24px',
              transition: 'background-color var(--transition-fast)'
            }} className="btn-ghost">
              <img
                src={user.avatar}
                alt={user.username}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--border-color)'
                }}
              />
              <span style={{ fontSize: '14px', fontWeight: 600, display: 'none' }} className="username-nav">
                {user.username}
              </span>
            </Link>
            <style>{`
              @media (min-width: 900px) {
                .username-nav { display: inline !important; }
              }
            `}</style>
            <button
              onClick={logout}
              className="btn btn-ghost"
              title="Logout"
              style={{
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)'
              }}
            >
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <Link to="/auth" className="btn btn-primary" style={{ padding: '10px 20px', borderRadius: '24px' }}>
            Log in
          </Link>
        )}
      </div>
    </nav>
  );
};

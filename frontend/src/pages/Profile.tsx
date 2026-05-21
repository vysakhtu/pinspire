import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth, API_URL } from '../context/AuthContext';
import { MasonryGrid } from '../components/MasonryGrid';
import type { PinItem } from '../components/PinCard';
import { Calendar, Bookmark, FileImage } from 'lucide-react';

interface ProfileData {
  user: {
    id: string;
    username: string;
    avatar: string;
    bio?: string;
    createdAt: string;
    _count: {
      pins: number;
      saves: number;
    };
  };
  createdPins: PinItem[];
  savedPins: PinItem[];
}

export const Profile: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'created' | 'saved'>('created');

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_URL}/users/${username}/profile`);
        if (!response.ok) {
          throw new Error('User profile not found.');
        }
        const data = await response.json();
        setProfile(data);
      } catch (err: any) {
        console.error('Error fetching profile:', err);
        setError(err.message || 'Error loading user profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  if (loading) {
    return (
      <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 24px', textAlign: 'center' }}>
        <div style={{
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          backgroundColor: 'var(--bg-input)',
          margin: '0 auto 24px auto',
          animation: 'pulse 1.5s ease-in-out infinite'
        }} />
        <div style={{ height: '24px', backgroundColor: 'var(--bg-input)', width: '200px', margin: '0 auto 12px auto', borderRadius: '4px' }} />
        <div style={{ height: '14px', backgroundColor: 'var(--bg-input)', width: '300px', margin: '0 auto 40px auto', borderRadius: '4px' }} />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div style={{ maxWidth: '600px', margin: '60px auto', padding: '0 24px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--primary)', marginBottom: '16px' }}>{error || 'Profile not available'}</h2>
        <button onClick={() => navigate('/')} className="btn btn-secondary">
          Go back Home
        </button>
      </div>
    );
  }

  const { user, createdPins, savedPins } = profile;
  const isOwnProfile = currentUser?.id === user.id;

  return (
    <div style={{ padding: '0 24px 60px 24px' }} className="animate-fade-in">
      
      {/* Profile Header Details */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        marginTop: '20px',
        marginBottom: '40px'
      }}>
        {/* Avatar */}
        <img
          src={user.avatar}
          alt={user.username}
          style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: '4px solid var(--bg-card)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
            marginBottom: '16px'
          }}
        />

        {/* Username */}
        <h1 style={{
          fontSize: '32px',
          fontWeight: 800,
          fontFamily: 'var(--font-display)',
          marginBottom: '8px',
          color: 'var(--text-main)'
        }}>
          {user.username}
        </h1>

        {/* Meta Stats Row */}
        <div style={{
          display: 'flex',
          gap: '16px',
          fontSize: '13px',
          color: 'var(--text-muted)',
          marginBottom: '16px',
          fontWeight: 500
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={14} />
            Joined {new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
          </span>
        </div>

        {/* Bio */}
        {user.bio ? (
          <p style={{
            fontSize: '15px',
            lineHeight: '1.6',
            color: 'var(--text-muted)',
            maxWidth: '480px',
            marginBottom: '24px'
          }}>
            {user.bio}
          </p>
        ) : (
          <p style={{
            fontSize: '14px',
            color: 'var(--text-light)',
            fontStyle: 'italic',
            marginBottom: '24px'
          }}>
            No bio description written yet.
          </p>
        )}

        {/* Edit profile if own */}
        {isOwnProfile && (
          <button 
            onClick={() => navigate('/create')}
            className="btn btn-secondary"
            style={{ borderRadius: '24px', padding: '10px 20px', fontSize: '14px' }}
          >
            Create New Pin
          </button>
        )}
      </div>

      {/* Tabs Selection Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '12px',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '1px',
        marginBottom: '32px'
      }}>
        <button
          onClick={() => setActiveTab('created')}
          style={{
            background: 'none',
            border: 'none',
            padding: '12px 20px',
            fontWeight: 700,
            fontSize: '15px',
            cursor: 'pointer',
            color: activeTab === 'created' ? 'var(--text-main)' : 'var(--text-light)',
            borderBottom: activeTab === 'created' ? '3px solid var(--text-main)' : '3px solid transparent',
            transition: 'all var(--transition-fast)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <FileImage size={16} />
          <span>Created ({createdPins.length})</span>
        </button>
        
        <button
          onClick={() => setActiveTab('saved')}
          style={{
            background: 'none',
            border: 'none',
            padding: '12px 20px',
            fontWeight: 700,
            fontSize: '15px',
            cursor: 'pointer',
            color: activeTab === 'saved' ? 'var(--text-main)' : 'var(--text-light)',
            borderBottom: activeTab === 'saved' ? '3px solid var(--text-main)' : '3px solid transparent',
            transition: 'all var(--transition-fast)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Bookmark size={16} />
          <span>Saved ({savedPins.length})</span>
        </button>
      </div>

      {/* Active Tab Grid displaying */}
      <div>
        {activeTab === 'created' ? (
          <MasonryGrid pins={createdPins} savedPinIds={savedPins.map(p => p.id)} loading={false} />
        ) : (
          <MasonryGrid pins={savedPins} savedPinIds={savedPins.map(p => p.id)} loading={false} />
        )}
      </div>
      
    </div>
  );
};

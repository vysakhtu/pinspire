import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MasonryGrid } from '../components/MasonryGrid';
import { API_URL, useAuth } from '../context/AuthContext';
import type { PinItem } from '../components/PinCard';

const CATEGORIES = ['All', 'Nature', 'Travel', 'Interior Design', 'Minimalism', 'Art', 'Aesthetics'];

export const Home: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [pins, setPins] = useState<PinItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedPinIds, setSavedPinIds] = useState<string[]>([]);

  const activeCategory = searchParams.get('category') || 'All';
  const searchQuery = searchParams.get('search') || '';

  // Fetch all pins matching filters
  useEffect(() => {
    const fetchPins = async () => {
      setLoading(true);
      setError(null);
      try {
        let url = `${API_URL}/pins?`;
        if (activeCategory && activeCategory !== 'All') {
          url += `category=${encodeURIComponent(activeCategory)}&`;
        }
        if (searchQuery) {
          url += `search=${encodeURIComponent(searchQuery)}&`;
        }

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to retrieve pins feed.');
        }

        const data = await response.json();
        setPins(data);
      } catch (err: any) {
        console.error('Fetch pins error:', err);
        setError(err.message || 'Something went wrong while fetching content.');
      } finally {
        setLoading(false);
      }
    };

    fetchPins();
  }, [activeCategory, searchQuery]);

  // Fetch the current user's profile to know which pins they've saved
  useEffect(() => {
    const fetchUserSaves = async () => {
      if (!user) {
        setSavedPinIds([]);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/users/${user.username}/profile`);
        if (response.ok) {
          const data = await response.json();
          const saves = data.savedPins || [];
          setSavedPinIds(saves.map((p: any) => p.id));
        }
      } catch (err) {
        console.error('Error fetching user saves:', err);
      }
    };

    fetchUserSaves();
  }, [user]);

  const handleCategorySelect = (category: string) => {
    // Keep search query if it exists
    const newParams: Record<string, string> = {};
    if (category !== 'All') {
      newParams.category = category;
    }
    if (searchQuery) {
      newParams.search = searchQuery;
    }
    setSearchParams(newParams);
  };

  return (
    <div style={{ padding: '0 24px 40px 24px' }} className="animate-fade-in">
      {/* Category Chips Selection */}
      {!searchQuery && (
        <div className="category-container">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategorySelect(cat)}
              className={`category-chip ${activeCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {searchQuery && (
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-muted)' }}>
            Search results for:{' '}
            <span style={{ color: 'var(--text-main)', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
              "{searchQuery}"
            </span>
          </h2>
        </div>
      )}

      {/* Main Grid display */}
      {error ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--primary)' }}>
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn btn-secondary" 
            style={{ marginTop: '16px' }}
          >
            Retry Loading
          </button>
        </div>
      ) : (
        <MasonryGrid 
          pins={pins} 
          savedPinIds={savedPinIds} 
          loading={loading} 
        />
      )}
    </div>
  );
};

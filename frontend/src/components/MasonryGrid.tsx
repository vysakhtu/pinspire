import React from 'react';
import { PinCard } from './PinCard';
import type { PinItem } from './PinCard';

interface MasonryGridProps {
  pins: PinItem[];
  savedPinIds?: string[];
  loading?: boolean;
}

export const MasonryGrid: React.FC<MasonryGridProps> = ({ pins, savedPinIds = [], loading = false }) => {
  if (loading) {
    return (
      <div className="masonry-columns">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="masonry-item" style={{ breakInside: 'avoid' }}>
            <div style={{
              height: idx % 2 === 0 ? '250px' : '360px',
              backgroundColor: 'var(--bg-input)',
              borderRadius: 'var(--radius-lg)',
              animation: 'pulse 1.5s ease-in-out infinite',
              marginBottom: '10px'
            }} />
            <div style={{ height: '14px', backgroundColor: 'var(--bg-input)', width: '70%', borderRadius: '4px', marginBottom: '6px' }} />
            <div style={{ height: '10px', backgroundColor: 'var(--bg-input)', width: '40%', borderRadius: '4px' }} />
          </div>
        ))}
      </div>
    );
  }

  if (pins.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '80px 20px',
        color: 'var(--text-muted)'
      }}>
        <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>No inspiration found</h3>
        <p style={{ fontSize: '14px' }}>Try adjusting your search queries or category filters!</p>
      </div>
    );
  }

  return (
    <div className="masonry-columns animate-scale-in">
      {pins.map((pin) => {
        const isSaved = savedPinIds.includes(pin.id);
        return (
          <PinCard 
            key={pin.id} 
            pin={pin} 
            initialSaved={isSaved} 
          />
        );
      })}
    </div>
  );
};

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, API_URL } from '../context/AuthContext';
import { ExternalLink, Download } from 'lucide-react';

export interface PinItem {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  destinationUrl?: string;
  category: string;
  creatorId: string;
  creator: {
    username: string;
    avatar: string;
  };
  _count?: {
    likes: number;
    saves: number;
    comments: number;
  };
}

interface PinCardProps {
  pin: PinItem;
  initialSaved?: boolean;
}

export const PinCard: React.FC<PinCardProps> = ({ pin, initialSaved = false }) => {
  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(initialSaved);
  const [isHovered, setIsHovered] = useState(false);

  const getImgSrc = (url: string) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `http://localhost:5000${url}`;
  };

  const handleSaveToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/pins/${pin.id}/save`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setIsSaved(data.saved);
      }
    } catch (err) {
      console.error('Error toggling save status:', err);
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // In a production app, fetch the image as a blob and download it.
    // For now, we will open the image in a new tab.
    window.open(getImgSrc(pin.imageUrl), '_blank');
  };

  return (
    <div
      className="masonry-item animate-fade-in"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        cursor: 'pointer',
        position: 'relative'
      }}
      onClick={() => navigate(`/pin/${pin.id}`)}
    >
      {/* Card Visual container */}
      <div style={{
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        backgroundColor: 'var(--border-color)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
        transition: 'transform var(--transition-smooth), box-shadow var(--transition-fast)'
      }}
      className="pin-card-media"
      >
        <img
          src={getImgSrc(pin.imageUrl)}
          alt={pin.title}
          loading="lazy"
          style={{
            width: '100%',
            display: 'block',
            objectFit: 'cover',
            minHeight: '150px'
          }}
        />

        {/* Dynamic Hover Overlay */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          opacity: isHovered ? 1 : 0,
          transition: 'opacity var(--transition-fast)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '16px',
          zIndex: 2
        }}>
          {/* Top of overlay: Save button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={handleSaveToggle}
              className="btn"
              style={{
                backgroundColor: isSaved ? 'var(--text-main)' : 'var(--primary)',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: '24px',
                fontSize: '14px',
                fontWeight: 700,
                border: 'none',
                boxShadow: '0 4px 10px rgba(0,0,0,0.15)'
              }}
            >
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>

          {/* Bottom of overlay: Destination url & Actions */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%'
          }}>
            {pin.destinationUrl ? (
              <a
                href={pin.destinationUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.85)',
                  color: 'hsl(0, 0%, 13%)',
                  padding: '6px 12px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  maxWidth: '160px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                <ExternalLink size={12} />
                <span>{pin.destinationUrl.replace(/https?:\/\/(www\.)?/, '').split('/')[0]}</span>
              </a>
            ) : (
              <div />
            )}

            <button
              onClick={handleDownload}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.85)',
                color: 'hsl(0, 0%, 13%)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
              title="Download image"
            >
              <Download size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Title & Creator below image */}
      <div style={{ padding: '8px 4px 0 4px' }}>
        <h4 style={{
          fontSize: '14px',
          fontWeight: 600,
          lineHeight: '1.2',
          marginBottom: '4px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {pin.title}
        </h4>
        <Link
          to={`/profile/${pin.creator.username}`}
          onClick={(e) => e.stopPropagation()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <img
            src={pin.creator.avatar}
            alt={pin.creator.username}
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              objectFit: 'cover'
            }}
          />
          <span style={{
            fontSize: '12px',
            color: 'var(--text-muted)',
            fontWeight: 500
          }}>
            {pin.creator.username}
          </span>
        </Link>
      </div>

      <style>{`
        .pin-card-media:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.08);
        }
      `}</style>
    </div>
  );
};

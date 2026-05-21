import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth, API_URL } from '../context/AuthContext';
import { Heart, ExternalLink, Download, ArrowLeft, Send } from 'lucide-react';
import { MasonryGrid } from '../components/MasonryGrid';
import type { PinItem } from '../components/PinCard';

interface CommentItem {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatar: string;
  };
}

interface DetailedPin extends PinItem {
  comments: CommentItem[];
  hasLiked: boolean;
  hasSaved: boolean;
  _count: {
    likes: number;
    saves: number;
    comments: number;
  };
}

export const PinDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { token, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [pin, setPin] = useState<DetailedPin | null>(null);
  const [relatedPins, setRelatedPins] = useState<PinItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interaction states
  const [hasLiked, setHasLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [hasSaved, setHasSaved] = useState(false);
  
  // Comment states
  const [commentContent, setCommentContent] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const getImgSrc = (url: string) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `http://localhost:5000${url}`;
  };

  useEffect(() => {
    const fetchPinDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const headers: Record<string, string> = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}/pins/${id}`, { headers });
        if (!response.ok) {
          throw new Error('Pin not found or deleted.');
        }

        const data = await response.json();
        setPin(data);
        setHasLiked(data.hasLiked);
        setLikesCount(data._count.likes);
        setHasSaved(data.hasSaved);

        // Fetch related pins after detail is loaded
        fetchRelatedPins(data.category, data.id);
      } catch (err: any) {
        console.error('Fetch pin detail error:', err);
        setError(err.message || 'Something went wrong while retrieving details.');
      } finally {
        setLoading(false);
      }
    };

    fetchPinDetails();
  }, [id, token]);

  const fetchRelatedPins = async (category: string, currentPinId: string) => {
    setRelatedLoading(true);
    try {
      const response = await fetch(`${API_URL}/pins?category=${encodeURIComponent(category)}`);
      if (response.ok) {
        const data = await response.json();
        // Filter out current pin
        const filtered = data.filter((p: PinItem) => p.id !== currentPinId);
        setRelatedPins(filtered.slice(0, 10)); // limit to 10 suggestions
      }
    } catch (err) {
      console.error('Error fetching suggestions:', err);
    } finally {
      setRelatedLoading(false);
    }
  };

  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/pins/${id}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setHasLiked(data.liked);
        setLikesCount(prev => data.liked ? prev + 1 : Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Error toggling like status:', err);
    }
  };

  const handleSaveToggle = async () => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/pins/${id}/save`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setHasSaved(data.saved);
      }
    } catch (err) {
      console.error('Error toggling save status:', err);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    if (!commentContent.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await fetch(`${API_URL}/pins/${id}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: commentContent.trim() })
      });

      if (response.ok) {
        const newComment = await response.json();
        // Append newly created comment to state
        if (pin) {
          setPin({
            ...pin,
            comments: [newComment, ...pin.comments]
          });
        }
        setCommentContent('');
      }
    } catch (err) {
      console.error('Error submitting comment:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDownload = () => {
    if (pin) {
      window.open(getImgSrc(pin.imageUrl), '_blank');
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 24px', textAlign: 'center' }}>
        <div style={{
          height: '450px',
          backgroundColor: 'var(--bg-input)',
          borderRadius: 'var(--radius-lg)',
          animation: 'pulse 1.5s ease-in-out infinite'
        }} />
      </div>
    );
  }

  if (error || !pin) {
    return (
      <div style={{ maxWidth: '600px', margin: '60px auto', padding: '0 24px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--primary)', marginBottom: '16px' }}>{error || 'Pin details not available'}</h2>
        <button onClick={() => navigate('/')} className="btn btn-secondary">
          Back to Explore
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '10px 24px 80px 24px' }} className="animate-fade-in">
      
      {/* Navigation Bar */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
        <button onClick={() => navigate(-1)} className="btn btn-ghost" style={{ borderRadius: '50%', width: '40px', height: '40px', padding: 0 }}>
          <ArrowLeft size={20} />
        </button>
        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>Back</span>
      </div>

      {/* Main Split Panel Card */}
      <div className="glass detail-card" style={{
        display: 'flex',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        boxShadow: 'var(--glass-shadow)',
        border: '1px solid var(--glass-border)',
        minHeight: '600px',
        marginBottom: '60px'
      }}>
        
        {/* Left Side: Photo Display */}
        <div className="detail-media-pane" style={{
          flex: 1.1,
          backgroundColor: 'var(--bg-input)',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          maxHeight: '800px',
          overflow: 'hidden'
        }}>
          <img
            src={getImgSrc(pin.imageUrl)}
            alt={pin.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: 'block'
            }}
          />
        </div>

        {/* Right Side: Interactions & Content */}
        <div style={{
          flex: 1,
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: 'var(--bg-card)',
          borderLeft: '1px solid var(--border-color)'
        }}>
          
          {/* Top Actions Panel */}
          <div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '28px'
            }}>
              {/* Share & Download Toolbar */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={handleDownload}
                  className="btn btn-ghost"
                  title="Download Image"
                  style={{ borderRadius: '50%', width: '40px', height: '40px', padding: 0, color: 'var(--text-muted)' }}
                >
                  <Download size={20} />
                </button>
                {pin.destinationUrl && (
                  <a
                    href={pin.destinationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost"
                    title="Visit site"
                    style={{ borderRadius: '50%', width: '40px', height: '40px', padding: 0, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <ExternalLink size={20} />
                  </a>
                )}
              </div>

              {/* Likes & Save Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  onClick={handleLikeToggle}
                  className="btn btn-ghost"
                  style={{
                    borderRadius: '24px',
                    padding: '8px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: hasLiked ? 'var(--primary)' : 'var(--text-muted)',
                    backgroundColor: hasLiked ? 'rgba(230,0,35,0.06)' : 'transparent',
                    border: 'none'
                  }}
                >
                  <Heart size={20} fill={hasLiked ? 'var(--primary)' : 'none'} />
                  <span style={{ fontWeight: 700, fontSize: '14px' }}>{likesCount}</span>
                </button>

                <button
                  onClick={handleSaveToggle}
                  className="btn"
                  style={{
                    backgroundColor: hasSaved ? 'var(--text-main)' : 'var(--primary)',
                    color: '#fff',
                    padding: '10px 20px',
                    borderRadius: '24px',
                    fontSize: '14px',
                    fontWeight: 700,
                    border: 'none',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                  }}
                >
                  {hasSaved ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            {/* Destination URL domain header */}
            {pin.destinationUrl && (
              <a
                href={pin.destinationUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: '13px',
                  color: 'var(--text-muted)',
                  textDecoration: 'underline',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  marginBottom: '12px'
                }}
              >
                <span>{pin.destinationUrl.replace(/https?:\/\/(www\.)?/, '').split('/')[0]}</span>
                <ExternalLink size={12} />
              </a>
            )}

            {/* Title & Description */}
            <h1 style={{
              fontSize: '32px',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
              lineHeight: '1.2',
              marginBottom: '12px',
              color: 'var(--text-main)'
            }}>
              {pin.title}
            </h1>
            
            {pin.description && (
              <p style={{
                fontSize: '15px',
                lineHeight: '1.6',
                color: 'var(--text-muted)',
                marginBottom: '32px',
                whiteSpace: 'pre-line'
              }}>
                {pin.description}
              </p>
            )}

            {/* Creator Badge */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '28px',
              borderBottom: '1px solid var(--border-color)',
              marginBottom: '28px'
            }}>
              <Link to={`/profile/${pin.creator.username}`} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img
                  src={pin.creator.avatar}
                  alt={pin.creator.username}
                  style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-main)' }}>{pin.creator.username}</h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Creator</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Comments Panel */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '200px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Comments</span>
              <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>
                ({pin.comments.length})
              </span>
            </h3>

            {/* Comments Scrollable box */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              maxHeight: '220px',
              paddingRight: '6px',
              marginBottom: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }} className="comments-scroll-list">
              {pin.comments.length === 0 ? (
                <p style={{ fontSize: '14px', color: 'var(--text-light)', fontStyle: 'italic', margin: 'auto 0' }}>
                  No comments yet. Share your thoughts!
                </p>
              ) : (
                pin.comments.map((comm) => (
                  <div key={comm.id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }} className="animate-fade-in">
                    <Link to={`/profile/${comm.user.username}`}>
                      <img
                        src={comm.user.avatar}
                        alt={comm.user.username}
                        style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                    </Link>
                    <div style={{
                      backgroundColor: 'var(--bg-input)',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      flex: 1
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <Link to={`/profile/${comm.user.username}`} style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-main)' }}>
                          {comm.user.username}
                        </Link>
                        <span style={{ fontSize: '10px', color: 'var(--text-light)' }}>
                          {new Date(comm.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <p style={{ fontSize: '13px', lineHeight: '1.4', color: 'var(--text-muted)' }}>
                        {comm.content}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Write comment input block */}
            {isAuthenticated && user ? (
              <form onSubmit={handleCommentSubmit} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <img
                  src={user.avatar}
                  alt={user.username}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div style={{ position: 'relative', flex: 1 }}>
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    className="input-field"
                    style={{
                      borderRadius: '24px',
                      paddingRight: '44px',
                      paddingTop: '10px',
                      paddingBottom: '10px',
                      fontSize: '14px'
                    }}
                  />
                  <button
                    type="submit"
                    disabled={submittingComment || !commentContent.trim()}
                    style={{
                      position: 'absolute',
                      right: '6px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'var(--primary)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '50%',
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      opacity: commentContent.trim() ? 1 : 0.4
                    }}
                  >
                    <Send size={14} />
                  </button>
                </div>
              </form>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '12px',
                backgroundColor: 'var(--bg-input)',
                borderRadius: 'var(--radius-md)',
                fontSize: '13px',
                color: 'var(--text-muted)'
              }}>
                Please <Link to="/auth" style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'underline' }}>log in</Link> to join the discussion.
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Suggestion Feed Section */}
      <div>
        <h2 style={{
          fontSize: '22px',
          fontWeight: 800,
          fontFamily: 'var(--font-display)',
          marginBottom: '24px',
          textAlign: 'center'
        }}>
          More like this
        </h2>
        {relatedLoading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-light)' }}>Finding related inspiration...</span>
          </div>
        ) : (
          <MasonryGrid pins={relatedPins} loading={false} />
        )}
      </div>

      <style>{`
        @media (max-width: 900px) {
          .detail-card {
            flex-direction: column !important;
          }
          .detail-content-pane {
            border-left: none !important;
            border-top: 1px solid var(--border-color) !important;
            padding: 24px !important;
          }
          .detail-media-pane {
            max-height: 480px !important;
          }
        }
      `}</style>
    </div>
  );
};

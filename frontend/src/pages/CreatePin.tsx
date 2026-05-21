import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API_URL } from '../context/AuthContext';
import { Upload, ArrowLeft, Link2 } from 'lucide-react';

const CATEGORIES = ['Nature', 'Travel', 'Interior Design', 'Minimalism', 'Art', 'Aesthetics', 'Other'];

export const CreatePin: React.FC = () => {
  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Route guarding: redirect if not logged in
  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth');
    }
  }, [isAuthenticated, navigate]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [destinationUrl, setDestinationUrl] = useState('');
  const [category, setCategory] = useState('Nature');
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        setErrorMsg('');
      } else {
        setErrorMsg('Please upload an image file (PNG, JPEG, WEBP, GIF).');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setErrorMsg('');
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please upload an image for your pin.');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('Please write a title for your pin.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('destinationUrl', destinationUrl.trim());
    formData.append('category', category);

    try {
      const response = await fetch(`${API_URL}/pins`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        navigate('/');
      } else {
        setErrorMsg(data.message || 'Failed to create pin.');
      }
    } catch (err) {
      console.error('Error creating pin:', err);
      setErrorMsg('Could not upload pin. Server is currently unreachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', padding: '10px 24px 60px 24px' }} className="animate-fade-in">
      
      {/* Header toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button onClick={() => navigate(-1)} className="btn btn-ghost" style={{ borderRadius: '50%', width: '40px', height: '40px', padding: 0 }}>
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-display)' }}>Create a Pin</h1>
      </div>

      {errorMsg && (
        <div style={{
          backgroundColor: 'rgba(230, 0, 35, 0.1)',
          color: 'var(--primary)',
          padding: '14px 20px',
          borderRadius: 'var(--radius-md)',
          fontSize: '14px',
          fontWeight: 600,
          marginBottom: '24px',
          borderLeft: '4px solid var(--primary)'
        }}>
          {errorMsg}
        </div>
      )}

      {/* Main card panel */}
      <form onSubmit={handleSubmit} className="glass create-pin-card" style={{
        display: 'flex',
        borderRadius: 'var(--radius-lg)',
        padding: '40px',
        gap: '40px',
        boxShadow: 'var(--glass-shadow)',
        border: '1px solid var(--glass-border)'
      }}>
        
        {/* Left Side: Upload zone */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={triggerFileInput}
            style={{
              flex: 1,
              minHeight: '380px',
              backgroundColor: dragActive ? 'rgba(230, 0, 35, 0.04)' : 'var(--bg-input)',
              border: `2px dashed ${dragActive ? 'var(--primary)' : 'var(--border-color)'}`,
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              overflow: 'hidden',
              position: 'relative',
              transition: 'all var(--transition-smooth)'
            }}
            className="upload-dropzone"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              style={{ display: 'none' }}
            />

            {previewUrl ? (
              <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                <img
                  src={previewUrl}
                  alt="Upload preview"
                  style={{
                    width: '100%',
                    height: '100%',
                    maxHeight: '450px',
                    objectFit: 'contain',
                    display: 'block'
                  }}
                />
                
                {/* Hover overlay to change image */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: 0,
                  transition: 'opacity var(--transition-fast)'
                }} className="image-preview-overlay">
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="btn btn-primary"
                    style={{ padding: '10px 20px', borderRadius: '24px' }}
                  >
                    Change Image
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px', textAlign: 'center' }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '16px',
                  color: 'var(--text-muted)'
                }}>
                  <Upload size={24} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '6px' }}>
                  Drag and drop or click to upload
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-light)', maxWidth: '220px', lineHeight: '1.5' }}>
                  We recommend high quality images (PNG, JPG, WEBP, GIF) under 5MB.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Inputs */}
        <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: '24px' }} className="create-inputs-container">
          
          {/* Title */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Title</label>
            <input
              type="text"
              placeholder="Add a catchy title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              style={{
                fontSize: '22px',
                fontWeight: 700,
                fontFamily: 'var(--font-display)',
                padding: '12px 0',
                border: 'none',
                borderBottom: '2px solid var(--border-color)',
                borderRadius: 0,
                backgroundColor: 'transparent'
              }}
              required
            />
          </div>

          {/* Description */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Description (Optional)</label>
            <textarea
              placeholder="Tell everyone what your pin is about..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field"
              rows={4}
              style={{
                resize: 'none',
                padding: '12px 0',
                border: 'none',
                borderBottom: '2px solid var(--border-color)',
                borderRadius: 0,
                backgroundColor: 'transparent',
                lineHeight: '1.6'
              }}
            />
          </div>

          {/* Destination URL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Destination Link (Optional)</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }}>
                <Link2 size={16} />
              </span>
              <input
                type="url"
                placeholder="Add a landing page link (e.g. https://mywebsite.com)"
                value={destinationUrl}
                onChange={(e) => setDestinationUrl(e.target.value)}
                className="input-field"
                style={{
                  paddingLeft: '28px',
                  border: 'none',
                  borderBottom: '2px solid var(--border-color)',
                  borderRadius: 0,
                  backgroundColor: 'transparent'
                }}
              />
            </div>
          </div>

          {/* Category Dropdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
              style={{
                cursor: 'pointer',
                borderRadius: 'var(--radius-md)'
              }}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Submit Action */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{
                padding: '14px 28px',
                borderRadius: '28px',
                fontWeight: 700,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Publishing...' : 'Publish Pin'}
            </button>
          </div>
        </div>
      </form>

      <style>{`
        .upload-dropzone:hover .image-preview-overlay {
          opacity: 1 !important;
        }
        @media (max-width: 768px) {
          .create-pin-card {
            flex-direction: column !important;
            padding: 24px !important;
            gap: 24px !important;
          }
          .upload-dropzone {
            min-height: 250px !important;
          }
        }
      `}</style>
    </div>
  );
};

import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const STATUSES = [
  { value: 'draft', label: '📝 Draft', desc: 'Only you can see this' },
  { value: 'active', label: '🟢 Active', desc: 'Publicly visible' },
  { value: 'inactive', label: '🔴 Inactive', desc: 'Hidden from public' },
];

export default function PostEditor({ initialData, isEditing }) {
  const navigate = useNavigate();
  const fileInputRef = useRef();
  const [form, setForm] = useState({
    title: initialData?.title || '',
    content: initialData?.content || '',
    tags: initialData?.tags?.join(', ') || '',
    status: initialData?.status || 'draft',
    excerpt: initialData?.excerpt || '',
    coverImage: initialData?.coverImage || null,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState(initialData?.coverImage?.url || null);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const preview = URL.createObjectURL(file);
    setImagePreview(preview);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/posts/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm(f => ({ ...f, coverImage: { url: res.data.url, publicId: res.data.publicId } }));
    } catch (err) {
      setError('Image upload failed. Check Cloudinary config.');
      setImagePreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setForm(f => ({ ...f, coverImage: null }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (statusOverride) => {
    const status = statusOverride || form.status;
    if (!form.title.trim()) return setError('Title is required');
    if (!form.content.trim()) return setError('Content is required');
    setError(''); setSaving(true);
    try {
      const payload = {
        title: form.title,
        content: form.content,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        status,
        excerpt: form.excerpt,
        coverImage: form.coverImage,
      };
      if (isEditing) {
        await api.put(`/posts/${initialData._id}`, payload);
      } else {
        await api.post('/posts', payload);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container">
      <div className="editor-page">
        {/* Header */}
        <div className="editor-header">
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.6rem', fontWeight: 900 }}>
            {isEditing ? 'Edit Post' : 'New Post'}
          </h1>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-outline" onClick={() => handleSubmit('draft')} disabled={saving}>
              💾 Save Draft
            </button>
            <button className="btn btn-primary" onClick={() => handleSubmit()} disabled={saving}>
              {saving ? 'Saving...' : isEditing ? '✅ Update Post' : '🚀 Publish'}
            </button>
          </div>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem', alignItems: 'start' }}>
          {/* Main editor */}
          <div>
            {/* Title */}
            <div className="editor-card">
              <div className="editor-card-title">Title</div>
              <textarea
                className="title-input"
                name="title"
                placeholder="Your post title..."
                value={form.title}
                onChange={handleChange}
                rows={2}
              />
            </div>

            {/* Content */}
            <div className="editor-card">
              <div className="editor-card-title">Content</div>
              <textarea
                className="form-input"
                name="content"
                placeholder="Write your post content here... (HTML is supported)"
                value={form.content}
                onChange={handleChange}
                rows={18}
                style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '1rem', lineHeight: 1.7, resize: 'vertical', minHeight: 350 }}
              />
              <p style={{ color: 'var(--muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                💡 You can use HTML tags like &lt;b&gt;, &lt;i&gt;, &lt;h2&gt;, &lt;blockquote&gt;, &lt;ul&gt;, &lt;img&gt; etc.
              </p>
            </div>

            {/* Excerpt */}
            <div className="editor-card">
              <div className="editor-card-title">Excerpt (optional)</div>
              <textarea
                className="form-input"
                name="excerpt"
                placeholder="Short description shown in post listings..."
                value={form.excerpt}
                onChange={handleChange}
                rows={3}
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Status */}
            <div className="editor-card">
              <div className="editor-card-title">Status</div>
              {STATUSES.map(s => (
                <label key={s.value} style={{
                  display: 'flex', alignItems: 'center', gap: '0.8rem',
                  padding: '0.7rem', borderRadius: 10, cursor: 'pointer', marginBottom: '0.4rem',
                  background: form.status === s.value ? 'var(--accent-light)' : 'transparent',
                  border: `1.5px solid ${form.status === s.value ? 'var(--accent)' : 'var(--border)'}`,
                  transition: 'all 0.15s',
                }}>
                  <input type="radio" name="status" value={s.value} checked={form.status === s.value}
                    onChange={handleChange} style={{ display: 'none' }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.label}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{s.desc}</div>
                  </div>
                </label>
              ))}
            </div>

            {/* Cover image */}
            <div className="editor-card">
              <div className="editor-card-title">Cover Image</div>
              <div className="image-upload-area" onClick={() => !imagePreview && fileInputRef.current?.click()}>
                {uploading && <div style={{ color: 'var(--muted)' }}>⏳ Uploading...</div>}
                {!uploading && imagePreview ? (
                  <>
                    <img src={imagePreview} alt="cover" />
                    <button className="image-preview-remove" onClick={e => { e.stopPropagation(); handleRemoveImage(); }}>✕</button>
                  </>
                ) : !uploading && (
                  <div style={{ color: 'var(--muted)' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🖼️</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Click to upload</div>
                    <div style={{ fontSize: '0.78rem' }}>JPG, PNG, WebP · Max 5MB</div>
                  </div>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
            </div>

            {/* Tags */}
            <div className="editor-card">
              <div className="editor-card-title">Tags</div>
              <input
                type="text"
                name="tags"
                className="form-input"
                placeholder="tech, writing, life..."
                value={form.tags}
                onChange={handleChange}
              />
              <p style={{ color: 'var(--muted)', fontSize: '0.78rem', marginTop: '0.5rem' }}>Comma separated</p>
              {form.tags && (
                <div className="post-tags" style={{ marginTop: '0.6rem' }}>
                  {form.tags.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
                    <span key={tag} className="tag">#{tag}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Comments from '../components/Comments';

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);

  useEffect(() => {
    api.get(`/posts/${id}`)
      .then(res => {
        setPost(res.data);
        setLiked(res.data.isLiked);
        setLikesCount(res.data.likes?.length || 0);
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleLike = async () => {
    if (!user) return navigate('/login');
    if (likeLoading) return;
    setLikeLoading(true);
    try {
      const res = await api.post(`/posts/${id}/like`);
      setLiked(res.data.isLiked);
      setLikesCount(res.data.likes);
    } catch (err) { console.error(err); }
    finally { setLikeLoading(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await api.delete(`/posts/${id}`);
      navigate('/dashboard');
    } catch (err) { alert('Failed to delete post'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!post) return null;

  const isOwner = user && post.author?._id === user._id;
  const initials = post.author?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div style={{ paddingBottom: '4rem' }}>
      <div className="post-detail">
        {/* Back */}
        <div style={{ marginBottom: '1.5rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>← Back</button>
        </div>

        {/* Status badge */}
        {post.status !== 'active' && (
          <div className="alert" style={{ background: 'var(--draft-bg)', color: 'var(--draft-blue)', marginBottom: '1rem', border: '1px solid #bfdbfe' }}>
            📝 This post is <strong>{post.status}</strong> and not publicly visible.
          </div>
        )}

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="post-tags" style={{ marginBottom: '1rem' }}>
            {post.tags.map(tag => <span key={tag} className="tag">#{tag}</span>)}
          </div>
        )}

        {/* Title */}
        <h1 className="post-detail-title">{post.title}</h1>

        {/* Meta */}
        <div className="post-detail-meta">
          <div className="post-author">
            {post.author?.avatar
              ? <img src={post.author.avatar} alt="" className="author-avatar" style={{ width: 42, height: 42 }} />
              : <div className="author-avatar-placeholder" style={{ width: 42, height: 42 }}>{initials}</div>}
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{post.author?.name}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })} · {post.views} views
              </div>
            </div>
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {isOwner && (
              <>
                <Link to={`/edit/${post._id}`} className="btn btn-outline btn-sm">✏️ Edit</Link>
                <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑 Delete</button>
              </>
            )}
          </div>
        </div>

        {/* Cover image */}
        {post.coverImage?.url && (
          <img src={post.coverImage.url} alt={post.title} className="post-detail-cover" />
        )}

        {/* Content */}
        <div
          className="post-detail-content"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Like bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '2px solid var(--border)' }}>
          <button className={`like-btn ${liked ? 'liked' : ''}`} onClick={handleLike} disabled={likeLoading}>
            <span style={{ fontSize: '1.2rem' }}>{liked ? '❤️' : '🤍'}</span>
            <span>{likesCount} {likesCount === 1 ? 'Like' : 'Likes'}</span>
          </button>
          {!user && (
            <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
              <Link to="/login" style={{ color: 'var(--accent)' }}>Sign in</Link> to like this post
            </span>
          )}
        </div>

        {/* Author card */}
        <div style={{ background: 'var(--cream)', borderRadius: 16, padding: '1.5rem', marginTop: '2rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {post.author?.avatar
            ? <img src={post.author.avatar} alt="" style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }} />
            : <div className="author-avatar-placeholder" style={{ width: 56, height: 56, fontSize: '1.1rem', flexShrink: 0 }}>{initials}</div>}
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.2rem' }}>{post.author?.name}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{post.author?.bio || 'Writer on InkFlow'}</div>
          </div>
        </div>

        {/* Comments */}
        <Comments postId={id} />
      </div>
    </div>
  );
}

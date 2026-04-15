import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

export default function PostCard({ post, showStatus = false, actions }) {
  const initials = post.author?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="post-card">
      {post.coverImage?.url ? (
        <img src={post.coverImage.url} alt={post.title} className="post-card-image" />
      ) : (
        <div className="post-card-image-placeholder">📝</div>
      )}
      <div className="post-card-body">
        <div className="post-card-meta">
          {showStatus && (
            <span className={`post-status status-${post.status}`}>
              {post.status === 'active' ? '🟢' : post.status === 'inactive' ? '🔴' : '📝'} {post.status}
            </span>
          )}
          <span className="post-date">
            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </span>
        </div>

        <Link to={`/post/${post._id}`} className="post-card-title">{post.title}</Link>

        <p className="post-card-excerpt">{post.excerpt || post.content?.replace(/<[^>]*>/g, '').slice(0, 120) + '...'}</p>

        {post.tags?.length > 0 && (
          <div className="post-tags">
            {post.tags.slice(0, 3).map(tag => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
        )}

        <div className="post-card-footer">
          <div className="post-author">
            {post.author?.avatar
              ? <img src={post.author.avatar} alt={post.author.name} className="author-avatar" />
              : <div className="author-avatar-placeholder">{initials}</div>
            }
            <span className="author-name">{post.author?.name}</span>
          </div>
          <div className="post-stats">
            <span className="stat">❤️ {post.likes?.length || 0}</span>
            <span className="stat">👁 {post.views || 0}</span>
          </div>
        </div>

        {actions && <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.5rem' }}>{actions}</div>}
      </div>
    </div>
  );
}

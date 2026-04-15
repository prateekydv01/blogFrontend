import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

function CommentItem({ comment, postId, onDelete, currentUser }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replies, setReplies] = useState(comment.replies || []);
  const [liked, setLiked] = useState(comment.likes?.includes(currentUser?._id));
  const [likesCount, setLikesCount] = useState(comment.likes?.length || 0);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);

  const isOwner = currentUser && comment.author?._id === currentUser._id;
  const initials = comment.author?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const handleLike = async () => {
    if (!currentUser) return;
    try {
      const res = await api.post(`/comments/${comment._id}/like`);
      setLiked(res.data.isLiked);
      setLikesCount(res.data.likes);
    } catch (err) { console.error(err); }
  };

  const handleReply = async () => {
    if (!replyText.trim()) return;
    try {
      const res = await api.post('/comments', { postId, content: replyText, parentCommentId: comment._id });
      setReplies(r => [res.data, ...r]);
      setReplyText(''); setReplyOpen(false);
    } catch (err) { console.error(err); }
  };

  const handleEdit = async () => {
    try {
      await api.put(`/comments/${comment._id}`, { content: editText });
      setEditing(false);
      comment.content = editText;
    } catch (err) { console.error(err); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${comment._id}`);
      onDelete(comment._id);
    } catch (err) { console.error(err); }
  };

  return (
    <div className="comment">
      <div className="comment-header">
        <div className="comment-author">
          {comment.author?.avatar
            ? <img src={comment.author.avatar} alt="" className="author-avatar" style={{ width: 32, height: 32 }} />
            : <div className="author-avatar-placeholder" style={{ width: 32, height: 32 }}>{initials}</div>}
          <div>
            <span className="comment-name">{comment.author?.name}</span>
            <span className="comment-date" style={{ display: 'block' }}>
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
          </div>
        </div>
        {isOwner && (
          <div style={{ display: 'flex', gap: '0.3rem' }}>
            <button className="reply-btn" onClick={() => setEditing(e => !e)}>✏️ Edit</button>
            <button className="reply-btn" onClick={handleDelete} style={{ color: 'var(--accent)' }}>🗑 Delete</button>
          </div>
        )}
      </div>

      {editing ? (
        <div style={{ marginBottom: '0.6rem' }}>
          <textarea className="comment-input" value={editText} onChange={e => setEditText(e.target.value)}
            style={{ minHeight: 60, width: '100%' }} />
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
            <button className="btn btn-primary btn-sm" onClick={handleEdit}>Save</button>
            <button className="btn btn-outline btn-sm" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <p className="comment-body">{comment.content}</p>
      )}

      <div className="comment-actions">
        <button className={`reply-btn ${liked ? 'liked' : ''}`} onClick={handleLike}
          style={{ color: liked ? 'var(--accent)' : undefined }}>
          ❤️ {likesCount > 0 ? likesCount : ''}
        </button>
        {currentUser && (
          <button className="reply-btn" onClick={() => setReplyOpen(r => !r)}>💬 Reply</button>
        )}
      </div>

      {replyOpen && (
        <div style={{ marginTop: '0.8rem', display: 'flex', gap: '0.5rem' }}>
          <textarea className="comment-input" placeholder="Write a reply..."
            value={replyText} onChange={e => setReplyText(e.target.value)}
            style={{ minHeight: 60, flex: 1 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <button className="btn btn-primary btn-sm" onClick={handleReply}>Post</button>
            <button className="btn btn-outline btn-sm" onClick={() => setReplyOpen(false)}>Cancel</button>
          </div>
        </div>
      )}

      {replies.length > 0 && (
        <div className="replies">
          {replies.map(reply => (
            <div key={reply._id} className="reply">
              <div className="comment-author" style={{ marginBottom: '0.4rem' }}>
                {reply.author?.avatar
                  ? <img src={reply.author.avatar} alt="" className="author-avatar" style={{ width: 24, height: 24 }} />
                  : <div className="author-avatar-placeholder" style={{ width: 24, height: 24, fontSize: '0.65rem' }}>
                      {reply.author?.name?.slice(0, 2).toUpperCase()}
                    </div>}
                <span className="comment-name" style={{ fontSize: '0.85rem' }}>{reply.author?.name}</span>
                <span className="comment-date" style={{ fontSize: '0.75rem' }}>
                  · {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                </span>
              </div>
              <p className="comment-body" style={{ fontSize: '0.9rem' }}>{reply.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Comments({ postId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/comments/post/${postId}`)
      .then(res => setComments(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [postId]);

  const handleSubmit = async () => {
    if (!newComment.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await api.post('/comments', { postId, content: newComment });
      setComments(c => [res.data, ...c]);
      setNewComment('');
    } catch (err) { console.error(err); }
    finally { setSubmitting(false); }
  };

  const handleDelete = (id) => setComments(c => c.filter(cm => cm._id !== id));

  return (
    <div className="comments-section">
      <h3 className="comments-title">💬 {comments.length} Comment{comments.length !== 1 ? 's' : ''}</h3>

      {user ? (
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
            {user.avatar
              ? <img src={user.avatar} alt="" className="author-avatar" style={{ width: 36, height: 36, marginTop: '0.2rem' }} />
              : <div className="author-avatar-placeholder" style={{ width: 36, height: 36, marginTop: '0.2rem', flexShrink: 0 }}>
                  {user.name?.slice(0, 2).toUpperCase()}
                </div>}
            <div style={{ flex: 1 }}>
              <textarea
                className="comment-input"
                placeholder={`Share your thoughts, ${user.name?.split(' ')[0]}...`}
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                style={{ width: '100%' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting || !newComment.trim()}>
                  {submitting ? 'Posting...' : '💬 Post Comment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ background: 'var(--cream)', borderRadius: 12, padding: '1.2rem', textAlign: 'center', marginBottom: '2rem' }}>
          <p style={{ color: 'var(--muted)', marginBottom: '0.8rem' }}>Join the conversation</p>
          <Link to="/login" className="btn btn-primary btn-sm">Sign in to comment</Link>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : comments.length === 0 ? (
        <div className="empty-state" style={{ padding: '2rem' }}>
          <div className="empty-icon">💬</div>
          <p>Be the first to comment!</p>
        </div>
      ) : (
        <div className="comment-list">
          {comments.map(comment => (
            <CommentItem key={comment._id} comment={comment} postId={postId}
              onDelete={handleDelete} currentUser={user} />
          ))}
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const TABS = [
  { key: 'all', label: 'All Posts', icon: '📋' },
  { key: 'active', label: 'Active', icon: '🟢' },
  { key: 'inactive', label: 'Inactive', icon: '🔴' },
  { key: 'draft', label: 'Drafts', icon: '📝' },
];

function PostRow({ post, onStatusChange, onDelete }) {
  const [changing, setChanging] = useState(false);

  const handleStatusChange = async (newStatus) => {
    setChanging(true);
    try {
      await api.put(`/posts/${post._id}`, { ...post, status: newStatus });
      onStatusChange(post._id, newStatus);
    } catch (err) { alert('Failed to update status'); }
    finally { setChanging(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete(post._id);
    } catch (err) { alert('Failed to delete'); }
  };

  return (
    <div style={{
      background: 'white', border: '1px solid var(--border)',
      borderRadius: 14, padding: '1.2rem 1.5rem',
      display: 'flex', gap: '1rem', alignItems: 'center',
      transition: 'box-shadow 0.2s',
    }}>
      {post.coverImage?.url ? (
        <img src={post.coverImage.url} alt="" style={{ width: 70, height: 52, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
      ) : (
        <div style={{ width: 70, height: 52, background: 'var(--cream)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>📝</div>
      )}

      <div style={{ flex: 1, minWidth: 0 }}>
        <Link to={`/post/${post._id}`} style={{ fontFamily: 'Playfair Display, serif', fontWeight: 700, fontSize: '1rem', color: 'var(--ink)', textDecoration: 'none', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {post.title}
        </Link>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.3rem', flexWrap: 'wrap' }}>
          <span className={`post-status status-${post.status}`} style={{ fontSize: '0.72rem' }}>
            {post.status}
          </span>
          <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>
            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </span>
          <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>❤️ {post.likes?.length || 0}</span>
          <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>👁 {post.views || 0}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0, alignItems: 'center' }}>
        {/* Quick status toggle */}
        <select
          value={post.status}
          onChange={e => handleStatusChange(e.target.value)}
          disabled={changing}
          style={{
            padding: '0.3rem 0.5rem', borderRadius: 8,
            border: '1.5px solid var(--border)',
            fontSize: '0.82rem', cursor: 'pointer',
            fontFamily: 'DM Sans, sans-serif',
            background: 'white', color: 'var(--ink)',
          }}
        >
          <option value="draft">📝 Draft</option>
          <option value="active">🟢 Active</option>
          <option value="inactive">🔴 Inactive</option>
        </select>
        <Link to={`/edit/${post._id}`} className="btn btn-outline btn-sm">✏️ Edit</Link>
        <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑</button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const [posts, setPosts] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (activeTab !== 'all') params.status = activeTab;
      const res = await api.get('/posts/my', { params });
      setPosts(res.data.posts);
      setCounts(res.data.counts || {});
      setTotalPages(res.data.pages);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [activeTab, page]);

  useEffect(() => { setPage(1); }, [activeTab]);
  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleStatusChange = (id, newStatus) => {
    setPosts(ps => ps.map(p => p._id === id ? { ...p, status: newStatus } : p));
  };
  const handleDelete = (id) => {
    setPosts(ps => ps.filter(p => p._id !== id));
    setCounts(c => ({ ...c, all: (c.all || 1) - 1 }));
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="container" style={{ paddingBottom: '3rem' }}>
      <div style={{ paddingTop: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.5px' }}>
            My Dashboard
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </p>
        </div>
        <Link to="/create" className="btn btn-primary" style={{ marginLeft: 'auto' }}>✍️ New Post</Link>
      </div>

      <div className="dashboard-layout">
        {/* Sidebar */}
        <div>
          {/* Profile card */}
          <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 16, padding: '1.2rem', marginBottom: '1rem', textAlign: 'center' }}>
            {user?.avatar
              ? <img src={user.avatar} alt="" style={{ width: 60, height: 60, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 0.8rem' }} />
              : <div className="author-avatar-placeholder" style={{ width: 60, height: 60, fontSize: '1.2rem', margin: '0 auto 0.8rem' }}>{initials}</div>}
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{user?.name}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.8rem', marginTop: '0.2rem' }}>{user?.email}</div>
          </div>

          {/* Stats */}
          <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 16, padding: '1.2rem', marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--muted)', marginBottom: '0.8rem' }}>Overview</div>
            {[
              { label: 'Total Posts', value: counts.all || 0, icon: '📋' },
              { label: 'Published', value: counts.active || 0, icon: '🟢' },
              { label: 'Inactive', value: counts.inactive || 0, icon: '🔴' },
              { label: 'Drafts', value: counts.draft || 0, icon: '📝' },
            ].map(s => (
              <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{s.icon} {s.label}</span>
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{s.value}</span>
              </div>
            ))}
          </div>

          {/* Navigation */}
          <div className="sidebar">
            <div className="sidebar-title">Filter Posts</div>
            {TABS.map(tab => (
              <button
                key={tab.key}
                className={`sidebar-link ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <span>{tab.icon} {tab.label}</span>
                <span className="sidebar-count">{counts[tab.key] || 0}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontWeight: 700, fontSize: '1.3rem' }}>
              {TABS.find(t => t.key === activeTab)?.icon} {TABS.find(t => t.key === activeTab)?.label}
            </h2>
            <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{counts[activeTab] || 0} post{counts[activeTab] !== 1 ? 's' : ''}</span>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">{TABS.find(t => t.key === activeTab)?.icon}</div>
              <h3>No {activeTab === 'all' ? '' : activeTab} posts yet</h3>
              <p>Start writing to see your posts here.</p>
              <Link to="/create" className="btn btn-primary" style={{ marginTop: '1rem' }}>✍️ Create Your First Post</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {posts.map(post => (
                <PostRow
                  key={post._id}
                  post={post}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                />
              ))}

              {totalPages > 1 && (
                <div className="pagination">
                  <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>←</button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                  ))}
                  <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>→</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

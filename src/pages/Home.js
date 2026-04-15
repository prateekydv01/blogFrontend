import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9, status: 'active' };
      if (search) params.search = search;
      const res = await api.get('/posts', { params });
      setPosts(res.data.posts);
      setTotalPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <div>
      {/* Hero */}
      <div className="hero" style={{ background: 'var(--cream)', marginTop: 0 }}>
        <div className="container">
          <h1 className="hero-title">Where Ideas Flow<br />into <em>Words</em></h1>
          <p className="hero-sub">Discover stories, perspectives, and ideas from writers around the world.</p>
          {!user && (
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center' }}>
              <Link to="/register" className="btn btn-primary btn-lg">Start Writing Today</Link>
              <Link to="/login" className="btn btn-outline btn-lg">Sign In</Link>
            </div>
          )}
        </div>
      </div>

      <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
        {/* Search */}
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            className="search-input"
            placeholder="Search articles..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary">🔍 Search</button>
          {search && (
            <button type="button" className="btn btn-outline" onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}>
              ✕ Clear
            </button>
          )}
        </form>

        {search && <p style={{ color: 'var(--muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
          {total} result{total !== 1 ? 's' : ''} for "<strong>{search}</strong>"
        </p>}

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <div className="spinner" />
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No posts found</h3>
            <p>{search ? 'Try a different search term.' : 'Be the first to write something!'}</p>
            {user && <Link to="/create" className="btn btn-primary" style={{ marginTop: '1rem' }}>✍️ Write a Post</Link>}
          </div>
        ) : (
          <>
            <div className="post-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
              {posts.map(post => <PostCard key={post._id} post={post} />)}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>←</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                ))}
                <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>→</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

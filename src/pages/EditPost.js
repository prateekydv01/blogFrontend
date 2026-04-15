import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import PostEditor from '../components/PostEditor';
import { useAuth } from '../context/AuthContext';

export default function EditPost() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/posts/${id}`)
      .then(res => {
        if (res.data.author?._id !== user?._id) {
          navigate('/dashboard');
          return;
        }
        setPost(res.data);
      })
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false));
  }, [id, user, navigate]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!post) return null;

  return <PostEditor initialData={post} isEditing={true} />;
}

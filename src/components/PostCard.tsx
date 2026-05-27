"use client";
import React, { useState } from 'react';
import { Globe, Heart, MessageCircle, Share2 } from 'lucide-react';

export interface Post {
  id: string;
  platform: string;
  content: string;
  translatedContent: string | null;
  author: string;
  authorHandle: string;
  publishedAt: string;
  region: string | null;
  language: string;
  category: string;
  summary: string;
  sentiment: string;
  engagement: number;
}

interface PostCardProps {
  post: Post;
}

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'pa', label: 'Punjabi' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'ar', label: 'Arabic' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ru', label: 'Russian' },
  { code: 'ja', label: 'Japanese' }
];

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const [translating, setTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState<string | null>(post.translatedContent);
  const [targetLang, setTargetLang] = useState('en');

  const handleTranslate = async () => {
    setTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: post.id, targetLanguage: targetLang }),
      });
      const data = await res.json();
      if (data.success) {
        setTranslatedText(data.translatedContent);
      }
    } catch (error) {
      console.error('Translation failed', error);
    }
    setTranslating(false);
  };

  const getSentimentBadgeClass = (sentiment: string) => {
    switch(sentiment.toLowerCase()) {
      case 'positive': return 'badge-sentiment-positive';
      case 'negative': return 'badge-sentiment-negative';
      default: return 'badge-sentiment-neutral';
    }
  };

  return (
    <div className="glass-panel post-card">
      <div className="post-header">
        <div className="post-author">
          <span className="author-name">{post.author}</span>
          <span className="author-handle">{post.authorHandle} • {new Date(post.publishedAt).toLocaleDateString()}</span>
        </div>
        <span className="badge badge-platform">{post.platform}</span>
      </div>

      <div className="post-summary">
        <strong>AI Summary:</strong> {post.summary}
      </div>

      <div className="post-content">
        {translatedText ? (
          <div>
            <p>{translatedText}</p>
            <p className="author-handle" style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>Original: {post.content}</p>
          </div>
        ) : (
          <p>{post.content}</p>
        )}
      </div>

      <div className="post-meta" style={{ marginBottom: '1rem' }}>
        <span className={`badge ${getSentimentBadgeClass(post.sentiment)}`}>{post.sentiment}</span>
        <span className="badge badge-category">{post.category}</span>
        {post.region && <span>📍 {post.region}</span>}
      </div>

      <div className="post-footer">
        <div className="post-meta" style={{ gap: '1rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Heart size={16} /> {Math.floor(post.engagement * 0.7)}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MessageCircle size={16} /> {Math.floor(post.engagement * 0.2)}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Share2 size={16} /> {Math.floor(post.engagement * 0.1)}</span>
        </div>

        <div className="translation-controls">
          <select 
            className="input-field" 
            style={{ width: 'auto', padding: '0.25rem 2rem 0.25rem 0.5rem', fontSize: '0.75rem' }}
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
          >
            {LANGUAGES.map(l => (
              <option key={l.code} value={l.label}>{l.label}</option>
            ))}
          </select>
          <button 
            className="btn btn-outline" 
            style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}
            onClick={handleTranslate}
            disabled={translating}
          >
            {translating ? 'Translating...' : <><Globe size={14} /> Translate</>}
          </button>
        </div>
      </div>
    </div>
  );
};

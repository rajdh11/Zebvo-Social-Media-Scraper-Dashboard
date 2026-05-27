import React, { useState } from 'react';
import { PostCard, Post } from './PostCard';
import { ChevronDown, ChevronUp, Layers } from 'lucide-react';

export interface ClusterPost extends Post {
  cluster?: {
    id: string;
    topic: string;
  };
}

interface ClusterCardProps {
  topic: string;
  posts: ClusterPost[];
}

export const ClusterCard: React.FC<ClusterCardProps> = ({ topic, posts }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="glass-panel" style={{ marginBottom: '1rem', padding: '1.5rem', animation: 'slideUp 0.4s ease-out forwards', opacity: 0 }}>
      <div 
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        onClick={() => setExpanded(!expanded)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '8px', color: 'white', display: 'flex' }}>
            <Layers size={20} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{topic}</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {posts.length} {posts.length === 1 ? 'post' : 'posts'} in this cluster
            </span>
          </div>
        </div>
        <button className="btn btn-outline" style={{ padding: '0.5rem' }}>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {expanded && (
        <div style={{ marginTop: '1.5rem', paddingLeft: '1rem', borderLeft: '2px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

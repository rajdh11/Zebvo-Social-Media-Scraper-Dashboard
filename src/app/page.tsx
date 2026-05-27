"use client";
import React, { useState, useEffect } from 'react';
import { PostCard, Post } from '@/components/PostCard';
import { ClusterCard, ClusterPost } from '@/components/ClusterCard';
import { Search, Download, Filter, RefreshCw, AlertTriangle } from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function Dashboard() {
  const [posts, setPosts] = useState<ClusterPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [scraping, setScraping] = useState(false);
  
  // Filters
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('');
  const [category, setCategory] = useState('');
  const [sentiment, setSentiment] = useState('');
  const [hideGibberish, setHideGibberish] = useState(true);
  
  // Advanced Filters
  const [region, setRegion] = useState('');
  const [language, setLanguage] = useState('');
  const [authorHandle, setAuthorHandle] = useState('');
  const [minEngagement, setMinEngagement] = useState('');
  const [sortBy, setSortBy] = useState('time_desc');
  const [groupByTopic, setGroupByTopic] = useState(false);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (platform) params.append('platform', platform);
      if (category) params.append('category', category);
      if (sentiment) params.append('sentiment', sentiment);
      if (hideGibberish) params.append('hideGibberish', 'true');
      if (region) params.append('region', region);
      if (language) params.append('language', language);
      if (authorHandle) params.append('authorHandle', authorHandle);
      if (minEngagement) params.append('minEngagement', minEngagement);
      if (sortBy) params.append('sortBy', sortBy);

      const res = await fetch(`/api/posts?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setPosts(data.data);
      }
    } catch (error) {
      console.error('Error fetching posts', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, [platform, category, sentiment, hideGibberish, region, language, sortBy]); // Refetch on dropdown filter change

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPosts();
  };

  const triggerScrape = async () => {
    setScraping(true);
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: 5 }), // Fetch 5 new posts
      });
      const data = await res.json();
      if (data.success) {
        fetchPosts(); // Refresh list
      }
    } catch (error) {
      console.error('Error triggering scrape', error);
    }
    setScraping(false);
  };

  const exportCSV = () => {
    const headers = ['Platform', 'Author', 'Category', 'Sentiment', 'Summary', 'Original Content', 'Translated Content', 'Date'];
    const csvContent = [
      headers.join(','),
      ...posts.map(p => [
        p.platform,
        `"${p.author.replace(/"/g, '""')}"`,
        p.category,
        p.sentiment,
        `"${p.summary.replace(/"/g, '""')}"`,
        `"${p.content.replace(/"/g, '""')}"`,
        `"${(p.translatedContent || '').replace(/"/g, '""')}"`,
        p.publishedAt
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'passport_posts_export.csv';
    link.click();
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Passport Posts Export', 14, 22);
    doc.setFontSize(10);
    
    let y = 30;
    posts.forEach((post, i) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(`[${post.platform}] ${post.author} (${post.sentiment}) - ${post.category}`, 14, y);
      const summaryLines = doc.splitTextToSize(`Summary: ${post.summary}`, 180);
      doc.text(summaryLines, 14, y + 5);
      y += 10 + (summaryLines.length * 5);
    });
    
    doc.save('passport_posts_export.pdf');
  };

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1 className="title-gradient">Zebvo | Social Scraper</h1>
          <p style={{ color: 'var(--text-muted)' }}>Real-time passport intelligence & sentiment analysis.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline" onClick={exportCSV}>
            <Download size={16} /> CSV
          </button>
          <button className="btn btn-outline" onClick={exportPDF}>
            <Download size={16} /> PDF
          </button>
          <button className="btn btn-primary" onClick={triggerScrape} disabled={scraping}>
            {scraping ? <div className="loader" /> : <><RefreshCw size={16} /> Scrape Latest</>}
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <aside className="filters-sidebar glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontWeight: 600 }}>
            <Filter size={18} /> Filters
          </div>
          
          <div>
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Search</label>
            <form onSubmit={handleSearch} style={{ position: 'relative' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" style={{ position: 'absolute', right: '0.5rem', top: '0.75rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <Search size={16} />
              </button>
            </form>
          </div>

          <div>
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Platform</label>
            <select className="input-field" value={platform} onChange={e => setPlatform(e.target.value)}>
              <option value="">All Platforms</option>
              <option value="Twitter">Twitter</option>
              <option value="Facebook">Facebook</option>
              <option value="Reddit">Reddit</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Instagram">Instagram</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Category</label>
            <select className="input-field" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              <option value="Application">Application</option>
              <option value="Renewal">Renewal</option>
              <option value="Appointments">Appointments</option>
              <option value="Tatkal">Tatkal</option>
              <option value="Visa">Visa</option>
              <option value="Scams/Fraud">Scams/Fraud</option>
              <option value="Personal Experiences">Personal Experiences</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Sentiment</label>
            <select className="input-field" value={sentiment} onChange={e => setSentiment(e.target.value)}>
              <option value="">All Sentiments</option>
              <option value="Positive">Positive</option>
              <option value="Negative">Negative</option>
              <option value="Neutral">Neutral</option>
            </select>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer', marginTop: '0.5rem' }}>
            <input 
              type="checkbox" 
              checked={hideGibberish} 
              onChange={(e) => setHideGibberish(e.target.checked)} 
              style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
            />
            Hide Gibberish / Spam
          </label>

          <hr style={{ borderColor: 'var(--border-color)', margin: '0.5rem 0' }} />
          
          <div>
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Sort By</label>
            <select className="input-field" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="time_desc">Newest First</option>
              <option value="time_asc">Oldest First</option>
              <option value="engagement">Highest Engagement</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Creator Handle</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. @user"
              value={authorHandle}
              onChange={(e) => setAuthorHandle(e.target.value)}
              onBlur={fetchPosts}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Min Engagement</label>
            <input 
              type="number" 
              className="input-field" 
              placeholder="0"
              value={minEngagement}
              onChange={(e) => setMinEngagement(e.target.value)}
              onBlur={fetchPosts}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Region</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. USA, India"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              onBlur={fetchPosts}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Language Code</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. en, hi"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              onBlur={fetchPosts}
            />
          </div>
        </aside>

        <main className="feed-container">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
            <label className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', cursor: 'pointer', borderRadius: '8px' }}>
              <input 
                type="checkbox" 
                checked={groupByTopic} 
                onChange={(e) => setGroupByTopic(e.target.checked)} 
                style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
              />
              <span style={{ fontWeight: 500 }}>Group by Topic (Clustered View)</span>
            </label>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
              <div className="loader" style={{ width: '48px', height: '48px', borderWidth: '4px' }} />
            </div>
          ) : posts.length > 0 ? (
            groupByTopic ? (
              (() => {
                const clusters: Record<string, ClusterPost[]> = {};
                const unclustered: ClusterPost[] = [];
                posts.forEach(post => {
                  if (post.cluster) {
                    if (!clusters[post.cluster.topic]) clusters[post.cluster.topic] = [];
                    clusters[post.cluster.topic].push(post);
                  } else {
                    unclustered.push(post);
                  }
                });
                return (
                  <>
                    {Object.entries(clusters).map(([topic, clusterPosts]) => (
                      <ClusterCard key={topic} topic={topic} posts={clusterPosts} />
                    ))}
                    {unclustered.length > 0 && (
                      <ClusterCard topic="Miscellaneous" posts={unclustered} />
                    )}
                  </>
                );
              })()
            ) : (
              posts.map(post => <PostCard key={post.id} post={post} />)
            )
          ) : (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <AlertTriangle size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <h3>No posts found</h3>
              <p>Try adjusting your filters or click "Scrape Latest" to fetch new data.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

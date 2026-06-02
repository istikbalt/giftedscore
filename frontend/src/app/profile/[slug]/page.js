"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { apiFetch } from "../../api";

export default function PublicProfile({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const slug = params.slug;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      const profileData = await apiFetch(`/profile/${slug}`);
      setData(profileData);
    } catch (err) {
      setError("Profile not found or an error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [slug]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-light)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading creator profile...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '24px' }}>
        <div className="glass-card" style={{ maxWidth: '400px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <span style={{ fontSize: '3rem' }}>🔍</span>
          <h3 style={{ fontSize: '1.2rem' }}>Profile Not Found</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>The requested creative portfolio could not be found.</p>
          <Link href="/" className="btn btn-primary" style={{ marginTop: '10px' }}>
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const { creator, stats, works } = data;

  return (
    <>
      {/* Header */}
      <header className="navbar">
        <div className="nav-brand">
          ✨ Gifted Score
        </div>
        <nav className="nav-links">
          <Link href="/" className="nav-link">Home</Link>
          <Link href="/register" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Create Yours
          </Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="main-content animate-fade-in">
        
        {/* Creator Identity Grid */}
        <div className="dashboard-grid" style={{ gap: '32px' }}>
          
          {/* Left Column: Biography & Portfolio */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Bio Card */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <span className="tag tag-completed" style={{ fontSize: '0.75rem', marginBottom: '8px' }}>
                  Verified Creator Profile
                </span>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '800' }}>{creator.name}</h1>
                <p style={{ color: 'var(--primary)', fontSize: '1.05rem', fontWeight: '600', marginTop: '2px' }}>
                  {creator.creator_type}
                </p>
                {(creator.city || creator.country) && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>
                    📍 {creator.city}{creator.city && creator.country && ", "}{creator.country}
                  </p>
                )}
              </div>

              {creator.short_bio && (
                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '8px', color: 'var(--text-secondary)' }}>Biography</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.7' }}>
                    {creator.short_bio}
                  </p>
                </div>
              )}
            </div>

            {/* Public Portfolio Works Gallery */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                Showcased Works ({works.length})
              </h3>

              {works.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>
                  <p style={{ fontSize: '0.95rem' }}>This creator has not showcased any completed works yet.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {works.map((work) => (
                    <div 
                      key={work.id} 
                      style={{ 
                        padding: '20px', 
                        background: 'rgba(255,255,255,0.01)', 
                        border: '1px solid var(--border-light)', 
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '16px'
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '1.1rem' }}>
                            {work.work_type === "JPG" || work.work_type === "PNG" ? "🎨" : "📝"}
                          </span>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: '700' }}>{work.title}</h4>
                        </div>
                        {work.description && (
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5', maxWidth: '400px' }}>
                            {work.description}
                          </p>
                        )}
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Format: {work.work_type} | Published on: {new Date(work.created_at).toLocaleDateString('en-US')}
                        </span>
                      </div>

                      {/* Verified Score badge */}
                      {work.overall_score !== null && (
                        <div style={{ textAlign: 'center' }}>
                          <div style={{
                            width: '55px', height: '55px', borderRadius: '50%',
                            background: 'rgba(72,202,228,0.05)', border: '2px solid var(--primary)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontFamily: 'var(--font-heading)', fontSize: '1.15rem', fontWeight: '800',
                            color: 'var(--secondary)'
                          }}>
                            {work.overall_score}
                          </div>
                          <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px', letterSpacing: '0.5px' }}>
                            VERIFIED
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Visual CQ index card */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', background: 'radial-gradient(circle at 50% 50%, rgba(72,202,228,0.05) 0%, rgba(16,22,34,0.65) 100%)' }}>
              <h3 style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                Creative Quotient (CQ)
              </h3>
              
              {stats.overall_score === 0 ? (
                <div style={{ padding: '20px 0' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No verified scores available yet.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="score-badge-large" style={{ width: '120px', height: '120px', borderWidth: '3.5px' }}>
                    <span className="score-badge-number" style={{ fontSize: '2.6rem' }}>{stats.overall_score}</span>
                    <span className="score-badge-text" style={{ fontSize: '0.65rem' }}>CQ INDEX</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '200px', lineHeight: '1.4' }}>
                    Reflects the average verified creative value of all analyzed portfolio works.
                  </p>
                </div>
              )}
            </div>

            {/* Top Strengths card */}
            {stats.strongest_areas.length > 0 && (
              <div className="glass-card">
                <h3 style={{ fontSize: '1.1rem', marginBottom: '12px', color: 'var(--primary)' }}>Top Strengths</h3>
                <ul className="premium-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {stats.strongest_areas.map((area, idx) => (
                    <li key={idx} className="premium-list-item" style={{ fontSize: '0.9rem' }}>
                      <span className="premium-list-bullet">✦</span>
                      <span><b>{area}</b></span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Platform watermark card */}
            <div className="glass-card" style={{ borderLeft: '4px solid var(--secondary)', background: 'var(--bg-surface)' }}>
              <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '6px' }}>Verification Statement</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: '1.5' }}>
                All creative quotient scores and summaries displayed in this verified profile are compiled independently by 'Gifted Score' systems utilizing direct text and image evaluators.
              </p>
            </div>

          </div>

        </div>

      </main>

      <footer className="footer">
        <p>Verified Creative Portfolio powered by giftedscore.com</p>
      </footer>
    </>
  );
}

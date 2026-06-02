"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  return (
    <>
      {/* Navbar */}
      <header className="navbar">
        <div className="nav-brand">
          ✨ Gifted Score
        </div>
        <nav className="nav-links">
          <Link href="/about" className="nav-link">About Us</Link>
          {isLoggedIn ? (
            <Link href="/dashboard" className="btn btn-primary">Dashboard</Link>
          ) : (
            <>
              <Link href="/login" className="nav-link">Log In</Link>
              <Link href="/register" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </nav>
      </header>

      {/* Main Hero Container */}
      <main className="main-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '60px' }}>
        
        {/* Hero Section */}
        <section style={{ textAlign: 'center', maxWidth: '800px', margin: '40px auto 0', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="tag tag-analyzing" style={{ alignSelf: 'center', fontSize: '0.85rem' }}>
            🚀 DISCOVER YOUR CREATIVE VALUE
          </div>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '800', tracking: '-1px', background: 'linear-gradient(to right, #FFFFFF 40%, #48CAE4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            The True Worth of Your Work, Beyond Popularity
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
            Leave follower counts, social media impressions, and popularity behind. Gifted Score uses advanced AI to deeply analyze your poems, prose, visual art, or contents to reveal your actual strengths, development areas, and core creative quotient.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '10px' }}>
            {isLoggedIn ? (
              <Link href="/dashboard" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1.05rem' }}>
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link href="/register" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1.05rem' }}>
                  Get Started (Free)
                </Link>
                <Link href="/login" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: '1.05rem' }}>
                  Log In
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Categories Section */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span style={{ fontSize: '2.5rem' }}>✍️</span>
            <h3 style={{ fontSize: '1.3rem' }}>Writer & Poet Evaluation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Evaluate literary style, emotional resonance, vocabulary rhythm, vivid imagery, and your unique author voice. Discover clear avenues of improvement with supportive critique.
            </p>
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span style={{ fontSize: '2.5rem' }}>🎨</span>
            <h3 style={{ fontSize: '1.3rem' }}>Visual Artist Evaluation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Upload drawing, digital paintings, or illustrations. Receive advanced analysis on spatial composition, color palettes, styling coherence, and psychological emotional effect.
            </p>
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span style={{ fontSize: '2.5rem' }}>🎥</span>
            <h3 style={{ fontSize: '1.3rem' }}>Content Creator Evaluation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Analyze blog writing, article copies, or script concepts. Measure message clarity, storytelling flow, platform suitability, and professional positioning options.
            </p>
          </div>

        </section>

        {/* Feature Focus / Tone Section */}
        <section className="glass-card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center', background: 'radial-gradient(circle at 100% 100%, rgba(72, 202, 228, 0.05) 0%, rgba(16, 22, 34, 0.65) 100%)' }}>
          <div>
            <h2 style={{ fontSize: '2rem', marginBottom: '16px' }}>Constructive & Empowering AI Commentary</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: '1.7' }}>
              Gifted Score never uses harsh, disparaging, or negative remarks. Our proprietary prompt models ensure you receive respectful, sophisticated feedback highlighting your primary strengths while framing developmental areas as exciting goals.
            </p>
            <ul className="premium-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li className="premium-list-item">
                <span className="premium-list-bullet">✓</span>
                <span><b>Empowering Tone:</b> Keeps your creative spark alive while providing honest reviews.</span>
              </li>
              <li className="premium-list-item">
                <span className="premium-list-bullet">✓</span>
                <span><b>Curated Recommendations:</b> Actionable next-steps to build your personal brand.</span>
              </li>
              <li className="premium-list-item">
                <span className="premium-list-bullet">✓</span>
                <span><b>Anthemed PDF Report:</b> Download a beautifully formatted, executive PDF report.</span>
              </li>
            </ul>
          </div>
          
          {/* Visual Sample Report Preview */}
          <div className="glass-card" style={{ background: 'var(--bg-deep)', padding: '24px', border: '1px solid rgba(255, 255, 255, 0.04)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
              <div>
                <h4 style={{ fontSize: '1rem' }}>Creative Value Report</h4>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: #9942</span>
              </div>
              <span className="tag tag-completed">Completed</span>
            </div>
            
            <div className="score-badge-large" style={{ width: '100px', height: '100px', borderWidth: '3px', marginBottom: '0' }}>
              <span className="score-badge-number" style={{ fontSize: '2.2rem' }}>82</span>
              <span className="score-badge-text" style={{ fontSize: '0.6rem' }}>OVERALL</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="progress-container" style={{ margin: '0' }}>
                <div className="progress-label" style={{ fontSize: '0.75rem' }}>
                  <span>Originality</span>
                  <span>88%</span>
                </div>
                <div className="progress-track" style={{ height: '6px' }}><div className="progress-bar" style={{ width: '88%' }}></div></div>
              </div>
              <div className="progress-container" style={{ margin: '0' }}>
                <div className="progress-label" style={{ fontSize: '0.75rem' }}>
                  <span>Depth & Resonance</span>
                  <span>90%</span>
                </div>
                <div className="progress-track" style={{ height: '6px' }}><div className="progress-bar" style={{ width: '90%' }}></div></div>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="footer">
        <p>© 2026 Gifted Score. All rights reserved. Evaluation of creative and artistic works independent of publicity.</p>
      </footer>
    </>
  );
}

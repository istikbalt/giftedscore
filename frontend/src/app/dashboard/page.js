"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "../api";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profileStats, setProfileStats] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const userData = await apiFetch("/users/me");
      setUser(userData);

      const worksData = await apiFetch("/works");
      setWorks(worksData);

      try {
        const profileData = await apiFetch(`/profile/${userData.public_profile_slug}`);
        setProfileStats(profileData.stats);
      } catch (pErr) {
        console.error("Error fetching profile stats:", pErr);
      }
    } catch (err) {
      console.error(err);
      localStorage.removeItem("token");
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    const interval = setInterval(async () => {
      const activeWorks = works.some(w => w.status === "pending" || w.status === "analyzing");
      if (activeWorks) {
        try {
          const worksData = await apiFetch("/works");
          setWorks(worksData);

          if (user) {
            const profileData = await apiFetch(`/profile/${user.public_profile_slug}`);
            setProfileStats(profileData.stats);
          }
        } catch (e) {
          // ignore background fetch failures
        }
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [works.length, user?.public_profile_slug]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/");
    router.refresh();
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-light)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading your dashboard...</p>
        <style jsx global>{`
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (!user) return null;

  const completedWorks = works.filter(w => w.status === "completed");

  return (
    <>
      {/* Header / Navbar */}
      <header className="navbar">
        <div className="nav-brand">
          ✨ Gifted Score
        </div>
        <nav className="nav-links">
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Welcome, <b>{user.name}</b> ({user.creator_type})
          </span>
          <Link href={`/profile/${user.public_profile_slug}`} target="_blank" className="nav-link">
            Public Profile ↗
          </Link>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Log Out
          </button>
        </nav>
      </header>

      {/* Main Dashboard Workspace */}
      <main className="main-content animate-fade-in">
        
        <div className="dashboard-header">
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>Your Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
              Upload your creative works, track the AI analysis queue, and view your value reports.
            </p>
          </div>
          <Link href="/upload" className="btn btn-primary">
            ➕ Add New Work
          </Link>
        </div>

        <div className="dashboard-grid">
          
          {/* Left Column: Works List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="glass-card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                Your Creative Works ({works.length})
              </h3>

              {works.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
                  <span style={{ fontSize: '3rem' }}>📂</span>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>No works added yet</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '350px' }}>
                      Add your poetry, prose, visual artwork, or written copy to start your AI creative evaluation.
                    </p>
                  </div>
                  <Link href="/upload" className="btn btn-primary" style={{ marginTop: '10px' }}>
                    Upload Your First Work
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {works.map((work) => (
                    <div 
                      key={work.id} 
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        padding: '16px', 
                        background: 'rgba(255,255,255,0.02)', 
                        border: '1px solid var(--border-light)', 
                        borderRadius: 'var(--radius-sm)',
                        transition: 'var(--transition-smooth)'
                      }}
                      className="work-item-hover"
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '1.1rem' }}>
                            {work.work_type === "PDF" || work.work_type === "TXT" || work.work_type === "DOCX" ? "📝" : "🎨"}
                          </span>
                          <h4 style={{ fontSize: '1rem', fontWeight: '700' }}>{work.title}</h4>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Uploaded: {new Date(work.created_at).toLocaleDateString('en-US')} | Format: {work.work_type}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <span className={`tag tag-${work.status.toLowerCase()}`}>
                          {work.status === "pending" && "In Queue"}
                          {work.status === "analyzing" && "Analyzing"}
                          {work.status === "completed" && "Completed"}
                          {work.status === "failed" && "Failed"}
                        </span>

                        {work.status === "completed" ? (
                          <Link href={`/works/${work.id}`} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                            View Report
                          </Link>
                        ) : (
                          <button className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem', opacity: '0.5', cursor: 'not-allowed' }} disabled>
                            Pending
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Profile Summary & Stats */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Overview card */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Creative Index</h3>
              
              {completedWorks.length === 0 ? (
                <div style={{ padding: '20px 0' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Your average creative index score will appear here once your works are successfully analyzed.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="score-badge-large">
                    <span className="score-badge-number">
                      {profileStats ? profileStats.overall_score : "..."}
                    </span>
                    <span className="score-badge-text">CQ INDEX</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Based on <b>{completedWorks.length} analyzed</b> work(s).
                  </div>
                </div>
              )}
            </div>

            {/* Help / Information Box */}
            <div className="glass-card" style={{ borderLeft: '4px solid var(--primary)', background: 'radial-gradient(circle at 0% 50%, rgba(72,202,228,0.04) 0%, rgba(16,22,34,0.65) 100%)' }}>
              <h4 style={{ fontSize: '1.05rem', marginBottom: '8px', color: 'var(--primary)' }}>What is Creative Value?</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.6' }}>
                Creative Value (CQ index) measures the underlying literary, technical, and structural depth of your works independent of external popularity. The AI scans your pieces across key dimensions—including originality, theme resonance, and composition—to build helpful guides for growth.
              </p>
            </div>

          </div>

        </div>

      </main>

      <footer className="footer">
        <p>© 2026 Gifted Score. Central home for creators.</p>
      </footer>
    </>
  );
}

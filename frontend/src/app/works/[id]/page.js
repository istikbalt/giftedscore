"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, API_BASE_URL } from "../../api";

export default function WorkDetails({ params: paramsPromise }) {
  const router = useRouter();
  const params = use(paramsPromise);
  const workId = params.id;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  const fetchWorkDetails = async () => {
    try {
      const workData = await apiFetch(`/works/${workId}`);
      setData(workData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkDetails();
  }, [workId]);

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/works/${workId}/report`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        }
      });
      
      if (!response.ok) {
        throw new Error("PDF report is not ready or could not be downloaded.");
      }
      
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `Gifted_Score_Report_${data.work.title.replace(/\s+/g, "_")}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-light)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading report details...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '24px' }}>
        <div className="glass-card" style={{ maxWidth: '450px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <span style={{ fontSize: '3rem' }}>⚠️</span>
          <h3 style={{ fontSize: '1.2rem' }}>An Error Occurred</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{error || "Could not retrieve report data."}</p>
          <Link href="/dashboard" className="btn btn-primary" style={{ marginTop: '10px' }}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { work, analysis } = data;

  const subScores = [
    analysis?.originality_score || 0,
    analysis?.depth_score || 0,
    analysis?.technical_score || 0,
    analysis?.consistency_score || 0,
    analysis?.emotional_impact_score || 0,
    analysis?.cultural_value_score || 0,
    analysis?.visibility_potential_score || 0
  ];
  const overallScore = intAvg(subScores);

  function intAvg(arr) {
    return arr.length === 0 ? 0 : Math.round(arr.reduce((a,b) => a+b, 0) / arr.length);
  }

  return (
    <>
      {/* Header */}
      <header className="navbar">
        <div className="nav-brand">
          ✨ Gifted Score
        </div>
        <nav className="nav-links">
          <Link href="/dashboard" className="nav-link">← Back to Dashboard</Link>
        </nav>
      </header>

      {/* Main Container */}
      <main className="main-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        
        {/* Title block */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span className="tag tag-completed" style={{ fontSize: '0.75rem', marginBottom: '8px' }}>Verified Report</span>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>{work.title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '2px' }}>
              Format: <b>{work.work_type}</b> | Evaluated on: {new Date(analysis.created_at).toLocaleDateString('en-US')}
            </p>
          </div>
          
          <button 
            onClick={handleDownloadPDF} 
            className="btn btn-primary" 
            style={{ padding: '12px 28px' }}
            disabled={downloading}
          >
            📥 {downloading ? "Downloading..." : "Download PDF Report"}
          </button>
        </div>

        {/* Dashboard Grid split */}
        <div className="dashboard-grid">
          
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* AI Summary Card */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', color: 'var(--primary)' }}>
                AI Creative Summary
              </h3>
              <p style={{ color: 'var(--text-primary)', fontSize: '1.05rem', lineHeight: '1.7', fontStyle: 'italic' }}>
                "{analysis.summary}"
              </p>
            </div>

            {/* Individual Sub-Scores */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Creative Metric Distribution</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="progress-container" style={{ margin: '0' }}>
                  <div className="progress-label">
                    <span>Originality</span>
                    <span style={{ color: 'var(--primary)' }}>{analysis.originality_score}%</span>
                  </div>
                  <div className="progress-track"><div className="progress-bar" style={{ width: `${analysis.originality_score}%` }}></div></div>
                </div>

                <div className="progress-container" style={{ margin: '0' }}>
                  <div className="progress-label">
                    <span>Depth & Resonance</span>
                    <span style={{ color: 'var(--primary)' }}>{analysis.depth_score}%</span>
                  </div>
                  <div className="progress-track"><div className="progress-bar" style={{ width: `${analysis.depth_score}%` }}></div></div>
                </div>

                <div className="progress-container" style={{ margin: '0' }}>
                  <div className="progress-label">
                    <span>Technical Quality</span>
                    <span style={{ color: 'var(--primary)' }}>{analysis.technical_score}%</span>
                  </div>
                  <div className="progress-track"><div className="progress-bar" style={{ width: `${analysis.technical_score}%` }}></div></div>
                </div>

                <div className="progress-container" style={{ margin: '0' }}>
                  <div className="progress-label">
                    <span>Coherence & Consistency</span>
                    <span style={{ color: 'var(--primary)' }}>{analysis.consistency_score}%</span>
                  </div>
                  <div className="progress-track"><div className="progress-bar" style={{ width: `${analysis.consistency_score}%` }}></div></div>
                </div>

                <div className="progress-container" style={{ margin: '0' }}>
                  <div className="progress-label">
                    <span>Emotional Impact</span>
                    <span style={{ color: 'var(--primary)' }}>{analysis.emotional_impact_score}%</span>
                  </div>
                  <div className="progress-track"><div className="progress-bar" style={{ width: `${analysis.emotional_impact_score}%` }}></div></div>
                </div>

                <div className="progress-container" style={{ margin: '0' }}>
                  <div className="progress-label">
                    <span>Cultural Value</span>
                    <span style={{ color: 'var(--primary)' }}>{analysis.cultural_value_score}%</span>
                  </div>
                  <div className="progress-track"><div className="progress-bar" style={{ width: `${analysis.cultural_value_score}%` }}></div></div>
                </div>

                <div className="progress-container" style={{ margin: '0' }}>
                  <div className="progress-label">
                    <span>Visibility & Discovery Potential</span>
                    <span style={{ color: 'var(--primary)' }}>{analysis.visibility_potential_score}%</span>
                  </div>
                  <div className="progress-track"><div className="progress-bar" style={{ width: `${analysis.visibility_potential_score}%` }}></div></div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Overall Score Badge Card */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 24px', background: 'radial-gradient(circle at 50% 50%, rgba(72,202,228,0.06) 0%, rgba(16,22,34,0.65) 100%)' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Creative Value Score</h3>
              <div className="score-badge-large" style={{ width: '130px', height: '130px', borderWidth: '4px' }}>
                <span className="score-badge-number">{overallScore}</span>
                <span className="score-badge-text">CQ INDEX</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: '1.5' }}>
                This index reflects the aggregate raw originality, craftsmanship, and integrity of the work.
              </p>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.15rem', marginBottom: '14px', color: 'var(--primary)' }}>Strongest Areas</h3>
              <ul className="premium-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                {analysis.strengths.map((str, idx) => (
                  <li key={idx} className="premium-list-item">
                    <span className="premium-list-bullet">✦</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>

              <h3 style={{ fontSize: '1.15rem', marginBottom: '14px', color: 'var(--secondary)' }}>Development Areas</h3>
              <ul className="premium-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {analysis.weaknesses.map((weak, idx) => (
                  <li key={idx} className="premium-list-item">
                    <span className="premium-list-bullet" style={{ color: 'var(--secondary)' }}>✦</span>
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actionable Recommendations */}
            <div className="glass-card" style={{ borderLeft: '4px solid var(--primary)' }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '14px', color: 'var(--text-primary)' }}>Actionable Roadmap</h3>
              <ol style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {analysis.recommendations.map((rec, idx) => (
                  <li key={idx} style={{ lineHeight: '1.5' }}>
                    {rec}
                  </li>
                ))}
              </ol>
            </div>

          </div>

        </div>

      </main>

      <footer className="footer">
        <p>© 2026 Gifted Score. Supporting your creative quotient.</p>
      </footer>
    </>
  );
}

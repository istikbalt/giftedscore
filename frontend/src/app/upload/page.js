"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "../api";

export default function UploadWork() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  
  const [formData, setFormData] = useState({
    title: "",
    work_type: "PASTE",
    description: "",
    language: "en",
    external_link: "",
    creator_type: "Writer / Poet",
    pasted_text: "",
  });
  
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const workTypes = [
    { value: "PASTE", label: "Copy-Paste Text (Metin Yapıştır)" },
    { value: "TXT", label: "Plain Text File (.txt)" },
    { value: "PDF", label: "PDF Document (.pdf)" },
    { value: "DOCX", label: "Word Document (.docx)" },
    { value: "JPG", label: "Image / Art File (.jpg)" },
    { value: "PNG", label: "Image / Art File (.png)" },
    { value: "LINK", label: "External Link / URL" }
  ];

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = await apiFetch("/users/me");
        setUser(userData);
        setFormData(prev => ({
          ...prev,
          creator_type: userData.creator_type || "Writer / Poet"
        }));
      } catch (err) {
        localStorage.removeItem("token");
        router.push("/login");
      }
    };
    checkAuth();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!formData.title) {
        throw new Error("Please specify a title for your work.");
      }

      if (formData.work_type === "PASTE" && !formData.pasted_text) {
        throw new Error("Please paste the writing content of your work.");
      }

      if (formData.work_type !== "LINK" && formData.work_type !== "PASTE" && !file) {
        throw new Error("Please select the file representing your work.");
      }

      const submissionData = new FormData();
      submissionData.append("title", formData.title);
      submissionData.append("work_type", formData.work_type);
      submissionData.append("description", formData.description);
      submissionData.append("language", formData.language);
      
      if (formData.external_link) {
        submissionData.append("external_link", formData.external_link);
      }
      
      submissionData.append("creator_type", formData.creator_type);
      
      if (formData.work_type === "PASTE") {
        submissionData.append("pasted_text", formData.pasted_text);
      }
      
      if (file) {
        submissionData.append("file", file);
      }

      await apiFetch("/works/upload", {
        method: "POST",
        body: submissionData,
      });

      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <>
      {/* Header */}
      <header className="navbar">
        <div className="nav-brand">
          ✨ Gifted Score
        </div>
        <nav className="nav-links">
          <Link href="/dashboard" className="nav-link">Dashboard</Link>
          <span style={{ color: 'var(--text-muted)' }}>|</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Creator: <b>{user.name}</b>
          </span>
        </nav>
      </header>

      {/* Main Container */}
      <main className="main-content animate-fade-in" style={{ maxWidth: '650px' }}>
        
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: '800' }}>Add New Work</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
            Add your creation details to immediately queue the AI creative analysis.
          </p>
        </div>

        {error && (
          <div className="tag tag-failed" style={{ width: '100%', display: 'block', textAlign: 'center', padding: '10px', textTransform: 'none', fontSize: '0.85rem', marginBottom: '20px' }}>
            ⚠️ {error}
          </div>
        )}

        <div className="glass-card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Title of the Work *</label>
              <input
                type="text"
                name="title"
                className="form-input"
                placeholder="e.g. Autumn Whispers Poem or Blue Sky Canvas"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Evaluation Rubric / Category *</label>
              <select
                name="creator_type"
                className="form-input form-select"
                value={formData.creator_type}
                onChange={handleChange}
              >
                <option value="Writer / Poet" style={{ background: 'var(--bg-surface)' }}>Writer / Poet (Yazar / Şair)</option>
                <option value="Visual Artist" style={{ background: 'var(--bg-surface)' }}>Visual Artist (Görsel Sanatçı)</option>
                <option value="Content Creator" style={{ background: 'var(--bg-surface)' }}>Content Creator (İçerik Üretici)</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: '0' }}>
                <label className="form-label">Format Type *</label>
                <select
                  name="work_type"
                  className="form-input form-select"
                  value={formData.work_type}
                  onChange={handleChange}
                >
                  {workTypes.map((t) => (
                    <option key={t.value} value={t.value} style={{ background: 'var(--bg-surface)' }}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: '0' }}>
                <label className="form-label">Original Language</label>
                <select
                  name="language"
                  className="form-input form-select"
                  value={formData.language}
                  onChange={handleChange}
                >
                  <option value="en" style={{ background: 'var(--bg-surface)' }}>English</option>
                  <option value="tr" style={{ background: 'var(--bg-surface)' }}>Turkish</option>
                </select>
              </div>
            </div>

            {formData.work_type === "PASTE" ? (
              <div className="form-group" style={{ marginBottom: '0' }}>
                <label className="form-label">Paste Your Writing Content *</label>
                <textarea
                  name="pasted_text"
                  className="form-input"
                  rows="10"
                  placeholder="Paste your poem, blog article, essay, or creative copy directly here..."
                  value={formData.pasted_text}
                  onChange={handleChange}
                  required={formData.work_type === "PASTE"}
                  style={{ resize: 'vertical', minHeight: '220px', lineHeight: '1.6', fontFamily: 'inherit' }}
                />
              </div>
            ) : formData.work_type === "LINK" ? (
              <div className="form-group" style={{ marginBottom: '0' }}>
                <label className="form-label">External Portfolio or Post URL *</label>
                <input
                  type="url"
                  name="external_link"
                  className="form-input"
                  placeholder="https://behance.net/your-portfolio-item"
                  value={formData.external_link}
                  onChange={handleChange}
                  required={formData.work_type === "LINK"}
                />
              </div>
            ) : (
              <div className="form-group" style={{ marginBottom: '0' }}>
                <label className="form-label">Select File *</label>
                <div style={{
                  border: '2px dashed var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '24px',
                  textAlign: 'center',
                  background: 'rgba(255, 255, 255, 0.01)',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'var(--transition-smooth)'
                }}
                className="upload-dropzone"
                >
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept={
                      formData.work_type === "PDF" ? ".pdf" :
                      formData.work_type === "DOCX" ? ".docx" :
                      formData.work_type === "TXT" ? ".txt" :
                      formData.work_type === "JPG" ? ".jpg,.jpeg" :
                      formData.work_type === "PNG" ? ".png" :
                      "*"
                    }
                    style={{
                      position: 'absolute',
                      top: 0, left: 0, width: '100%', height: '100%',
                      opacity: 0, cursor: 'pointer'
                    }}
                  />
                  <span style={{ fontSize: '2rem', display: 'block', marginBottom: '8px' }}>
                    {file ? "📄" : "📤"}
                  </span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block' }}>
                    {file ? `Selected File: ${file.name}` : "Click or drag your file here to upload"}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                    Only {formData.work_type} format supported in this selection.
                  </span>
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">About the Work (Optional Description)</label>
              <textarea
                name="description"
                className="form-input"
                rows="4"
                placeholder="Explain the background theme, creative process, or motivation behind the work to help the AI compile a highly consistent report..."
                value={formData.description}
                onChange={handleChange}
                style={{ resize: 'vertical', minHeight: '100px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
              <Link href="/dashboard" className="btn btn-secondary" style={{ flex: '1' }}>
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary" style={{ flex: '2' }} disabled={loading}>
                {loading ? "Queueing Analysis..." : "Upload & Analyze"}
              </button>
            </div>

          </form>
        </div>

      </main>

      <footer className="footer">
        <p>© 2026 Gifted Score. Elevating creative visions.</p>
      </footer>
    </>
  );
}

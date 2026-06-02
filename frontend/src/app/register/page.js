"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "../api";

export default function Register() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    country: "",
    city: "",
    creator_type: "Writer / Poet",
    short_bio: "",
  });
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const creatorTypes = [
    "Writer / Poet",
    "Visual Artist",
    "Content Creator",
    "Musician",
    "Researcher / Thinker"
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      if (!formData.name || !formData.email || !formData.password) {
        throw new Error("Please fill in your name, email, and password.");
      }
      
      const response = await apiFetch("/auth/register", {
        method: "POST",
        body: formData,
      });
      
      localStorage.setItem("token", response.access_token);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '24px' }} className="animate-fade-in">
      <div className="glass-card" style={{ width: '100%', maxWidth: '550px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800' }}>Create Account</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            Register to evaluate your creative works and receive your value report.
          </p>
        </div>

        {error && (
          <div className="tag tag-failed" style={{ width: '100%', display: 'block', textAlign: 'center', padding: '10px', textTransform: 'none', fontSize: '0.85rem' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="name"
                className="form-input"
                placeholder="e.g. Leo Tolstoy"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="name@domain.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Password *</label>
              <input
                type="password"
                name="password"
                className="form-input"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Creator Category *</label>
              <select
                name="creator_type"
                className="form-input form-select"
                value={formData.creator_type}
                onChange={handleChange}
              >
                {creatorTypes.map((type) => (
                  <option key={type} value={type} style={{ background: 'var(--bg-surface)' }}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Country</label>
              <input
                type="text"
                name="country"
                className="form-input"
                placeholder="e.g. United Kingdom"
                value={formData.country}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">City</label>
              <input
                type="text"
                name="city"
                className="form-input"
                placeholder="e.g. London"
                value={formData.city}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Short Biography</label>
            <textarea
              name="short_bio"
              className="form-input"
              rows="3"
              placeholder="Tell us briefly about your art, writing style, or creative vision..."
              value={formData.short_bio}
              onChange={handleChange}
              style={{ resize: 'vertical', minHeight: '80px' }}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px' }} disabled={loading}>
            {loading ? "Creating Account..." : "Register & Start"}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>
            Log In
          </Link>
        </div>

      </div>
    </div>
  );
}

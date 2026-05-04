import { useState } from 'react'
import axios from 'axios'

function Auth({ onLogin }) {
  const [tab, setTab] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (!email || !password) { setError('Please fill all fields'); return }
    if (tab === 'signup' && !name) { setError('Please enter your name'); return }
    setError('')
    setLoading(true)

    try {
      const url = tab === 'login'
        ? 'http://localhost:5000/auth/login'
        : 'http://localhost:5000/auth/register'

      const body = tab === 'login'
        ? { email, password }
        : { name, email, password }

      const res = await axios.post(url, body)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      onLogin(res.data.user)
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    height: '46px',
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: '10px',
    padding: '0 14px',
    fontSize: '14px',
    color: '#fff',
    outline: 'none',
    boxSizing: 'border-box'
  }

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: '500',
    color: '#aaa',
    marginBottom: '8px'
  }

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100vw',
      background: '#0a0a0a',
      fontFamily: "'Segoe UI', sans-serif",
      overflow: 'hidden'
    }}>

      {/* Left Side */}
      <div style={{
        flex: 1.2,
        background: '#0c0c0c',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '3rem',
        borderRight: '1px solid #1a1a1a'
      }}>
        <div>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '3rem' }}>
            <div style={{ width: '36px', height: '36px', background: '#6366f1', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>⚡</div>
            <span style={{ color: '#fff', fontSize: '18px', fontWeight: '700' }}>CodeReview AI</span>
          </div>

          {/* Headline */}
          <h1 style={{ fontSize: '48px', fontWeight: '800', color: '#ffffff', lineHeight: '1.15', margin: '0 0 1.5rem' }}>
            Ship better code<br />
            <span style={{ color: '#6366f1' }}>10x faster.</span>
          </h1>
          <p style={{ fontSize: '16px', color: '#888', lineHeight: '1.8', maxWidth: '400px' }}>
            AI-powered code reviews that catch bugs, security issues, and performance bottlenecks before they reach production.
          </p>
        </div>

        {/* Feature Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { icon: '🔍', title: 'Deep Code Analysis', desc: 'Catches bugs and logical errors instantly' },
            { icon: '🔒', title: 'Security Scanning', desc: 'Identifies vulnerabilities and risks' },
            { icon: '⚡', title: 'Performance Tips', desc: 'Optimizations for faster, cleaner code' },
            { icon: '📜', title: 'Review History', desc: 'Save and revisit all past reviews' },
          ].map(f => (
            <div key={f.title} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '10px',
              padding: '12px 16px'
            }}>
              <span style={{ fontSize: '20px' }}>{f.icon}</span>
              <div>
                <div style={{ color: '#fff', fontSize: '13px', fontWeight: '600' }}>{f.title}</div>
                <div style={{ color: '#666', fontSize: '12px', marginTop: '2px' }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div>
          <p style={{ color: '#444', fontSize: '12px' }}>Trusted by 10,000+ developers worldwide</p>
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            {['JS', 'PY', 'GO', 'TS', 'C++', 'JAVA'].map(lang => (
              <span key={lang} style={{
                background: 'rgba(255,255,255,0.06)',
                color: '#666',
                fontSize: '11px',
                padding: '3px 10px',
                borderRadius: '20px',
                border: '1px solid rgba(255,255,255,0.08)'
              }}>{lang}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0f0f0f',
        padding: '3rem'
      }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>

          {/* Header */}
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#fff', margin: '0 0 0.5rem' }}>
              {tab === 'login' ? 'Welcome back' : 'Get started free'}
            </h2>
            <p style={{ color: '#666', fontSize: '14px', margin: 0 }}>
              {tab === 'login' ? 'Sign in to your account to continue' : 'Create your account in seconds'}
            </p>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', background: '#1a1a1a', borderRadius: '10px', padding: '4px', marginBottom: '2rem' }}>
            {['login', 'signup'].map(t => (
              <button key={t} onClick={() => { setTab(t); setError('') }} style={{
                flex: 1,
                padding: '10px',
                fontSize: '14px',
                fontWeight: '500',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                background: tab === t ? '#6366f1' : 'transparent',
                color: tab === t ? '#fff' : '#666'
              }}>
                {t === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div style={{
              background: '#2a1a1a',
              border: '1px solid #f87171',
              borderRadius: '8px',
              padding: '10px 14px',
              marginBottom: '1rem',
              color: '#f87171',
              fontSize: '13px'
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Name Field - Signup only */}
          {tab === 'signup' && (
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Full Name</label>
              <input
                type="text"
                placeholder="Likitha R"
                value={name}
                onChange={e => setName(e.target.value)}
                style={inputStyle}
              />
            </div>
          )}

          {/* Email */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              style={inputStyle}
            />
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: '100%',
              height: '48px',
              background: '#6366f1',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              letterSpacing: '0.02em'
            }}
          >
            {loading ? 'Please wait...' : tab === 'login' ? 'Sign In →' : 'Create Account →'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '12px', color: '#555', marginTop: '1.5rem' }}>
            By continuing, you agree to our Terms of Service & Privacy Policy
          </p>
        </div>
      </div>
    </div>
  )
}

export default Auth
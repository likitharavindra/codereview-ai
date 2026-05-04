import { useState, useRef } from 'react'
import Auth from './Auth'
import ReactMarkdown from "react-markdown"
import axios from 'axios'
import { saveAs } from 'file-saver'
import './App.css'

const LANGUAGES = {
  javascript: 'JavaScript',
  python: 'Python',
  cpp: 'C++',
  c: 'C',
}

function App() {
  const [user, setUser] = useState(() => {
  const saved = localStorage.getItem('user')
  return saved ? JSON.parse(saved) : null
})
const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'))
  const [code, setCode] = useState(`function sum(a, b) {\n  return a + b\n}`)
  const [review, setReview] = useState('')
  const [loading, setLoading] = useState(false)
  const [language, setLanguage] = useState('javascript')
  const [isDark, setIsDark] = useState(true)
  const [shareId, setShareId] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const [history, setHistory] = useState([])
  const fileInputRef = useRef(null)

  function handleLogin(userData) {
    setUser(userData)
    setIsLoggedIn(true)
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setIsLoggedIn(false)
    setUser(null)
  }

  async function reviewCode() {
    try {
      setLoading(true)
      setReview('')
      const token = localStorage.getItem('token')
      const response = await axios.post(
        'http://localhost:5000/ai/get-response',
        { code, language },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setReview(response.data.review)
      setShareId(response.data.shareId)
    } catch (error) {
      console.error(error)
      setReview('Error: Could not get review. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function fetchHistory() {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get('http://localhost:5000/ai/history', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setHistory(res.data)
      setShowHistory(true)
    } catch (error) {
      console.error(error)
    }
  }

  function shareReview() {
    const link = `${window.location.origin}/share/${shareId}`
    navigator.clipboard.writeText(link)
    alert('Share link copied to clipboard!')
  }

  function handleFileUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setCode(ev.target.result)
    reader.readAsText(file)
    const ext = file.name.split('.').pop()
    const extMap = { js: 'javascript', py: 'python', cpp: 'cpp', c: 'c' }
    if (extMap[ext]) setLanguage(extMap[ext])
  }

  function downloadReview() {
    const blob = new Blob([review], { type: 'text/plain;charset=utf-8' })
    saveAs(blob, 'code-review.txt')
  }

  function clearAll() {
    setCode('')
    setReview('')
    setShareId('')
  }

  function copyReview() {
    navigator.clipboard.writeText(review)
    alert('Review copied to clipboard!')
  }

  if (!isLoggedIn) {
    return <Auth onLogin={handleLogin} />
  }

  return (
    <div style={{ background: isDark ? '#0a0a0a' : '#f5f5f5', minHeight: '100vh' }}>

      {/* Navbar */}
      <nav style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.8rem 1.5rem',
        background: isDark ? '#111' : '#fff',
        borderBottom: `1px solid ${isDark ? '#222' : '#e0e0e0'}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '30px', height: '30px', background: '#6366f1', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>⚡</div>
          <span style={{ color: isDark ? '#fff' : '#000', fontWeight: '700', fontSize: '16px' }}>CodeReview AI</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>

          {/* User name */}
          {user && (
            <span style={{ color: isDark ? '#aaa' : '#555', fontSize: '13px' }}>
              👤 {user.name}
            </span>
          )}

          {/* Language Selector */}
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            style={{
              background: isDark ? '#1a1a1a' : '#f0f0f0',
              color: isDark ? '#fff' : '#000',
              border: `1px solid ${isDark ? '#333' : '#ccc'}`,
              borderRadius: '6px',
              padding: '6px 12px',
              fontSize: '13px',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            {Object.entries(LANGUAGES).map(([key, val]) => (
              <option key={key} value={key}>{val}</option>
            ))}
          </select>

          {/* Upload File */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".js,.py,.cpp,.c"
            style={{ display: 'none' }}
            onChange={handleFileUpload}
          />
          <button onClick={() => fileInputRef.current.click()} style={navBtnStyle(isDark)}>📂 Upload</button>

          {/* History */}
          <button onClick={fetchHistory} style={navBtnStyle(isDark)}>📜 History</button>

          {/* Clear */}
          <button onClick={clearAll} style={navBtnStyle(isDark)}>🗑 Clear</button>

          {/* Dark/Light Toggle */}
          <button onClick={() => setIsDark(!isDark)} style={navBtnStyle(isDark)}>
            {isDark ? '☀️ Light' : '🌙 Dark'}
          </button>

          {/* Logout */}
          <button onClick={handleLogout} style={{
            background: 'transparent',
            color: '#f87171',
            border: '1px solid #f87171',
            borderRadius: '6px',
            padding: '6px 12px',
            fontSize: '13px',
            cursor: 'pointer',
          }}>
            ⏻ Logout
          </button>
        </div>
      </nav>

      {/* Main */}
      <main style={{
        display: 'flex',
        gap: '1rem',
        padding: '1rem',
        height: 'calc(100vh - 53px)',
      }}>

        {/* Left - Code Editor */}
        <div style={{
          flex: 1,
          borderRadius: '12px',
          background: isDark ? '#0c0c0c' : '#1e1e1e',
          border: `1px solid ${isDark ? '#2a2a2a' : '#333'}`,
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>

          {/* Editor Header */}
          <div style={{
            padding: '8px 16px',
            borderBottom: '1px solid #2a2a2a',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ff5f57' }} />
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#febc2e' }} />
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#28c840' }} />
            <span style={{ color: '#555', fontSize: '12px', marginLeft: '8px' }}>
              {LANGUAGES[language]} Editor
            </span>
          </div>

          {/* Textarea Editor */}
          <div style={{ flex: 1, overflow: 'auto' }}>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              style={{
                width: '100%',
                height: '100%',
                minHeight: '400px',
                background: 'transparent',
                color: '#e0e0e0',
                fontFamily: '"Fira Code", monospace',
                fontSize: '14px',
                lineHeight: '1.6',
                padding: '16px',
                border: 'none',
                outline: 'none',
                resize: 'none',
                boxSizing: 'border-box',
                whiteSpace: 'pre',
                overflowX: 'auto',
                paddingBottom: '4rem'
              }}
            />
          </div>

          {/* Review Button */}
          <button
            onClick={reviewCode}
            disabled={loading}
            style={{
              position: 'absolute',
              bottom: '1rem',
              right: '1rem',
              background: loading ? '#444' : '#6366f1',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 24px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Reviewing...' : '⚡ Review'}
          </button>
        </div>

        {/* Right - Review Output */}
        <div style={{
          flex: 1,
          borderRadius: '12px',
          background: isDark ? '#111' : '#fff',
          border: `1px solid ${isDark ? '#222' : '#e0e0e0'}`,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>

          {/* Output Header */}
          <div style={{
            padding: '8px 16px',
            borderBottom: `1px solid ${isDark ? '#222' : '#e0e0e0'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <span style={{ color: isDark ? '#aaa' : '#555', fontSize: '13px', fontWeight: '500' }}>
              📋 Review Output
            </span>
            {review && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={copyReview} style={navBtnStyle(isDark)}>📋 Copy</button>
                <button onClick={downloadReview} style={navBtnStyle(isDark)}>⬇ Download</button>
                {shareId && (
                  <button onClick={shareReview} style={navBtnStyle(isDark)}>🔗 Share</button>
                )}
              </div>
            )}
          </div>

          {/* Output Content */}
          <div style={{
            flex: 1,
            overflow: 'auto',
            padding: '1.5rem',
            color: isDark ? '#ccc' : '#333',
          }}>
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem', color: '#888' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  border: '3px solid #333',
                  borderTop: '3px solid #6366f1',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
                <p style={{ fontSize: '14px' }}>Analyzing your code...</p>
              </div>
            ) : review ? (
              <div className={isDark ? 'markdown-dark' : 'markdown-light'}>
                <ReactMarkdown>{review}</ReactMarkdown>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#555', gap: '0.5rem' }}>
                <span style={{ fontSize: '40px' }}>⚡</span>
                <p style={{ fontSize: '14px' }}>Click Review to analyze your code</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* History Panel */}
      {showHistory && (
        <div style={{
          position: 'fixed', top: 0, right: 0, bottom: 0,
          width: '350px',
          background: isDark ? '#111' : '#fff',
          borderLeft: `1px solid ${isDark ? '#222' : '#e0e0e0'}`,
          zIndex: 100,
          overflow: 'auto',
          padding: '1.5rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ color: isDark ? '#fff' : '#000', margin: 0 }}>📜 Review History</h3>
            <button onClick={() => setShowHistory(false)} style={{ background: 'none', border: 'none', color: '#888', fontSize: '20px', cursor: 'pointer' }}>✕</button>
          </div>
          {history.length === 0 ? (
            <p style={{ color: '#666', fontSize: '14px' }}>No reviews yet</p>
          ) : (
            history.map((h, i) => (
              <div key={i}
                onClick={() => { setCode(h.code); setReview(h.review); setShowHistory(false) }}
                style={{
                  background: isDark ? '#1a1a1a' : '#f5f5f5',
                  border: `1px solid ${isDark ? '#2a2a2a' : '#e0e0e0'}`,
                  borderRadius: '8px',
                  padding: '12px',
                  marginBottom: '10px',
                  cursor: 'pointer'
                }}>
                <div style={{ color: isDark ? '#aaa' : '#555', fontSize: '11px', marginBottom: '6px' }}>
                  {new Date(h.createdAt).toLocaleDateString()} • {h.language}
                </div>
                <div style={{ color: isDark ? '#fff' : '#000', fontSize: '13px', fontFamily: 'monospace', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {h.code.slice(0, 60)}...
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

function navBtnStyle(isDark) {
  return {
    background: 'transparent',
    color: isDark ? '#aaa' : '#555',
    border: `1px solid ${isDark ? '#333' : '#ccc'}`,
    borderRadius: '6px',
    padding: '6px 12px',
    fontSize: '13px',
    cursor: 'pointer',
  }
}

export default App
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// Global keyboard shortcuts for accessibility
document.addEventListener('keydown', (e) => {
  // Ctrl/Cmd + Alt + A = Toggle high contrast
  if ((e.ctrlKey || e.metaKey) && e.altKey && e.key === 'a') {
    document.documentElement.classList.toggle('high-contrast');
    e.preventDefault();
  }
  // Ctrl/Cmd + Alt + L = Toggle language
  if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'l') {
    window.dispatchEvent(new CustomEvent('toggle-language'));
    e.preventDefault();
  }
});
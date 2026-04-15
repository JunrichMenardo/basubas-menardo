import React from 'react'

function HeroBanner({ title, subtitle }) {
  return (
    <div className="hero-banner" style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '60px 20px',
      borderRadius: '8px',
      marginBottom: '30px',
      textAlign: 'center',
      color: 'white'
    }}>
      <h1 style={{
        fontSize: '2.5rem',
        fontWeight: 'bold',
        margin: '0 0 15px 0'
      }}>
        {title}
      </h1>
      <p style={{
        fontSize: '1.1rem',
        margin: '0',
        opacity: 0.95
      }}>
        {subtitle}
      </p>
    </div>
  )
}

export default HeroBanner

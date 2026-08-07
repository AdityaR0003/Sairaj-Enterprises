import React from 'react';

export default function ClockWatermark() {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: 0.06
      }}
    >
      <svg
        width="900"
        height="900"
        viewBox="0 0 600 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          transform: 'rotate(-10deg)',
          filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.1))'
        }}
      >
        {/* Outer Bezel Rings */}
        <circle cx="300" cy="300" r="280" stroke="#0f172a" strokeWidth="6" strokeDasharray="12 6" />
        <circle cx="300" cy="300" r="265" stroke="#4f46e5" strokeWidth="2" />
        <circle cx="300" cy="300" r="255" stroke="#0f172a" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx="300" cy="300" r="240" stroke="#4f46e5" strokeWidth="3" />

        {/* 60 Minute Dots */}
        {[...Array(60)].map((_, i) => {
          const angle = (i * 6 * Math.PI) / 180;
          const r = 248;
          const cx = 300 + r * Math.sin(angle);
          const cy = 300 - r * Math.cos(angle);
          const isMajor = i % 5 === 0;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={isMajor ? 4 : 1.5}
              fill={isMajor ? "#0f172a" : "#4f46e5"}
            />
          );
        })}

        {/* Roman Numerals */}
        <g fill="#0f172a" fontFamily="Playfair Display, Georgia, serif" fontSize="28" fontWeight="bold" textAnchor="middle">
          <text x="300" y="95">XII</text>
          <text x="405" y="125">I</text>
          <text x="475" y="195">II</text>
          <text x="505" y="308">III</text>
          <text x="475" y="420">IV</text>
          <text x="405" y="490">V</text>
          <text x="300" y="520">VI</text>
          <text x="195" y="490">VII</text>
          <text x="125" y="420">VIII</text>
          <text x="95" y="308">IX</text>
          <text x="125" y="195">X</text>
          <text x="195" y="125">XI</text>
        </g>

        {/* Inner Gear Skeleton */}
        <circle cx="300" cy="300" r="140" stroke="#4f46e5" strokeWidth="2" strokeDasharray="16 8" />
        <circle cx="300" cy="300" r="90" stroke="#0f172a" strokeWidth="1.5" />

        {/* Clock Hands in classic 10:10 Position */}
        {/* Hour Hand (pointing at 10) */}
        <line x1="300" y1="300" x2="190" y2="190" stroke="#0f172a" strokeWidth="10" strokeLinecap="round" />
        <line x1="300" y1="300" x2="190" y2="190" stroke="#e11d48" strokeWidth="4" strokeLinecap="round" />

        {/* Minute Hand (pointing at 2) */}
        <line x1="300" y1="300" x2="430" y2="170" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
        <line x1="300" y1="300" x2="430" y2="170" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" />

        {/* Second Hand (pointing upwards) */}
        <line x1="300" y1="360" x2="300" y2="110" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="300" cy="110" r="6" fill="#e11d48" />

        {/* Center Cap */}
        <circle cx="300" cy="300" r="14" fill="#0f172a" />
        <circle cx="300" cy="300" r="8" fill="#e11d48" />

        {/* Watermark Branding Text Arc */}
        <text x="300" y="240" fill="#0f172a" fontFamily="Outfit, sans-serif" fontSize="14" fontWeight="800" letterSpacing="4" textAnchor="middle">
          SAIRAJ ENTERPRISES
        </text>
        <text x="300" y="375" fill="#4f46e5" fontFamily="Outfit, sans-serif" fontSize="11" fontWeight="700" letterSpacing="3" textAnchor="middle">
          WALL CLOCK SYSTEM
        </text>
      </svg>
    </div>
  );
}

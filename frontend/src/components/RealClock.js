import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function RealClock({ size = 120, showDigital = true, className = '', style = {} }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  // Calculate hand angles in degrees
  const secondAngle = seconds * 6;
  const minuteAngle = (minutes + seconds / 60) * 6;
  const hourAngle = ((hours % 12) + minutes / 60) * 30;

  // Format digital string
  const hours12 = hours % 12 || 12;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const timeString = `${hours12.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')} ${ampm}`;

  return (
    <div 
      className={`real-clock-container ${className}`} 
      style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center',
        gap: size > 70 ? '10px' : '4px',
        ...style 
      }}
    >
      {/* Real Analog Wall Clock */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          position: 'relative',
          background: 'radial-gradient(circle at 35% 35%, #ffffff 0%, #f1f5f9 60%, #e2e8f0 100%)',
          boxShadow: `
            0 12px 32px rgba(15, 23, 42, 0.15),
            0 2px 6px rgba(0, 0, 0, 0.08),
            inset 0 2px 4px rgba(255, 255, 255, 0.8),
            inset 0 -4px 8px rgba(0, 0, 0, 0.1)
          `,
          border: `${Math.max(3, Math.round(size / 24))}px solid #1e293b`,
          cursor: 'pointer',
          userSelect: 'none',
          boxSizing: 'border-box'
        }}
      >
        {/* Outer Ring Accent */}
        <div
          style={{
            position: 'absolute',
            inset: `${Math.max(2, Math.round(size / 30))}px`,
            borderRadius: '50%',
            border: '1.5px solid rgba(79, 70, 229, 0.25)',
            pointerEvents: 'none'
          }}
        />

        {/* Brand Text Inside Dial */}
        {size >= 80 && (
          <div
            style={{
              position: 'absolute',
              top: '25%',
              width: '100%',
              textAlign: 'center',
              fontSize: `${Math.max(7, Math.round(size / 14))}px`,
              fontWeight: 800,
              letterSpacing: '1px',
              color: '#334155',
              fontFamily: 'Playfair Display, serif'
            }}
          >
            SAIRAJ
            <span
              style={{
                display: 'block',
                fontSize: `${Math.max(5, Math.round(size / 24))}px`,
                fontWeight: 600,
                color: '#64748b',
                letterSpacing: '1.5px',
                marginTop: '1px'
              }}
            >
              QUARTZ
            </span>
          </div>
        )}

        {/* Hour Ticks (1 to 12) */}
        {[...Array(12)].map((_, i) => {
          const deg = i * 30;
          const isMajor = i % 3 === 0;
          const tickHeight = isMajor ? Math.max(6, Math.round(size / 12)) : Math.max(4, Math.round(size / 18));
          const tickWidth = isMajor ? Math.max(2, Math.round(size / 45)) : 1.5;

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: 0,
                left: '50%',
                width: `${tickWidth}px`,
                height: '100%',
                transform: `translateX(-50%) rotate(${deg}deg)`,
                pointerEvents: 'none'
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: `${tickHeight}px`,
                  background: isMajor ? '#0f172a' : '#64748b',
                  borderRadius: '1px',
                  marginTop: `${Math.max(3, Math.round(size / 25))}px`
                }}
              />
            </div>
          );
        })}

        {/* Hour Hand */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            transform: `rotate(${hourAngle}deg)`,
            transition: 'transform 0.2s cubic-bezier(0.4, 2.08, 0.55, 0.44)'
          }}
        >
          <div
            style={{
              position: 'absolute',
              bottom: '50%',
              left: '50%',
              width: `${Math.max(3, Math.round(size / 28))}px`,
              height: '28%',
              background: '#0f172a',
              borderRadius: '4px',
              transform: 'translateX(-50%)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
            }}
          />
        </div>

        {/* Minute Hand */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            transform: `rotate(${minuteAngle}deg)`,
            transition: 'transform 0.2s cubic-bezier(0.4, 2.08, 0.55, 0.44)'
          }}
        >
          <div
            style={{
              position: 'absolute',
              bottom: '50%',
              left: '50%',
              width: `${Math.max(2, Math.round(size / 38))}px`,
              height: '38%',
              background: '#334155',
              borderRadius: '4px',
              transform: 'translateX(-50%)',
              boxShadow: '0 2px 5px rgba(0,0,0,0.25)'
            }}
          />
        </div>

        {/* Second Hand */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            transform: `rotate(${secondAngle}deg)`,
            transition: seconds === 0 ? 'none' : 'transform 0.15s cubic-bezier(0.4, 2.08, 0.55, 0.44)'
          }}
        >
          <div
            style={{
              position: 'absolute',
              bottom: '42%',
              left: '50%',
              width: `${Math.max(1.5, Math.round(size / 60))}px`,
              height: '44%',
              background: '#e11d48',
              borderRadius: '2px',
              transform: 'translateX(-50%)',
              boxShadow: '0 2px 6px rgba(225, 29, 72, 0.4)'
            }}
          />
          {/* Counter-weight tail on second hand */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: `${Math.max(1.5, Math.round(size / 60))}px`,
              height: '12%',
              background: '#e11d48',
              transform: 'translateX(-50%)'
            }}
          />
        </div>

        {/* Center Cap */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: `${Math.max(6, Math.round(size / 14))}px`,
            height: `${Math.max(6, Math.round(size / 14))}px`,
            borderRadius: '50%',
            background: 'radial-gradient(circle, #e11d48 0%, #9f1239 100%)',
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.6)',
            zIndex: 10
          }}
        />
      </motion.div>

      {/* Digital Time Badge */}
      {showDigital && size >= 70 && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'rgba(15, 23, 42, 0.06)',
            border: '1px solid rgba(15, 23, 42, 0.1)',
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: `${Math.max(11, Math.round(size / 9))}px`,
            fontWeight: 700,
            fontFamily: 'Outfit, monospace',
            color: '#0f172a',
            letterSpacing: '0.8px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
          }}
        >
          {timeString}
        </motion.div>
      )}
    </div>
  );
}

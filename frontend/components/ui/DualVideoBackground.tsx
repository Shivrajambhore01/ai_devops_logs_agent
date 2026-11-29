'use client'

import { useRef, useEffect } from 'react'

interface DualVideoBackgroundProps {
  className?: string
  opacity?: number
  overlayClassName?: string
  src?: string
}

export function DualVideoBackground({
  className = '',
  opacity = 1,
  overlayClassName = '',
  src = '/videos/bg-video.mp4',
}: DualVideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  // Ensure video reliably plays on mount
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay policy fallback: muted video plays reliably
      })
    }
  }, [])

  return (
    <div className={`absolute inset-0 z-0 overflow-hidden pointer-events-none select-none ${className}`}>
      {/* ── Full 100% Opacity Background Video with Continuous Loop ── */}
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 size-full object-cover transition-opacity duration-500 ease-in-out"
        style={{ opacity }}
      />

      {/* ── Directional Contrast Overlay (if provided) ── */}
      {overlayClassName ? (
        <div className={`absolute inset-0 ${overlayClassName}`} />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0f18]/30 via-transparent to-[#070b12]/60" />
      )}
    </div>
  )
}

export const BackgroundVideo = DualVideoBackground

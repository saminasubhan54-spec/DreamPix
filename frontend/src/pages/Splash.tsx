import React, { useState, useEffect } from 'react';
import './Splash.css';

interface SplashProps {
  onComplete?: () => void;
  durationMs?: number;
}

const getStatusText = (pct: number): string => {
  if (pct >= 100) return 'Ready!';
  if (pct >= 71) return 'Preparing your feed...';
  if (pct >= 31) return 'Loading trending prompts...';
  return 'Initializing AI models...';
};

const Splash: React.FC<SplashProps> = ({ onComplete, durationMs = 2700 }) => {
  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>('Initializing AI models...');
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    let animationFrameId: number;
    let startTime: number | null = null;
    let completedTimeout: NodeJS.Timeout;
    let fadeOutTimeout: NodeJS.Timeout;

    const step = (currentTime: number) => {
      if (!isMounted) return;
      if (startTime === null) startTime = currentTime;

      const elapsed = currentTime - startTime;
      const progressRatio = Math.min(elapsed / durationMs, 1);
      const currentPct = Math.min(Math.floor(progressRatio * 100), 100);

      setProgress(currentPct);
      setStatusText(getStatusText(currentPct));

      if (currentPct < 100 && elapsed < durationMs) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setProgress(100);
        setStatusText('Ready!');

        // Brief pause at 100% so the user sees "100%" and "Ready!"
        completedTimeout = setTimeout(() => {
          if (!isMounted) return;
          setIsFadingOut(true);

          // Wait for smooth fade-out animation to complete
          fadeOutTimeout = setTimeout(() => {
            if (!isMounted) return;
            if (onComplete) {
              onComplete();
            }
          }, 450);
        }, 220);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      isMounted = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (completedTimeout) clearTimeout(completedTimeout);
      if (fadeOutTimeout) clearTimeout(fadeOutTimeout);
    };
  }, [durationMs, onComplete]);

  return (
    <div
      className={`prompteo-splash-screen ${isFadingOut ? 'fading-out' : ''}`}
      aria-hidden={isFadingOut}
    >
      {/* Ambient Neon Atmosphere Glows */}
      <div className="prompteo-splash-aura-top" />
      <div className="prompteo-splash-aura-bottom" />

      {/* Central Visual Branding */}
      <div className="prompteo-splash-center">
        {/* Centered Glowing App Icon (GoPrompt / PixPrompt style responsive squircle) */}
        <div className="prompteo-splash-icon-wrapper">
          <div className="prompteo-splash-icon-halo" />
          <div className="prompteo-splash-icon-card">
            <svg
              className="prompteo-splash-svg"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="prompteoFrameGrad" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#c084fc" />
                  <stop offset="0.45" stopColor="#818cf8" />
                  <stop offset="1" stopColor="#38bdf8" />
                </linearGradient>
                <linearGradient id="prompteoCoreGrad" x1="20" y1="20" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#38bdf8" />
                  <stop offset="0.5" stopColor="#a855f7" />
                  <stop offset="1" stopColor="#6366f1" />
                </linearGradient>
                <linearGradient id="prompteoLensFlare" x1="24" y1="24" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#c084fc" stopOpacity="0.3" />
                </linearGradient>
                <radialGradient id="prompteoInnerGlow" cx="50%" cy="50%" r="50%">
                  <stop stopColor="#38bdf8" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Outer Camera / Studio Housing Frame */}
              <rect
                x="8"
                y="11"
                width="48"
                height="42"
                rx="13"
                stroke="url(#prompteoFrameGrad)"
                strokeWidth="3.2"
              />

              {/* Top Sensor Notch / Indicator Dot */}
              <circle cx="20" cy="19" r="2.8" fill="#38bdf8" />
              <circle cx="20" cy="19" r="4.5" fill="#38bdf8" fillOpacity="0.25" />

              {/* AI Sparkle Star (Top Right Prompt Energy) */}
              <path
                d="M46 9L47.3 13.2L51.5 14.5L47.3 15.8L46 20L44.7 15.8L40.5 14.5L44.7 13.2L46 9Z"
                fill="#38bdf8"
              />

              {/* Central Aperture Ring */}
              <circle
                cx="32"
                cy="32"
                r="13.5"
                stroke="url(#prompteoFrameGrad)"
                strokeWidth="2.8"
              />

              {/* Aperture Inner Radial Glow */}
              <circle
                cx="32"
                cy="32"
                r="11"
                fill="url(#prompteoInnerGlow)"
              />

              {/* Shutter Blades Motif */}
              <path
                d="M26 23L38 23M39 27L33 39M25 37L37 37M25 27L31 39"
                stroke="#a855f7"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeOpacity="0.85"
              />

              {/* Center Luminous Lens */}
              <circle
                cx="32"
                cy="32"
                r="6.5"
                fill="url(#prompteoCoreGrad)"
              />
              <circle
                cx="30.5"
                cy="30.5"
                r="2.6"
                fill="url(#prompteoLensFlare)"
              />

              {/* Video Play / Prompt Rays Accent */}
              <polygon
                points="31,29.5 35,32 31,34.5"
                fill="#ffffff"
                fillOpacity="0.95"
              />
            </svg>
          </div>
        </div>

        {/* Typography Section: Neon Prompteo Title & Subtitle */}
        <div className="prompteo-splash-typography">
          <h1 className="prompteo-splash-title">Prompteo</h1>
          <p className="prompteo-splash-subtitle">AI Photo &amp; Video Prompts</p>
        </div>
      </div>

      {/* Animated Progress Loader Area */}
      <div className="prompteo-splash-loader-area">
        {/* Live percentage counter clearly above the bar */}
        <div className="prompteo-splash-percentage">{progress}%</div>

        {/* Sleek, modern rounded progress bar */}
        <div
          className="prompteo-splash-progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="prompteo-splash-progress-fill"
            style={{ width: `${progress}%` }}
          >
            <div className="prompteo-splash-progress-glow" />
            <div className="prompteo-splash-progress-shimmer" />
          </div>
        </div>

        {/* Dynamic status text updating with milestones */}
        <div className={`prompteo-splash-status ${progress === 100 ? 'ready' : ''}`}>
          {statusText}
        </div>
      </div>
    </div>
  );
};

export default Splash;
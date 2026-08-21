import { useState, useEffect } from 'react';
import '../styles/loading.css';

const STAGES = [
  { text: 'Initializing Web3 Cryptographic Enclave...', duration: 400 },
  { text: 'Connecting to Hardhat & Multi-Chain Nodes...', duration: 500 },
  { text: 'Verifying Smart Contract State & Bytecode...', duration: 450 },
  { text: 'Activating Quantum SSL & Zero-Knowledge Shield...', duration: 400 },
  { text: 'Decentralized Gateway Synced. Entering Terminal...', duration: 350 },
];

/**
 * LoadingScreen — Futuristic Cybernetic Web3 Loader.
 * Can be used as a full-page transition, initial load screen, or modal preview.
 */
export default function LoadingScreen({ onComplete, isPreview = false, onClose }) {
  const [progress, setProgress] = useState(0);
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    let currentPercent = 0;
    const interval = setInterval(() => {
      currentPercent += 2;
      if (currentPercent >= 100) {
        currentPercent = 100;
        setProgress(100);
        clearInterval(interval);
        
        // Trigger smooth fade-out exit
        setTimeout(() => {
          setIsFadingOut(true);
          setTimeout(() => {
            if (onComplete) onComplete();
            if (onClose) onClose();
          }, 450);
        }, 300);
      } else {
        setProgress(currentPercent);
        const stageIndex = Math.min(
          Math.floor((currentPercent / 100) * STAGES.length),
          STAGES.length - 1
        );
        setCurrentStageIdx(stageIndex);
      }
    }, 32);

    return () => clearInterval(interval);
  }, [onComplete, onClose]);

  const handleSkip = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      if (onComplete) onComplete();
      if (onClose) onClose();
    }, 200);
  };

  return (
    <div className={`loading-screen-overlay ${isFadingOut ? 'fade-out' : ''}`}>
      {/* Dynamic 3D Cyber Perspective Grid */}
      <div className="loader-grid-bg"></div>

      {/* Atmospheric Glow Orbs */}
      <div className="loader-glow-orb orb-primary"></div>
      <div className="loader-glow-orb orb-cyan"></div>

      {/* Central Cyber Glass Capsule */}
      <div className="loader-center-content">
        {/* HUD Corner Tech Brackets */}
        <div className="loader-hud-corner tl"></div>
        <div className="loader-hud-corner tr"></div>
        <div className="loader-hud-corner bl"></div>
        <div className="loader-hud-corner br"></div>

        {/* Multi-Ring Holographic Kinetic Reactor */}
        <div className="reactor-core-wrapper">
          <div className="reactor-ring ring-outer"></div>
          <div className="reactor-ring ring-middle"></div>
          <div className="reactor-ring ring-inner"></div>
          <div className="reactor-center-symbol">⚡</div>
        </div>

        {/* System & Brand Headline */}
        <div className="loader-system-tag">
          SECURE PROTOCOL v2.8 // SYNCHRONIZED
        </div>
        <h2 className="loader-brand-title">iMeta Decentralized Core</h2>
        <p className="loader-brand-sub">
          Next-Gen Multi-Chain Web3 Operating Environment
        </p>

        {/* Progress Tracker */}
        <div className="loader-progress-wrap">
          <div className="loader-progress-header">
            <span>System Diagnostics</span>
            <span className="loader-progress-percent">{progress}%</span>
          </div>
          <div className="loader-progress-track">
            <div
              className="loader-progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Live Terminal Log Line */}
        <div className="loader-terminal-line">
          &gt; {STAGES[currentStageIdx]?.text || 'Booting node...'}
        </div>

        {/* Quick Skip Button */}
        <button className="loader-skip-btn" onClick={handleSkip}>
          {isPreview ? 'Close Preview ✕' : 'Skip Intro ⚡'}
        </button>
      </div>
    </div>
  );
}

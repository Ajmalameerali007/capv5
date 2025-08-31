import React, { useState, useEffect, useRef } from 'react';

const splashStyles = `
  .splash-body {
    margin: 0;
    background: #000; /* Fallback background */
    overflow: hidden;
    height: 100vh;
    position: relative;
  }
  #splash-video-bg {
    position: fixed;
    top: 50%;
    left: 50%;
    min-width: 100%;
    min-height: 100%;
    width: auto;
    height: auto;
    z-index: 1; /* Corrected: Ensures video is visible */
    transform: translateX(-50%) translateY(-50%);
    background-size: cover;
    background-color: #000;
  }
  .stage {
    position: relative;
    height: 100svh;
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end; /* Push button to bottom */
    align-items: center;
    isolation: isolate;
    padding-bottom: 5svh;
    z-index: 2; /* Corrected: Ensures stage content is on top of video */
  }
  .video-overlay {
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse at center, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%);
  }
  .continue {
    padding: .9rem 1.4rem;
    border: 2px solid #fff;
    border-radius: 999px;
    background: rgba(0,0,0,0.3);
    backdrop-filter: blur(5px);
    color: #fff;
    font-weight: 700;
    letter-spacing: .08em;
    text-transform: uppercase;
    cursor: pointer;
    opacity: 0;
    transform: translateY(8px);
    transition: opacity 0.8s ease-out, transform 0.8s ease-out, background-color 0.2s;
    z-index: 10;
  }
  .continue.visible {
    opacity: 1;
    transform: translateY(0);
  }
  .continue:hover {
    background: rgba(255,255,255,0.2);
  }
  .continue:active {
    transform: translateY(2px) scale(.98);
  }
`;

interface SplashPageProps {
  onEnter: () => void;
}

const SplashPage: React.FunctionComponent<SplashPageProps> = ({ onEnter }) => {
  const [isVideoFinished, setIsVideoFinished] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Muted is essential for autoplay on modern browsers.
    video.muted = true;
    
    // A more robust way to handle autoplay.
    const attemptAutoplay = async () => {
      try {
        // The play() method returns a promise that resolves when playback starts.
        await video.play();
      } catch (error) {
        // Autoplay was prevented by the browser.
        console.error("Video autoplay was prevented:", error);
        // Show the 'Enter' button immediately as a fallback.
        setIsVideoFinished(true);
      }
    };

    attemptAutoplay();

  }, []);


  const handleEnterClick = () => {
    const stage = document.querySelector('.splash-body');
    if (stage) {
      const anim = stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards', easing: 'ease-in-out' });
      anim.onfinish = onEnter;
    } else {
      onEnter();
    }
  };

  return (
    <div className="splash-body">
      <style>{splashStyles}</style>
      <video 
        ref={videoRef}
        autoPlay 
        muted 
        playsInline 
        id="splash-video-bg"
        onEnded={() => setIsVideoFinished(true)}
      >
        <source src="https://i.imgur.com/pFD0SNP.mp4" type="video/mp4" />
      </video>
      <div className="stage" role="img" aria-label="Opening animation for Capital Rental Cars">
        <div className="video-overlay"></div>
        <button 
          className={`continue ${isVideoFinished ? 'visible' : ''}`}
          aria-label="Continue" 
          onClick={handleEnterClick}
        >
          Enter
        </button>
      </div>
    </div>
  );
};

export default SplashPage;
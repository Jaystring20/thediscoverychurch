import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Play, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HoverVideoProps {
  src: string;
  poster?: string;
  className?: string;
  loopDelay?: number; // Delay in ms before replaying (default 3000ms)
}

const HoverVideo: React.FC<HoverVideoProps> = ({ src, poster, className, loopDelay = 3000 }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const loopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Handle video end with delay before replay
  const handleVideoEnded = useCallback(() => {
    if (loopTimeoutRef.current) {
      clearTimeout(loopTimeoutRef.current);
    }
    
    loopTimeoutRef.current = setTimeout(() => {
      if (videoRef.current && isPlaying) {
        videoRef.current.currentTime = 0;
        videoRef.current.play();
      }
    }, loopDelay);
  }, [loopDelay, isPlaying]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (loopTimeoutRef.current) {
        clearTimeout(loopTimeoutRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current && !isFullscreen) {
      videoRef.current.pause();
      setIsPlaying(false);
      // Clear any pending loop timeout
      if (loopTimeoutRef.current) {
        clearTimeout(loopTimeoutRef.current);
      }
    }
  };

  const handleTap = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
        // Clear any pending loop timeout
        if (loopTimeoutRef.current) {
          clearTimeout(loopTimeoutRef.current);
        }
      } else {
        // Unmute on tap since it's a user interaction
        videoRef.current.muted = false;
        setIsMuted(false);
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  const toggleFullscreen = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!containerRef.current) return;

    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  // Listen for fullscreen changes (e.g., pressing Escape)
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative rounded-2xl overflow-hidden cursor-pointer group",
        isFullscreen && "rounded-none bg-black flex items-center justify-center",
        className
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleTap}
    >
      {/* Animated glow border - hide in fullscreen */}
      {!isFullscreen && (
        <div className="absolute -inset-1 bg-gradient-to-r from-[#D4AF37] via-amber-400 to-[#D4AF37] rounded-2xl blur-md opacity-50 group-hover:opacity-75 transition-opacity duration-300 animate-pulse" />
      )}
      
      {/* Video container */}
      <div className={cn(
        "relative rounded-2xl overflow-hidden bg-black",
        isFullscreen && "rounded-none w-full h-full flex items-center justify-center"
      )}>
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted={isMuted}
          playsInline
          onEnded={handleVideoEnded}
          className={cn(
            "w-full h-full object-cover",
            isFullscreen && "object-contain max-h-screen"
          )}
        />
        
        {/* Play icon overlay */}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity duration-300",
            isPlaying ? "opacity-0 pointer-events-none" : "opacity-100"
          )}
        >
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
            <Play className="w-8 h-8 md:w-10 md:h-10 text-white fill-white ml-1" />
          </div>
        </div>

        {/* Controls - visible when playing */}
        <div
          className={cn(
            "absolute bottom-4 right-4 flex items-center gap-2 transition-opacity duration-300",
            isPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
        >
          {/* Mute/Unmute button */}
          <button
            onClick={toggleMute}
            className="p-3 rounded-full bg-black/50 backdrop-blur-sm text-white hover:bg-black/70 transition-colors"
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>

          {/* Fullscreen button */}
          <button
            onClick={toggleFullscreen}
            className="p-3 rounded-full bg-black/50 backdrop-blur-sm text-white hover:bg-black/70 transition-colors"
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? (
              <Minimize className="w-5 h-5" />
            ) : (
              <Maximize className="w-5 h-5" />
            )}
          </button>
        </div>
        
        {/* Hover/Tap to play hint */}
        <div
          className={cn(
            "absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-black/50 backdrop-blur-sm text-white text-sm transition-opacity duration-300",
            isPlaying ? "opacity-0" : "opacity-100"
          )}
        >
          <span className="hidden md:inline">Hover to play</span>
          <span className="md:hidden">Tap to play</span>
        </div>
      </div>
    </div>
  );
};

export default HoverVideo;

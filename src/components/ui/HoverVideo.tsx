import React, { useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HoverVideoProps {
  src: string;
  poster?: string;
  className?: string;
}

const HoverVideo: React.FC<HoverVideoProps> = ({ src, poster, className }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleTap = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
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

  return (
    <div
      className={cn(
        "relative rounded-2xl overflow-hidden cursor-pointer group",
        className
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleTap}
    >
      {/* Animated glow border */}
      <div className="absolute -inset-1 bg-gradient-to-r from-[#D4AF37] via-amber-400 to-[#D4AF37] rounded-2xl blur-md opacity-50 group-hover:opacity-75 transition-opacity duration-300 animate-pulse" />
      
      {/* Video container */}
      <div className="relative rounded-2xl overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted={isMuted}
          loop
          playsInline
          className="w-full h-full object-cover"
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

        {/* Mute/Unmute button - visible when playing */}
        <button
          onClick={toggleMute}
          className={cn(
            "absolute bottom-4 right-4 p-3 rounded-full bg-black/50 backdrop-blur-sm text-white transition-opacity duration-300 hover:bg-black/70",
            isPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5" />
          ) : (
            <Volume2 className="w-5 h-5" />
          )}
        </button>
        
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

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Terminal } from 'lucide-react';

const TRACKS = [
  { id: 1, title: "SYS.AUDIO.1", artist: "UNKNOWN_ENTITY", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "DATA_STREAM_B", artist: "UNKNOWN_ENTITY", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "CORRUPTED_FILE", artist: "UNKNOWN_ENTITY", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.5;
    }
  }, []);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);

  return (
    <div className="flex flex-col items-center bg-black p-6 border-4 border-fuchsia-500 shadow-[0_0_20px_rgba(255,0,255,0.3)] w-full max-w-md font-mono">
      <audio ref={audioRef} src={currentTrack.url} onEnded={nextTrack} />
      
      <div className="flex items-center gap-4 mb-6 w-full border-b-2 border-cyan-500 pb-4">
        <div className="w-14 h-14 bg-fuchsia-500 flex items-center justify-center border-2 border-cyan-400 relative overflow-hidden">
          {isPlaying && (
            <div className="absolute inset-0 bg-black/50 animate-pulse mix-blend-overlay" />
          )}
          <Terminal className="text-black w-7 h-7 relative z-10" />
        </div>
        <div className="flex-1 overflow-hidden">
          <h3 className="text-cyan-400 font-bold truncate text-lg tracking-widest uppercase glitch-text" data-text={currentTrack.title}>{currentTrack.title}</h3>
          <p className="text-fuchsia-500 text-sm truncate uppercase tracking-widest">{currentTrack.artist}</p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 w-full">
        <button onClick={prevTrack} className="text-cyan-600 hover:text-cyan-400 transition-colors">
          <SkipBack className="w-6 h-6" />
        </button>
        <button 
          onClick={togglePlay} 
          className="w-16 h-16 flex items-center justify-center bg-cyan-500 text-black border-2 border-fuchsia-500 hover:bg-fuchsia-500 hover:border-cyan-400 hover:text-white transition-colors"
        >
          {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
        </button>
        <button onClick={nextTrack} className="text-cyan-600 hover:text-cyan-400 transition-colors">
          <SkipForward className="w-6 h-6" />
        </button>
        <button onClick={toggleMute} className="text-fuchsia-600 hover:text-fuchsia-400 transition-colors ml-4">
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>
      
      {/* Visualizer bars placeholder */}
      <div className="flex items-end justify-center gap-1 mt-6 h-8 w-full opacity-80">
        {Array.from({ length: 24 }).map((_, i) => (
          <div 
            key={i} 
            className={`w-1.5 transition-all duration-75 ${i % 2 === 0 ? 'bg-cyan-500' : 'bg-fuchsia-500'}`}
            style={{ 
              height: isPlaying ? `${Math.max(10, Math.random() * 100)}%` : '10%',
              opacity: isPlaying ? 1 : 0.3
            }}
          />
        ))}
      </div>
    </div>
  );
}

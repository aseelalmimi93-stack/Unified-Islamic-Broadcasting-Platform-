import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Play, Pause, Volume2, VolumeX, Maximize, RefreshCw, AlertCircle } from 'lucide-react';
import { safeStorage } from '../utils/storage';

interface HlsPlayerProps {
  src: string;
  poster?: string;
  isRadio?: boolean;
}

export default function HlsPlayer({ src, poster, isRadio = false }: HlsPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(() => {
    const saved = safeStorage.getItem('player_volume');
    return saved !== null ? parseFloat(saved) : 1.0;
  });
  const [isMuted, setIsMuted] = useState(() => {
    const saved = safeStorage.getItem('player_muted');
    return saved !== null ? saved === 'true' : false;
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;
    setIsLoading(true);
    setError(null);

    // Reset video state
    video.pause();
    setIsPlaying(false);

    // Set initial audio properties from saved state
    video.volume = volume;
    video.muted = isMuted;

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90
      });
      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsLoading(false);
        video.volume = volume;
        video.muted = isMuted;
        
        video.play()
          .then(() => setIsPlaying(true))
          .catch(() => {
            // Browsers often block autoplay with sound
            video.muted = true;
            setIsMuted(true);
            video.play()
              .then(() => setIsPlaying(true))
              .catch(() => setIsPlaying(false));
          });
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              setError('خطأ في الشبكة أثناء تحميل البث المباشر. جاري المحاولة مجدداً...');
              hls?.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              setError('خطأ في معالجة وسائط الفيديو. جاري الاسترداد...');
              hls?.recoverMediaError();
              break;
            default:
              setError('عذراً، تعذر الاتصال بمزود البث المباشر للقناة حالياً.');
              setIsLoading(false);
              break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari support
      video.src = src;
      video.volume = volume;
      video.muted = isMuted;
      video.addEventListener('loadedmetadata', () => {
        setIsLoading(false);
        video.play()
          .then(() => setIsPlaying(true))
          .catch(() => {
            // Safari blocks autoplay with sound too
            video.muted = true;
            setIsMuted(true);
            video.play()
              .then(() => setIsPlaying(true))
              .catch(() => setIsPlaying(false));
          });
      });
      video.addEventListener('error', () => {
        setError('عذراً، تعذر تشغيل البث المباشر على متصفحك.');
        setIsLoading(false);
      });
    } else {
      setError('المتصفح لا يدعم بثوث HLS (m3u8).');
      setIsLoading(false);
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [src]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play()
        .then(() => setIsPlaying(true))
        .catch(() => setError('تعذر تفعيل التشغيل'));
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const val = parseFloat(e.target.value);
    setVolume(val);
    video.volume = val;
    const muted = val === 0;
    setIsMuted(muted);
    video.muted = muted;
    safeStorage.setItem('player_volume', val.toString());
    safeStorage.setItem('player_muted', muted.toString());
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isMuted) {
      video.muted = false;
      video.volume = volume || 0.5;
      setIsMuted(false);
      safeStorage.setItem('player_muted', 'false');
    } else {
      video.muted = true;
      setIsMuted(true);
      safeStorage.setItem('player_muted', 'true');
    }
  };

  const handleFullScreen = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) {
      video.requestFullscreen();
    }
  };

  const handlePlayerClick = (e: React.MouseEvent) => {
    // Prevent toggling when clicking controls
    if (
      (e.target as HTMLElement).closest('button') || 
      (e.target as HTMLElement).closest('input')
    ) {
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    if (isMuted) {
      video.muted = false;
      video.volume = volume || 0.5;
      setIsMuted(false);
      localStorage.setItem('player_muted', 'false');
      if (!isPlaying) {
        video.play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    } else {
      togglePlay();
    }
  };

  return (
    <div 
      onClick={handlePlayerClick}
      className="relative w-full aspect-video bg-neutral-950 rounded-2xl overflow-hidden shadow-2xl border border-emerald-950/30 group cursor-pointer select-none"
    >
      {isRadio ? (
        <div className="absolute inset-0 z-10 overflow-hidden select-none pointer-events-none flex flex-col items-center justify-center">
          {/* Ambient blurred background using the logo */}
          <div 
            className="absolute inset-0 bg-cover bg-center filter blur-xl opacity-25 scale-110"
            style={{ backgroundImage: "url('/logo.jpg')" }}
          />
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/80 to-neutral-950/50" />
          
          {/* Foreground content */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center p-6">
            <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-emerald-500/35 shadow-[0_0_25px_rgba(16,185,129,0.3)] mb-4 animate-pulse bg-black flex items-center justify-center">
              <img 
                src="/logo.jpg" 
                alt="Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="text-emerald-400 text-sm font-medium tracking-wide flex items-center gap-2 justify-center">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              بث صوتي حي ومباشر
            </p>
            <p className="text-neutral-300 text-xs mt-1.5 font-medium">تلاوة عطرة وإذاعة على مدار الساعة</p>
          </div>
        </div>
      ) : null}

      <video
        ref={videoRef}
        className="w-full h-full object-cover pointer-events-none"
        playsInline
        poster={poster}
      />

      {/* Autoplay Muted Warning Badge */}
      {isMuted && isPlaying && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            const video = videoRef.current;
            if (video) {
              video.muted = false;
              video.volume = volume || 0.5;
              setIsMuted(false);
              localStorage.setItem('player_muted', 'false');
            }
          }}
          className="absolute top-4 left-4 z-20 flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs rounded-full shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-all transform hover:scale-105 active:scale-95 cursor-pointer border border-emerald-300/30 animate-bounce"
        >
          <VolumeX className="w-4 h-4 animate-pulse" />
          <span>انقر لتشغيل الصوت 🔊</span>
        </button>
      )}

      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-950/90 z-20 select-none">
          <div className="relative w-12 h-12 flex items-center justify-center">
            <RefreshCw className="w-10 h-10 text-emerald-500 animate-spin absolute" />
            <div className="w-3 h-3 bg-emerald-500 rounded-full animate-ping"></div>
          </div>
          <p className="text-neutral-300 text-xs mt-4 font-medium tracking-wider">جاري تهيئة البث المباشر...</p>
        </div>
      )}

      {/* Error overlay */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-950/90 z-20 text-center p-6 select-none">
          <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
          <div className="text-white font-medium text-sm mb-1">تعذر تشغيل البث</div>
          <p className="text-neutral-400 text-xs max-w-sm leading-relaxed">{error}</p>
        </div>
      )}

      {/* Control bar - always visible on mobile, hover on desktop */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/95 via-black/60 to-transparent flex items-center justify-between md:opacity-0 md:group-hover:opacity-100 opacity-100 transition-all duration-300 z-30 select-none">
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            className="p-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-neutral-950 transition-all shadow-md transform hover:scale-105 active:scale-95 cursor-pointer"
            aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          </button>

          <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-white/5 backdrop-blur-sm">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMute();
              }}
              className="text-neutral-300 hover:text-white cursor-pointer transition-colors"
              aria-label="كتم الصوت"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              onClick={(e) => e.stopPropagation()}
              className="w-16 md:w-24 h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
        </div>

        {!isRadio && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleFullScreen();
            }}
            className="p-2 text-neutral-300 hover:text-white bg-black/40 hover:bg-black/60 rounded-full border border-white/5 backdrop-blur-sm transition-all cursor-pointer"
            title="ملء الشاشة"
          >
            <Maximize className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

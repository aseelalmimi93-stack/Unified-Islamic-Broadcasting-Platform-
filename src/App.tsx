import { useEffect, useState, useRef } from 'react';
import { 
  Tv, Radio, Settings, Play, Square, Activity, Clock, 
  ExternalLink, Shield, BookOpen, Sparkles, Copy, Eye, 
  EyeOff, Trash2, Terminal, RefreshCw, AlertCircle, HelpCircle, Heart,
  Download, Video, Music, Check, StopCircle, X, Share
} from 'lucide-react';
import HlsPlayer from './components/HlsPlayer';

interface Channel {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  streamUrl: string;
  logo: string;
  source: string;
  isRadio: boolean;
}

const FALLBACK_CHANNELS: Channel[] = [
  {
    id: 'saudi-quran',
    nameAr: 'قناة القرآن الكريم السعودية',
    nameEn: 'Saudi Quran TV',
    descriptionAr: 'البث المباشر المعتمد من الحرم المكي الشريف بمكة المكرمة على مدار 24 ساعة.',
    descriptionEn: '24/7 direct live broadcast from the Holy Masjid al-Haram in Makkah.',
    streamUrl: 'https://aloula-redirect.vercel.app/7/playlist.m3u8',
    logo: 'https://aloula.faulio.com/storage/mediagallery/da/6c/fullhd_7eaf7e165c4cad5b3a45eff65d2011e18be5d670.png',
    source: 'Saudi Broadcasting Authority (SBA)',
    isRadio: false,
  },
  {
    id: 'saudi-sunnah',
    nameAr: 'قناة السنة النبوية السعودية',
    nameEn: 'Saudi Sunnah TV',
    descriptionAr: 'البث المباشر والترتيل النبوي من المسجد النبوي الشريف بالمدينة المنورة على مدار 24 ساعة.',
    descriptionEn: '24/7 direct live broadcast from the Prophet\'s Holy Mosque in Madinah.',
    streamUrl: 'https://aloula-redirect.vercel.app/6/playlist.m3u8',
    logo: 'https://aloula.faulio.com/storage/mediagallery/33/92/fullhd_879e557011826f507a045b4e0b4c3b57ba93edae.png',
    source: 'Saudi Broadcasting Authority (SBA)',
    isRadio: false,
  },
  {
    id: 'makkah-live',
    nameAr: 'قناة مكة المكرمة مباشر',
    nameEn: 'Makkah Live HD',
    descriptionAr: 'بث مباشر عالي الدقة يركز على الكعبة المشرفة وحركة المصلين والطواف.',
    descriptionEn: 'High-definition live broadcast focused on the Holy Kaaba and pilgrims.',
    streamUrl: 'https://media2.streambrothers.com:1936/8122/8122/playlist.m3u8',
    logo: 'https://i.imgur.com/vHfb3Z4.png',
    source: 'Public Stream',
    isRadio: false,
  },
  {
    id: 'iqraa-quran',
    nameAr: 'قناة اقرأ القرآن الكريم',
    nameEn: 'Iqraa Quran TV',
    descriptionAr: 'قناة دينية متخصصة في تلاوات القرآن الكريم وتفسيره وبرامج الإعجاز العلمي.',
    descriptionEn: 'Religious channel specialized in Holy Quran recitations and interpretations.',
    streamUrl: 'https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv2/playlist.m3u8',
    logo: 'https://i.imgur.com/lqVwrAF.png',
    source: 'Iqraa Network',
    isRadio: false,
  },
  {
    id: 'saudi-quran-radio',
    nameAr: 'إذاعة القرآن الكريم السعودية',
    nameEn: 'Saudi Holy Quran Radio',
    descriptionAr: 'البث المباشر لإذاعة القرآن الكريم من المملكة العربية السعودية تلاوات عطرة وتفاسير على مدار الساعة.',
    descriptionEn: 'Direct live broadcast of the Holy Quran Radio from Saudi Arabia with beautiful recitations.',
    streamUrl: 'https://aloula-redirect.vercel.app/13/playlist.m3u8',
    logo: 'https://aloula.faulio.com/storage/mediagallery/14/da/fullhd_823bc2fe722ede75410492d57fd6c201208b4224.png',
    source: 'Saudi Broadcasting Authority (SBA)',
    isRadio: true,
  },
  {
    id: 'iqraa-arabic',
    nameAr: 'قناة اقرأ الفضائية',
    nameEn: 'Iqraa TV Arabic',
    descriptionAr: 'البث المباشر لقناة اقرأ الفضائية التي تقدم برامج إسلامية وتربوية تهدف لنشر قيم التسامح والوسطية.',
    descriptionEn: 'Direct live stream of Iqraa Arabic TV presenting educational and moderate Islamic programs.',
    streamUrl: 'https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv3/playlist.m3u8',
    logo: 'https://i.imgur.com/1UUjU26.png',
    source: 'Iqraa Network',
    isRadio: false,
  },
  {
    id: 'radio-tafsir',
    nameAr: 'إذاعة تفسير القرآن الكريم',
    nameEn: 'Tafsir Quran Radio',
    descriptionAr: 'إذاعة متخصصة في تفسير معاني القرآن الكريم وتوضيح مقاصد الآيات على مدار الساعة.',
    descriptionEn: 'Radio station specialized in the interpretation and translation of the Holy Quran.',
    streamUrl: 'https://live.mp3quran.net/radio/salma',
    logo: '/logo.jpg',
    source: 'MP3Quran',
    isRadio: true,
  },
  {
    id: 'radio-abdulbasit',
    nameAr: 'إذاعة الشيخ عبد الباسط عبد الصمد - المصحف المجود',
    nameEn: 'Sheikh Abdul Basit - Mujawwad',
    descriptionAr: 'تلاوات خاشعة ومجودة بصوت القارئ الشيخ عبد الباسط عبد الصمد رحمه الله على مدار 24 ساعة.',
    descriptionEn: '24/7 beautiful and humbled recitations by Sheikh Abdul Basit Abdul Samad.',
    streamUrl: 'https://live.mp3quran.net/radio/basit_mojawwad',
    logo: '/logo.jpg',
    source: 'MP3Quran',
    isRadio: true,
  },
  {
    id: 'radio-minshawi',
    nameAr: 'إذاعة الشيخ محمد صديق المنشاوي - المصحف المرتل',
    nameEn: 'Sheikh Al-Minshawi - Murattal',
    descriptionAr: 'تلاوة مرتلة عذبة ونقية بصوت فضيلة الشيخ محمد صديق المنشاوي رحمه الله.',
    descriptionEn: 'Sweet and pure Quran recitation by Sheikh Mohamed Siddiq Al-Minshawi.',
    streamUrl: 'https://live.mp3quran.net/radio/minshawi_murtal',
    logo: '/logo.jpg',
    source: 'MP3Quran',
    isRadio: true,
  },
  {
    id: 'radio-husary',
    nameAr: 'إذاعة الشيخ محمود خليل الحصري - المصحف المرتل',
    nameEn: 'Sheikh Al-Husary - Murattal',
    descriptionAr: 'تلاوات متقنة للقرآن الكريم برواية حفص عن عاصم بصوت شيخ المقارئ محمود خليل الحصري رحمه الله.',
    descriptionEn: 'Masterful recitations of the Holy Quran by Sheikh Mahmoud Khalil Al-Husary.',
    streamUrl: 'https://live.mp3quran.net/radio/husary_murtal',
    logo: '/logo.jpg',
    source: 'MP3Quran',
    isRadio: true,
  },
  {
    id: 'radio-maher',
    nameAr: 'إذاعة الشيخ ماهر المعيقلي',
    nameEn: 'Sheikh Maher Al-Muaiqly Radio',
    descriptionAr: 'إذاعة تبث تلاوة القرآن الكريم كاملاً بصوت إمام الحرم المكي الشيخ ماهر المعيقلي.',
    descriptionEn: '24/7 recitation of the Holy Quran by Makkah Imam Sheikh Maher Al-Muaiqly.',
    streamUrl: 'https://live.mp3quran.net/radio/maher',
    logo: '/logo.jpg',
    source: 'MP3Quran',
    isRadio: true,
  },
  {
    id: 'radio-roqiah',
    nameAr: 'إذاعة الرقية الشرعية',
    nameEn: 'Al-Roqiah Al-Shariah Radio',
    descriptionAr: 'بث متواصل للرقية الشرعية من القرآن الكريم والسنة النبوية للتحصين والسكينة والعلاج.',
    descriptionEn: 'Continuous broadcast of the Shariah Ruqyah from the Holy Quran and Sunnah.',
    streamUrl: 'https://live.mp3quran.net/radio/roqiah',
    logo: '/logo.jpg',
    source: 'MP3Quran',
    isRadio: true,
  },
];

interface StreamStatus {
  active: boolean;
  channelId: string | null;
  startedAt: string | null;
  rtmpServer: string | null;
  mode: 'copy' | 'transcode' | null;
  error: string | null;
  logs: string[];
}

export default function App() {
  const [channels, setChannels] = useState<Channel[]>(FALLBACK_CHANNELS);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(FALLBACK_CHANNELS[0]);
  const [loading, setLoading] = useState(false);

  // States and helper for copying channel information
  const [copiedState, setCopiedState] = useState<{ [key: string]: boolean }>({});
  const handleCopy = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedState(prev => ({ ...prev, [fieldId]: true }));
    setTimeout(() => {
      setCopiedState(prev => ({ ...prev, [fieldId]: false }));
    }, 2000);
  };

  // RTMP settings state (loaded from localStorage if available)
  const [rtmpServer, setRtmpServer] = useState('rtmps://a.rtmp.youtube.com/live2');
  const [streamKey, setStreamKey] = useState('');
  const [channelName, setChannelName] = useState('');
  const [showKey, setShowKey] = useState(false);
  
  // Streaming process status
  const [streamStatus, setStreamStatus] = useState<StreamStatus>({
    active: false,
    channelId: null,
    startedAt: null,
    rtmpServer: null,
    mode: null,
    error: null,
    logs: [],
  });

  const [streamMode, setStreamMode] = useState<'copy' | 'transcode'>('copy');
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [meccaTime, setMeccaTime] = useState('');

  // PWA & Installation states
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIOSHelp, setShowIOSHelp] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);
  const [showIframeHelp, setShowIframeHelp] = useState(false);
  const [showManualHelp, setShowManualHelp] = useState(false);

  // Setup PWA installation hooks
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Detect if iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(isIOSDevice);

    // Check if already running as PWA standalone
    const isStandaloneMode = window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone;
    setIsStandalone(isStandaloneMode);
    setIsInIframe(window.self !== window.top);

    // Handle app installed event
    const handleAppInstalled = () => {
      setIsInstallable(false);
      setDeferredPrompt(null);
      console.log("App was successfully installed!");
    };
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsInstallable(false);
      setDeferredPrompt(null);
    }
  };


  // Auto-scroll logs ref
  const terminalRef = useRef<HTMLDivElement>(null);

  // Load channels and stream status on mount
  useEffect(() => {
    fetchChannels();
    fetchStreamStatus();

    // Load saved settings
    const savedServer = localStorage.getItem('rtmp_server');
    const savedKey = localStorage.getItem('rtmp_key');
    const savedName = localStorage.getItem('rtmp_channel_name');
    const savedMode = localStorage.getItem('rtmp_mode');

    if (savedServer) setRtmpServer(savedServer);
    if (savedKey) setStreamKey(savedKey);
    if (savedName) setChannelName(savedName);
    if (savedMode === 'copy' || savedMode === 'transcode') setStreamMode(savedMode);

    // Dynamic Mecca Time Clock (UTC+3)
    const updateMeccaTime = () => {
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Riyadh',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      };
      setMeccaTime(new Date().toLocaleTimeString('ar-SA', options));
    };
    updateMeccaTime();
    const clockInterval = setInterval(updateMeccaTime, 1000);

    return () => clearInterval(clockInterval);
  }, []);

  // Poll status when streaming is active
  useEffect(() => {
    let intervalId: any = null;
    
    // Always poll status every 3 seconds to stay synced, even if not active
    intervalId = setInterval(fetchStreamStatus, 3000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  // Auto scroll terminal to bottom when new logs arrive (without scrolling the main viewport)
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [streamStatus.logs]);

  const fetchChannels = async () => {
    try {
      const res = await fetch('/api/channels');
      if (res.ok) {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setChannels(data);
          }
        }
      }
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch channels, using local fallback:', err);
      setLoading(false);
    }
  };

  const fetchStreamStatus = async () => {
    try {
      const res = await fetch('/api/stream/status');
      const data = await res.json();
      setStreamStatus(data);
    } catch (err) {
      console.error('Failed to fetch stream status:', err);
    }
  };

  const saveSettings = () => {
    localStorage.setItem('rtmp_server', rtmpServer);
    localStorage.setItem('rtmp_key', streamKey);
    localStorage.setItem('rtmp_channel_name', channelName);
    localStorage.setItem('rtmp_mode', streamMode);
    
    setSuccessMsg('تم حفظ إعدادات الربط بنجاح في متصفحك.');
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const startReStreaming = async () => {
    if (!selectedChannel) return;
    if (!rtmpServer.trim() || !streamKey.trim()) {
      setErrorMsg('الرجاء تعبئة رابط خادم RTMP ومفتاح البث الخاص بقناتك أولاً.');
      setTimeout(() => setErrorMsg(null), 5000);
      return;
    }

    setActionLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    
    // Clear previous error instantly on starting a new stream
    setStreamStatus(prev => ({ ...prev, error: null }));

    // Save settings before start
    localStorage.setItem('rtmp_server', rtmpServer);
    localStorage.setItem('rtmp_key', streamKey);
    localStorage.setItem('rtmp_channel_name', channelName);
    localStorage.setItem('rtmp_mode', streamMode);

    try {
      const res = await fetch('/api/stream/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channelId: selectedChannel.id,
          rtmpServer,
          streamKey,
          mode: streamMode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل بدء عملية إعادة البث المباشر');
      }

      setSuccessMsg('تم إطلاق محرك البث المباشر بنجاح! جاري الاتصال بقناتك...');
      fetchStreamStatus();
    } catch (err: any) {
      setErrorMsg(err.message || 'حدث خطأ أثناء محاولة بدء البث.');
    } finally {
      setActionLoading(false);
    }
  };

  const stopReStreaming = async () => {
    setActionLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/stream/stop', {
        method: 'POST',
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'فشل إيقاف البث');
      }

      setSuccessMsg('تم إيقاف البث المباشر بنجاح.');
      fetchStreamStatus();
    } catch (err: any) {
      setErrorMsg(err.message || 'حدث خطأ أثناء محاولة إيقاف البث.');
    } finally {
      setActionLoading(false);
    }
  };

  const clearLogs = async () => {
    try {
      await fetch('/api/stream/clear-logs', { method: 'POST' });
      fetchStreamStatus();
    } catch (err) {
      console.error(err);
    }
  };

  // Calculate dynamic streaming uptime
  const getUptime = () => {
    if (!streamStatus.startedAt) return '';
    const diff = Date.now() - new Date(streamStatus.startedAt).getTime();
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const [uptimeStr, setUptimeStr] = useState('');
  useEffect(() => {
    const timer = setInterval(() => {
      if (streamStatus.active) {
        setUptimeStr(getUptime());
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [streamStatus]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-emerald-600 selection:text-white" dir="rtl">
      {/* Decorative top ambient bar */}
      <div className="h-1 w-full bg-gradient-to-r from-emerald-600 via-amber-500 to-emerald-600"></div>

      {/* Hero Header Area */}
      <header className="relative border-b border-neutral-900 bg-neutral-900/40 backdrop-blur-md px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl overflow-hidden border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)] bg-black flex items-center justify-center shrink-0">
              <img 
                src="/logo.jpg" 
                alt="Logo" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer" 
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">منصة البث الإسلامي الموحد</h1>
                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-medium">بدون حقوق</span>
              </div>
              <p className="text-xs text-neutral-400 mt-1">تجميع وإعادة بث قنوات القرآن الكريم والسنة النبوية السعودية الحية ومشاركتها في قناتك</p>
            </div>
          </div>

          {/* Mecca Live Clock & Telemetry & Install Button */}
          <div className="flex flex-wrap items-center gap-3">
            {isInIframe ? (
              /* 1. If inside an iframe (such as AI Studio preview iframe) */
              <button
                onClick={() => setShowIframeHelp(true)}
                className="flex items-center gap-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all border border-amber-500/20"
                title="طريقة تثبيت وتنزيل التطبيق"
              >
                <HelpCircle className="w-4 h-4 text-amber-400" />
                تنزيل التطبيق
              </button>
            ) : isStandalone ? (
              /* Already running inside PWA window (standalone) - do not show download button */
              null
            ) : isIOS ? (
              /* 2. If iOS device (Safari) */
              <button
                onClick={() => setShowIOSHelp(true)}
                className="flex items-center gap-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all border border-neutral-700"
                title="طريقة تثبيت التطبيق على الآيفون"
              >
                <Download className="w-4 h-4" />
                تنزيل للجوال
              </button>
            ) : isInstallable ? (
              /* 3. If automated prompt is supported and ready */
              <button
                onClick={handleInstallClick}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer shadow-lg shadow-emerald-950/40 transition-all border border-emerald-500/25 animate-bounce"
                title="تنزيل التطبيق على جوالك"
              >
                <Download className="w-4 h-4" />
                تنزيل التطبيق
              </button>
            ) : (
              /* 4. If in a standalone browser tab but browser hasn't fired beforeinstallprompt or doesn't support automatic prompt */
              <button
                onClick={() => setShowManualHelp(true)}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer shadow-lg shadow-emerald-950/40 transition-all border border-emerald-500/25"
                title="طريقة تثبيت التطبيق يدوياً"
              >
                <Download className="w-4 h-4" />
                تنزيل التطبيق
              </button>
            )}

            <div className="flex items-center gap-4 bg-neutral-900 px-4 py-2 rounded-xl border border-neutral-800">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-neutral-400">توقيت مكة المكرمة:</span>
                <span className="text-sm font-semibold text-white tracking-widest">{meccaTime || "--:--:--"}</span>
              </div>
              {streamStatus.active && (
                <div className="hidden sm:flex items-center gap-2 border-r border-neutral-800 pr-4">
                  <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-rose-400 font-semibold">بث جارٍ الآن</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Live Player & Channels Selector (8 Columns) */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Live Player & Description Card */}
          <div className="bg-neutral-900/50 rounded-2xl p-4 md:p-5 border border-neutral-900/80 shadow-xl backdrop-blur-sm">
            {selectedChannel ? (
              <div className="flex flex-col gap-4">
                {/* Channel Header Info */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={selectedChannel.logo} 
                      alt={selectedChannel.nameAr} 
                      className="w-12 h-12 rounded-lg object-contain bg-neutral-950 p-1 border border-neutral-800"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://i.imgur.com/vHfb3Z4.png';
                      }}
                    />
                    <div>
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        {selectedChannel.nameAr}
                        {selectedChannel.isRadio ? (
                          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                            <Radio className="w-2.5 h-2.5" /> إذاعة صيد
                          </span>
                        ) : (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                            <Tv className="w-2.5 h-2.5" /> بث مرئي
                          </span>
                        )}
                      </h2>
                      <p className="text-xs text-neutral-400 mt-0.5">المصدر الأصلي: {selectedChannel.source}</p>
                    </div>
                  </div>

                  <span className="text-neutral-500 hover:text-neutral-300 transition-colors hidden sm:flex items-center gap-1 text-xs select-none cursor-help" title="هذه البثوث عامة ومتاحة للجميع ومجانية تماماً">
                    <Shield className="w-3.5 h-3.5 text-emerald-500" /> خالٍ من الحقوق
                  </span>
                </div>

                {/* HLS Video Player */}
                <HlsPlayer 
                  src={selectedChannel.streamUrl.startsWith('/') ? window.location.origin + selectedChannel.streamUrl : selectedChannel.streamUrl} 
                  poster={selectedChannel.logo}
                  isRadio={selectedChannel.isRadio}
                />

                {/* Info Text */}
                <div className="border-t border-neutral-800/60 pt-3">
                  <p className="text-sm text-neutral-300 leading-relaxed">{selectedChannel.descriptionAr}</p>
                  <p className="text-xs text-neutral-500 mt-2 font-mono" dir="ltr">{selectedChannel.descriptionEn}</p>
                </div>

                {/* Copy Channel & Stream Info Section */}
                <div className="border-t border-neutral-800/60 pt-4 mt-2">
                  <div className="bg-neutral-950/60 rounded-xl p-4 border border-neutral-800/80 space-y-3">
                    <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 mb-1">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                      <span>بيانات نسخ القناة والبث المباشر السري للمشاركة</span>
                    </h4>
                    
                    {/* Copy Channel Name */}
                    <div className="space-y-1">
                      <span className="text-[10px] text-neutral-400 block font-medium">اسم القناة للنسخ:</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={selectedChannel.nameAr}
                          className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none select-all font-semibold"
                        />
                        <button
                          onClick={() => handleCopy(selectedChannel.nameAr, 'name')}
                          className="bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/25 p-2 rounded-lg transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 text-xs shrink-0"
                          title="نسخ الاسم"
                        >
                          {copiedState['name'] ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-[10px] font-bold">تم!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span className="text-[10px]">نسخ</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Copy Direct Secret/Source Link */}
                    {(() => {
                      const proxyUrl = selectedChannel.streamUrl.startsWith('/') ? window.location.origin + selectedChannel.streamUrl : selectedChannel.streamUrl;
                      const directUrl = selectedChannel.id === 'saudi-quran' ? 'https://aloula-redirect.vercel.app/7/playlist.m3u8' :
                                        selectedChannel.id === 'saudi-sunnah' ? 'https://aloula-redirect.vercel.app/6/playlist.m3u8' :
                                        selectedChannel.id === 'saudi-quran-radio' ? 'https://aloula-redirect.vercel.app/13/playlist.m3u8' :
                                        selectedChannel.streamUrl;
                      
                      return (
                        <div className="space-y-3">
                          {/* Secret Direct Link (m3u8) */}
                          <div className="space-y-1">
                            <span className="text-[10px] text-amber-400 block font-medium flex items-center gap-1">
                              <span className="inline-block w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse"></span>
                              رابط البث السري المباشر (m3u8 للتشغيل الخارجي):
                            </span>
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                readOnly
                                value={directUrl}
                                className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-neutral-300 font-mono focus:outline-none select-all"
                                dir="ltr"
                              />
                              <button
                                onClick={() => handleCopy(directUrl, 'direct')}
                                className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/25 p-2 rounded-lg transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 text-xs shrink-0"
                                title="نسخ الرابط المباشر"
                              >
                                {copiedState['direct'] ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-amber-400" />
                                    <span className="text-[10px] font-bold">تم!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span className="text-[10px]">نسخ</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Local Proxy Link */}
                          {selectedChannel.streamUrl.startsWith('/') && (
                            <div className="space-y-1">
                              <span className="text-[10px] text-neutral-400 block font-medium">رابط البث المحلي (المنصة الموحدة):</span>
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  readOnly
                                  value={proxyUrl}
                                  className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-neutral-400 font-mono focus:outline-none select-all"
                                  dir="ltr"
                                />
                                <button
                                  onClick={() => handleCopy(proxyUrl, 'proxy')}
                                  className="bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 p-2 rounded-lg transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 text-xs shrink-0"
                                  title="نسخ الرابط المحلي"
                                >
                                  {copiedState['proxy'] ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      <span className="text-[10px] font-bold">تم!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span className="text-[10px]">نسخ</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Tv className="w-16 h-16 text-neutral-700 animate-pulse mb-3" />
                <p className="text-neutral-400">الرجاء اختيار قناة للبدء بالعرض والتحكم</p>
              </div>
            )}
          </div>

          {/* Channels Selection Grid */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-neutral-300 tracking-wide flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-400" /> دليل القنوات الإسلامية المتاحة (بث مباشر):
            </h3>
            
            {loading ? (
              <div className="flex justify-center py-10">
                <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {channels.map((chan) => {
                  const isSelected = selectedChannel?.id === chan.id;
                  const isCurrentlyStreamed = streamStatus.active && streamStatus.channelId === chan.id;
                  
                  return (
                    <button
                      key={chan.id}
                      onClick={() => setSelectedChannel(chan)}
                      className={`relative flex items-center gap-3 p-3.5 rounded-xl text-right transition-all cursor-pointer border ${
                        isSelected 
                          ? 'bg-emerald-950/20 border-emerald-500/40 shadow-lg' 
                          : 'bg-neutral-900/30 border-neutral-900 hover:bg-neutral-900/60 hover:border-neutral-800'
                      }`}
                    >
                      {/* Active Streaming Tag */}
                      {isCurrentlyStreamed && (
                        <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-rose-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold animate-pulse">
                          <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                          مباشر الآن على قناتك
                        </div>
                      )}

                      <img 
                        src={chan.logo} 
                        alt={chan.nameAr} 
                        className="w-10 h-10 rounded-lg object-contain bg-neutral-950 p-1 border border-neutral-800 shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://i.imgur.com/vHfb3Z4.png';
                        }}
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-xs text-white truncate">{chan.nameAr}</h4>
                          {chan.isRadio ? (
                            <Radio className="w-3 h-3 text-amber-500 shrink-0" />
                          ) : (
                            <Tv className="w-3 h-3 text-emerald-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-[10px] text-neutral-400 truncate mt-0.5">{chan.descriptionAr}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Arabic Guide / Help Section */}
          <div className="bg-neutral-900/20 rounded-2xl p-5 border border-neutral-900/80">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-500" /> دليل المساعدة: كيف تحصل على مفتاح البث المباشر بقناتك؟
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-neutral-400">
              <div className="space-y-2">
                <h4 className="font-semibold text-neutral-200 flex items-center gap-1">
                  <span className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-[10px]">1</span>
                  قناتك على YouTube:
                </h4>
                <ul className="list-disc list-inside space-y-1 pl-1">
                  <li>ادخل على استوديو YouTube الخاص بك.</li>
                  <li>انقر على زر <strong>"إنشاء"</strong> ثم <strong>"بث مباشر"</strong>.</li>
                  <li>في لوحة تحكم البث، ستجد <strong>"عنوان URL لخادم البث"</strong> و <strong>"مفتاح البث"</strong>.</li>
                  <li>انسخ مفتاح البث السري وضعه في الخانة المناسبة بالتطبيق.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-neutral-200 flex items-center gap-1">
                  <span className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-[10px]">2</span>
                  صفحتك على Facebook Live:
                </h4>
                <ul className="list-disc list-inside space-y-1 pl-1">
                  <li>ادخل إلى صفحة أداة "Live Producer" في فيسبوك.</li>
                  <li>اختر <strong>"استخدام برمجيات بث الطرف الثالث"</strong>.</li>
                  <li>انسخ <strong>مفتاح البث المستمر</strong> وأدخل رابط خادم البث الذي يوفره فيسبوك.</li>
                </ul>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-900/60 flex items-center gap-2 text-[10px] text-neutral-500">
              <Shield className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>ملاحظة أمان: يتم استخدام مفتاح البث الخاص بك محلياً وبشكل مؤقت فقط لتوصيل البث إلى خوادم يوتيوب/فيسبوك، ولا يتم تخزينه أو تسجيله على أي خوادم خارجية حفاظاً على أمان قناتك.</span>
            </div>
          </div>

        </section>

        {/* Right Side: RTMP Link Settings & Restream Controller (4 Columns) */}
        <section className="lg:col-span-4 flex flex-col gap-6">

          {/* Part 1: Channel Linking Credentials */}
          <div className="bg-neutral-900/50 rounded-2xl p-5 border border-neutral-900/80 shadow-xl backdrop-blur-sm flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-neutral-800 pb-3">
              <Settings className="w-4 h-4 text-emerald-400" /> ربط وإعداد قناتك المستهدفة
            </h3>

            {/* Target Channel Name */}
            <div className="space-y-1.5">
              <label className="text-xs text-neutral-300 block font-medium">اسم قناتك (عرض فقط):</label>
              <input 
                type="text" 
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="مثال: قناة تلاوات الخير"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* Target RTMP Server */}
            <div className="space-y-1.5">
              <label className="text-xs text-neutral-300 block font-medium">رابط خادم RTMP (Server URL):</label>
              <input 
                type="text" 
                value={rtmpServer}
                onChange={(e) => setRtmpServer(e.target.value)}
                placeholder="rtmp://a.rtmp.youtube.com/live2"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors font-mono"
                dir="ltr"
              />
              <div className="flex gap-2 text-[9px] flex-wrap leading-relaxed mt-1">
                <button 
                  type="button"
                  onClick={() => setRtmpServer('rtmps://a.rtmp.youtube.com/live2')} 
                  className="text-emerald-500 hover:underline hover:text-emerald-400 font-bold"
                >
                  يوتيوب آمن (RTMPS) ⭐ موصى به
                </button>
                <span className="text-neutral-700">|</span>
                <button 
                  type="button"
                  onClick={() => setRtmpServer('rtmp://a.rtmp.youtube.com/live2')} 
                  className="text-neutral-500 hover:underline hover:text-neutral-400"
                >
                  يوتيوب عادي (RTMP)
                </button>
                <span className="text-neutral-700">|</span>
                <button 
                  type="button"
                  onClick={() => setRtmpServer('rtmps://live-api-s.facebook.com:443/rtmp')} 
                  className="text-emerald-500 hover:underline hover:text-emerald-400 font-bold"
                >
                  فيسبوك آمن (RTMPS) ⭐
                </button>
              </div>
            </div>

            {/* Stream Key Input */}
            <div className="space-y-1.5">
              <label className="text-xs text-neutral-300 block font-medium">مفتاح البث السري (Stream Key):</label>
              <div className="relative">
                <input 
                  type={showKey ? 'text' : 'password'} 
                  value={streamKey}
                  onChange={(e) => setStreamKey(e.target.value)}
                  placeholder="xxxx-xxxx-xxxx-xxxx-xxxx"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors font-mono"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-200 cursor-pointer"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-neutral-500">لا تشارك مفتاح البث هذا مع أي شخص أبداً.</p>
            </div>

            <button
              onClick={saveSettings}
              className="w-full bg-neutral-800 hover:bg-neutral-700 active:scale-[0.98] text-white text-xs font-bold py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              حفظ بيانات الربط محلياً
            </button>
          </div>

          {/* Part 2: Restream Controller (Play/Stop & Mode Selector) */}
          <div className="bg-neutral-900/50 rounded-2xl p-5 border border-neutral-900/80 shadow-xl backdrop-blur-sm flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-neutral-800 pb-3">
              <Activity className="w-4 h-4 text-emerald-400" /> تحكم البث المباشر
            </h3>

            {/* Streaming Mode Selector */}
            <div className="space-y-2">
              <label className="text-xs text-neutral-300 block font-medium">محرك معالجة البث (FFmpeg Mode):</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setStreamMode('copy')}
                  disabled={streamStatus.active}
                  className={`px-3 py-2 rounded-xl text-center text-xs font-semibold border transition-all cursor-pointer ${
                    streamMode === 'copy'
                      ? 'bg-emerald-950/20 border-emerald-500 text-emerald-400'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                  } ${streamStatus.active ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  نسخ مباشر (موصى به) ⭐
                  <span className="block text-[9px] font-normal text-emerald-500/80 mt-0.5">خفيف جداً وبدون ضغط</span>
                </button>

                <button
                  onClick={() => setStreamMode('transcode')}
                  disabled={streamStatus.active}
                  className={`px-3 py-2 rounded-xl text-center text-xs font-semibold border transition-all cursor-pointer ${
                    streamMode === 'transcode'
                      ? 'bg-rose-950/20 border-rose-900/60 text-rose-400'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                  } ${streamStatus.active ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  وضع التوافق (ترميز) ⚠️
                  <span className="block text-[9px] font-normal text-rose-500/80 mt-0.5">يستهلك المعالج قد يسبب بطء</span>
                </button>
              </div>
              {streamMode === 'transcode' && (
                <p className="text-[10px] text-amber-500/90 leading-normal bg-amber-500/5 p-2 rounded-lg border border-amber-500/10 mt-1">
                  ⚠️ تنبيه: وضع الترميز يقوم بإعادة معالجة دقة الفيديو بالكامل؛ مما يتطلب قدرات معالجة عالية جداً على الخادم وقد يتسبب في توقف التطبيق أو خروجك منه تلقائياً. يُرجى تفضيل وضع <strong>"النسخ المباشر"</strong> أولاً.
                </p>
              )}
            </div>

            {/* Active Channel Preview in Control */}
            <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <Tv className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block">القناة المحددة للبث:</span>
                <span className="text-xs font-bold text-white">{selectedChannel?.nameAr || 'لا توجد'}</span>
              </div>
            </div>

            {/* Error or Success Toast */}
            {errorMsg && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {!streamStatus.active && streamStatus.error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-xs flex flex-col gap-1.5">
                <div className="flex items-center gap-2 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>تنبيه: فشل أو توقف البث الأخير:</span>
                </div>
                <p className="text-neutral-300 leading-relaxed pr-6">{streamStatus.error}</p>
                <p className="text-[10px] text-neutral-500 pr-6 mt-1">💡 يرجى التأكد من أنك قمت بنسخ "مفتاح البث السري (Stream Key)" بالكامل وبشكل صحيح من استوديو يوتيوب، وتجنب أي فراغات إضافية.</p>
              </div>
            )}
            {successMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Action Trigger Buttons */}
            {streamStatus.active ? (
              <div className="space-y-3">
                {/* Active Indicator bar */}
                <div className="bg-rose-600/10 border border-rose-600/30 rounded-xl p-3 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                    </span>
                    <span className="text-xs text-rose-400 font-bold">مباشر الآن على قناتك</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-white font-mono font-semibold">
                    <Clock className="w-3.5 h-3.5 text-neutral-400" />
                    {uptimeStr || '00:00:00'}
                  </div>
                </div>

                <button
                  onClick={stopReStreaming}
                  disabled={actionLoading}
                  className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg hover:shadow-rose-600/10 active:scale-[0.98]"
                >
                  {actionLoading ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Square className="w-4 h-4 fill-current" />
                      إيقاف البث المباشر فوراً
                    </>
                  )}
                </button>
              </div>
            ) : (
              <button
                onClick={startReStreaming}
                disabled={actionLoading || !selectedChannel}
                className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-neutral-950 font-black py-3 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/10 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {actionLoading ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    تفعيل البث وإرساله إلى قناتي
                  </>
                )}
              </button>
            )}
          </div>

          {/* Part 3: Live Process Monitor (Terminal Logs) */}
          <div className="bg-neutral-900/50 rounded-2xl p-5 border border-neutral-900/80 shadow-xl backdrop-blur-sm flex flex-col gap-3">
            <div className="flex justify-between items-center border-b border-neutral-800 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" /> موجه أوامر البث (الخادم)
              </h3>
              <button 
                onClick={clearLogs}
                className="text-[10px] text-neutral-500 hover:text-neutral-300 transition-colors"
                title="مسح سجل الأوامر"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Terminal Screen */}
            <div 
              ref={terminalRef}
              className="w-full h-44 bg-neutral-950 rounded-xl p-3 border border-neutral-900 overflow-y-auto font-mono text-[9px] text-emerald-500 leading-relaxed space-y-1"
            >
              {streamStatus.logs.length === 0 ? (
                <p className="text-neutral-600 text-center py-12 select-none">لا توجد عمليات بث نشطة حالياً. ابدأ البث لمشاهدة سجل خادم المعالجة هنا.</p>
              ) : (
                streamStatus.logs.map((log, i) => (
                  <div key={i} className="whitespace-pre-wrap select-text break-all border-b border-neutral-900/20 pb-0.5 last:border-0">
                    {log}
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-between items-center text-[9px] text-neutral-500">
              <span>محرك البث: FFmpeg 4.4</span>
              <span className="flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${streamStatus.active ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-700'}`}></span>
                حالة الخادم: {streamStatus.active ? 'نشط ويعالج البث' : 'جاهز'}
              </span>
            </div>
          </div>

        </section>

      </main>

      {/* Elegant Footer with copyright free attribution */}
      <footer className="mt-10 border-t border-neutral-900/80 bg-neutral-950/40 py-6 text-center text-xs text-neutral-500 space-y-2">
        <p className="flex items-center justify-center gap-1.5">
          مُطوّر بحب وروحانية لخدمة المجتمع الإسلامي ونشر كلام الله تعالى وسنة رسوله <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" />
        </p>
        <p>جميع بثوث القنوات تابعة لهيئة الإذاعة والتلفزيون السعودية SBA، وهي متاحة بشكل مجاني وخالية من قيود الملكية للاستخدام الشخصي والخيري.</p>
        <p className="text-[10px] text-neutral-600">منصة البث الإسلامي الموحد © {new Date().getFullYear()}</p>
      </footer>

      {/* Iframe Help Modal */}
      {showIframeHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowIframeHelp(false)}></div>
          <div className="relative bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 text-right animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setShowIframeHelp(false)}
              className="absolute left-4 top-4 text-neutral-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-neutral-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 text-amber-400 border-b border-neutral-850 pb-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold">تنزيل التطبيق على جوالك / جهازك</h3>
            </div>

            <div className="space-y-3.5 text-xs text-neutral-300 leading-relaxed">
              <p>
                المتصفحات الأمنية تمنع تثبيت تطبيقات الويب (PWA) مباشرة إذا كنت تتصفحها من داخل إطار عرض جانبي أو معاينة تجريبية (Iframe) لضمان أمانك.
              </p>
              <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800/80 space-y-2 text-neutral-200">
                <span className="font-bold text-amber-400 block mb-1">خطوات تثبيت التطبيق وتنزيله:</span>
                <ol className="list-decimal list-inside space-y-1.5 pr-1">
                  <li>اضغط على زر <strong className="text-white font-black">"فتح في صفحة مستقلة"</strong> أدناه ليفتح التطبيق في علامة تبويب جديدة تماماً.</li>
                  <li>بمجرد فتح الصفحة، ستلاحظ ظهور زر <strong className="text-emerald-400">"تنزيل التطبيق"</strong> الأخضر بشكل واضح في أعلى الصفحة.</li>
                  <li>اضغط عليه لتثبيت التطبيق كبرنامج مستقل على شاشة جوالك أو سطح المكتب بسهولة.</li>
                </ol>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <a 
                href="/" 
                target="_blank" 
                rel="noopener noreferrer"
                onClick={() => setShowIframeHelp(false)}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-neutral-950 text-xs font-black py-2.5 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/30 text-center"
              >
                <ExternalLink className="w-4 h-4" />
                فتح في صفحة مستقلة
              </a>
              <button 
                onClick={() => setShowIframeHelp(false)}
                className="bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold py-2.5 px-4 rounded-xl transition-all cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS Safari Help Modal */}
      {showIOSHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowIOSHelp(false)}></div>
          <div className="relative bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 text-right animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setShowIOSHelp(false)}
              className="absolute left-4 top-4 text-neutral-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-neutral-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 text-emerald-400 border-b border-neutral-850 pb-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Download className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold">تثبيت التطبيق على آيفون / آيباد</h3>
            </div>

            <div className="space-y-3.5 text-xs text-neutral-300 leading-relaxed">
              <p>
                متصفح Safari على نظام iOS لا يدعم التثبيت المباشر بنقرة زر، ولكن يمكنك تثبيت التطبيق وتنزيله على شاشتك الرئيسية بخطوتين سريعتين:
              </p>
              <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800/80 space-y-2.5 text-neutral-200">
                <ol className="space-y-3 pr-1">
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5">1</span>
                    <div>
                      <span>اضغط على أيقونة <strong>"مشاركة" (Share)</strong> في شريط متصفح Safari السفلي:</span>
                      <div className="flex justify-center mt-2">
                        <span className="inline-flex items-center gap-1.5 bg-neutral-800 text-neutral-200 px-3 py-1.5 rounded-lg border border-neutral-700 text-[11px]">
                          <Share className="w-3.5 h-3.5 text-emerald-400" /> زر المشاركة السفلي
                        </span>
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5">2</span>
                    <div>
                      <span>اختر من القائمة المنسدلة: <strong>"إضافة إلى الشاشة الرئيسية" (Add to Home Screen)</strong>:</span>
                      <div className="flex justify-center mt-2">
                        <span className="inline-flex items-center gap-1.5 bg-neutral-800 text-neutral-200 px-3 py-1.5 rounded-lg border border-neutral-700 text-[11px]">
                          إضافة إلى الشاشة الرئيسية (+)
                        </span>
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5">3</span>
                    <div>
                      <span>اضغط على <strong>"إضافة" (Add)</strong> في الزاوية العلوية اليمنى لإتمام التثبيت بنجاح.</span>
                    </div>
                  </li>
                </ol>
              </div>
            </div>

            <div className="flex pt-2">
              <button 
                onClick={() => setShowIOSHelp(false)}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                حسناً، سأقوم بالتثبيت الآن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Browser Help Modal */}
      {showManualHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowManualHelp(false)}></div>
          <div className="relative bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 text-right animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setShowManualHelp(false)}
              className="absolute left-4 top-4 text-neutral-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-neutral-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 text-emerald-400 border-b border-neutral-850 pb-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Download className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold">تنزيل وتثبيت التطبيق على جهازك</h3>
            </div>

            <div className="space-y-3.5 text-xs text-neutral-300 leading-relaxed">
              <p>
                يمكنك تثبيت تطبيق "البث الإسلامي" على أي جهاز (كمبيوتر، أندرويد، أو تابلت) ليعمل كبرنامج منفصل وسريع ومتاح على شاشتك دائماً.
              </p>
              
              <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800/80 space-y-3 text-neutral-200">
                <span className="font-bold text-emerald-400 block mb-1">خطوات التثبيت حسب جهازك:</span>
                
                <div className="space-y-1.5">
                  <strong className="text-white block">💻 على الكمبيوتر (Chrome / Edge):</strong>
                  <p className="pr-3 text-neutral-400">
                    اضغط على أيقونة <strong>التثبيت (شاشة صغيرة بها سهم لأسفل)</strong> في شريط العنوان (URL) العلوي بجانب زر النجمة، ثم اضغط <strong>Install</strong>.
                  </p>
                </div>

                <div className="space-y-1.5 border-t border-neutral-900 pt-2">
                  <strong className="text-white block">🤖 على أجهزة الأندرويد (Chrome):</strong>
                  <p className="pr-3 text-neutral-400">
                    اضغط على زر <strong>القائمة (3 نقاط)</strong> في أعلى يسار المتصفح، ثم اختر <strong>"تثبيت التطبيق" (Install App)</strong> أو <strong>"الإضافة إلى الشاشة الرئيسية"</strong>.
                  </p>
                </div>

                <div className="space-y-1.5 border-t border-neutral-900 pt-2">
                  <strong className="text-white block">🌐 متصفحات أخرى:</strong>
                  <p className="pr-3 text-neutral-400">
                    افتح خيارات المتصفح الخاص بك وابحث عن خيار <strong>"إضافة إلى الشاشة الرئيسية"</strong> أو <strong>"تثبيت الصفحة كتطبيق"</strong>.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex pt-2">
              <button 
                onClick={() => setShowManualHelp(false)}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                فهمت، شكراً لك
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

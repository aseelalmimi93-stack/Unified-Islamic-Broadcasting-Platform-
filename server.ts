import express from 'express';
import path from 'path';
import fs from 'fs';
import { spawn } from 'child_process';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

// Set up CORS headers before serving any routes or static files
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// List of high-quality standard Islamic channels with secure public streams
const CHANNELS = [
  {
    id: 'saudi-quran',
    nameAr: 'قناة القرآن الكريم السعودية',
    nameEn: 'Saudi Quran TV',
    descriptionAr: 'البث المباشر المعتمد من الحرم المكي الشريف بمكة المكرمة على مدار 24 ساعة.',
    descriptionEn: '24/7 direct live broadcast from the Holy Masjid al-Haram in Makkah.',
    streamUrl: '/api/stream/resolve/saudi-quran',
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
    streamUrl: '/api/stream/resolve/saudi-sunnah',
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
    streamUrl: '/api/stream/resolve/saudi-quran-radio',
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

let activeProcess: any = null;
let currentStatus: StreamStatus = {
  active: false,
  channelId: null,
  startedAt: null,
  rtmpServer: null,
  mode: null,
  error: null,
  logs: [],
};

// Log rotation helper (max 100 lines)
function addLog(message: string) {
  const timestamp = new Date().toISOString();
  const cleanMsg = `[${timestamp}] ${message.trim()}`;
  currentStatus.logs.push(cleanMsg);
  if (currentStatus.logs.length > 100) {
    currentStatus.logs.shift();
  }
  console.log(cleanMsg);
}

// Reusable helper to resolve direct SBA stream URLs with caching
const resolvedUrlCache: { [key: string]: { url: string; timestamp: number } } = {};

async function resolveDirectUrl(channelId: string): Promise<string> {
  const now = Date.now();
  if (resolvedUrlCache[channelId] && (now - resolvedUrlCache[channelId].timestamp < 60000)) {
    return resolvedUrlCache[channelId].url;
  }

  let targetUrl = '';
  if (channelId === 'saudi-quran') {
    targetUrl = 'https://aloula-redirect.vercel.app/7/playlist.m3u8';
  } else if (channelId === 'saudi-sunnah') {
    targetUrl = 'https://aloula-redirect.vercel.app/6/playlist.m3u8';
  } else if (channelId === 'saudi-quran-radio') {
    targetUrl = 'https://aloula-redirect.vercel.app/13/playlist.m3u8';
  } else {
    return '';
  }

  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      redirect: 'manual'
    });

    const location = response.headers.get('location');
    const finalUrl = location || targetUrl;
    resolvedUrlCache[channelId] = { url: finalUrl, timestamp: now };
    return finalUrl;
  } catch (error) {
    console.error(`Error resolving stream for ${channelId}:`, error);
    return targetUrl;
  }
}

// Resolver endpoint to bypass CORS redirect issues on Aloula/SBA stream sources
app.get('/api/stream/resolve/:channelId', async (req, res) => {
  const { channelId } = req.params;
  const resolvedUrl = await resolveDirectUrl(channelId);
  if (!resolvedUrl) {
    return res.status(404).json({ error: 'القناة غير موجودة' });
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  return res.redirect(302, resolvedUrl);
});

app.get('/api/channels', (req, res) => {
  res.json(CHANNELS);
});

app.get('/api/stream/status', (req, res) => {
  res.json(currentStatus);
});

app.post('/api/stream/start', async (req, res) => {
  const { channelId, rtmpServer, streamKey, mode } = req.body;

  if (currentStatus.active) {
    return res.status(400).json({ error: 'هناك بث نشط حالياً. يرجى إيقاف البث الحالي أولاً.' });
  }

  const channel = CHANNELS.find(c => c.id === channelId);
  if (!channel) {
    return res.status(404).json({ error: 'القناة المطلوبة غير موجودة' });
  }

  if (!rtmpServer || !streamKey) {
    return res.status(400).json({ error: 'الرجاء توفير رابط خادم RTMP ومفتاح البث المباشر' });
  }

  // Clean and prepare target RTMP URL
  let cleanRtmpServer = rtmpServer.trim().replace(/\/$/, '');
  const cleanStreamKey = streamKey.trim();

  // Auto-upgrade YouTube and Facebook to secure RTMPS (port 443) to bypass standard container port 1935 block
  if (cleanRtmpServer.startsWith('rtmp://')) {
    if (cleanRtmpServer.includes('youtube.com')) {
      cleanRtmpServer = cleanRtmpServer.replace('rtmp://', 'rtmps://');
      addLog(`تمت ترقية رابط البث تلقائياً إلى الاتصال الآمن (RTMPS) عبر منفذ 443.`);
    } else if (cleanRtmpServer.includes('facebook.com')) {
      cleanRtmpServer = cleanRtmpServer.replace('rtmp://', 'rtmps://');
      addLog(`تمت ترقية رابط البث تلقائياً إلى الاتصال الآمن (RTMPS) عبر منفذ 443.`);
    } else {
      addLog(`تنبيه: يتم البث عبر بروتوكول RTMP العادي (منفذ 1935). إذا فشل الاتصال، يرجى تجربة بروتوكول RTMPS الآمن.`);
    }
  }

  const targetUrl = `${cleanRtmpServer}/${cleanStreamKey}`;
  const effectiveMode = mode || 'transcode';

  addLog(`بدء بث قناة: ${channel.nameAr} (${channel.nameEn})`);
  addLog(`الخادم المستهدف: ${cleanRtmpServer}`);
  addLog(`الوضع المستخدم: ${effectiveMode === 'transcode' ? 'وضع التوافق (إعادة ترميز - الموصى به)' : 'النسخ المباشر'}`);

  // Resolve streamUrl directly to avoid 302/redirect handshake issues in FFmpeg
  let streamInputUrl = channel.streamUrl;
  if (channel.id === 'saudi-quran' || channel.id === 'saudi-sunnah' || channel.id === 'saudi-quran-radio') {
    addLog(`جاري الحصول على الرابط المباشر للبث من الهيئة السعودية...`);
    const resolvedUrl = await resolveDirectUrl(channel.id);
    if (resolvedUrl) {
      streamInputUrl = resolvedUrl;
      addLog(`تم جلب رابط البث المباشر الفعلي.`);
    }
  } else if (streamInputUrl.startsWith('/')) {
    streamInputUrl = `http://localhost:3000${streamInputUrl}`;
  }

  const userAgentStr = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  const refererHeader = 'Referer: https://aloula.sa/\r\n';

  let args: string[] = [];
  if (channel.isRadio) {
    // Radio streams are audio-only. Combine with static logo background
    addLog(`تم اكتشاف قناة صوتية (إذاعة). جاري دمج خلفية مرئية ثابتة للبث المتوافق مع خوادم RTMP...`);
    let bgImage = channel.logo || 'https://i.imgur.com/vHfb3Z4.png';
    const localLogoPath = path.join(process.cwd(), 'public', 'logo.jpg');
    if (fs.existsSync(localLogoPath)) {
      bgImage = localLogoPath;
    }
    args = [
      '-loglevel', 'info',
      '-loop', '1',
      '-i', bgImage,
      '-user_agent', userAgentStr,
      '-headers', refererHeader,
      '-reconnect', '1',
      '-reconnect_at_eof', '1',
      '-reconnect_streamed', '1',
      '-reconnect_delay_max', '5',
      '-i', streamInputUrl,
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-tune', 'stillimage',
      '-b:v', '1500k',
      '-maxrate', '2000k',
      '-bufsize', '4000k',
      '-pix_fmt', 'yuv420p',
      '-r', '25',
      '-g', '50',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-ar', '44100',
      '-flvflags', 'no_duration_filesize',
      '-max_muxing_queue_size', '2048',
      '-shortest',
      '-f', 'flv',
      targetUrl
    ];
  } else if (effectiveMode === 'transcode') {
    // Transcode mode: high reliability H.264 + AAC for YouTube / Facebook Live
    args = [
      '-loglevel', 'info',
      '-user_agent', userAgentStr,
      '-headers', refererHeader,
      '-reconnect', '1',
      '-reconnect_at_eof', '1',
      '-reconnect_streamed', '1',
      '-reconnect_delay_max', '5',
      '-i', streamInputUrl,
      '-map', '0:v:0?',
      '-map', '0:a:0?',
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-tune', 'zerolatency',
      '-b:v', '2500k',
      '-maxrate', '3000k',
      '-bufsize', '6000k',
      '-pix_fmt', 'yuv420p',
      '-g', '50',
      '-r', '25',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-ar', '44100',
      '-af', 'aresample=async=1',
      '-flvflags', 'no_duration_filesize',
      '-max_muxing_queue_size', '2048',
      '-f', 'flv',
      targetUrl
    ];
  } else {
    // Direct copy mode
    args = [
      '-loglevel', 'info',
      '-user_agent', userAgentStr,
      '-headers', refererHeader,
      '-reconnect', '1',
      '-reconnect_at_eof', '1',
      '-reconnect_streamed', '1',
      '-reconnect_delay_max', '5',
      '-i', streamInputUrl,
      '-map', '0:v:0?',
      '-map', '0:a:0?',
      '-c:v', 'copy',
      '-c:a', 'copy',
      '-flvflags', 'no_duration_filesize',
      '-max_muxing_queue_size', '2048',
      '-f', 'flv',
      targetUrl
    ];
  }

  try {
    activeProcess = spawn('ffmpeg', args);
    currentStatus = {
      active: true,
      channelId,
      startedAt: new Date().toISOString(),
      rtmpServer: cleanRtmpServer,
      mode: mode || 'copy',
      error: null,
      logs: currentStatus.logs,
    };

    activeProcess.stdout?.on('data', (data: any) => {
      addLog(`[FFmpeg STDOUT] ${data.toString()}`);
    });

    activeProcess.stderr?.on('data', (data: any) => {
      // ffmpeg outputs statistics and logs to stderr by default
      const line = data.toString();
      // Skip progress bar noise, keep important messages
      if (!line.includes('frame=') && !line.includes('size=')) {
        addLog(`[FFmpeg] ${line}`);
      }
    });

    activeProcess.on('close', (code: number) => {
      addLog(`انتهت عملية البث (FFmpeg) برمز الخروج: ${code}`);
      
      let parsedError = null;
      if (code !== 0 && code !== null) {
        parsedError = `توقف البث بشكل غير متوقع برمز: ${code}`;
        const logString = currentStatus.logs.join('\n');
        
        if (logString.includes('Already at URL') || logString.includes('Already in use') || logString.includes('already connected') || logString.includes('already')) {
          parsedError = 'مفتاح البث السري مستخدم بالفعل في مكان آخر. يرجى التأكد من عدم تشغيل بث آخر بنفس المفتاح على يوتيوب/فيسبوك.';
        } else if (logString.includes('TLS') || logString.includes('SSL') || logString.includes('handshake') || logString.includes('certificate')) {
          parsedError = 'فشل الاتصال الآمن (SSL/TLS). يرجى التأكد من صحة خادم البث، أو تجربة رابط يوتيوب عادي (RTMP) بدلاً من البث الآمن (RTMPS).';
        } else if (logString.includes('Connection timed out') || logString.includes('Connection refused') || logString.includes('Failed to resolve') || logString.includes('Cannot open connection')) {
          parsedError = 'فشل الاتصال بخادم البث المباشر. يرجى التأكد من صحة "رابط الخادم (Server URL)" ومفتاح البث الخاص بك، وتوفر اتصال مستقر بالإنترنت.';
        } else if (logString.includes('unsupported') || logString.includes('not supported') || logString.includes('Invalid argument')) {
          parsedError = 'توقف البث بسبب تعارض مع صيغة البث الأصلية. يرجى التبديل لـ "وضع التوافق (ترميز)" بدلاً من النسخ المباشر والمحاولة مجدداً.';
        } else if (logString.includes('Invalid data found') || logString.includes('Server returned 404') || logString.includes('Error in the pull function')) {
          parsedError = 'مصدر القناة الأصلي غير متاح حالياً أو واجه مشكلة انقطاع مؤقت. يرجى تجربة قناة أخرى أو المحاولة لاحقاً.';
        } else if (logString.includes('HTTP error 403') || logString.includes('Forbidden')) {
          parsedError = 'خطأ بالصلاحيات (403 Forbidden) أثناء محاولة سحب البث الأصلي. المصدر يمنع الاتصال المباشر حالياً.';
        } else if (logString.includes('Connection reset by peer') || logString.includes('Broken pipe') || logString.includes('Input/output error')) {
          parsedError = 'تأكد من نسخ مفتاح البث السرّي من استديو يوتيوب بشكل صحيح بدون أي مسافات زائدة، وتأكد أن صفحة البث في يوتيوب جاهزة واستخدم "وضع التوافق (ترميز)".';
        } else {
          parsedError = `فشل تشغيل البث المباشر. يرجى التحقق من نسخ "مفتاح البث السري" كاملاً من يوتيوب/فيسبوك بدون أي نقص، وتأكد من تفعيل "وضع التوافق".`;
        }
      }

      currentStatus = {
        active: false,
        channelId: null,
        startedAt: null,
        rtmpServer: null,
        mode: null,
        error: parsedError,
        logs: currentStatus.logs,
      };
      activeProcess = null;
    });

    activeProcess.on('error', (err: any) => {
      addLog(`خطأ في عملية البث: ${err.message}`);
      currentStatus.error = err.message;
    });

    res.json({ success: true, message: 'تم بدء البث بنجاح' });
  } catch (error: any) {
    addLog(`فشل تشغيل عملية FFmpeg: ${error.message}`);
    res.status(500).json({ error: `فشل تشغيل محرك البث: ${error.message}` });
  }
});

app.post('/api/stream/stop', (req, res) => {
  if (!currentStatus.active || !activeProcess) {
    return res.status(400).json({ error: 'لا يوجد بث نشط حالياً لإيقافه.' });
  }

  addLog('جاري إيقاف البث النشط بطلب من المستخدم...');
  try {
    activeProcess.kill('SIGKILL'); // force stop ffmpeg process
    activeProcess = null;
    currentStatus = {
      active: false,
      channelId: null,
      startedAt: null,
      rtmpServer: null,
      mode: null,
      error: null,
      logs: currentStatus.logs,
    };
    addLog('تم إيقاف البث بنجاح.');
    res.json({ success: true, message: 'تم إيقاف البث المباشر بنجاح' });
  } catch (error: any) {
    addLog(`خطأ أثناء إيقاف البث: ${error.message}`);
    res.status(500).json({ error: `فشل إيقاف البث: ${error.message}` });
  }
});

app.post('/api/stream/clear-logs', (req, res) => {
  currentStatus.logs = [];
  res.json({ success: true });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);

    // Serve index.html with Vite transforms in development to avoid "Page not found" 404
    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      try {
        const url = req.originalUrl;
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

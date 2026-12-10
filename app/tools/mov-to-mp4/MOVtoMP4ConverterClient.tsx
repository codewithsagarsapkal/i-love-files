'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Video, Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, Zap,
  Shield, Clock, Layers, HelpCircle, Sliders, ChevronDown, Film, Volume2, VolumeX, FileVideo
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';
import { convertVideo } from '@/lib/videoConvert';

// 🔴 APNI ADSENSE SLOT IDs YAHA ADD KAREIN
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Production mein true karein

interface VideoFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  previewUrl?: string;
  convertedUrl?: string;
  convertedBlob?: Blob;
  convertedSize?: number;
  status: 'idle' | 'processing' | 'done' | 'error';
  progress: number;
  error?: string;
}

export default function MOVtoMP4ConverterClient() {
  const [files, setFiles] = useState<VideoFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  
  // Video Conversion Settings
  const [resolution, setResolution] = useState<'original' | '1080p' | '720p' | '480p'>('original');
  const [quality, setQuality] = useState<'high' | 'medium' | 'low'>('high');
  const [muteAudio, setMuteAudio] = useState(false);
  const [hasSettingsChanged, setHasSettingsChanged] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files).filter(file => 
      file.type.includes('video') || file.name.toLowerCase().endsWith('.mov')
    );

    const newItems: VideoFileItem[] = selectedFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: file.size,
      previewUrl: URL.createObjectURL(file),
      status: 'idle',
      progress: 0,
    }));

    setFiles((prev) => [...prev, ...newItems]);
    setHasSettingsChanged(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      const removed = prev.find((item) => item.id === id);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      if (removed?.convertedUrl) URL.revokeObjectURL(removed.convertedUrl);
      return filtered;
    });
  };

  const clearAll = () => {
    files.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      if (item.convertedUrl) URL.revokeObjectURL(item.convertedUrl);
    });
    setFiles([]);
    setHasSettingsChanged(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Real conversion with ffmpeg.wasm (see lib/videoConvert.ts)
  const handleProcessVideos = async () => {
    if (files.length === 0 || isProcessing) return;
    setIsProcessing(true);

    const queue = files.filter((f) => f.status !== 'done' || hasSettingsChanged);
    for (const item of queue) {
      setFiles((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, status: 'processing', progress: 0, error: undefined } : f))
      );

      try {
        const { blob } = await convertVideo(item.file, {
          target: 'mp4',
          resolution,
          quality,
          mute: muteAudio,
          onStatus: (text) => setLoadingText(`${item.name}: ${text}`),
          onProgress: (p) =>
            setFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, progress: p } : f))),
        });

        const convertedUrl = URL.createObjectURL(blob);
        setFiles((prev) =>
          prev.map((f) => {
            if (f.id !== item.id) return f;
            if (f.convertedUrl) URL.revokeObjectURL(f.convertedUrl);
            return { ...f, status: 'done', progress: 100, convertedUrl, convertedBlob: blob, convertedSize: blob.size };
          })
        );
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Conversion failed.';
        setFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, status: 'error', progress: 0, error: message } : f))
        );
      }
    }

    setIsProcessing(false);
    setLoadingText('');
    setHasSettingsChanged(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const faqs = [
    {
    q: "Is converting MOV to MP4 on iLoveFiles completely free?",
    a: "Yes! Our MOV to MP4 converter is 100% free with no watermarks and no registration required. Videos up to about 1.8 GB are supported."
  },
  {
    q: "Are my private video files uploaded to any server?",
    a: "No. All video conversions are performed locally inside your web browser using WebAssembly and client-side processing. Your files never leave your device."
  },
  {
    q: "Why should I convert MOV files to MP4?",
    a: "MOV is Apple QuickTime format which often fails to play on Windows, Android, and TV devices. MP4 is universally supported across almost all platforms and web browsers."
  },
  {
    q: "Can I convert multiple MOV videos in batch?",
    a: "Yes, you can drop multiple MOV files, process them all together, and download them individually or as a ZIP archive."
  },
  {
    q: "How do I convert QuickTime MOV files on a Windows PC?",
    a: "Simply select your MOV files on iLoveFiles and convert them directly in your Chrome, Edge, or Firefox browser without needing QuickTime or iTunes installed."
  },
  {
    q: "Does converting MOV to MP4 reduce video quality?",
    a: "Not unless you choose to lower the bitrate or resolution. By default, iLoveFiles uses optimal compression algorithms to preserve high visual clarity."
  },
  {
    q: "Is there any file size limit for converting MOV files?",
    a: "Videos up to about 1.8 GB can be converted. The conversion runs in your browser, so the limit comes from your device memory rather than an upload cap. If the video already uses H.264, the conversion finishes in seconds without any quality loss."
  },
  {
    q: "Can I change video resolution during MOV to MP4 conversion?",
    a: "Yes, you can keep original dimensions or downscale to 1080p, 720p, or custom resolutions before finalizing your conversion."
  },
  {
    q: "Why is client-side WebAssembly conversion faster?",
    a: "Client-side processing eliminates upload and download wait times. Your computer processes the media file directly in real-time."
  },
  {
    q: "Will converted MP4 files work on iPhones and Android devices?",
    a: "Yes, H.264/AAC encoded MP4 files produced by iLoveFiles are 100% compatible with iOS, Android, macOS, Windows, Linux, and Smart TVs."
  }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. TOOL HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link 
            href="/" 
            className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>MOV to MP4 Converter</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert Apple QuickTime MOV videos to universal MP4 format on <span className="text-violet-600 dark:text-violet-400 font-semibold">ILoveFiles</span>.
            </p>
          </div>
        </div>

        {files.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE SECTION */}
      {files.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept="video/quicktime,video/mov,.mov,video/*"
            multiple
            className="hidden" 
          />
          
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <Video className="w-8 h-8 shrink-0" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop MOV Videos</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Fast, high-quality browser-side MP4 conversion</p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Private — Client-side encoding with zero server uploads</span>
          </div>
        </div>
      ) : (
        /* 3. CONTROLS & SETTINGS BAR */
        <div className="space-y-6">
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/5">
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">{files.length} Video{files.length > 1 ? 's' : ''} Selected</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Configure MP4 encoding preferences</p>
                </div>
              </div>

              {/* CONVERSION OPTIONS */}
              <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                {/* Resolution Selector */}
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-1.5 rounded-xl">
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Resolution:</span>
                  <select
                    value={resolution}
                    onChange={(e) => {
                      setResolution(e.target.value as any);
                      setHasSettingsChanged(true);
                    }}
                    className="bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                  >
                    <option value="original">Original (Match Source)</option>
                    <option value="1080p">1080p (Full HD)</option>
                    <option value="720p">720p (HD)</option>
                    <option value="480p">480p (SD)</option>
                  </select>
                </div>

                {/* Quality Selector */}
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-1.5 rounded-xl">
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Quality:</span>
                  <select
                    value={quality}
                    onChange={(e) => {
                      setQuality(e.target.value as any);
                      setHasSettingsChanged(true);
                    }}
                    className="bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                  >
                    <option value="high">High (Best Bitrate)</option>
                    <option value="medium">Medium (Balanced)</option>
                    <option value="low">Low (Small File Size)</option>
                  </select>
                </div>

                {/* Mute Audio Toggle */}
                <button
                  onClick={() => {
                    setMuteAudio(!muteAudio);
                    setHasSettingsChanged(true);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    muteAudio 
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400' 
                      : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {muteAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{muteAudio ? 'Audio Muted' : 'Keep Audio'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
              <div>
                {hasSettingsChanged ? (
                  <p className="text-xs text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Settings updated! Re-process videos to apply changes.
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Ready to convert {files.length} video{files.length === 1 ? '' : 's'} to MP4 format.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 transition-all border border-gray-200 dark:border-white/10 flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Add More</span>
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  accept="video/quicktime,video/mov,.mov,video/*"
                  multiple
                  className="hidden" 
                />

                <button
                  onClick={handleProcessVideos}
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? (loadingText || 'Encoding MP4...') : 'Convert to MP4'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 🔴 AD SLOT 1: BELOW TOOL CONTROLS */}
          {SHOW_ADS && (
            <div className="w-full flex flex-col items-center justify-center">
              <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
                Advertisement
              </div>
              <AdBanner
                key="tool-action-horizontal-ad"
                slotId={AD_SLOTS.ACTION_BANNER}
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}

          {/* LOADING STATE */}
          {isProcessing && (
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 text-center text-gray-700 dark:text-gray-300 rounded-2xl space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-violet-600 dark:text-violet-400" />
              <p className="text-xs font-semibold">{loadingText}</p>
            </div>
          )}

          {/* 4. PREVIEW & CONVERTED LIST */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Video Queue ({files.length})
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {files.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-4 rounded-2xl relative group hover:border-violet-500/50 transition-all space-y-3 flex flex-col justify-between shadow-sm"
                >
                  <button
                    onClick={() => removeFile(item.id)}
                    className="absolute top-3 right-3 p-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-600 dark:text-red-400 transition-all border border-red-500/30 z-10"
                    title="Remove Video"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="w-full aspect-video rounded-xl bg-gray-100 dark:bg-black/40 overflow-hidden border border-gray-200 dark:border-white/10 flex items-center justify-center relative">
                    {item.previewUrl ? (
                      <video 
                        src={item.previewUrl} 
                        className="w-full h-full object-cover rounded-xl"
                        controls={false}
                      />
                    ) : (
                      <FileVideo className="w-10 h-10 text-gray-400" />
                    )}
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 text-[10px] text-white font-semibold">
                      MOV
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-gray-900 dark:text-white truncate" title={item.name}>{item.name}</p>
                    <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 text-[11px]">
                      <span>Original: {formatFileSize(item.size)}</span>
                      {item.convertedSize && (
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          MP4: {formatFileSize(item.convertedSize)}
                        </span>
                      )}
                    </div>
                  </div>

                  {item.status === 'processing' && (
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden">
                        <div className="h-full bg-violet-600 transition-all" style={{ width: `${item.progress}%` }} />
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">Converting... {item.progress}%</p>
                    </div>
                  )}

                  {item.status === 'error' && item.error && (
                    <p className="text-[11px] text-red-600 dark:text-red-400 font-medium">{item.error}</p>
                  )}

                  {item.status === 'done' && item.convertedUrl && (
                    <a
                      href={item.convertedUrl}
                      download={item.name.replace(/\.[^/.]+$/, '') + '.mp4'}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download MP4</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* 🔴 AD SLOT 2: MIDDLE HORIZONTAL BANNER */}
      {SHOW_ADS && (
        <div className="w-full flex flex-col items-center justify-center my-6">
          <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
            Advertisement
          </div>
          <AdBanner
            key="tool-middle-horizontal-ad"
            slotId={AD_SLOTS.MIDDLE_BANNER}
            className="w-full h-[90px] sm:h-[120px]"
            format="horizontal"
          />
        </div>
      )}

      {/* 5. SEO & INFORMATIONAL CONTENT SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Free <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">MOV to MP4 Converter Online</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Effortlessly convert your Apple QuickTime MOV video files to universally compatible MP4 format directly inside your browser on <strong className="text-gray-900 dark:text-white">ILoveFiles</strong>.
          </p>
        </div>

        {/* 4 FEATURE CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Secure & Private</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Your video files stay on your machine. Conversion happens locally using client-side WebAssembly technology.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Ultra-Fast Transcoding</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              High-speed conversion powered by multi-threaded browser processing without waiting for cloud uploads.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Film className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Universal Support</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              MP4 videos play smoothly on Windows, Android, iPhones, Smart TVs, and social media platforms like Instagram & YouTube.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">No Limits or Fees</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Convert as many files as you want with no daily limits, paywalls, or forced watermarks added to your output.
            </p>
          </div>
        </div>

        {/* ACCORDION FAQ SECTION */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Questions & Answers</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
              Everything you need to know about converting MOV videos on ILoveFiles.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <details 
                key={idx} 
                className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/40 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm"
              >
                <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
                  <span>{faq.q}</span>
                  <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
                    <ChevronDown className="w-5 h-5" />
                  </span>
                </summary>
                <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
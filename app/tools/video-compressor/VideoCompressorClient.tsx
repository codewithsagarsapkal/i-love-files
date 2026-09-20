'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, Zap, Shield, Clock, Layers, HelpCircle, Sliders, ChevronDown,
  Film, VolumeX, FileVideo, Video
} from 'lucide-react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS CONFIGURATION
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false;

interface VideoFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  previewUrl: string;
  compressedUrl?: string;
  compressedSize?: number;
  status: 'idle' | 'processing' | 'done' | 'error';
  progress: number;
}

export default function VideoCompressorClient() {
  const [files, setFiles] = useState<VideoFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [hasSettingsChanged, setHasSettingsChanged] = useState(false);

  // FFmpeg State
  const [ffmpegLoaded, setFfmpegLoaded] = useState(false);
  const ffmpegRef = useRef<FFmpeg | null>(null);

  // Settings
  const [resolution, setResolution] = useState<'original' | '1080p' | '720p' | '480p'>('720p');
  const [qualityPreset, setQualityPreset] = useState<'high' | 'medium' | 'low'>('medium');
  const [muteAudio, setMuteAudio] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const SUPPORTED_FORMATS = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];

  // Load FFmpeg Core binaries on component mount
  const loadFFmpeg = async () => {
    if (ffmpegLoaded || ffmpegRef.current) return;

    try {
      setLoadingText('Loading FFmpeg Engine...');
      const ffmpeg = new FFmpeg();
      ffmpegRef.current = ffmpeg;

      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });

      setFfmpegLoaded(true);
      setLoadingText('');
    } catch (err) {
      console.error('Failed to load FFmpeg engine:', err);
      setLoadingText('Failed to load FFmpeg');
    }
  };

  useEffect(() => {
    loadFFmpeg();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter((file) => 
      SUPPORTED_FORMATS.includes(file.type) || /\.(mp4|webm|mov|avi|mkv)$/i.test(file.name)
    );

    if (validFiles.length === 0) {
      alert('Please select supported video formats (MP4, WebM, MOV, AVI, MKV).');
      return;
    }

    const newItems: VideoFileItem[] = validFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: file.size,
      type: file.type || 'video/mp4',
      previewUrl: URL.createObjectURL(file),
      status: 'idle',
      progress: 0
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
      if (removed?.compressedUrl) URL.revokeObjectURL(removed.compressedUrl);
      return filtered;
    });
  };

  const clearAll = () => {
    files.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
    });
    setFiles([]);
    setHasSettingsChanged(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Professional FFmpeg WebAssembly Video Compression Engine
  const compressSingleVideoFFmpeg = async (
    item: VideoFileItem,
    onProgress: (pct: number) => void
  ): Promise<{ url: string; size: number }> => {
    const ffmpeg = ffmpegRef.current;
    if (!ffmpeg || !ffmpeg.loaded) {
      throw new Error('FFmpeg engine is not loaded');
    }

    const cleanInputName = `input_${Date.now()}.${item.name.split('.').pop() || 'mp4'}`;
    const outputFileName = `compressed_${Date.now()}.mp4`;

    // Track compression progress
    const progressHandler = ({ progress }: { progress: number }) => {
      const pct = Math.min(99, Math.max(1, Math.round(progress * 100)));
      onProgress(pct);
    };

    ffmpeg.on('progress', progressHandler);

    try {
      // 1. Write file to WASM FileSystem
      await ffmpeg.writeFile(cleanInputName, await fetchFile(item.file));

      // 2. Build CLI Arguments
      const args: string[] = ['-i', cleanInputName];

      // Resolution Filter
      if (resolution === '1080p') {
        args.push('-vf', 'scale=-2:1080');
      } else if (resolution === '720p') {
        args.push('-vf', 'scale=-2:720');
      } else if (resolution === '480p') {
        args.push('-vf', 'scale=-2:480');
      }

      // Video Codec & Preset
      args.push('-c:v', 'libx264', '-preset', 'ultrafast');

      // Constant Rate Factor (CRF) - Lower = Higher Quality, Higher = Smaller File
      if (qualityPreset === 'high') {
        args.push('-crf', '23');
      } else if (qualityPreset === 'medium') {
        args.push('-crf', '28');
      } else if (qualityPreset === 'low') {
        args.push('-crf', '33');
      }

      // Audio Settings
      if (muteAudio) {
        args.push('-an');
      } else {
        args.push('-c:a', 'aac', '-b:a', '128k');
      }

      args.push(outputFileName);

      // 3. Execute FFmpeg Command
      await ffmpeg.exec(args);

      // 4. Read Resulting Output File from WASM FS
      const outputData = await ffmpeg.readFile(outputFileName);
      const uint8Array = typeof outputData === 'string'
        ? new TextEncoder().encode(outputData)
        : outputData;
      const blob = new Blob([uint8Array as unknown as BlobPart], { type: 'video/mp4' });
      const url = URL.createObjectURL(blob);

      // Cleanup virtual filesystem
      await ffmpeg.deleteFile(cleanInputName);
      await ffmpeg.deleteFile(outputFileName);

      onProgress(100);
      return { url, size: blob.size };
    } finally {
      ffmpeg.off('progress', progressHandler);
    }
  };

  const handleProcessFiles = async () => {
    if (files.length === 0 || isProcessing) return;

    if (!ffmpegLoaded) {
      await loadFFmpeg();
    }

    setIsProcessing(true);

    for (let i = 0; i < files.length; i++) {
      const item = files[i];
      setLoadingText(`Compressing video ${i + 1} of ${files.length}...`);

      setFiles((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, status: 'processing', progress: 0 } : f))
      );

      try {
        const result = await compressSingleVideoFFmpeg(item, (progressPct) => {
          setFiles((prev) =>
            prev.map((f) => (f.id === item.id ? { ...f, progress: progressPct } : f))
          );
        });

        setFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  status: 'done',
                  compressedUrl: result.url,
                  compressedSize: result.size,
                  progress: 100,
                }
              : f
          )
        );
      } catch (error) {
        console.error('Video compression failed:', error);
        setFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, status: 'error', progress: 0 } : f))
        );
      }
    }

    setIsProcessing(false);
    setLoadingText('');
    setHasSettingsChanged(false);
  };

  const faqs = [
    {
      q: 'Which video formats can I compress with this tool?',
      a: 'This tool fully supports MP4, WebM, MOV, AVI, and MKV video formats.',
    },
    {
      q: 'Are my videos uploaded to a cloud server?',
      a: 'No! All video processing and compression happen 100% locally inside your web browser using FFmpeg WebAssembly technology. Your private videos never leave your device.',
    },
    {
      q: 'How does resolution scaling affect file size?',
      a: 'Downscaling resolution (e.g., from 1080p to 720p or 480p) reduces total pixel count significantly, yielding drastically smaller video file sizes.',
    },
    {
      q: 'How can I compress videos without losing visual quality?',
      a: 'You can adjust the target quality or bitrate settings before compressing. Keeping the original resolution while slightly lowering the video bitrate significantly reduces file size with imperceptible quality loss.',
    },
    {
      q: 'Does compressing a video reduce its resolution?',
      a: 'Not automatically. You can choose to maintain the original resolution (1080p, 4K, etc.) or downscale it to 720p or 480p if you need extreme file size reduction for email or messaging apps.',
    },
    {
      q: 'Can I batch compress multiple videos at once on iLoveFiles?',
      a: 'Yes! You can drag and drop multiple video files simultaneously, apply uniform compression settings, and process them all directly in your browser.',
    },
    {
      q: 'Why is client-side browser video compression safer?',
      a: 'Client-side processing guarantees complete privacy because your private videos are never sent over the internet or saved to remote cloud servers.',
    },
    {
      q: 'Which video format yields the smallest file size?',
      a: 'MP4 (H.264/AAC) and WebM (VP9/Opus) formats offer the best compression efficiency, maintaining high clarity at smaller file sizes compared to AVI or MOV.',
    },
    {
      q: 'Does this free video compressor work on mobile devices?',
      a: 'Yes, iLoveFiles Video Compressor is fully responsive and works seamlessly across Android smartphones, iPhones, iPads, PCs, and Macs using modern browsers like Chrome, Safari, or Firefox.',
    },
    {
      q: 'Is there any restriction on video size or usage limit?',
      a: 'No, ILoveFiles provides unlimited usage with zero hidden costs, subscriptions, or watermarks.',
    },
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
              <span>Video Compressor</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Reduce MP4, WebM, MOV, AVI, and MKV file sizes locally on <span className="text-violet-600 dark:text-violet-400 font-semibold">ILoveFiles</span>.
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
            accept="video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska,.mp4,.webm,.mov,.avi,.mkv"
            multiple
            className="hidden" 
          />
          
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <Film className="w-8 h-8 shrink-0" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop Video Files</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
              Supports MP4, WebM, MOV, AVI & MKV formats
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Private FFmpeg WebAssembly Engine — Zero Server Uploads</span>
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
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">{files.length} Video(s) Selected</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Configure target compression parameters</p>
                </div>
              </div>

              {/* TOOL OPTIONS */}
              <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                {/* Resolution Selector */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 block">
                    Resolution
                  </label>
                  <select
                    value={resolution}
                    onChange={(e) => {
                      setResolution(e.target.value as 'original' | '1080p' | '720p' | '480p');
                      setHasSettingsChanged(true);
                    }}
                    className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-violet-500"
                  >
                    <option value="original">Original Resolution</option>
                    <option value="1080p">1080p (Full HD)</option>
                    <option value="720p">720p (HD)</option>
                    <option value="480p">480p (SD)</option>
                  </select>
                </div>

                {/* Quality Preset */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 block">
                    Compression Quality
                  </label>
                  <select
                    value={qualityPreset}
                    onChange={(e) => {
                      setQualityPreset(e.target.value as 'high' | 'medium' | 'low');
                      setHasSettingsChanged(true);
                    }}
                    className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-violet-500"
                  >
                    <option value="high">High Quality (Subtle compression)</option>
                    <option value="medium">Balanced (Recommended)</option>
                    <option value="low">Max Compression (Smallest file)</option>
                  </select>
                </div>

                {/* Mute Audio Option */}
                <div className="space-y-1 self-end">
                  <button
                    onClick={() => {
                      setMuteAudio(!muteAudio);
                      setHasSettingsChanged(true);
                    }}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      muteAudio 
                        ? 'bg-violet-500/10 border-violet-500/40 text-violet-600 dark:text-violet-400' 
                        : 'bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>{muteAudio ? 'Audio Muted' : 'Keep Audio'}</span>
                  </button>
                </div>
              </div>

            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
              <div>
                {hasSettingsChanged ? (
                  <p className="text-xs text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Settings modified! Click &quot;Compress Videos&quot; to re-process.
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Ready to process {files.length} {files.length === 1 ? 'video' : 'videos'}.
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
                  accept="video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska,.mp4,.webm,.mov,.avi,.mkv"
                  multiple
                  className="hidden" 
                />

                <button
                  onClick={handleProcessFiles}
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? (loadingText || 'Compressing...') : 'Compress Videos'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 🔴 AD SLOT 1: BELOW CONTROLS */}
          {SHOW_ADS && (
            <div className="w-full flex flex-col items-center justify-center">
              <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
                Advertisement
              </div>
              <AdBanner
                key="video-action-horizontal-ad"
                slotId={AD_SLOTS.ACTION_BANNER}
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}

          {/* 4. PREVIEW & RESULTS GRID */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Selected Videos ({files.length})
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {files.map((item) => {
                const savingPercent = item.compressedSize
                  ? Math.max(0, Math.round(((item.size - item.compressedSize) / item.size) * 100))
                  : 0;

                return (
                  <div 
                    key={item.id}
                    className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-4 rounded-2xl relative group hover:border-violet-500/50 transition-all space-y-3 flex flex-col justify-between shadow-sm"
                  >
                    <button
                      onClick={() => removeFile(item.id)}
                      className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-600 dark:text-red-400 transition-all border border-red-500/30 z-10"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="w-full aspect-video rounded-xl bg-black/80 overflow-hidden border border-gray-200 dark:border-white/10 relative flex items-center justify-center">
                      <video 
                        src={item.previewUrl} 
                        className="w-full h-full object-contain"
                        controls={false}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                      <Video className="w-8 h-8 text-white/50 absolute" />
                    </div>

                    <div className="space-y-2 text-xs">
                      <p className="font-semibold text-gray-900 dark:text-white truncate" title={item.name}>
                        {item.name}
                      </p>

                      <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 text-[11px] pt-1 border-t border-gray-100 dark:border-white/5">
                        <span>Original: <strong className="text-gray-700 dark:text-gray-300">{formatBytes(item.size)}</strong></span>
                        {item.compressedSize && (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                            New: {formatBytes(item.compressedSize)} (-{savingPercent}%)
                          </span>
                        )}
                      </div>

                      {item.status === 'processing' && (
                        <div className="space-y-1 pt-1">
                          <div className="w-full bg-gray-200 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className="bg-violet-600 h-full transition-all duration-200" 
                              style={{ width: `${item.progress}%` }} 
                            />
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-violet-600 dark:text-violet-400 font-medium">
                            <span>Compressing ...</span>
                            <span>{item.progress}%</span>
                          </div>
                        </div>
                      )}

                      {item.status === 'error' && (
                        <p className="text-[10px] text-red-500 font-medium pt-1">
                          Compression failed. Please try a different preset or file.
                        </p>
                      )}

                      {item.status === 'done' && item.compressedUrl && (
                        <a
                          href={item.compressedUrl}
                          download={`compressed-${item.name.replace(/\.[^/.]+$/, '')}.mp4`}
                          className="w-full mt-2 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Video</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* 🔴 AD SLOT 2: MIDDLE BANNER */}
      {SHOW_ADS && (
        <div className="w-full flex flex-col items-center justify-center my-6">
          <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
            Advertisement
          </div>
          <AdBanner
            key="video-middle-horizontal-ad"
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
            Free <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Video Compressor Online</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Easily compress and reduce video file sizes for <strong className="text-gray-900 dark:text-white">MP4, WebM, MOV, AVI, and MKV</strong> directly in your browser. Optimize video content for web publishing, email sharing, or cloud storage without compromising quality on <strong className="text-gray-900 dark:text-white">ILoveFiles</strong>.
          </p>
        </div>

        {/* 4 FEATURE CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private & Secure</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Videos are compressed strictly on your client device using FFmpeg WebAssembly. No server uploads.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <FileVideo className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Popular Formats</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Compress all popular supported video formats including MP4, WebM, MOV, AVI, and MKV.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Smart Resolution Scaling</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Easily downscale to 1080p, 720p, or 480p to maximize file size reduction.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Zero Restrictions</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Enjoy unlimited file compressions with no watermarks, account sign-ups, or hidden limits.
            </p>
          </div>
        </div>

        {/* FAQ ACCORDION SECTION */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Got Questions?</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
              Everything you need to know about compressing videos on ILoveFiles.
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
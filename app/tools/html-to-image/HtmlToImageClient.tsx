'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, Sparkles, Globe, Download, RefreshCw, Trash2, 
  ChevronDown, Monitor, Smartphone, Camera
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false;

type DeviceType = 'desktop' | 'mobile' | 'tablet';
type ImageFormat = 'png' | 'jpeg' | 'webp';

interface CapturedImage {
  id: string;
  url: string;
  imageUrl: string;
  format: ImageFormat;
  device: DeviceType;
  capturedAt: string;
  isFullPage: boolean;
}

export default function URLToImageClient() {
  const [targetUrl, setTargetUrl] = useState('');
  const [device, setDevice] = useState<DeviceType>('desktop');
  const [format, setFormat] = useState<ImageFormat>('png');
  const [isFullPage, setIsFullPage] = useState(true);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [captures, setCaptures] = useState<CapturedImage[]>([]);
  
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUrl.trim() || isProcessing) return;

    let processedUrl = targetUrl.trim();
    if (!/^https?:\/\//i.test(processedUrl)) {
      processedUrl = `https://${processedUrl}`;
      setTargetUrl(processedUrl);
    }

    setIsProcessing(true);
    setLoadingText('Connecting to website...');

    try {
      const width = device === 'mobile' ? 375 : device === 'tablet' ? 768 : 1440;
      
      setLoadingText('Generating file link...');
      await new Promise((res) => setTimeout(res, 300));

      const screenshotApiUrl = `https://api.microlink.io/?url=${encodeURIComponent(processedUrl)}&screenshot=true&fullPage=${isFullPage}&viewport.width=${width}&type=${format}&embed=screenshot.url`;

      const newCapture: CapturedImage = {
        id: Math.random().toString(36).substring(2, 9),
        url: processedUrl,
        imageUrl: screenshotApiUrl,
        format,
        device,
        capturedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isFullPage
      };

      setCaptures((prev) => [newCapture, ...prev]);
    } catch (error) {
      console.error('Screenshot capture failed', error);
      alert('An error occurred while converting the URL. Please check the URL.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  const removeCapture = (id: string) => {
    setCaptures((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAll = () => {
    setCaptures([]);
  };

  const handleDownload = async (item: CapturedImage) => {
    if (downloadingId) return;
    setDownloadingId(item.id);

    try {
      const response = await fetch(item.imageUrl);
      if (!response.ok) throw new Error('Network response failed');

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const domain = new URL(item.url).hostname.replace(/^www\./, '');
      const ext = item.format === 'jpeg' ? 'jpg' : item.format;
      const fileName = `${domain}_${item.device}_${Date.now()}.${ext}`;

      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Fast download error, opening link directly', err);
      window.open(item.imageUrl, '_blank');
    } finally {
      setDownloadingId(null);
    }
  };

  const faqs = [
    {
      q: "How does this tool work?",
      a: "Paste the address of a public webpage. A screenshot service opens the page in a real browser, captures it at the width you choose, and sends the image back so you can download it as PNG, JPG or WebP."
    },
    {
      q: "Is the webpage address sent anywhere?",
      a: "Yes. To capture the page, the URL is sent to the screenshot service (Microlink), which loads the page from its servers. Only use addresses of public pages. Pages behind a login, and private links with tokens in them, should not be captured here."
    },
    {
      q: "Can I capture the entire webpage from top to bottom?",
      a: "Yes. Turn on full-page mode and the whole scrollable page is captured, not just the part visible on screen."
    },
    {
      q: "Which image format should I choose?",
      a: "PNG keeps text sharpest and is best for documentation and UI screenshots. JPG gives smaller files for sharing. WebP is smaller still and works in all modern browsers."
    },
    {
      q: "Why do some websites fail to capture?",
      a: "Some sites block automated browsers, show a cookie or login wall, or load content only after you scroll or click. Those pages may come out blank or incomplete."
    },
    {
      q: "Is it free?",
      a: "Yes, with no watermark and no sign-up. The screenshot service has a fair-use limit, so if many captures are made in a short time you may need to wait a little before trying again."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>URL to Image Converter</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert any webpage URL into full-width PNG, JPG, or WebP images on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {captures.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* 2. MAIN INPUT & SETTINGS */}
      <div className="space-y-6">
        <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
          
          <form onSubmit={handleCapture} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>Enter Website URL</span>
              </label>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative w-full">
                  <input
                    type="text"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://example.com"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:border-violet-500/60 transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isProcessing || !targetUrl.trim()}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20 shrink-0"
                >
                  <Camera className="w-4 h-4" />
                  <span>{isProcessing ? 'Capturing...' : 'Convert Website'}</span>
                </button>
              </div>
            </div>

            {/* CONTROLS BAR */}
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">Viewport & Output Settings</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Capture full webpage height and width</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                <button
                  type="button"
                  onClick={() => setIsFullPage(!isFullPage)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                    isFullPage 
                      ? 'bg-violet-500/10 border-violet-500/40 text-violet-600 dark:text-violet-300' 
                      : 'bg-gray-100 dark:bg-black/40 border-gray-200 dark:border-white/10 text-gray-600'
                  }`}
                >
                  {isFullPage ? '✓ Full Page Height' : 'Above Fold Only'}
                </button>

                <div className="flex items-center bg-gray-100 dark:bg-black/40 rounded-xl p-1 border border-gray-200 dark:border-white/10 text-xs">
                  <button
                    type="button"
                    onClick={() => setDevice('desktop')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${device === 'desktop' ? 'bg-violet-600 text-white shadow' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevice('tablet')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${device === 'tablet' ? 'bg-violet-600 text-white shadow' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Tablet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevice('mobile')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${device === 'mobile' ? 'bg-violet-600 text-white shadow' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile</span>
                  </button>
                </div>

                {/* FORMAT SELECT */}
                <div className="relative flex items-center bg-gray-100 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-1.5 gap-2 text-xs text-gray-700 dark:text-gray-300">
                  <span className="text-gray-500 dark:text-gray-400">Export:</span>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as ImageFormat)}
                    className="bg-transparent text-gray-900 dark:text-white font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="png" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">PNG Image</option>
                    <option value="jpeg" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">JPG / JPEG</option>
                    <option value="webp" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">WebP Image</option>
                  </select>
                </div>
              </div>
            </div>
          </form>
        </div>

        {SHOW_ADS && (
          <div className="w-full flex flex-col items-center justify-center">
            <AdBanner slotId={AD_SLOTS.ACTION_BANNER} className="w-full h-[90px] sm:h-[120px]" format="horizontal" />
          </div>
        )}

        {/* LOADING STATE */}
        {isProcessing && (
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 text-center text-gray-700 dark:text-gray-300 rounded-2xl space-y-2 shadow-sm">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-violet-600 dark:text-violet-400" />
            <p className="text-xs font-semibold">{loadingText}</p>
          </div>
        )}

        {/* CAPTURED RESULTS GRID */}
        {captures.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Captured Website Files ({captures.length})
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {captures.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-4 rounded-2xl relative group hover:border-violet-500/50 transition-all flex flex-col justify-between shadow-sm space-y-4"
                >
                  <button
                    onClick={() => removeCapture(item.id)}
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-500/80 hover:bg-red-600 text-white transition-all z-20 shadow-md"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0 font-bold uppercase text-xs">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div className="overflow-hidden pr-6">
                      <p className="font-bold text-xs text-gray-900 dark:text-white truncate" title={item.url}>
                        {item.url.replace(/^https?:\/\//, '')}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {item.capturedAt}
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-black/30 rounded-xl p-2.5 border border-gray-100 dark:border-white/5 text-[11px] space-y-1">
                    <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                      <span>Device:</span>
                      <span className="font-semibold text-gray-900 dark:text-white capitalize">{item.device}</span>
                    </div>
                    <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                      <span>Format:</span>
                      <span className="font-semibold text-violet-600 dark:text-violet-400 uppercase">{item.format}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownload(item)}
                    disabled={downloadingId === item.id}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 hover:opacity-95 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-md shadow-violet-600/20 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {downloadingId === item.id ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Downloading...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Download ({item.format.toUpperCase()})</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {SHOW_ADS && (
        <div className="w-full flex flex-col items-center justify-center my-6">
          <AdBanner slotId={AD_SLOTS.MIDDLE_BANNER} className="w-full h-[90px] sm:h-[120px]" format="horizontal" />
        </div>
      )}

      {/* 3. SEO SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-16">
        
        {/* Main Title & Intro */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Convert Webpages to <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Full-Page Images Instantly</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Capture entire web pages from header to footer without awkward cropping using our advanced online webpage screenshot and HTML to image conversion engine. Download pixel-perfect PNG, JPG, or WebP images instantly with complete data privacy.
          </p>
        </div>

        {/* 4 Feature Boxes (Centered headings & descriptions as per style) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto pt-4">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 text-center shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Public pages only</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
              The page is loaded by a screenshot service, not by your own browser, so it sees the page the way a logged-out visitor would. Use it for public pages, not for anything behind a login.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 text-center shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Full-page capture</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
              Most pages are captured in a few seconds, including the full scrollable height when full-page mode is on.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 text-center shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Multiple Image Formats</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
              Download the capture as PNG for sharp text, JPG for small files, or WebP for the smallest size.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 text-center shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Zero Installation Required</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
              Works from any browser on a computer or phone. No extension or app to install.
            </p>
          </div>
        </div>

        {/* How to use */}
        <div className="max-w-6xl mx-auto space-y-12 pt-6">
          
          <div className="text-center space-y-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              How to take a screenshot of a webpage
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
              Three steps, usually done in a few seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 text-center shadow-sm">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-300 font-bold">1</span>
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">Paste the URL</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
                Paste the full address of the page, for example https://example.com.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 text-center shadow-sm">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-300 font-bold">2</span>
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">Configure Settings</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
                Pick the image format and the screen width (desktop, tablet or phone), and turn full-page mode on or off.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 text-center shadow-sm">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-300 font-bold">3</span>
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">Download Image</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
                Press Capture, check the preview, then download the image.
              </p>
            </div>
          </div>

        </div>

        {/* Use Cases & Target Audience */}
        <div className="max-w-6xl mx-auto space-y-6 pt-6">
          <div className="text-center space-y-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Who Benefits from This Tool?
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed max-w-2xl mx-auto">
              Our webpage image capture utility is tailored for a wide array of digital professionals seeking speed, reliability, and precision.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-2 text-center shadow-sm">
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">Web Developers & Designers</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
                Quickly capture UI prototypes, client landing pages, and responsive layout designs to compile visual feedback portfolios or bug reports.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-2 text-center shadow-sm">
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">Digital Marketers & SEOs</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
                Archive full-page historical snapshots of competitor web layouts, landing page funnels, and promotional campaigns for strategic analysis.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-2 text-center shadow-sm">
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">Content Creators & Educators</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
                Generate clean, uncropped screenshots of web articles, code playgrounds, and tutorials for blog posts, YouTube thumbnails, and presentations.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-2 text-center shadow-sm">
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">QA Testing & Support Teams</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
                Document bug states, layout shifts, and rendering discrepancies across different web views with accurate visual records.
              </p>
            </div>
          </div>
        </div>

        {/* Supported Formats & Technical Specs Table */}
        <div className="max-w-6xl mx-auto space-y-6 pt-6">
          <div className="text-center space-y-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Supported Formats & Technical Specifications
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed">
              Review our technical format capabilities to choose the ideal output for your publishing needs.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-200/90 dark:border-white/5 bg-white dark:bg-white/[0.03] shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                  <th className="p-4 text-sm font-bold text-gray-900 dark:text-white text-center">Format</th>
                  <th className="p-4 text-sm font-bold text-gray-900 dark:text-white text-center">Compression</th>
                  <th className="p-4 text-sm font-bold text-gray-900 dark:text-white text-center">Best Suited For</th>
                  <th className="p-4 text-sm font-bold text-gray-900 dark:text-white text-center">Transparency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-white/5 text-sm text-gray-600 dark:text-gray-400">
                <tr>
                  <td className="p-4 font-semibold text-gray-900 dark:text-white text-center">PNG</td>
                  <td className="p-4 text-center">Lossless</td>
                  <td className="p-4 text-center">UI designs, crisp text, archival screenshots</td>
                  <td className="p-4 text-center">Supported</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-gray-900 dark:text-white text-center">JPG / JPEG</td>
                  <td className="p-4 text-center">Lossy (Adjustable)</td>
                  <td className="p-4 text-center">Quick sharing, smaller file sizes, photo-heavy pages</td>
                  <td className="p-4 text-center">Not Supported</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-gray-900 dark:text-white text-center">WebP</td>
                  <td className="p-4 text-center">Modern High Compression</td>
                  <td className="p-4 text-center">Web performance, fast loading blogs, modern apps</td>
                  <td className="p-4 text-center">Supported</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Frequently Asked Questions */}
        <div className="space-y-8 max-w-4xl mx-auto pt-6">
          <div className="text-center space-y-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400">
              Got questions about converting web pages to images? Find detailed answers below.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <details 
                key={idx} 
                className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/40 transition-all cursor-pointer shadow-sm"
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
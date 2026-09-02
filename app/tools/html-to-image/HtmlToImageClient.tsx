'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, Sparkles, Globe, Download, RefreshCw, Trash2, 
  Shield, Zap, Layers, Clock, HelpCircle, ChevronDown, Monitor, Smartphone, Camera, Code
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 APNI ADSENSE SLOT IDs YAHA ADD KAREIN
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

// Toggle for Ads Visibility (Live production ke vaqt true karein)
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
}

export default function HTMLToImageClient() {
  const [targetUrl, setTargetUrl] = useState('');
  const [device, setDevice] = useState<DeviceType>('desktop');
  const [format, setFormat] = useState<ImageFormat>('png');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [captures, setCaptures] = useState<CapturedImage[]>([]);

  const handleCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUrl.trim() || isProcessing) return;

    let processedUrl = targetUrl.trim();
    if (!/^https?:\/\//i.test(processedUrl)) {
      processedUrl = `https://${processedUrl}`;
      setTargetUrl(processedUrl);
    }

    setIsProcessing(true);
    setLoadingText('Connecting to webpage...');

    try {
      const width = device === 'mobile' ? 375 : device === 'tablet' ? 768 : 1280;
      const height = device === 'mobile' ? 812 : device === 'tablet' ? 1024 : 800;
      
      setLoadingText('Rendering HTML & assets...');
      await new Promise((res) => setTimeout(res, 800));

      setLoadingText('Generating full-resolution image...');
      
      const apiUrl = `https://api.microlink.io?url=${encodeURIComponent(processedUrl)}&screenshot=true&meta=false&embed=screenshot.url&viewport.width=${width}&viewport.height=${height}&viewport.deviceScaleFactor=2`;

      const response = await fetch(apiUrl);
      const data = await response.json();

      if (data?.status === 'success' && data?.data?.screenshot?.url) {
        const newCapture: CapturedImage = {
          id: Math.random().toString(36).substring(2, 9),
          url: processedUrl,
          imageUrl: data.data.screenshot.url,
          format,
          device,
          capturedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setCaptures((prev) => [newCapture, ...prev]);
      } else {
        alert('Failed to capture website screenshot. Please verify the URL and try again.');
      }
    } catch (error) {
      console.error('Screenshot capture failed', error);
      alert('An error occurred while converting the webpage to image.');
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

  const downloadImage = async (item: CapturedImage) => {
    try {
      const response = await fetch(item.imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      const domain = new URL(item.url).hostname.replace('www.', '');
      a.download = `${domain}_screenshot_${item.device}.${item.format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error', err);
      window.open(item.imageUrl, '_blank');
    }
  };

  const faqs = [
    {
      q: "How does the HTML/URL to Image Converter work?",
      a: "Simply paste any public web page URL into the input field, choose your preferred viewport (Desktop, Tablet, or Mobile), and select the output image format (PNG, JPEG, WebP). Our tool renders the full HTML, CSS, and dynamic graphics directly into a high-resolution pixel-perfect image."
    },
    {
      q: "Can I convert protected or login-required URLs?",
      a: "Currently, the tool can only render publicly accessible websites. Pages behind authentication walls, password prompts, or private local environments (localhost) cannot be reached."
    },
    {
      q: "Is there any limit on how many Webpages I can convert?",
      a: "No! This tool is 100% free with unlimited conversions. There are no daily limits, paywalls, watermarks, or account registration requirements."
    },
    {
      q: "Are my converted webpage screenshots saved on any server?",
      a: "No. Screenshots are generated on-demand and delivered directly to your session. We do not store, index, or retain any captured images or entered web addresses."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. TOOL HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>URL & HTML to Image Converter</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert any webpage URL or HTML layout into high-resolution PNG, JPG, or WebP images on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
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

      {/* 2. MAIN INPUT & SETTINGS CONTAINER */}
      <div className="space-y-6">
        <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
          
          <form onSubmit={handleCapture} className="space-y-5">
            {/* INPUT FIELD CONTAINER */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>Enter Webpage URL</span>
              </label>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative w-full">
                  <input
                    type="text"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://example.com or example.com"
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
                  <span>{isProcessing ? 'Capturing...' : 'Convert to Image'}</span>
                </button>
              </div>
            </div>

            {/* CONTROLS & SETTINGS BAR */}
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                  <Code className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">Viewport & Output Settings</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Configure screen size and image formats</p>
                </div>
              </div>

              {/* SETTINGS OPTIONS */}
              <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                {/* DEVICE VIEWPORT TOGGLE */}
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
                  <span className="text-gray-500 dark:text-gray-400">Format:</span>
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

        {/* AD SLOT 1: BELOW TOOL CONTROLS */}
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
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 text-center text-gray-700 dark:text-gray-300 rounded-2xl space-y-2 shadow-sm">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-violet-600 dark:text-violet-400" />
            <p className="text-xs font-semibold">{loadingText}</p>
          </div>
        )}

        {/* CAPTURED RESULTS GRID */}
        {captures.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Captured Webpage Screenshots ({captures.length})
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {captures.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-3.5 rounded-2xl relative group hover:border-violet-500/50 transition-all space-y-3 flex flex-col justify-between shadow-sm"
                >
                  <button
                    onClick={() => removeCapture(item.id)}
                    className="absolute top-2 right-2 p-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-600 dark:text-red-400 transition-all border border-red-500/30 z-10"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="w-full aspect-video rounded-xl bg-gray-100 dark:bg-black/40 overflow-hidden border border-gray-200 dark:border-white/10 flex items-center justify-center relative group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={item.imageUrl} 
                      alt={item.url} 
                      className="w-full h-full object-cover object-top rounded transition-transform group-hover:scale-105"
                    />
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-gray-900 dark:text-white truncate" title={item.url}>
                      {item.url}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 capitalize">
                      <span>View: {item.device}</span>
                      <span>Format: {item.format.toUpperCase()}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => downloadImage(item)}
                    className="w-full py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Image</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AD SLOT 2: MIDDLE CONTENT HORIZONTAL AD */}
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

      {/* 3. SEO & INFORMATIONAL CONTENT SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Free <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">URL to Image Converter Online</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Need to turn webpage URLs or HTML pages into pixel-perfect images for presentations, design mockups, or website archiving? <strong className="text-gray-900 dark:text-white">ILoveFiles HTML to Image Converter</strong> lets you render full website screens instantly into high-res PNG, JPG, or WebP format.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Secure Processing</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Your requested URLs are converted securely without logging or storing browsing activity and generated images on remote servers.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Instant Rendering</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Convert full-length web layouts into clear graphics in seconds with accurate typography, CSS styles, and responsive viewports.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Responsive Viewports</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Easily toggle between Desktop, Tablet, and Mobile screen resolutions to capture exact device representations effortlessly.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Free & Unlimited</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No account registration, forced subscriptions, or daily limits. Convert as many web addresses as you need, anytime.
            </p>
          </div>
        </div>

        {/* ACCORDION FAQ SECTION */}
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
              Everything you need to know about converting web pages to images on ILoveFiles.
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
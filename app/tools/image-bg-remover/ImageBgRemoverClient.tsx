'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, Sparkles, Download, RefreshCw, 
  Trash2, Image as ImageIcon, Zap, Bot, Shield, Clock, Layers, HelpCircle, ChevronDown
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS FOR BG REMOVER TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Production standard dynamic flag

// Helper to load image elements asynchronously
const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
};

export default function ImageBgRemoverClient() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeWorkerRef = useRef<Worker | null>(null);

  // Component unmount hone par worker ko safe terminate karein
  useEffect(() => {
    return () => {
      if (activeWorkerRef.current) {
        activeWorkerRef.current.terminate();
      }
    };
  }, []);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    if (!file.type.startsWith('image/')) return;

    setSelectedImage(file);
    setOriginalUrl(URL.createObjectURL(file));
    setProcessedUrl(null);
  };

  const handleRemoveBg = async () => {
    if (!selectedImage || !originalUrl) return;

    setIsProcessing(true);

    try {
      // Step 1: Web Worker create karein
      const worker = new Worker(
        new URL('../../../workers/bg-remover.worker.ts', import.meta.url)
      );
      activeWorkerRef.current = worker;

      // Step 2: Background processing ke liye image file worker ko bhejein
      worker.postMessage({ file: selectedImage });

      // Step 3: Worker se response receive karein
      worker.onmessage = async (event: MessageEvent) => {
        const { success, blob, error } = event.data;

        if (success && blob) {
          try {
            // Load original image & AI mask
            const originalImg = await loadImage(originalUrl);
            const aiMaskImg = await loadImage(URL.createObjectURL(blob));

            // Composite Original RGB colors with AI Mask Alpha on Canvas
            const canvas = document.createElement('canvas');
            canvas.width = originalImg.naturalWidth;
            canvas.height = originalImg.naturalHeight;
            const ctx = canvas.getContext('2d');

            if (ctx) {
              ctx.drawImage(originalImg, 0, 0, canvas.width, canvas.height);
              ctx.globalCompositeOperation = 'destination-in';
              ctx.drawImage(aiMaskImg, 0, 0, canvas.width, canvas.height);

              canvas.toBlob((finalBlob) => {
                if (finalBlob) {
                  setProcessedUrl(URL.createObjectURL(finalBlob));
                }
                setIsProcessing(false);
                worker.terminate();
                activeWorkerRef.current = null;
              }, 'image/png', 1.0);
            } else {
              throw new Error('Failed to create canvas context.');
            }
          } catch (err) {
            console.error('Compositing failed:', err);
            alert('Failed to construct final image cutout.');
            setIsProcessing(false);
            worker.terminate();
            activeWorkerRef.current = null;
          }
        } else {
          console.error('Worker error:', error);
          alert('Failed to remove background. Please try another image.');
          setIsProcessing(false);
          worker.terminate();
          activeWorkerRef.current = null;
        }
      };

      worker.onerror = (err) => {
        console.error('Worker runtime error:', err);
        alert('An unexpected error occurred during processing.');
        setIsProcessing(false);
        worker.terminate();
        activeWorkerRef.current = null;
      };

    } catch (error) {
      console.error('Failed to initialize worker:', error);
      alert('Failed to start background removal process.');
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!processedUrl || !selectedImage) return;
    const a = document.createElement('a');
    a.href = processedUrl;
    const baseName = selectedImage.name.substring(0, selectedImage.name.lastIndexOf('.')) || 'image';
    a.download = `${baseName}-bg-removed.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
    if (activeWorkerRef.current) {
      activeWorkerRef.current.terminate();
      activeWorkerRef.current = null;
    }
    setIsProcessing(false);
    setSelectedImage(null);
    setOriginalUrl(null);
    setProcessedUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const faqs = [
    {
    q: "How does the AI Background Remover work on ilovefiles?",
    a: "Our tool utilizes an advanced neural network running locally in your browser via WebAssembly. It instantly scans pixel color contrasts, identifies foreground objects like humans or products, separates them from backgrounds, and outputs a transparent PNG."
  },
  {
    q: "Are my uploaded photos and private documents secure?",
    a: "Yes, 100% secure. All image processing occurs entirely within your browser memory. Your confidential photos and personal pictures are never uploaded, stored, or viewed on any external cloud servers."
  },
  {
    q: "Do I need to install any software or plugins to use this tool?",
    a: "No installation is required. ilovefiles is a fully web-based platform. You can remove backgrounds directly from any modern web browser on your desktop, laptop, tablet, or smartphone."
  },
  {
    q: "What image formats are supported for background removal?",
    a: "You can upload standard raster image formats including JPEG (.jpg, .jpeg), PNG (.png), and WebP (.webp). The output is always delivered in high-resolution lossless transparent PNG format."
  },
  {
    q: "Is there any file size limit or daily usage restriction?",
    a: "There are no daily limits, subscriptions, or credit systems. You can process and download as many images as you want completely free of cost on ilovefiles."
  },
  {
    q: "Can I remove backgrounds from digital signatures or stamps?",
    a: "Absolutely! The AI precision algorithm effortlessly isolates black/blue ink signatures and official stamps from white paper backgrounds, giving you a clean transparent layer for documents."
  },
  {
    q: "Will my original image quality and resolution be reduced?",
    a: "No, our processing engine preserves your original pixel dimensions and RGB color channels without lossy compression or unwanted color degradation around edges."
  },
  {
    q: "How can I use the transparent cutout image after downloading?",
    a: "Once downloaded as a PNG, you can overlay your subject onto any background color, custom graphics, marketing banners, e-commerce listings, or presentation slides using tools like Canva or Photoshop."
  },
  {
    q: "Why is the background removal process taking a few seconds?",
    a: "Since the heavy AI neural model runs locally inside your browser, the processing speed depends slightly on your device's RAM and CPU power. Most images finish cutting out within 2 to 4 seconds."
  },
  {
    q: "Do I need to create an account or sign up to download images?",
    a: "No registration or user account is required. You can visit ilovefiles, drop your image, remove the background, and download your file instantly without signing up."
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
              <span>AI Background Remover</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              100% Free, Private & High-Precision browser-based cutout on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {selectedImage && (
          <button 
            onClick={handleReset}
            disabled={isProcessing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all disabled:opacity-50 self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Upload New Image</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE OR WORKSPACE STATE */}
      {!selectedImage ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 flex flex-col items-center justify-center gap-4 min-h-[280px] shadow-sm"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageSelect} 
            accept="image/*" 
            className="hidden" 
          />
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <ImageIcon className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop Image</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Supports JPG, PNG, WEBP — Instant HD background cutout</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>Zero Server Uploads — 100% Private Client-Side AI</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* ACTION BAR */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm">
            <button 
              onClick={handleReset} 
              disabled={isProcessing}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 transition-all disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
              <span>Choose Different Photo</span>
            </button>

            {!processedUrl ? (
              <button
                onClick={handleRemoveBg}
                disabled={isProcessing}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-bold text-sm shadow-lg shadow-violet-600/20 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Isolating Foreground...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Remove Background Now</span>
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleDownload}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download HD Cutout PNG</span>
              </button>
            )}
          </div>

          {/* AD SLOT 1: BELOW ACTION BAR */}
          {SHOW_ADS && (
            <div className="w-full flex flex-col items-center justify-center my-4">
              <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
                Advertisement
              </div>
              <AdBanner
                key="bg-remover-action-horizontal-ad"
                slotId={AD_SLOTS.ACTION_BANNER}
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}

          {/* PREVIEW CONTAINER */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Original Image */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-1">Original Photo</span>
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-white/5 border border-gray-200/90 dark:border-white/5 flex items-center justify-center p-2 shadow-sm">
                {originalUrl && (
                  <img src={originalUrl} alt="Original" className="max-h-full max-w-full object-contain rounded-xl" />
                )}
              </div>
            </div>

            {/* Result Container */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-1">Transparent Cutout</span>
              <div className="relative aspect-square rounded-2xl overflow-hidden border border-gray-200/90 dark:border-white/5 flex items-center justify-center p-2 shadow-sm bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:16px_16px]">
                
                {isProcessing ? (
                  <div className="flex flex-col items-center justify-center space-y-4 p-6 text-center animate-in fade-in duration-300">
                    <div className="relative flex items-center justify-center">
                      <div className="absolute w-24 h-24 bg-gradient-to-tr from-violet-600 to-pink-500 rounded-full blur-xl opacity-60 animate-pulse"></div>
                      <div className="relative w-16 h-16 rounded-2xl bg-white/80 dark:bg-gray-900/80 border border-violet-500/30 flex items-center justify-center shadow-xl backdrop-blur-md">
                        <Bot className="w-8 h-8 text-violet-500 animate-bounce" />
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-base font-extrabold bg-gradient-to-r from-violet-500 to-pink-500 bg-clip-text text-transparent animate-pulse">
                        we are processing....
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        AI is isolating subject & removing background
                      </p>
                    </div>
                  </div>
                ) : processedUrl ? (
                  <img src={processedUrl} alt="Cutout Result" className="max-h-full max-w-full object-contain rounded-xl animate-in fade-in duration-300" />
                ) : (
                  <div className="text-center p-6 text-gray-400 text-sm">
                    Click &quot;Remove Background Now&quot; to preview cutout
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      )}

      {/* AD SLOT 2: MIDDLE CONTENT HORIZONTAL AD */}
      {SHOW_ADS && (
        <div className="w-full flex flex-col items-center justify-center my-6">
          <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
            Advertisement
          </div>
          <AdBanner
            key="bg-remover-middle-horizontal-ad"
            slotId={AD_SLOTS.MIDDLE_BANNER}
            className="w-full h-[90px] sm:h-[120px]"
            format="horizontal"
          />
        </div>
      )}

      {/* 3. SEO & INFORMATIONAL CONTENT SECTION */}
<div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-16">
  
  {/* Main Header */}
  <div className="text-center space-y-4 max-w-3xl mx-auto">
    <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
      Free Online <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">AI Background Remover</span> — Instant Transparent PNG Cutter
    </h2>
    <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
      Welcome to <strong className="text-gray-900 dark:text-white font-semibold">ilovefiles</strong>, the ultimate free online AI background remover tool designed to erase photo backgrounds instantly. Whether you are editing e-commerce product shots, designing marketing graphics, removing background from signatures, or isolating portrait photos, our neural network AI engine delivers clean transparent PNG images directly in your web browser with zero hassle and absolute privacy.
    </p>
  </div>

  {/* Feature Cards Grid */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
    <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
      <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
      <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private Processing</h4>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        Your images are processed locally using advanced browser WebAssembly. Confidential personal and product photos never touch any external cloud servers.
      </p>
    </div>
    <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
      <Zap className="w-6 h-6 text-amber-500" />
      <h4 className="text-base font-bold text-gray-900 dark:text-white">High Precision Cutout</h4>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        Smart neural network isolator handles fine hair strands, complex clothing fabrics, and detailed product edges smoothly without jagged pixelation.
      </p>
    </div>
    <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
      <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
      <h4 className="text-base font-bold text-gray-900 dark:text-white">Original Color Preservation</h4>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        RGB color channels are preserved 100% without lossy re-encoding, color fading, or unwanted color fringing around transparent borders.
      </p>
    </div>
    <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
      <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
      <h4 className="text-base font-bold text-gray-900 dark:text-white">Unlimited Free Exports</h4>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        No subscription plans, no hidden credit systems, no forced sign-ups, and absolutely zero daily caps on your image background removal exports.
      </p>
    </div>
  </div>

  {/* SECTION 1: HOW TO USE (Center Aligned Header & Description) */}
  <div className="space-y-6 pt-6">
    <div className="text-center space-y-3 max-w-3xl mx-auto">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
        <span>Step-by-Step Guide</span>
      </div>
      <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
        How to Remove Image Background Online in 3 Simple Steps
      </h3>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        Removing background from your JPG, PNG, or WebP images on ilovefiles requires no professional Photoshop skills. Follow this simple workflow to get studio-quality cutouts in seconds:
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 font-bold flex items-center justify-center text-base">1</div>
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Upload Your Picture</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
          Click the upload button or drag and drop your image file (.JPG, .PNG, or .WEBP) directly into the tool dropzone area.
        </p>
      </div>
      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 font-bold flex items-center justify-center text-base">2</div>
        <h4 className="text-base font-bold text-gray-900 dark:text-white">AI Background Erasing</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
          Our intelligent background removal algorithm scans pixel contrasts, detects main foreground subjects, and erases background items instantly.
        </p>
      </div>
      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 font-bold flex items-center justify-center text-base">3</div>
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Download Transparent PNG</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
          Preview your isolated subject with transparent background and click the download button to save your high-resolution PNG image file.
        </p>
      </div>
    </div>
  </div>

  {/* SECTION 2: USE CASES (Center Aligned Header & Description) */}
  <div className="space-y-6 pt-6">
    <div className="text-center space-y-3 max-w-3xl mx-auto">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
        <span>Target Audience</span>
      </div>
      <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
        Who Benefits from Our Free AI Background Remover?
      </h3>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        Our tool is engineered to empower professionals across diverse industries, making image editing fast, frictionless, and accessible without expensive software licenses:
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
        <h4 className="text-base font-bold text-gray-900 dark:text-white">E-commerce Sellers</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
          Clean up product photos for Amazon, Shopify, Flipkart, and WooCommerce stores by replacing cluttered backgrounds with pure white or transparent space.
        </p>
      </div>
      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Graphic Designers</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
          Quickly extract assets, logos, and portrait cutouts for flyers, social media banners, YouTube thumbnails, and marketing creatives without manual pen tool paths.
        </p>
      </div>
      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Content Creators & Influencers</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
          Isolate your selfies and portrait photos for Instagram reels, TikTok covers, and professional LinkedIn display profile pictures instantly.
        </p>
      </div>
      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Students & Professionals</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
          Remove background from digital signature scans, ID card passport photographs, and college presentation graphics with supreme accuracy.
        </p>
      </div>
    </div>
  </div>

  {/* SECTION 3: TECHNICAL SPECS & SUPPORTED FORMATS TABLE (Center Aligned Header & Description) */}
  <div className="space-y-6 pt-6">
    <div className="text-center space-y-3 max-w-3xl mx-auto">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
        <span>Technical Specs</span>
      </div>
      <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
        Supported Input Formats & System Specifications
      </h3>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        Review the technical breakdown of supported file extensions, color models, and browser compatibility standards for optimal performance:
      </p>
    </div>

    <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02]">
            <th className="py-3.5 px-4 text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Parameter</th>
            <th className="py-3.5 px-4 text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Specification Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-white/10 text-sm text-gray-600 dark:text-gray-300">
          <tr>
            <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">Supported Input Formats</td>
            <td className="py-3 px-4">JPEG (.jpg, .jpeg), PNG (.png), WebP (.webp)</td>
          </tr>
          <tr>
            <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">Output File Format</td>
            <td className="py-3 px-4">Lossless Transparent PNG (.png) with Alpha Channel</td>
          </tr>
          <tr>
            <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">Processing Engine</td>
            <td className="py-3 px-4">Client-side AI Neural Network & WebAssembly (Wasm)</td>
          </tr>
          <tr>
            <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">Maximum File Size</td>
            <td className="py-3 px-4">Up to 25 MB per image upload</td>
          </tr>
          <tr>
            <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">Data Privacy</td>
            <td className="py-3 px-4">100% Client-side. Zero server storage or image tracking.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  {/* SECTION 4: 10 IN-DEPTH FAQS (Center Aligned Header & Description) */}
  <div className="space-y-8 max-w-4xl mx-auto pt-4">
    <div className="text-center space-y-3">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
        <HelpCircle className="w-4 h-4" />
        <span>Got Questions?</span>
      </div>
      <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
        Frequently Asked Questions (FAQs)
      </h3>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        Find comprehensive answers regarding security, image quality, batch processing, and browser compatibility for our AI background remover tool.
      </p>
    </div>

    <div className="space-y-4">
      {faqs.map((faq, idx) => (
        <details 
          key={idx} 
          className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/40 transition-all cursor-pointer shadow-sm [&_summary::-webkit-details-marker]:hidden"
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
'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Download, Trash2, ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  Lock, Eye, EyeOff, ShieldCheck, Key, ChevronLeft, ChevronRight
} from 'lucide-react';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

export default function ProtectPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Password States
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  
  const [protectedPdfUrl, setProtectedPdfUrl] = useState<string | null>(null);

  // Universal Upgrade Modal States
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const supabase = createClient();

  // Format File Size
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Dynamic Loader for Preview
  const loadPdfJs = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).pdfjsLib) return resolve((window as any).pdfjsLib);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        const pdfjsLib = (window as any).pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(pdfjsLib);
      };
      script.onerror = () => reject(new Error('Failed to load PDF preview engine.'));
      document.body.appendChild(script);
    });
  };

  // Limit Check Logic
  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      const GUEST_LIMIT = 5;
      const usage = parseInt(localStorage.getItem('ilovefiles_guest_pdf_usage') || '0', 10);
      
      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest limit reached. Please log in to continue.');
        setShowUpgradeModal(true);
        return false;
      }
      localStorage.setItem('ilovefiles_guest_pdf_usage', (usage + 1).toString());
      return true;
    }

    try {
      const response = await fetch('/api/check-limit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'pdf', count }),
      });
      const data = await response.json();
      
      if (!data.allowed) {
        setLimitMessage(data.message || 'Daily limit reached. Please upgrade.');
        setShowUpgradeModal(true);
        return false;
      }
      return true;
    } catch (e) {
      console.error('Limit check failed', e);
      return true;
    }
  };

  // Render Current Page Canvas Preview
  const renderPageCanvas = async (pageNum: number) => {
    if (!file) return;
    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(pageNum);

      const viewport = page.getViewport({ scale: 0.75 });
      const canvas = canvasRef.current;
      if (!canvas) return;

      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (context) {
        await page.render({ canvasContext: context, viewport }).promise;
      }
    } catch (err) {
      console.error('Canvas preview error:', err);
    }
  };

  // Auto Render Canvas on file load, page change, or totalPages update
  useEffect(() => {
    if (file && totalPages > 0) {
      renderPageCanvas(currentPage);
    }
  }, [file, currentPage, totalPages]);

  // Handle PDF Selection
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || selectedFile.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

    setFile(selectedFile);
    setProtectedPdfUrl(null);
    setPassword('');
    setConfirmPassword('');
    setIsProcessing(true);
    setLoadingText('Rendering PDF preview...');

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

      setTotalPages(pdf.numPages);
      setCurrentPage(1);
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('Failed to read PDF pages.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Password Strength Checker
  const getPasswordStrength = () => {
    if (!password) return { text: '', color: '', score: 0 };
    if (password.length < 4) return { text: 'Weak', color: 'text-red-400', score: 1 };
    
    let score = 1;
    if (password.length >= 6) score++;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { text: 'Fair', color: 'text-yellow-400', score: 2 };
    if (score === 3) return { text: 'Good', color: 'text-emerald-400', score: 3 };
    return { text: 'Strong', color: 'text-indigo-400', score: 4 };
  };

  const strength = getPasswordStrength();

  // Process PDF Protection
  const processProtectPdf = async () => {
    if (!file) return;

    if (!password) {
      alert('Please enter a password for protection.');
      return;
    }

    if (password !== confirmPassword) {
      alert('Passwords do not match. Please re-check.');
      return;
    }

    if (isProcessing || isCheckingLimit) return;

    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(1);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

    setIsProcessing(true);
    setLoadingText('Encrypting PDF document...');
    setProtectedPdfUrl(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfBytes = new Uint8Array(arrayBuffer);

      // Encrypt PDF using @pdfsmaller/pdf-encrypt
      const encryptedPdfBytes = await encryptPDF(pdfBytes, password, {
        ownerPassword: password,
      });

      const blob = new Blob([encryptedPdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      setProtectedPdfUrl(url);
    } catch (error) {
      console.error('Encryption error:', error);
      alert('Failed to protect PDF file. Please try again.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Clear All
  const clearAll = () => {
    setFile(null);
    setTotalPages(0);
    setCurrentPage(1);
    setPassword('');
    setConfirmPassword('');
    setProtectedPdfUrl(null);
  };

  // Trigger Download
  const downloadResult = () => {
    if (!protectedPdfUrl) return;
    const baseName = file?.name.replace(/\.[^/.]+$/, '') || 'document';
    const a = document.createElement('a');
    a.href = protectedPdfUrl;
    a.download = `${baseName}_protected.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>Protect PDF</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Set a strong password to encrypt and secure your sensitive PDF files.
            </p>
          </div>
        </div>

        {file && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear File</span>
          </button>
        )}
      </div>

      {/* DROPZONE */}
      {!file ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-indigo-500/30 hover:border-indigo-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-indigo-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept="application/pdf" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400 group-hover:scale-110 transition-transform">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop a PDF File</h3>
            <p className="text-xs text-gray-400">Add password protection with bank-grade encryption</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>100% Secure local browser encryption – files stay on your device</span>
          </div>
        </div>
      ) : (
        /* PROTECT SECTION WITH PREVIEW & INSTRUCTIONS */
        <div className="space-y-6">
          
          {/* FILE INFO BAR */}
          <div className="glass-card p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white truncate max-w-[250px] sm:max-w-md">
                  {file.name}
                </h4>
                <p className="text-xs text-gray-400">{formatSize(file.size)} • {totalPages} Pages</p>
              </div>
            </div>

            <button
              onClick={processProtectPdf}
              disabled={isProcessing || isCheckingLimit || !password || password !== confirmPassword}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20 w-full sm:w-auto justify-center"
            >
              <Lock className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
              <span>{(isProcessing || isCheckingLimit) ? (loadingText || 'Processing...') : 'Protect PDF'}</span>
            </button>
          </div>

          {/* SUCCESS DOWNLOAD CARD */}
          {protectedPdfUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">PDF Encrypted Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your password-protected PDF is ready to download.</p>
                </div>
              </div>

              <button
                onClick={downloadResult}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download Protected PDF</span>
              </button>
            </div>
          )}

          {/* TWO COLUMN GRID: PASSWORD & INSTRUCTIONS | LIVE PREVIEW */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT COLUMN: PASSWORD SETTINGS & INSTRUCTIONS */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* PASSWORD SETUP CARD */}
              <div className="glass-card p-6 space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
                  <Key className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-sm font-bold text-white">Set File Password</h3>
                </div>

                {/* PASSWORD INPUT */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300">Enter Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Type a strong password..."
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* STRENGTH INDICATOR */}
                  {password && (
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="text-gray-400">Password Strength:</span>
                      <span className={`font-bold ${strength.color}`}>{strength.text}</span>
                    </div>
                  )}
                </div>

                {/* CONFIRM PASSWORD INPUT */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300">Repeat Password</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter same password..."
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-black/30 border text-xs text-white placeholder-gray-500 focus:outline-none transition-all ${
                      confirmPassword && password !== confirmPassword 
                        ? 'border-red-500' 
                        : 'border-white/10 focus:border-indigo-500'
                    }`}
                  />
                  {confirmPassword && password !== confirmPassword && (
                    <p className="text-[11px] text-red-400 font-medium">Passwords do not match!</p>
                  )}
                </div>
              </div>

              {/* DETAILED INSTRUCTIONS & BEST PRACTICES CARD */}
              <div className="glass-card p-6 space-y-4 border border-indigo-500/20 bg-indigo-950/10">
                <div className="flex items-center gap-2.5 text-indigo-400">
                  <ShieldCheck className="w-5 h-5" />
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    Important Password & Security Guidance
                  </h4>
                </div>

                <ul className="space-y-3 text-xs text-gray-300">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">1</span>
                    <span><strong>Keep Your Password Safe:</strong> Standard PDF encryption uses AES algorithms. If you forget your password, the PDF file <strong>cannot be recovered or opened</strong>.</span>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">2</span>
                    <span><strong>Recommended Password Length:</strong> Use at least <strong>6 to 8 characters</strong> with a mix of letters, numbers, and special symbols for maximum safety.</span>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">3</span>
                    <span><strong>Universal Compatibility:</strong> Protected PDFs work seamlessly across all standard viewers (Adobe Acrobat, Chrome, Apple Preview, Foxit, Mobile PDF Viewers).</span>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">4</span>
                    <span><strong>100% Privacy Guarantee:</strong> The encryption is executed directly in your browser. Your password and PDF content are <strong>never sent to any server</strong>.</span>
                  </li>
                </ul>
              </div>

            </div>

            {/* RIGHT COLUMN: LIVE PDF PREVIEW */}
            <div className="lg:col-span-5">
              <div className="glass-card p-6 space-y-4 h-full flex flex-col justify-between">
                
                {/* PREVIEW HEADER (PAGINATION ONLY) */}
                <div className="flex items-center justify-end pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-1 rounded-lg glass-card hover:bg-white/10 text-gray-300 disabled:opacity-30 transition-all"
                      title="Previous Page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <span className="text-[11px] font-bold text-white">
                      {currentPage} / {totalPages}
                    </span>

                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-1 rounded-lg glass-card hover:bg-white/10 text-gray-300 disabled:opacity-30 transition-all"
                      title="Next Page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* CANVAS PREVIEW DISPLAY */}
                <div className="w-full min-h-[380px] bg-black/40 rounded-xl border border-white/10 flex items-center justify-center p-2 overflow-auto my-auto">
                  <canvas ref={canvasRef} className="max-w-full rounded shadow-xl border border-white/5" />
                </div>

              </div>
            </div>

          </div>

        </div>
      )}

      {/* Upgrade Modal Integration */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

    </div>
  );
}
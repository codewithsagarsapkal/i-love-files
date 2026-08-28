'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Download, Trash2, ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  Lock, Eye, EyeOff, ShieldCheck, Key, ChevronLeft, ChevronRight, Wand2, HelpCircle
} from 'lucide-react';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

export default function ProtectPdfClient() {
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
  // Guest Auto-Reset + Limit Check Logic
  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      const GUEST_LIMIT = 5;
      const today = new Date().toISOString().split('T')[0];
      
      const storedDate = localStorage.getItem('ilovefiles_guest_pdf_date');
      let usage = parseInt(localStorage.getItem('ilovefiles_guest_pdf_usage') || '0', 10);

      // Agar date badal gayi hai toh usage 0 reset karo
      if (storedDate !== today) {
        usage = 0;
        localStorage.setItem('ilovefiles_guest_pdf_date', today);
      }
      
      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest daily limit reached (5/5). Please log in for up to 20 free daily uses.');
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

  // Suggest Strong Password Generator
  const generateSuggestedPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let generated = '';
    for (let i = 0; i < 12; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(generated);
    setConfirmPassword(generated);
    setShowPassword(true);
  };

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
              <span>Protect PDF Online Free</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Protect PDF file with password encryption to prevent unauthorized editing and copying.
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
            <p className="text-xs text-gray-400">Protect PDF document with high-security AES encryption</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>100% Secure local browser encryption – password protect PDF free</span>
          </div>
        </div>
      ) : (
        /* PROTECT SECTION WITH EQUAL HEIGHT PREVIEW & SETTINGS */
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
                  <p className="text-xs text-emerald-300">Your password-protected PDF file is ready to download.</p>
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

          {/* TWO COLUMN GRID: EQUAL HEIGHT MATCHING */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* LEFT COLUMN: PASSWORD & SECURITY GUIDANCE */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              
              {/* PASSWORD SETUP CARD */}
              <div className="glass-card p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <Key className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-sm font-bold text-white">Set File Password</h3>
                  </div>
                  <button
                    type="button"
                    onClick={generateSuggestedPassword}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 text-indigo-300 text-[11px] font-semibold transition-all"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Suggest Password</span>
                  </button>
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

              {/* SECURITY GUIDANCE CARD */}
              <div className="glass-card p-6 space-y-4 border border-indigo-500/20 bg-indigo-950/10 flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-2.5 text-indigo-400">
                  <ShieldCheck className="w-5 h-5" />
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    Important Password & Security Guidance
                  </h4>
                </div>

                <ul className="space-y-3 text-xs text-gray-300">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">1</span>
                    <span><strong>Keep Your Password Safe:</strong> Standard PDF encryption uses AES algorithms. If lost, protected PDF password recovery without original key is impossible.</span>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">2</span>
                    <span><strong>Prevent Copying & Editing:</strong> Applying password protect PDF online locks contents, protecting PDF from copying and editing without authorized access.</span>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">3</span>
                    <span><strong>Universal Compatibility:</strong> Works seamlessly across Adobe Acrobat password protect PDF readers, Google Chrome, Foxit, and mobile PDF viewers.</span>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">4</span>
                    <span><strong>100% Client-Side Privacy:</strong> Encryption runs in your browser. Files are never uploaded to servers, making it safer than conventional options.</span>
                  </li>
                </ul>
              </div>

            </div>

            {/* RIGHT COLUMN: LIVE PDF PREVIEW (MATCHING HEIGHT) */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="glass-card p-6 space-y-4 h-full flex flex-col justify-between">
                
                {/* PREVIEW HEADER */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <span className="text-xs font-bold text-gray-300">Document Preview</span>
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
                <div className="w-full h-full min-h-[350px] bg-black/40 rounded-xl border border-white/10 flex items-center justify-center p-2 overflow-auto my-auto">
                  <canvas ref={canvasRef} className="max-w-full max-h-[420px] rounded shadow-xl border border-white/5 object-contain" />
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

      {/* GAP (mt-[200px]) & SEO CONTENT SECTION BELOW TOOL */}
      <div className="mt-[200px] pt-16 border-t border-white/10 space-y-12 max-w-6xl mx-auto">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            How to <span className="text-indigo-400">Password Protect PDF File</span> Online Free
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Searching for a fast and secure way to <strong>protect pdf</strong> documents? Our free online <strong>protector pdf</strong> tool helps you <strong>protect pdf with password</strong> directly inside your web browser. Prevent unauthorized access, stop editing, and lock confidential text seamlessly with bank-grade encryption.
          </p>
        </div>

        {/* HOW TO USE STEPS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            3 Simple Steps to Password Protect PDF Document
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-white">Upload Your PDF File</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click upload or drag & drop your document into the file dropzone. Works with legal forms, books like <em>protection and switchgear book pdf</em>, official acts like <em>protection of human rights act 1993 pdf</em>, or legislative drafts such as <em>protection of sovereignty bill 2026 pdf</em>.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-white">Set or Generate Password</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Enter your desired secret password or click <strong>Suggest Password</strong> to automatically create a strong 12-character security key. Re-enter it to confirm matching.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-white">Encrypt & Download</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click <strong>Protect PDF</strong> to process your document. Your new <strong>protected pdf</strong> file will be instantly ready for download free of cost.
              </p>
            </div>
          </div>
        </div>

        {/* DETAILED COMPARISON & SECURITY BENEFITS */}
        <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold text-white">
            Why Use Our Tool Over Adobe Acrobat Password Protect PDF or iLovePDF?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300 leading-relaxed">
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-white">Client-Side Browser Privacy</h4>
              <p className="text-gray-400">
                Traditional tools like <strong>ilovepdf protect pdf</strong> or cloud file converters upload your sensitive PDFs to remote servers. Our client-side WebAssembly engine lets you <strong>password protect pdf online</strong> without uploading a single byte to external servers.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-white">Comprehensive Copy & Edit Protection</h4>
              <p className="text-gray-400">
                Easily <strong>protect pdf from editing</strong> and <strong>protect pdf from copying</strong>. Whether you need to <strong>protect pdf file with password</strong> for work, legal, or personal security, our solution locks permissions effectively.
              </p>
            </div>
          </div>
        </div>

        {/* FREQUENTLY ASKED QUESTIONS (FAQS) */}
        <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions (FAQs)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How to password protect pdf file easily?</h4>
              <p className="text-gray-400 leading-relaxed">
                Simply upload your document, choose a strong secret key or click "Suggest Password", re-enter it, and click "Protect PDF". You will receive a fully encrypted <strong>protected pdf file</strong> in seconds.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Can someone perform protected pdf unlock without password?</h4>
              <p className="text-gray-400 leading-relaxed">
                No standard tool can execute a <strong>protected pdf unlock without password</strong> if robust AES encryption was applied. To <strong>unpassword protect pdf</strong> or turn a <strong>protected pdf to unprotected</strong> state, valid authorization via the original key is necessary.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How do I remove password protect pdf later?</h4>
              <p className="text-gray-400 leading-relaxed">
                If you know the password, you can use a <strong>protection remover pdf</strong> or unlock tool to <strong>remove password protect pdf</strong> restrictions and save an open version.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Is password protect pdf free on this platform?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes, our <strong>password protect pdf free</strong> utility allows you to secure documents without subscription charges, registration software, or hidden fees.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
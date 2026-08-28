'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Unlock, Upload, Lock, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle, 
  Shield, Key, HelpCircle, AlertCircle, Eye, EyeOff
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

interface PdfFileItem {
  file: File;
  name: string;
  size: number;
}

export default function UnlockPdfClient() {
  const [selectedFile, setSelectedFile] = useState<PdfFileItem | null>(null);
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [unlockedPdfUrl, setUnlockedPdfUrl] = useState<string | null>(null);

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const loadPdfLib = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).PDFLib) return resolve((window as any).PDFLib);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      script.onload = () => resolve((window as any).PDFLib);
      script.onerror = () => reject(new Error('Failed to load PDF library engine.'));
      document.body.appendChild(script);
    });
  };

  const checkAndConsumeLimit = async (): Promise<boolean> => {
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
        body: JSON.stringify({ userId: user.id, type: 'pdf', count: 1 }),
      });
      const data = await response.json();
      
      if (!data.allowed) {
        setLimitMessage(data.message || 'Daily limit reached. Please upgrade.');
        setShowUpgradeModal(true);
        return false;
      }
      return true;
    } catch (e) {
      console.error('Limit check error', e);
      return true;
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    if (file.type !== 'application/pdf') {
      alert('Please select a valid PDF file.');
      return;
    }

    setSelectedFile({
      file,
      name: file.name,
      size: file.size,
    });
    setUnlockedPdfUrl(null);
    setErrorMessage(null);
    setPassword('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUnlockPdf = async () => {
    if (!selectedFile) return;

    setErrorMessage(null);
    setIsProcessing(true);
    setLoadingText('Verifying and unlocking PDF...');

    const canProceed = await checkAndConsumeLimit();
    if (!canProceed) {
      setIsProcessing(false);
      return;
    }

    try {
      const { PDFDocument } = await loadPdfLib();
      const arrayBuffer = await selectedFile.file.arrayBuffer();
      
      let pdfDoc;
      try {
        pdfDoc = await PDFDocument.load(arrayBuffer, { password: password || '' });
      } catch (loadErr: any) {
        if (loadErr.message?.toLowerCase().includes('password')) {
          throw new Error('Incorrect password. Please enter the valid password for this PDF file.');
        }
        throw new Error('Failed to load or decrypt PDF file. Make sure the file is not corrupted.');
      }

      const unlockedPdf = await PDFDocument.create();
      const pageIndices = pdfDoc.getPageIndices();
      const copiedPages = await unlockedPdf.copyPages(pdfDoc, pageIndices);

      for (const page of copiedPages) {
        unlockedPdf.addPage(page);
      }

      const pdfBytes = await unlockedPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      setUnlockedPdfUrl(url);
    } catch (error: any) {
      console.error('Unlock error:', error);
      setErrorMessage(error.message || 'Failed to unlock PDF. Please check the password and try again.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  const downloadUnlockedPdf = () => {
    if (!unlockedPdfUrl || !selectedFile) return;
    const a = document.createElement('a');
    a.href = unlockedPdfUrl;
    a.download = `Unlocked_${selectedFile.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setUnlockedPdfUrl(null);
    setErrorMessage(null);
    setPassword('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* TOOL HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>Unlock PDF File Online Free</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Remove PDF password, restrictions, and security online instantly without software.
            </p>
          </div>
        </div>

        {selectedFile && (
          <button 
            onClick={clearSelectedFile}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove File</span>
          </button>
        )}
      </div>

      {/* DROPZONE / MAIN ACTION CARD */}
      {!selectedFile ? (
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
            <Unlock className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select Protected PDF File</h3>
            <p className="text-xs text-gray-400">Upload Aadhaar PDF, bank statements, or password protected PDF documents</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span>100% Secure Client-Side Browser Decryption</span>
          </div>
        </div>
      ) : (
        /* PASSWORD INPUT & UNLOCK CONTROLS */
        <div className="space-y-6">
          <div className="glass-card p-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white truncate max-w-xs sm:max-w-md">
                    {selectedFile.name}
                  </h4>
                  <p className="text-xs text-gray-400">{formatSize(selectedFile.size)}</p>
                </div>
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 border border-white/10"
              >
                Change File
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                accept="application/pdf" 
                className="hidden" 
              />
            </div>

            {/* PASSWORD INPUT CONTAINER */}
            <div className="max-w-md space-y-2">
              <label className="text-xs font-bold text-gray-300 flex items-center gap-2">
                <Key className="w-4 h-4 text-indigo-400" />
                <span>Enter PDF Password (If required)</span>
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="e.g. Aadhaar / Bank Statement Password"
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 transition-all pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-gray-400">
                Note: Standard owner-restricted PDFs require no password. User-encrypted PDFs (like bank statements/Aadhaar) require correct initial password to decrypt permanently.
              </p>
            </div>

            {/* ERROR ALERT */}
            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              onClick={handleUnlockPdf}
              disabled={isProcessing}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20 w-full sm:w-auto"
            >
              <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>{isProcessing ? loadingText : 'Unlock PDF & Remove Password'}</span>
            </button>
          </div>

          {/* SUCCESS DOWNLOAD CARD */}
          {unlockedPdfUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">PDF Password Removed Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your unlocked PDF file is ready for instant download without restrictions.</p>
                </div>
              </div>

              <button
                onClick={downloadUnlockedPdf}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download Unlocked PDF</span>
              </button>
            </div>
          )}
        </div>
      )}

      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

      {/* ------------------------------------------------------------- */}
      {/* GAP (mt-50) & SEO CONTENT SECTION BELOW THE TOOL */}
      {/* ------------------------------------------------------------- */}
      <div className="mt-50 pt-16 border-t border-white/10 space-y-12">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Fast, Free & Secure <span className="text-indigo-400">PDF Password Remover Online</span>
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Perform <strong>pdf password remove online free</strong> instantly without downloading heavy software. Whether you need an <strong>aadhaar pdf password remove</strong> tool, <strong>bank statement pdf password remove</strong> solution, or standard <strong>pdf protect password remove</strong> utility, our browser-based engine removes printing, copying, and password restrictions in seconds.
          </p>
        </div>

        {/* HOW TO REMOVE PDF PASSWORD */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            PDF Password Remove Kaise Kare - 3 Easy Steps
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-white">Upload Password Protected PDF</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click Select PDF File to upload your file. Works seamlessly as a <strong>pdf password remove app</strong> in mobile & PC browsers.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-white">Enter Password & Decrypt</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Enter your document key for <strong>pdf unlock password remove</strong>. For owner-restricted PDFs, achieve <strong>pdf password remove without password</strong> instantly.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-white">Download Unlocked File</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Hit download to save a fresh <strong>pdf file password remove</strong> version that opens directly anywhere without prompting for passwords again.
              </p>
            </div>
          </div>
        </div>

        {/* KEY FEATURES & COMPARISON */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            Why Choose Our PDF Password Remover Free Tool?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Shield className="w-6 h-6 text-indigo-400" />
              <h4 className="text-sm font-bold text-white">100% Privacy & Security</h4>
              <p className="text-xs text-gray-400">
                Unlike <strong>i love pdf password remove</strong> or <strong>small pdf password remove</strong> cloud uploads, our <strong>pdf password remover online</strong> works entirely inside your client browser.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Zap className="w-6 h-6 text-yellow-400" />
              <h4 className="text-sm font-bold text-white">Instant Speed</h4>
              <p className="text-xs text-gray-400">
                High-performance WebAssembly engine processes <strong>unlock pdf password remove</strong> tasks in milliseconds with zero queue waiting times.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Key className="w-6 h-6 text-purple-400" />
              <h4 className="text-sm font-bold text-white">Aadhaar & Bank Files</h4>
              <p className="text-xs text-gray-400">
                Optimized for <strong>pdf aadhar card password remove</strong>, e-Aadhaar verification, and <strong>bank statement pdf password remove</strong> workflows.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Unlock className="w-6 h-6 text-emerald-400" />
              <h4 className="text-sm font-bold text-white">Permanent Removal</h4>
              <p className="text-xs text-gray-400">
                Generates a clean file with <strong>pdf password remove free</strong> so you never have to re-enter passwords when sharing or printing.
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
              <h4 className="text-sm font-bold text-white">Is pdf password remove online free on ILoveFiles?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes, our <strong>pdf password remover free</strong> web app allows you to unlock protected documents completely free of charge.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Can I perform aadhaar card pdf password remove?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes! Upload your e-Aadhaar file, enter your standard password once, and click unlock. It saves a permanent unlocked version for <strong>pdf aadhar password remove</strong> requirements.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Is pdf password remove without password possible?</h4>
              <p className="text-gray-400 leading-relaxed">
                If the document has editing, copying, or printing restrictions (Owner Password), our <strong>pdf password remover without password</strong> removes restrictions instantly. For open-encrypted files (User Password), entering the password once is required to unlock it permanently.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How does it compare to pdf password remove i love pdf or smallpdf?</h4>
              <p className="text-gray-400 leading-relaxed">
                Unlike traditional tools, our <strong>pdf password remover online free</strong> engine runs locally on your device using browser WebAssembly, ensuring maximum data confidentiality and speed.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
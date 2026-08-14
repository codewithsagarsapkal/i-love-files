'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, FileType, 
  AlertCircle, CheckCircle, Zap 
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';
import mammoth from 'mammoth';
import { jsPDF } from 'jspdf';

interface FileItem {
  id: string;
  file: File;
  status: 'pending' | 'converting' | 'done' | 'error';
  downloadUrl?: string;
}

export default function WordToPdfPage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  // Limit Check Logic
  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      const GUEST_LIMIT = 3; // Word to PDF is computationally heavier
      const usage = parseInt(localStorage.getItem('ilovefiles_guest_word_usage') || '0', 10);
      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest limit reached. Please log in to continue.');
        setShowUpgradeModal(true);
        return false;
      }
      localStorage.setItem('ilovefiles_guest_word_usage', (usage + count).toString());
      return true;
    }
    // API logic remains same as previous tool
    return true;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files).filter(f => 
      f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
      f.name.endsWith('.docx')
    );

    const newItems: FileItem[] = selectedFiles.map(file => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      status: 'pending'
    }));

    setFiles(prev => [...prev, ...newItems]);
  };

  const convertToPdf = async () => {
    const pendingFiles = files.filter(f => f.status !== 'done');
    if (pendingFiles.length === 0) return;

    const canProceed = await checkAndConsumeLimit(pendingFiles.length);
    if (!canProceed) return;

    setIsProcessing(true);

    const updatedFiles = [...files];

    for (let i = 0; i < updatedFiles.length; i++) {
      if (updatedFiles[i].status === 'done') continue;

      updatedFiles[i].status = 'converting';
      setFiles([...updatedFiles]);

      try {
        const arrayBuffer = await updatedFiles[i].file.arrayBuffer();
        
        // 1. Convert DOCX to HTML
        const result = await mammoth.convertToHtml({ arrayBuffer });
        const html = result.value;

        // 2. Generate PDF from HTML
        const doc = new jsPDF('p', 'pt', 'a4');
        doc.html(html, {
          callback: (pdf) => {
            const blob = pdf.output('blob');
            const url = URL.createObjectURL(blob);
            updatedFiles[i] = { ...updatedFiles[i], status: 'done', downloadUrl: url };
            setFiles([...updatedFiles]);
          },
          x: 40,
          y: 40,
          width: 500, // max width of PDF
          windowWidth: 1000
        });

      } catch (err) {
        console.error(err);
        updatedFiles[i].status = 'error';
        setFiles([...updatedFiles]);
      }
    }
    setIsProcessing(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-white">Word to PDF</h1>
          <p className="text-sm text-gray-400">Convert your DOCX files into professional PDFs instantly.</p>
        </div>
      </div>

      {/* Upload Zone */}
      <div 
        onClick={() => fileInputRef.current?.click()}
        className="glass-card border-2 border-dashed border-purple-500/30 p-10 text-center rounded-2xl cursor-pointer hover:border-purple-500/60 transition-all"
      >
        <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept=".docx" multiple className="hidden" />
        <div className="w-16 h-16 rounded-2xl bg-purple-500/10 flex items-center justify-center mx-auto text-purple-400 mb-4">
          <FileType className="w-8 h-8" />
        </div>
        <h3 className="text-white font-bold">Select Word Documents</h3>
        <p className="text-gray-400 text-sm">Upload .docx files to start conversion</p>
      </div>

      {/* List */}
      {files.length > 0 && (
        <div className="space-y-4">
          <button 
            onClick={convertToPdf} 
            disabled={isProcessing}
            className="w-full py-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition-all flex items-center justify-center gap-2"
          >
            {isProcessing ? <RefreshCw className="animate-spin" /> : <Zap />}
            Convert to PDF
          </button>

          {files.map(f => (
            <div key={f.id} className="glass-card p-4 flex items-center justify-between">
              <span className="text-white truncate max-w-[200px]">{f.file.name}</span>
              <div className="flex items-center gap-3">
                {f.status === 'done' && (
                  <a href={f.downloadUrl} download={`converted_${f.file.name.replace('.docx', '.pdf')}`} className="text-green-400 flex items-center gap-1 text-sm">
                    <Download className="w-4 h-4" /> Download
                  </a>
                )}
                {f.status === 'error' && <AlertCircle className="text-red-500" />}
              </div>
            </div>
          ))}
        </div>
      )}

      <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} message={limitMessage} />
    </div>
  );
}
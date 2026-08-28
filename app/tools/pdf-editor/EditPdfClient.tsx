'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, Sparkles, Download, Trash2, Type, 
  Pencil, Square, Circle as CircleIcon, Image as ImageIcon, 
  HelpCircle, Zap, RefreshCw, Triangle, Star, Minus, ZoomIn, ZoomOut
} from 'lucide-react';
import UpgradeModal from '@/components/UpgradeModal';
import { createClient } from '@/lib/supabase/client';
const GUEST_LIMIT = 5;

interface OverlayElement {
  id: string;
  type: 'text' | 'image' | 'shape' | 'emoji';
  x: number;
  y: number;
  text?: string;
  imageUrl?: string;
  shapeType?: 'rectangle' | 'circle' | 'triangle' | 'star' | 'line';
  emoji?: string;
  fontSize?: number;
  color?: string;
  width?: number;
  height?: number;
  pageNumber: number;
}

export default function EditPdfClient() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfPages, setPdfPages] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activeTool, setActiveTool] = useState<'select' | 'text' | 'draw' | 'shape' | 'emoji' | 'image'>('select');
  
  // Controls & Customization States
  const [textColor, setTextColor] = useState<string>('#4f46e5');
  const [fontSize, setFontSize] = useState<number>(20);
  const [brushThickness, setBrushThickness] = useState<number>(4);
  const [selectedShape, setSelectedShape] = useState<'rectangle' | 'circle' | 'triangle' | 'star' | 'line'>('rectangle');

  // Overlay Elements
  const [elements, setElements] = useState<OverlayElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  
  // Dragging & Resizing States
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState<{ x: number; y: number; width: number; height: number; fontSize: number }>({ x: 0, y: 0, width: 0, height: 0, fontSize: 0 });

  // Freehand Canvas State
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Loading & Modal States
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const pdfContainerRef = useRef<HTMLDivElement>(null);
  

  // Selected element helper
  const selectedElement = elements.find((el) => el.id === selectedElementId);

  // Load PDF.js engine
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
      script.onerror = () => reject(new Error('Failed to load PDF engine.'));
      document.body.appendChild(script);
    });
  };

  // Load PDF-Lib engine for exporting
  const loadPdfLib = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).PDFLib) return resolve((window as any).PDFLib);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      script.onload = () => resolve((window as any).PDFLib);
      script.onerror = () => reject(new Error('Failed to load PDF-Lib engine.'));
      document.body.appendChild(script);
    });
  };

  // Handle PDF Upload with Limit Enforcement & Auto-Reset Logic
  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    if (file.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

    // ------------------- LIMIT CHECK LOGIC START -------------------
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      // 1. Without Login (Guest) User Logic & Auto-Reset
      const today = new Date().toISOString().split('T')[0];
      const storedDate = localStorage.getItem('ilovefiles_guest_pdf_date');
      let usage = parseInt(localStorage.getItem('ilovefiles_guest_pdf_usage') || '0', 10);

      // Auto-Reset on new date
      if (storedDate !== today) {
        usage = 0;
        localStorage.setItem('ilovefiles_guest_pdf_date', today);
        localStorage.setItem('ilovefiles_guest_pdf_usage', '0');
      }

      if (usage >= GUEST_LIMIT) {
        setLimitMessage(`You have reached the guest limit of ${GUEST_LIMIT} PDFs per day. Please log in or sign up for a free account to continue!`);
        setShowUpgradeModal(true);
        if (e.target) e.target.value = '';
        return;
      }

      // Increment guest usage count
      localStorage.setItem('ilovefiles_guest_pdf_usage', (usage + 1).toString());
    } else {
      // 2. Login User Limit & Auto-Reset Check via API
      try {
        const res = await fetch('/api/check-limit');
        const data = await res.json();

        if (!data.allowed) {
          setLimitMessage(data.message || 'Daily usage limit reached for Logged in Users.');
          setShowUpgradeModal(true);
          if (e.target) e.target.value = '';
          return;
        }
      } catch (err) {
        console.error('Error checking user usage limit:', err);
      }
    }
    // ------------------- LIMIT CHECK LOGIC END -------------------

    setPdfFile(file);
    setIsProcessing(true);
    setLoadingText('Rendering PDF pages...');
    setElements([]);

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

      const renderedPages: string[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (ctx) {
          await page.render({ canvasContext: ctx, viewport }).promise;
          renderedPages.push(canvas.toDataURL('image/png'));
        }
      }

      setPdfPages(renderedPages);
      setCurrentPage(1);
    } catch (err) {
      console.error('Error rendering PDF:', err);
      alert('Failed to load PDF preview.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

      const renderedPages: string[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (ctx) {
          await page.render({ canvasContext: ctx, viewport }).promise;
          renderedPages.push(canvas.toDataURL('image/png'));
        }
      }

      setPdfPages(renderedPages);
      setCurrentPage(1);
    } catch (err) {
      console.error('Error rendering PDF:', err);
      alert('Failed to load PDF preview.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Change Color of Selected Element or Global Default
  const handleColorChange = (color: string) => {
    setTextColor(color);
    if (selectedElementId) {
      setElements((prev) =>
        prev.map((el) => (el.id === selectedElementId ? { ...el, color } : el))
      );
    }
  };

  // Add Overlay Elements
  const addTextElement = () => {
    const newElement: OverlayElement = {
      id: Math.random().toString(36).substring(2, 9),
      type: 'text',
      x: 100,
      y: 100,
      text: 'Double click to edit text',
      fontSize: fontSize,
      color: textColor,
      pageNumber: currentPage,
    };
    setElements((prev) => [...prev, newElement]);
    setSelectedElementId(newElement.id);
  };

  const addShapeElement = () => {
    const newElement: OverlayElement = {
      id: Math.random().toString(36).substring(2, 9),
      type: 'shape',
      x: 120,
      y: 120,
      shapeType: selectedShape,
      width: selectedShape === 'line' ? 140 : 100,
      height: selectedShape === 'line' ? 6 : 80,
      color: textColor,
      pageNumber: currentPage,
    };
    setElements((prev) => [...prev, newElement]);
    setSelectedElementId(newElement.id);
  };

  const addEmojiElement = (emojiChar: string) => {
    const newElement: OverlayElement = {
      id: Math.random().toString(36).substring(2, 9),
      type: 'emoji',
      x: 150,
      y: 150,
      emoji: emojiChar,
      fontSize: 36,
      pageNumber: currentPage,
    };
    setElements((prev) => [...prev, newElement]);
    setSelectedElementId(newElement.id);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const imageUrl = event.target?.result as string;
      const newElement: OverlayElement = {
        id: Math.random().toString(36).substring(2, 9),
        type: 'image',
        x: 140,
        y: 140,
        imageUrl,
        width: 150,
        height: 120,
        pageNumber: currentPage,
      };
      setElements((prev) => [...prev, newElement]);
      setSelectedElementId(newElement.id);
    };
    reader.readAsDataURL(file);
  };

  // Dragging Handlers
  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedElementId(id);
    setIsDragging(true);
    const target = elements.find((el) => el.id === id);
    if (target) {
      setDragOffset({
        x: e.clientX - target.x,
        y: e.clientY - target.y,
      });
    }
  };

  // Resizing Handlers
  const handleResizeStart = (e: React.MouseEvent, el: OverlayElement) => {
    e.stopPropagation();
    setIsResizing(true);
    setSelectedElementId(el.id);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: el.width || 100,
      height: el.height || 100,
      fontSize: el.fontSize || 20,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isResizing && selectedElementId) {
      const dx = e.clientX - resizeStart.x;
      const dy = e.clientY - resizeStart.y;

      setElements((prev) =>
        prev.map((el) => {
          if (el.id === selectedElementId) {
            if (el.type === 'image' || el.type === 'shape') {
              return {
                ...el,
                width: Math.max(20, resizeStart.width + dx),
                height: Math.max(10, resizeStart.height + dy),
              };
            }
            if (el.type === 'emoji' || el.type === 'text') {
              const scale = 1 + dx / 150;
              return {
                ...el,
                fontSize: Math.max(12, Math.round(resizeStart.fontSize * scale)),
              };
            }
          }
          return el;
        })
      );
      return;
    }

    if (isDragging && selectedElementId) {
      setElements((prev) =>
        prev.map((el) =>
          el.id === selectedElementId
            ? { ...el, x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y }
            : el
        )
      );
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
  };

  // Drawing Handlers + Auto Uncheck Brush Tool
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeTool !== 'draw') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = textColor;
    ctx.lineWidth = brushThickness;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || activeTool !== 'draw') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      setActiveTool('select'); // Auto-uncheck brush tool after drawing stroke
    }
  };

  const deleteSelectedElement = () => {
    if (!selectedElementId) return;
    setElements((prev) => prev.filter((el) => el.id !== selectedElementId));
    setSelectedElementId(null);
  };

  // Export PDF with Lib
  const handleDownload = async () => {
    if (!pdfFile) return;
    setIsProcessing(true);
    setLoadingText('Generating edited PDF...');

    try {
      const { PDFDocument } = await loadPdfLib();
      const existingPdfBytes = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();

      for (const el of elements) {
        if (el.pageNumber <= pages.length) {
          const targetPage = pages[el.pageNumber - 1];
          const { height } = targetPage.getSize();

          if (el.type === 'text' && el.text) {
            targetPage.drawText(el.text, {
              x: el.x,
              y: height - el.y - (el.fontSize || 18),
              size: el.fontSize || 18,
            });
          }
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Edited_${pdfFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error('Download error:', err);
      alert('Failed to export edited PDF.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  const emojiList = ['⭐', '🔥', '✅', '❌', '❤️', '👍', '📌', '🎯'];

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
              <span>Edit PDF Online Free</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Add text, change colors, insert images, draw annotations, resize shapes & emojis easily.
            </p>
          </div>
        </div>

        {pdfFile && (
          <button 
            onClick={() => { setPdfFile(null); setPdfPages([]); setElements([]); }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Document</span>
          </button>
        )}
      </div>

      {/* DROPZONE / UPLOAD */}
      {!pdfFile ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-indigo-500/30 hover:border-indigo-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-indigo-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handlePdfUpload} 
            accept="application/pdf" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400 group-hover:scale-110 transition-transform">
            <Type className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select PDF File to Edit</h3>
            <p className="text-xs text-gray-400">Edit PDF text online, add images, draw annotations, and add shapes effortlessly</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>100% Free Client-Side Browser Editor</span>
          </div>
        </div>
      ) : (
        /* PDF EDITOR INTERFACE */
        <div className="space-y-6">
          
          {/* TOOLBAR CONTROLS */}
          <div className="glass-card p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 border border-white/10">
            
            {/* Action Tools */}
            <div className="flex items-center flex-wrap gap-2">
              <button
                onClick={addTextElement}
                className="px-3 py-2 rounded-xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-200 text-xs font-semibold hover:bg-indigo-600/50 flex items-center gap-1.5 transition-all"
              >
                <Type className="w-4 h-4 text-indigo-400" />
                <span>Add Text</span>
              </button>

              <button
                onClick={() => imageInputRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-purple-600/30 border border-purple-500/40 text-purple-200 text-xs font-semibold hover:bg-purple-600/50 flex items-center gap-1.5 transition-all"
              >
                <ImageIcon className="w-4 h-4 text-purple-400" />
                <span>Add Image</span>
              </button>
              <input 
                type="file" 
                ref={imageInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />

              {/* Brush & Brush Thickness */}
              <div className="flex items-center gap-1.5 bg-white/5 p-1.5 rounded-xl border border-white/10">
                <button
                  onClick={() => setActiveTool(activeTool === 'draw' ? 'select' : 'draw')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    activeTool === 'draw'
                      ? 'bg-yellow-500/30 border border-yellow-500 text-yellow-300'
                      : 'text-gray-300 hover:bg-white/10'
                  }`}
                >
                  <Pencil className="w-4 h-4 text-yellow-400" />
                  <span>Brush</span>
                </button>
                <div className="flex items-center gap-1 text-xs text-gray-400 px-1">
                  <span>Size:</span>
                  <input 
                    type="range" 
                    min="1" 
                    max="20" 
                    value={brushThickness}
                    onChange={(e) => setBrushThickness(Number(e.target.value))}
                    className="w-16 accent-indigo-500 cursor-pointer"
                    title={`Brush Thickness: ${brushThickness}px`}
                  />
                  <span className="text-white font-mono w-4">{brushThickness}</span>
                </div>
              </div>

              {/* Multiple Shapes Selector */}
              <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                <select
                  value={selectedShape}
                  onChange={(e) => setSelectedShape(e.target.value as any)}
                  className="bg-transparent text-xs text-gray-200 border-none outline-none cursor-pointer px-1 py-1 font-semibold"
                >
                  <option value="rectangle" className="bg-gray-900 text-white">Square/Rect</option>
                  <option value="circle" className="bg-gray-900 text-white">Circle</option>
                  <option value="triangle" className="bg-gray-900 text-white">Triangle</option>
                  <option value="star" className="bg-gray-900 text-white">Star</option>
                  <option value="line" className="bg-gray-900 text-white">Line</option>
                </select>
                <button
                  onClick={addShapeElement}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600/40 border border-emerald-500/50 text-emerald-200 text-xs font-semibold hover:bg-emerald-600/60 flex items-center gap-1 transition-all"
                >
                  <Square className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Add Shape</span>
                </button>
              </div>

              {/* Emojis */}
              <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                {emojiList.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => addEmojiElement(emoji)}
                    className="p-1 hover:bg-white/10 rounded text-sm transition-all"
                    title={`Add ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Customization Options & Dynamic Color Selection */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white/5 px-2.5 py-1 rounded-xl border border-white/10">
                <span className="text-xs text-gray-300 font-medium">Color:</span>
                <input 
                  type="color" 
                  value={selectedElement?.color || textColor} 
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                  title="Change color of selected text or shape"
                />
              </div>

              {/* Selected Element Size Control */}
              {selectedElement && (selectedElement.type === 'text' || selectedElement.type === 'emoji') && (
                <div className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-xl border border-white/10">
                  <span className="text-xs text-gray-300">Size:</span>
                  <input 
                    type="number" 
                    min="10" 
                    max="120" 
                    value={selectedElement.fontSize || 20}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setElements((prev) =>
                        prev.map((el) => (el.id === selectedElementId ? { ...el, fontSize: val } : el))
                      );
                    }}
                    className="w-12 bg-white/10 text-white text-xs px-1 py-0.5 rounded outline-none border border-white/20 font-mono"
                  />
                </div>
              )}

              {selectedElementId && (
                <button
                  onClick={deleteSelectedElement}
                  className="p-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/40 border border-red-500/30 transition-all"
                  title="Delete Selected Element"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={handleDownload}
                disabled={isProcessing}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
            </div>

          </div>

          {/* EDIT CANVAS WORKSPACE */}
          <div 
            ref={pdfContainerRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className="relative glass-card p-6 rounded-2xl border border-white/10 overflow-auto flex flex-col items-center min-h-[600px] select-none"
          >
            {isProcessing && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center space-y-3">
                <RefreshCw className="w-8 h-8 animate-spin text-indigo-400" />
                <p className="text-sm text-gray-200">{loadingText}</p>
              </div>
            )}

            {pdfPages.length > 0 && (
              <div className="relative border border-white/10 shadow-2xl rounded-lg bg-white overflow-hidden">
                {/* Rendered PDF Page Image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={pdfPages[currentPage - 1]} 
                  alt={`Page ${currentPage}`}
                  className="max-w-full h-auto pointer-events-none"
                />

                {/* Freehand Drawing Canvas Overlay */}
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={1100}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  className={`absolute inset-0 w-full h-full ${
                    activeTool === 'draw' ? 'cursor-crosshair pointer-events-auto' : 'pointer-events-none'
                  }`}
                />

                {/* Draggable & Resizable Overlay Elements */}
                {elements
                  .filter((el) => el.pageNumber === currentPage)
                  .map((el) => (
                    <div
                      key={el.id}
                      onMouseDown={(e) => handleMouseDown(e, el.id)}
                      style={{
                        position: 'absolute',
                        left: `${el.x}px`,
                        top: `${el.y}px`,
                        cursor: 'move',
                      }}
                      className={`p-1 rounded group relative border ${
                        selectedElementId === el.id
                          ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500'
                          : 'border-transparent hover:border-white/40'
                      }`}
                    >
                      {/* TEXT ELEMENT */}
                      {el.type === 'text' && (
                        <input
                          type="text"
                          value={el.text}
                          onChange={(e) => {
                            const val = e.target.value;
                            setElements((prev) =>
                              prev.map((item) => (item.id === el.id ? { ...item, text: val } : item))
                            );
                          }}
                          style={{
                            color: el.color || '#4f46e5',
                            fontSize: `${el.fontSize || 20}px`,
                            background: 'transparent',
                            outline: 'none',
                          }}
                          className="font-bold border-none min-w-[50px]"
                        />
                      )}

                      {/* MULTIPLE SHAPES */}
                      {el.type === 'shape' && (
                        <div>
                          {el.shapeType === 'rectangle' && (
                            <div
                              style={{
                                width: `${el.width}px`,
                                height: `${el.height}px`,
                                backgroundColor: el.color || '#4f46e5',
                                opacity: 0.8,
                                borderRadius: '6px',
                              }}
                            />
                          )}

                          {el.shapeType === 'circle' && (
                            <div
                              style={{
                                width: `${el.width}px`,
                                height: `${el.height}px`,
                                backgroundColor: el.color || '#4f46e5',
                                borderRadius: '50%',
                                opacity: 0.8,
                              }}
                            />
                          )}

                          {el.shapeType === 'triangle' && (
                            <div
                              style={{
                                width: 0,
                                height: 0,
                                borderLeft: `${(el.width || 80) / 2}px solid transparent`,
                                borderRight: `${(el.width || 80) / 2}px solid transparent`,
                                borderBottom: `${el.height || 80}px solid ${el.color || '#4f46e5'}`,
                                opacity: 0.8,
                              }}
                            />
                          )}

                          {el.shapeType === 'star' && (
                            <svg 
                              width={el.width || 60} 
                              height={el.height || 60} 
                              viewBox="0 0 24 24" 
                              fill={el.color || '#4f46e5'}
                            >
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                          )}

                          {el.shapeType === 'line' && (
                            <div
                              style={{
                                width: `${el.width}px`,
                                height: `${el.height || 4}px`,
                                backgroundColor: el.color || '#4f46e5',
                              }}
                            />
                          )}
                        </div>
                      )}

                      {/* EMOJI ELEMENT */}
                      {el.type === 'emoji' && (
                        <span style={{ fontSize: `${el.fontSize || 36}px`, lineHeight: 1 }}>
                          {el.emoji}
                        </span>
                      )}

                      {/* IMAGE ELEMENT */}
                      {el.type === 'image' && el.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={el.imageUrl} 
                          alt="Uploaded annotation"
                          style={{ width: `${el.width}px`, height: `${el.height}px` }}
                          className="object-contain pointer-events-none"
                        />
                      )}

                      {/* RESIZE HANDLE (Bottom Right Corner) */}
                      {selectedElementId === el.id && (
                        <div
                          onMouseDown={(e) => handleResizeStart(e, el)}
                          className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-indigo-500 rounded-full border-2 border-white cursor-se-resize shadow-md"
                          title="Click & Drag to Resize"
                        />
                      )}
                    </div>
                  ))}
              </div>
            )}

            {/* PAGE NAVIGATION */}
            {pdfPages.length > 1 && (
              <div className="flex items-center gap-4 mt-4 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded bg-white/10 text-xs font-bold text-white disabled:opacity-30"
                >
                  Prev
                </button>
                <span className="text-xs text-gray-300">
                  Page {currentPage} of {pdfPages.length}
                </span>
                <button
                  disabled={currentPage === pdfPages.length}
                  onClick={() => setCurrentPage((p) => Math.min(pdfPages.length, p + 1))}
                  className="px-3 py-1 rounded bg-white/10 text-xs font-bold text-white disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            )}

          </div>

        </div>
      )}

      {/* Upgrade Modal */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

      {/* ------------------------------------------------------------- */}
      {/* GAP & SEO CONTENT SECTION BELOW THE TOOL (mt-50 / mt-[200px]) */}
      {/* ------------------------------------------------------------- */}
      <div className="mt-50 mt-[200px] pt-16 border-t border-white/10 space-y-12">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Fast, Secure & Free <span className="text-indigo-400">Edit PDF Online</span> Tool
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Searching for how to <strong>edit pdf file</strong> without installing complex software? Our <strong>editor pdf online free</strong> allows you to perform <strong>editing pdf</strong> right inside your web browser. Seamlessly <strong>edit pdf text online</strong>, adjust positioning, insert custom images, add annotations, draw signatures, and overlay geometric shapes or emojis onto any <strong>edit pdf file</strong> completely free.
          </p>
        </div>

        {/* HOW TO EDIT PDF SECTION */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            How to Edit PDF File for Free Online
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-white">Upload Your PDF Document</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click upload or drag & drop your document into our <strong>editor pdf online</strong>. Supports all standard PDF files instantly.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-white">Add Text, Images & Shapes</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Use top controls to <strong>edit pdf text</strong>, insert photos, adjust element drag & set position, draw annotations, or add emojis.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-white">Download Edited PDF Free</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click Download PDF to export your updated document with no watermark, registration fees, or hidden paywalls.
              </p>
            </div>
          </div>
        </div>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions (FAQs)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Is this editor pdf online free forever?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes! Our <strong>edit pdf online free</strong> service lets you perform <strong>editing pdf</strong>, adding text, drawing, and placing shapes without hidden fees or subscription requirements.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Can I edit pdf text online without changing fonts?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes! Our <strong>edit pdf text</strong> toolbar allows you to choose text color, size, and positions so your new text overlays blend naturally with existing PDF contents.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
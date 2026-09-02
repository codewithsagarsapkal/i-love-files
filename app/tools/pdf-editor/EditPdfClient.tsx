'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, Sparkles, Download, Trash2, Type, 
  Pencil, Square, Circle as CircleIcon, Image as ImageIcon, 
  HelpCircle, Zap, RefreshCw, Triangle, Star, Minus,
  Shield, Clock, Layers, ChevronDown, Wrench
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS FOR EDIT PDF TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Live production me true karein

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
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Freehand Canvas State
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Loading States
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');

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

  // Handle PDF Upload
  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    if (file.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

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

  const handleMouseMove = (e: React.MouseEvent) => {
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
  };

  // Drawing Handlers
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
      setActiveTool('select');
    }
  };

  const deleteSelectedElement = () => {
    if (!selectedElementId) return;
    setElements((prev) => prev.filter((el) => el.id !== selectedElementId));
    setSelectedElementId(null);
  };

  // Export PDF with PDF-Lib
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

  const faqs = [
    {
      q: "Is this PDF Editor completely free to use?",
      a: "Yes, 100% free with unlimited usage. You can edit text, insert images, draw annotations, and export documents without watermarks or accounts."
    },
    {
      q: "Are my uploaded PDF documents safe and private?",
      a: "Your privacy is fully protected. All page rendering, text overlays, and PDF exporting occur locally inside your browser memory. Your files are never uploaded to any cloud server."
    },
    {
      q: "Can I edit existing text in a scanned PDF document?",
      a: "You can overlay new text, write annotations, covers, shapes, or images over any PDF page directly."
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
              <span>Edit PDF Online Free</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Add text, images, shapes, draw annotations, and edit PDFs easily on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {pdfFile && (
          <button 
            onClick={() => { setPdfFile(null); setPdfPages([]); setElements([]); }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Document</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE OR EDITOR WORKSPACE */}
      {!pdfFile ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handlePdfUpload} 
            accept="application/pdf" 
            className="hidden" 
          />
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <Type className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select PDF File to Edit</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Edit PDF text online, insert images, draw annotations, and add shapes effortlessly</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Private client-side browser editor — No file uploads</span>
          </div>
        </div>
      ) : (
        /* PDF EDITOR INTERFACE */
        <div className="space-y-6">
          
          {/* TOOLBAR CONTROLS */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-4 rounded-2xl shadow-sm flex flex-wrap items-center justify-between gap-4">
            
            {/* Action Tools */}
            <div className="flex items-center flex-wrap gap-2">
              <button
                onClick={addTextElement}
                className="px-3 py-2 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-semibold hover:bg-violet-500/20 flex items-center gap-1.5 transition-all"
              >
                <Type className="w-4 h-4 text-violet-500" />
                <span>Add Text</span>
              </button>

              <button
                onClick={() => imageInputRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-600 dark:text-pink-300 text-xs font-semibold hover:bg-pink-500/20 flex items-center gap-1.5 transition-all"
              >
                <ImageIcon className="w-4 h-4 text-pink-500" />
                <span>Add Image</span>
              </button>
              <input 
                type="file" 
                ref={imageInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />

              {/* Brush & Thickness */}
              <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-white/5 p-1.5 rounded-xl border border-gray-200 dark:border-white/10">
                <button
                  onClick={() => setActiveTool(activeTool === 'draw' ? 'select' : 'draw')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    activeTool === 'draw'
                      ? 'bg-amber-500/20 border border-amber-500/40 text-amber-600 dark:text-amber-300'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'
                  }`}
                >
                  <Pencil className="w-4 h-4 text-amber-500" />
                  <span>Brush</span>
                </button>
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 px-1">
                  <span>Size:</span>
                  <input 
                    type="range" 
                    min="1" 
                    max="20" 
                    value={brushThickness}
                    onChange={(e) => setBrushThickness(Number(e.target.value))}
                    className="w-16 accent-violet-600 cursor-pointer"
                    title={`Brush Thickness: ${brushThickness}px`}
                  />
                  <span className="font-mono text-gray-900 dark:text-white font-semibold w-4">{brushThickness}</span>
                </div>
              </div>

              {/* Shapes Selector */}
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-white/5 p-1 rounded-xl border border-gray-200 dark:border-white/10">
                <select
                  value={selectedShape}
                  onChange={(e) => setSelectedShape(e.target.value as any)}
                  className="bg-transparent text-xs text-gray-700 dark:text-gray-200 border-none outline-none cursor-pointer px-1 py-1 font-semibold"
                >
                  <option value="rectangle" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Square/Rect</option>
                  <option value="circle" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Circle</option>
                  <option value="triangle" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Triangle</option>
                  <option value="star" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Star</option>
                  <option value="line" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Line</option>
                </select>
                <button
                  onClick={addShapeElement}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 flex items-center gap-1 transition-all"
                >
                  <Square className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Add Shape</span>
                </button>
              </div>

              {/* Emojis */}
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-white/5 p-1 rounded-xl border border-gray-200 dark:border-white/10">
                {emojiList.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => addEmojiElement(emoji)}
                    className="p-1 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-sm transition-all"
                    title={`Add ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Customization Options */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-white/5 px-2.5 py-1 rounded-xl border border-gray-200 dark:border-white/10">
                <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">Color:</span>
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
                <div className="flex items-center gap-1 bg-gray-100 dark:bg-white/5 px-2 py-1 rounded-xl border border-gray-200 dark:border-white/10">
                  <span className="text-xs text-gray-600 dark:text-gray-300">Size:</span>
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
                    className="w-12 bg-white dark:bg-white/10 text-gray-900 dark:text-white text-xs px-1 py-0.5 rounded outline-none border border-gray-300 dark:border-white/20 font-mono"
                  />
                </div>
              )}

              {selectedElementId && (
                <button
                  onClick={deleteSelectedElement}
                  className="p-2 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all"
                  title="Delete Selected Element"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={handleDownload}
                disabled={isProcessing}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-violet-600/20"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
            </div>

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

          {/* EDIT CANVAS WORKSPACE */}
          <div 
            ref={pdfContainerRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className="relative bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm overflow-auto flex flex-col items-center min-h-[600px] select-none"
          >
            {isProcessing && (
              <div className="absolute inset-0 bg-white/80 dark:bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center space-y-3">
                <RefreshCw className="w-8 h-8 animate-spin text-violet-600 dark:text-violet-400" />
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{loadingText}</p>
              </div>
            )}

            {pdfPages.length > 0 && (
              <div className="relative border border-gray-300 dark:border-white/10 shadow-2xl rounded-lg bg-white overflow-hidden">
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
                          ? 'border-violet-500 bg-violet-500/10 ring-1 ring-violet-500'
                          : 'border-transparent hover:border-gray-400 dark:hover:border-white/40'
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
                          alt="Overlay" 
                          style={{ width: `${el.width}px`, height: `${el.height}px` }} 
                          className="object-contain pointer-events-none"
                        />
                      )}
                    </div>
                  ))}
              </div>
            )}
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
            Free Online <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">PDF Editor Tool</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Edit PDF documents effortlessly in your web browser. Add custom text, draw annotations, embed images, and overlay shapes without downloading extra desktop software or subscribing to paid services.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Processed entirely client-side inside your browser RAM. Your files never touch external servers.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Lightning Fast</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Instant PDF rendering and smooth canvas tools powered by optimized Web APIs.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Full Feature Suite</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Add text, brush signatures, images, emojis, and customized vector shapes to any page.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Unlimited Usage</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No page restrictions, limits on file counts, watermarks, or account registration needed.
            </p>
          </div>
        </div>

        {/* Accordion FAQ Section */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Got Questions?</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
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
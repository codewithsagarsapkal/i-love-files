'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { 
  QrCode, Download, Trash2, ArrowLeft, Sparkles, 
  Zap, CheckCircle, Shield, Clock, Layers, HelpCircle, ChevronDown, 
  Link as LinkIcon, Type, Mail, Phone, Wifi, Copy, Check, Sliders
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS FOR THIS TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Set to true when live in production

type QRType = 'url' | 'text' | 'email' | 'phone' | 'wifi';

export default function QRCodeGeneratorClient() {
  // Tool States
  const [qrType, setQrType] = useState<QRType>('url');
  const [textInput, setTextInput] = useState('https://ilovefiles.in');
  const [emailInput, setEmailInput] = useState({ to: '', subject: '', body: '' });
  const [phoneInput, setPhoneInput] = useState('');
  const [wifiInput, setWifiInput] = useState({ ssid: '', password: '', encryption: 'WPA' });
  
  // Customization States
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [size, setSize] = useState<number>(300);
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // FAQ Content
  const faqs = [
    {
      q: "Are the generated QR codes free and permanent?",
      a: "Yes! All QR codes generated on ilovefiles are 100% free, static, and will never expire. You can use them for personal or commercial projects indefinitely."
    },
    {
      q: "Are my input details safe and private?",
      a: "Absolutely. All QR code generation is performed locally inside your browser client memory. No Wi-Fi passwords, text, or links are ever sent to external cloud servers."
    },
    {
      q: "Can I customize the colors and size of my QR code?",
      a: "Yes, you can easily select custom foreground and background colors as well as adjust the output resolution/size before downloading."
    },
    {
      q: "What format can I download the QR code in?",
      a: "You can download your custom QR code as a high-resolution PNG image directly ready for printing or digital sharing."
    }
  ];

  // Get raw string content based on active tab type
  const getQRContent = useCallback((): string => {
    switch (qrType) {
      case 'url':
      case 'text':
        return textInput.trim();
      case 'email':
        if (!emailInput.to) return '';
        return `mailto:${emailInput.to}?subject=${encodeURIComponent(emailInput.subject)}&body=${encodeURIComponent(emailInput.body)}`;
      case 'phone':
        if (!phoneInput) return '';
        return `tel:${phoneInput}`;
      case 'wifi':
        if (!wifiInput.ssid) return '';
        return `WIFI:S:${wifiInput.ssid};T:${wifiInput.encryption};P:${wifiInput.password};;`;
      default:
        return textInput;
    }
  }, [qrType, textInput, emailInput, phoneInput, wifiInput]);

  // Generate QR Code using Client-Side QRCode Engine
  useEffect(() => {
    const rawContent = getQRContent();
    
    if (!rawContent) {
      setQrDataUrl('');
      return;
    }

    QRCode.toDataURL(rawContent, {
      width: size,
      margin: 2,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    })
      .then((url) => {
        setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR Generation Error:', err);
        setQrDataUrl('');
      });
  }, [getQRContent, fgColor, bgColor, size]);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `qrcode-ilovefiles-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = () => {
    const content = getQRContent();
    if (!content) return;
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setTextInput('');
    setEmailInput({ to: '', subject: '', body: '' });
    setPhoneInput('');
    setWifiInput({ ssid: '', password: '', encryption: 'WPA' });
    setFgColor('#000000');
    setBgColor('#ffffff');
  };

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
              <span>Free QR Code Generator</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Create custom, permanent, and high-resolution QR codes instantly on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        <button 
          onClick={clearAll}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
        >
          <Trash2 className="w-4 h-4" />
          <span>Reset Form</span>
        </button>
      </div>

      {/* MAIN GENERATOR MODULE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* LEFT COLUMN: CONTROLS & INPUTS (7 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* TYPE SELECTOR TABS */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-4 rounded-2xl shadow-sm space-y-4">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-violet-500" />
              <span>1. Choose QR Content Type</span>
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {[
                { id: 'url', label: 'URL', icon: LinkIcon },
                { id: 'text', label: 'Text', icon: Type },
                { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
                { id: 'email', label: 'Email', icon: Mail },
                { id: 'phone', label: 'Phone', icon: Phone },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = qrType === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setQrType(item.id as QRType);
                      if (item.id === 'url' && !textInput) setTextInput('https://ilovefiles.com');
                    }}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all ${
                      isActive 
                        ? 'bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-600/20' 
                        : 'bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:border-violet-500/40'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DYNAMIC FORM INPUTS */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-4">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              2. Enter Details
            </label>

            {/* URL / Plain Text Input */}
            {(qrType === 'url' || qrType === 'text') && (
              <div className="space-y-2">
                <input
                  type={qrType === 'url' ? 'url' : 'text'}
                  placeholder={qrType === 'url' ? 'https://example.com' : 'Enter plain text here...'}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:border-violet-500 outline-none text-sm font-medium transition-all"
                />
              </div>
            )}

            {/* Phone Input */}
            {qrType === 'phone' && (
              <div className="space-y-2">
                <input
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:border-violet-500 outline-none text-sm font-medium transition-all"
                />
              </div>
            )}

            {/* Email Inputs */}
            {qrType === 'email' && (
              <div className="space-y-3">
                <input
                  type="email"
                  placeholder="Recipient email address"
                  value={emailInput.to}
                  onChange={(e) => setEmailInput({ ...emailInput, to: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:border-violet-500 outline-none text-sm font-medium transition-all"
                />
                <input
                  type="text"
                  placeholder="Subject"
                  value={emailInput.subject}
                  onChange={(e) => setEmailInput({ ...emailInput, subject: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:border-violet-500 outline-none text-sm font-medium transition-all"
                />
                <textarea
                  rows={3}
                  placeholder="Email Body Content..."
                  value={emailInput.body}
                  onChange={(e) => setEmailInput({ ...emailInput, body: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:border-violet-500 outline-none text-sm font-medium transition-all resize-none"
                />
              </div>
            )}

            {/* Wi-Fi Inputs */}
            {qrType === 'wifi' && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Network SSID (Network Name)"
                  value={wifiInput.ssid}
                  onChange={(e) => setWifiInput({ ...wifiInput, ssid: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:border-violet-500 outline-none text-sm font-medium transition-all"
                />
                <input
                  type="password"
                  placeholder="Wi-Fi Password"
                  value={wifiInput.password}
                  onChange={(e) => setWifiInput({ ...wifiInput, password: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:border-violet-500 outline-none text-sm font-medium transition-all"
                />
                <div className="flex gap-4 items-center pt-1">
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Encryption:</label>
                  {['WPA', 'WEP', 'nopass'].map((enc) => (
                    <button
                      key={enc}
                      type="button"
                      onClick={() => setWifiInput({ ...wifiInput, encryption: enc })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        wifiInput.encryption === enc 
                          ? 'bg-violet-600 text-white' 
                          : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      {enc === 'nopass' ? 'None' : enc}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* COLOR & DESIGN CUSTOMIZATION */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-4">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              3. Customize Colors & Quality
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Foreground Color */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Foreground Color</span>
                <div className="flex items-center gap-3 p-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                  />
                  <span className="text-xs font-mono font-bold uppercase">{fgColor}</span>
                </div>
              </div>

              {/* Background Color */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Background Color</span>
                <div className="flex items-center gap-3 p-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                  />
                  <span className="text-xs font-mono font-bold uppercase">{bgColor}</span>
                </div>
              </div>

              {/* Image Size / Resolution */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Resolution Size</span>
                <select
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-bold outline-none cursor-pointer"
                >
                  <option value={200}>200 x 200 px</option>
                  <option value={300}>300 x 300 px</option>
                  <option value={500}>500 x 500 px</option>
                  <option value={800}>800 x 800 px (HD)</option>
                </select>
              </div>

            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: LIVE PREVIEW & DOWNLOAD (5 COLS) */}
        <div className="lg:col-span-5 h-full">
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-5 rounded-2xl shadow-sm text-center flex flex-col items-center justify-between h-full min-h-[350px]">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Live Preview
            </span>

            {/* PREVIEW CONTAINER */}
            <div className="p-4 rounded-2xl bg-white border border-gray-200 dark:border-white/10 shadow-inner flex items-center justify-center my-auto min-h-[200px] w-full">
              {qrDataUrl ? (
                <img 
                  src={qrDataUrl} 
                  alt="Generated QR Code" 
                  className="w-44 h-44 sm:w-48 sm:h-48 object-contain rounded-lg transition-transform duration-200 hover:scale-105" 
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-400 py-6">
                  <QrCode className="w-10 h-10 animate-pulse" />
                  <span className="text-xs font-medium">Enter details to preview QR code</span>
                </div>
              )}
            </div>

            {/* ACTION BUTTONS */}
            <div className="w-full space-y-2.5">
              <button
                onClick={handleDownload}
                disabled={!qrDataUrl}
                className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-bold text-sm shadow-lg shadow-violet-600/20 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG Image</span>
              </button>

              <button
                onClick={handleCopyLink}
                disabled={!getQRContent()}
                className="w-full py-2 px-4 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 text-xs font-bold hover:bg-gray-200 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Raw Text Copied!' : 'Copy Raw Text'}</span>
              </button>

              <div className="inline-flex items-center justify-center gap-1.5 pt-1 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>High Quality Static Code — Never Expires</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* AD SLOT 1 */}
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

      {/* AD SLOT 2 */}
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
            Free Online <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">QR Code Generator</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Generate custom QR codes for website URLs, Wi-Fi passwords, contact numbers, email messages, or plain text instantly. High quality, private, and 100% free with no expiration limits.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Your Wi-Fi logins or personal information stay safe inside your browser session.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Instant Output</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Get real-time live preview updates as soon as you type or adjust design styles.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Multi-Format</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Supports website URLs, plain text, email messages, phone dials, and Wi-Fi access.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Permanent Codes</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Generated QR codes are static and permanent. They will work forever without scans limits.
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
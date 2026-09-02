'use client';

import React, { useEffect, useRef } from 'react';

interface AdBannerProps {
  slotId?: string;
  format?: 'auto' | 'vertical' | 'horizontal';
  style?: React.CSSProperties;
  className?: string;
}

export default function AdBanner({
  slotId = '1234567890',
  format = 'auto',
  style,
  className = '',
}: AdBannerProps) {
  const adRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    // Delay ensures DOM node is fully initialized in React tree
    const timer = setTimeout(() => {
      try {
        if (
          adRef.current &&
          !adRef.current.hasAttribute('data-adsbygoogle-status')
        ) {
          // @ts-ignore
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        }
      } catch (err) {
        console.error('AdSense Error:', err);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`overflow-hidden text-center min-h-[250px] bg-gray-100/50 dark:bg-white/[0.02] border border-dashed border-gray-300 dark:border-white/10 rounded-2xl flex items-center justify-center ${className}`}
    >
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={style || { display: 'block', width: '100%', height: '100%' }}
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" // Apni AdSense Publisher ID
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
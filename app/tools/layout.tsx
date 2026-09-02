import React from 'react';
import AdBanner from '@/components/AdBanner';

export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 🔴 Set to 'true' jab AdSense ka approval aa jaye
  const showAds = false;

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Dynamic Grid Layout based on Ad Status */}
      <div
        className={`grid grid-cols-1 ${
          showAds
            ? 'xl:grid-cols-[160px_1fr_160px] 2xl:grid-cols-[200px_1fr_200px]'
            : ''
        } gap-6 items-start`}
      >
        {/* LEFT SIDEBAR AD */}
        {showAds && (
          <aside className="hidden xl:block sticky top-24">
            <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
              Advertisement
            </div>
            <AdBanner
              key="left-sidebar-ad"
              slotId="LEFT_SLOT_ID_HERE"
              className="w-[160px] 2xl:w-[200px] h-[600px]"
              format="vertical"
            />
          </aside>
        )}

        {/* MAIN TOOL CONTENT */}
        <main className="w-full min-w-0 space-y-8">
          {children}

          {/* BOTTOM AD */}
          {showAds && (
            <div className="pt-6 border-t border-gray-200 dark:border-white/10">
              <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
                Advertisement
              </div>
              <AdBanner
                key="bottom-banner-ad"
                slotId="BOTTOM_SLOT_ID_HERE"
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}
        </main>

        {/* RIGHT SIDEBAR AD */}
        {showAds && (
          <aside className="hidden xl:block sticky top-24">
            <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
              Advertisement
            </div>
            <AdBanner
              key="right-sidebar-ad"
              slotId="RIGHT_SLOT_ID_HERE"
              className="w-[160px] 2xl:w-[200px] h-[600px]"
              format="vertical"
            />
          </aside>
        )}
      </div>
    </div>
  );
}
import { Metadata } from 'next';
import ExifCleanerClient from './ExifCleanerClient';

export const metadata: Metadata = {
  title: 'Remove EXIF Data & GPS Location from Photos Online | iLoveFiles',
  description:
    'Free online EXIF cleaner tool. Strip hidden camera metadata, GPS location coordinates, phone details, and timestamps from JPG, PNG, and WebP images instantly in your browser.',
  keywords: [
    'exif remover',
    'remove gps location from photo',
    'photo metadata cleaner',
    'strip photo metadata online',
    'privacy photo cleaner',
    'remove camera metadata',
    'image privacy cleaner',
    'clean photo exif data'
  ],
  alternates: {
    canonical: 'https://ilovefiles.com/exif-privacy-cleaner',
  },
  openGraph: {
    title: 'Remove EXIF Data & GPS Location from Photos Online | iLoveFiles',
    description:
      'Protect your privacy by stripping sensitive camera metadata and GPS location tags from images before sharing online.',
    url: 'https://ilovefiles.com/exif-privacy-cleaner',
    siteName: 'iLoveFiles',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Remove EXIF Data & GPS Location from Photos Online | iLoveFiles',
    description:
      'Clean hidden location and camera EXIF data from photos instantly without downloading any software.',
  },
};

export default function ExifCleanerPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is EXIF data and why should I remove it?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'EXIF (Exchangeable Image File Format) data contains hidden information embedded in your photos, including exact GPS coordinates, camera model, date, time, and camera settings. Removing this data protects your privacy when sharing photos publicly.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are my photos uploaded to any server during cleaning?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. All photo processing and EXIF metadata stripping occur 100% locally inside your web browser. Your images are never sent or stored on external servers.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does removing EXIF metadata lower image quality?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. The image pixel data is re-rendered onto a fresh HTML5 canvas container without altering visual sharpness, resolution, or clarity.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I clean multiple photos at once?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. You can select multiple JPG, PNG, or WebP images, inspect their metadata side-by-side, clean them in bulk, and download all safe photos in a single ZIP file.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      
      {/* Interactive Tool UI Component */}
      <ExifCleanerClient />

      {/* SEO Content Section */}
      <section className="max-w-6xl mt-40 pt-8 border-t border-white/10 space-y-12 text-gray-300 mx-auto px-4 sm:px-6 lg:px-8 py-12 text-gray-300 space-y-12">
        {/* Intro Section */}
        <div className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Protect Your Digital Privacy with Free Online EXIF Metadata Removal
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-gray-300">
            Every photo captured using a modern smartphone or digital camera automatically embeds sensitive background parameters known as <strong>EXIF (Exchangeable Image File Format)</strong> data. This hidden layer contains detailed metadata, including precise <strong>GPS location coordinates</strong>, camera serial numbers, lens specifications, exposure parameters, and exact capture timestamps.
          </p>
          <p className="text-sm sm:text-base leading-relaxed text-gray-300">
            Sharing uncleaned images on social media platforms, online forums, or messaging apps can inadvertently reveal your home address, daily routine, or personal details to cybercriminals and unwanted web crawlers. Our <strong>EXIF Privacy Cleaner</strong> provides browser-native, high-speed metadata removal to ensure your personal media remains 100% private.
          </p>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-2">
            <h3 className="text-lg font-bold text-white">100% Browser Local Security</h3>
            <p className="text-xs text-gray-400">
              Your files never leave your device. All EXIF inspection and metadata removal are processed client-side using JavaScript canvas rendering engines.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-2">
            <h3 className="text-lg font-bold text-white">Precise GPS & Device Inspection</h3>
            <p className="text-xs text-gray-400">
              Instantly review detected tags such as latitude, longitude, device make, model, and original timestamps before wiping them completely clean.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-2">
            <h3 className="text-lg font-bold text-white">Bulk Batch ZIP Download</h3>
            <p className="text-xs text-gray-400">
              Strip metadata from multiple JPEG, PNG, and WebP files simultaneously and package all sanitized photos into a single compressed ZIP file.
            </p>
          </div>
        </div>

        {/* Detailed Guide / How It Works */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-white">How to Remove GPS Location and Metadata from Photos</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm sm:text-base text-gray-300">
            <li><strong>Select or Drag & Drop:</strong> Choose JPEG, PNG, or WebP files from your phone, tablet, or desktop.</li>
            <li><strong>Inspect Existing EXIF Details:</strong> Click on <em>View Old vs New Metadata</em> to check for embedded GPS tags, device names, or date markers.</li>
            <li><strong>Clean Metadata:</strong> Press the <strong>Clean EXIF Data</strong> button to re-render clean pixel frames free of background data.</li>
            <li><strong>Download Secure Files:</strong> Save individual sanitized photos or download all files at once as a ZIP archive.</li>
          </ol>
        </div>

        {/* FAQ Visual Component */}
        <div className="space-y-6 pt-6 border-t border-white/10">
          <h3 className="text-2xl font-bold text-white">Frequently Asked Questions (FAQ)</h3>
          <div className="space-y-4">
            <div className="glass-card p-5 rounded-xl border border-white/10">
              <h4 className="text-base font-semibold text-white">What is EXIF data and why should I remove it?</h4>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                EXIF data is embedded metadata saved automatically by modern digital cameras and mobile phones. It can disclose exact geographic location coordinates, camera models, and creation dates, presenting privacy risks when posted publicly.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl border border-white/10">
              <h4 className="text-base font-semibold text-white">Are my photos uploaded to any server during cleaning?</h4>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                No. Processing happens entirely within your web browser using HTML5 Canvas operations. Your images remain strictly on your local device.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl border border-white/10">
              <h4 className="text-base font-semibold text-white">Does stripping EXIF reduce image quality?</h4>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                No. The pixel data is drawn directly onto a clean canvas buffer and exported at full visual quality without altering image resolution or clarity.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
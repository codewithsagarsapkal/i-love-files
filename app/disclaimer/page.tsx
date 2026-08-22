import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disclaimer - I Love Files',
  description: 'Read the official disclaimer regarding file processing, tool accuracy, and external link usage on I Love Files.',
};

export default function DisclaimerPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-gray-300 text-xs sm:text-sm leading-relaxed">
      <div className="border-b border-white/10 pb-6 space-y-2">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <AlertTriangle className="w-7 h-7 text-amber-400" /> Website Disclaimer
        </h1>
        <p className="text-xs text-gray-400">Last Updated: August 2026</p>
      </div>

      <div className="space-y-6 glass-card p-6 sm:p-8 rounded-2xl border border-white/10">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. General Information Purpose</h2>
          <p>
            The information and online web utilities provided on <strong>I Love Files</strong> (`ilovefiles.in`) are for general document and media handling purposes only. All tools are provided on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. No File Backup Guarantee</h2>
          <p>
            I Love Files is an online processing tool and not a cloud storage provider. Because files are permanently removed shortly after conversion, users are strictly advised to retain local backup copies of all original documents prior to uploading them to our platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. Limitation of Liability</h2>
          <p>
            Under no circumstances shall I Love Files, its owners, or developers be held liable for any loss of data, document corruption, business interruption, or indirect damages resulting from the use or inability to use our tools.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. External Links & Advertisements</h2>
          <p>
            Our website may contain third-party advertisements (such as Google AdSense) or links to external sites. We do not guarantee or endorse the accuracy, relevance, or security of content hosted on third-party websites.
          </p>
        </section>
      </div>
    </div>
  );
}
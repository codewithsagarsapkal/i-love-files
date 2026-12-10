import { Metadata } from 'next';
import PdfToWordConverterClient from './PdfToWordConverterClient';

export const metadata: Metadata = {
  title: 'Free PDF to Word Converter Online - Convert PDF to DOCX Instantly',
  description: 'Convert PDF files to editable Word documents (.docx) online for free. Fast, secure, and high-fidelity conversion powered by iLoveFiles.',
  keywords: ['pdf to word', 'convert pdf to docx', 'free pdf to word converter online', 'ilovefiles'],
  // Not ready yet: the backend currently returns a PDF instead of a real .docx.
  // Keep it out of Google until the PDF→Word engine (pdf2docx on the Docker server) is live.
  robots: { index: false, follow: false },
};

export default function PdfToWordPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* SEO Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            PDF to Word Converter
          </h1>
          <p className="mt-3 text-lg text-gray-600">
            Easily convert your PDF documents into editable Word (.docx) files with high accuracy and formatting.
          </p>
        </div>

        {/* Client Component for File Upload & Conversion */}
        <PdfToWordConverterClient />

        {/* SEO Content Section to help rank on Google */}
        <section className="mt-16 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">How to Convert PDF to Word Online?</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li>Upload your PDF file using the upload box above.</li>
            <li>Click on the &quot;Convert to Word (.docx)&quot; button.</li>
            <li>Wait a few seconds for the secure cloud conversion process to finish.</li>
            <li>Download your editable Word document instantly to your device.</li>
          </ol>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Why Choose Our Free PDF to Word Tool?</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Our platform ensures fast, secure, and accurate document conversions without altering your original layout unnecessarily. Whether you need to edit a contract, resume, or report, our online tool makes it seamless and completely free.
          </p>
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            <li>100% Free and secure file processing.</li>
            <li>No registration or software installation required.</li>
            <li>Optimized for fast performance and mobile responsiveness.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
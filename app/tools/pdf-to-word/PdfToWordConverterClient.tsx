'use client';

import React, { useState } from 'react';

export default function PdfToWordConverterClient() {
  const [file, setFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleConvert = async () => {
    if (!file) return;

    setIsConverting(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('https://ilovefiles-backend.onrender.com/convert', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Conversion failed on server');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name.replace(/\.[^/.]+$/, '') + '.docx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-md border border-gray-100 text-center">
      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="mb-6 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
      />

      {file && (
        <div className="mb-4 text-sm text-gray-600 font-medium">
          Selected File: {file.name}
        </div>
      )}

      <button
        onClick={handleConvert}
        disabled={!file || isConverting}
        className="w-full py-3 px-6 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition duration-200 shadow-sm"
      >
        {isConverting ? 'Converting PDF to Word...' : 'Convert to Word (.docx)'}
      </button>

      {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}
    </div>
  );
}
'use client';

import { useState } from 'react';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [multiUploading, setMultiUploading] = useState(false);
  const [multiMessage, setMultiMessage] = useState<{ type: 'success' | 'error'; text: string; results?: any[] } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setMessage(null);
    }
  };

  const handleMultiFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
      setMultiMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!file) {
      setMessage({ type: 'error', text: 'Please select a file' });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: `File "${data.filename}" uploaded and scanned successfully. Status: ${data.scan.status}`
        });
        setFile(null);
        // Reset file input
        const fileInput = document.getElementById('file-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        setMessage({
          type: 'error',
          text: data.error || 'Upload failed'
        });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'An error occurred during upload'
      });
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleMultiSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (files.length === 0) {
      setMultiMessage({ type: 'error', text: 'Please select at least one file' });
      return;
    }

    setMultiUploading(true);
    setMultiMessage(null);

    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('file', file);
      });

      const response = await fetch('/multiupload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMultiMessage({
          type: 'success',
          text: data.message,
          results: data.results
        });
        setFiles([]);
        // Reset file input
        const fileInput = document.getElementById('multi-file-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        setMultiMessage({
          type: 'error',
          text: data.error || 'Upload failed',
          results: data.results
        });
      }
    } catch (error) {
      setMultiMessage({
        type: 'error',
        text: 'An error occurred during upload'
      });
      console.error('Upload error:', error);
    } finally {
      setMultiUploading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-zinc-950">
      <main className="flex w-full max-w-4xl flex-col gap-8 px-6 py-16">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
            File Upload with Malware Scanning
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Upload files to scan for malware using attachmentAV
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Single File Upload */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                Single File Upload
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Upload one file at a time
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="file-input"
                  className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Select File
                </label>
                <input
                  id="file-input"
                  type="file"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="block w-full text-sm text-zinc-900 dark:text-zinc-100 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-zinc-900 file:text-zinc-50 dark:file:bg-zinc-50 dark:file:text-zinc-900 hover:file:bg-zinc-700 dark:hover:file:bg-zinc-200 file:cursor-pointer cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                />
                {file && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Selected: {file.name}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={!file || uploading}
                className="flex h-12 items-center justify-center rounded-lg bg-zinc-900 px-6 text-sm font-semibold text-zinc-50 transition-colors hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                {uploading ? 'Uploading...' : 'Upload File'}
              </button>
            </form>

            {message && (
              <div
                className={`rounded-lg p-4 text-sm ${
                  message.type === 'success'
                    ? 'bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                    : 'bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                }`}
              >
                {message.text}
              </div>
            )}
          </div>

          {/* Multi File Upload */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                Multi File Upload
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Upload multiple files (max 3 scanned in parallel)
              </p>
            </div>

            <form onSubmit={handleMultiSubmit} className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="multi-file-input"
                  className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Select Files
                </label>
                <input
                  id="multi-file-input"
                  type="file"
                  multiple
                  onChange={handleMultiFileChange}
                  disabled={multiUploading}
                  className="block w-full text-sm text-zinc-900 dark:text-zinc-100 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-zinc-900 file:text-zinc-50 dark:file:bg-zinc-50 dark:file:text-zinc-900 hover:file:bg-zinc-700 dark:hover:file:bg-zinc-200 file:cursor-pointer cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                />
                {files.length > 0 && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Selected: {files.length} file(s)
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={files.length === 0 || multiUploading}
                className="flex h-12 items-center justify-center rounded-lg bg-zinc-900 px-6 text-sm font-semibold text-zinc-50 transition-colors hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                {multiUploading ? 'Uploading...' : 'Upload Files'}
              </button>
            </form>

            {multiMessage && (
              <div
                className={`rounded-lg p-4 text-sm ${
                  multiMessage.type === 'success'
                    ? 'bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                    : 'bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                }`}
              >
                <p className="font-semibold mb-2">{multiMessage.text}</p>
                {multiMessage.results && multiMessage.results.length > 0 && (
                  <ul className="space-y-1 mt-2">
                    {multiMessage.results.map((result, index) => (
                      <li key={index} className="text-xs">
                        {result.filename}: {result.scan?.status || result.status || 'unknown'}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

/*
 * AuditLoop — UploadZone Component
 * A drag-and-drop area for uploading receipt images.
 * Shows a preview of the uploaded image and supports both drag-and-drop
 * and traditional file picker interactions.
 */

import { useRef, useState } from 'react';
import { ImageUp } from 'lucide-react';

export default function UploadZone({ onImageUpload, isProcessing }) {
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  /**
   * Handle a selected file (from either drag-and-drop or file picker).
   * Validates that it's an image, then shows a preview and calls the parent callback.
   */
  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, etc.).');
      return;
    }
    // Generate a local preview URL for the image
    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);
    // Pass the file up to the parent component
    onImageUpload(file);
  }

  /* --- Drag Event Handlers --- */
  function onDragOver(e) {
    e.preventDefault();
    setIsDragOver(true);
  }

  function onDragLeave() {
    setIsDragOver(false);
  }

  function onDrop(e) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  /* --- File Picker Handler --- */
  function onInputChange(e) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div
      className={`
        relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-5 text-center transition-all duration-200
        ${isDragOver ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 bg-white hover:border-gray-400 hover:shadow-sm'}
        ${isProcessing ? 'pointer-events-none opacity-60' : 'cursor-pointer'}
      `}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => fileInputRef.current?.click()}
      role="button"
      tabIndex={0}
      aria-label="Upload a receipt image"
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onInputChange}
        disabled={isProcessing}
      />

      {/* Show preview if an image was uploaded */}
      {preview ? (
        <div className="flex flex-col items-center gap-3">
          <img
            src={preview}
            alt="Receipt preview"
            className="max-h-48 rounded-lg object-contain shadow-sm"
          />
          <p className="text-sm text-gray-500">Click or drop to replace</p>
        </div>
      ) : (
        <>
          {/* Icon */}
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
            <ImageUp className="h-6 w-6 text-indigo-600" />
          </div>
          {/* Text */}
          <p className="text-sm font-bold text-gray-700">
            Upload a receipt image
          </p>
          <p className="mt-0.5 text-xs text-gray-400">
            Drag & drop or click to browse
          </p>
        </>
      )}
    </div>
  );
}
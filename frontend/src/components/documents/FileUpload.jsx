import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, X } from 'lucide-react';
import Button from '../ui/Button';

/**
 * FileUpload component conforming to design.md §11
 */
const FileUpload = ({
  onFileSelect,
  acceptedTypes = '.pdf,.png,.jpg,.jpeg',
  maxSizeMB = 5,
  label = 'Upload Document',
  helperText = 'PDF, PNG, JPG up to 5MB',
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    setSelectedFile(file);
    setIsUploading(true);
    setUploadProgress(20);

    const timer = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsUploading(false);
          if (onFileSelect) {
            onFileSelect({
              name: file.name,
              size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
              type: file.type.includes('pdf') ? 'PDF' : 'IMAGE',
              file,
            });
          }
          return 100;
        }
        return prev + 25;
      });
    }, 150);
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    setUploadProgress(0);
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}

      {!selectedFile ? (
        <div
          className={`file-dropzone ${isDragOver ? 'is-active' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current && fileInputRef.current.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptedTypes}
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <div className="flex flex-col items-center justify-center">
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-primary)',
                marginBottom: 'var(--space-2)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <UploadCloud className="w-5 h-5" />
            </div>
            <p className="text-body-sm font-semibold text-primary mb-1">
              Click to upload or drag and drop
            </p>
            <p className="text-caption text-muted">{helperText}</p>
          </div>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md, 8px)',
            padding: 'var(--space-3, 12px) var(--space-4, 16px)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-brand flex-shrink-0" />
              <div>
                <p className="text-body-sm font-medium text-primary">
                  {selectedFile.name}
                </p>
                <p className="text-caption text-muted">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · {uploadProgress === 100 ? 'Ready' : 'Uploading...'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {uploadProgress === 100 ? (
                <CheckCircle2 className="w-4 h-4 text-success" />
              ) : null}
              <button
                type="button"
                onClick={handleRemove}
                className="btn-icon btn-icon-sm"
                aria-label="Remove uploaded file"
              >
                <X className="w-4 h-4 text-secondary" />
              </button>
            </div>
          </div>

          {/* Progress bar */}
          {uploadProgress < 100 && (
            <div
              style={{
                height: '4px',
                width: '100%',
                backgroundColor: 'var(--color-surface-sunken)',
                borderRadius: '2px',
                marginTop: 'var(--space-2)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${uploadProgress}%`,
                  backgroundColor: 'var(--color-primary)',
                  transition: 'width 150ms ease',
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FileUpload;

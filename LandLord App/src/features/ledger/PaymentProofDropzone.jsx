import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FileText, Loader2, Upload, X } from 'lucide-react';
import { cn } from '../../lib/utils';

const ACCEPT = 'application/pdf,image/jpeg,image/png,image/webp';
const MAX_MB = 10;

/**
 * @param {{
 *   file: File|null,
 *   onChange: (file: File|null) => void,
 *   disabled?: boolean,
 *   error?: string,
 * }} props
 */
export default function PaymentProofDropzone({ file, onChange, disabled = false, error }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState('');

  const previewUrl = useMemo(() => {
    if (!file || !file.type.startsWith('image/')) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const validate = useCallback((candidate) => {
    if (!candidate) return 'Payment proof is required';
    if (!ACCEPT.split(',').includes(candidate.type)) {
      return 'Upload a PDF or image (JPG, PNG, WebP)';
    }
    if (candidate.size > MAX_MB * 1024 * 1024) {
      return `File must be under ${MAX_MB}MB`;
    }
    return null;
  }, []);

  const pickFile = useCallback((candidate) => {
    setLocalError('');
    const validationError = validate(candidate);
    if (validationError) {
      setLocalError(validationError);
      onChange(null);
      return;
    }
    onChange(candidate);
  }, [onChange, validate]);

  const onDrop = useCallback((event) => {
    event.preventDefault();
    setDragOver(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) pickFile(dropped);
  }, [disabled, pickFile]);

  const displayError = error || localError;

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={cn(
          'relative rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors',
          disabled && 'opacity-60 cursor-not-allowed',
          !disabled && 'cursor-pointer',
          dragOver
            ? 'border-theme-500 bg-theme-500/8'
            : displayError
              ? 'border-destructive/50 bg-destructive/5'
              : 'border-[var(--border)] hover:border-theme-500/40 hover:bg-[var(--muted)]/40',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            const selected = e.target.files?.[0] ?? null;
            if (selected) pickFile(selected);
            e.target.value = '';
          }}
        />

        {file ? (
          <div className="flex flex-col items-center gap-3">
            {previewUrl ? (
              <img src={previewUrl} alt="" className="max-h-32 rounded-lg object-contain" />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-theme-500/10 flex items-center justify-center">
                <FileText className="w-7 h-7 text-theme-500" />
              </div>
            )}
            <div className="min-w-0 max-w-full">
              <p className="text-sm font-semibold text-[var(--foreground)] truncate">{file.name}</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(null);
                  setLocalError('');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-destructive hover:underline"
              >
                <X className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 pointer-events-none">
            <div className="w-12 h-12 rounded-full bg-[var(--muted)] flex items-center justify-center">
              <Upload className="w-5 h-5 text-[var(--muted-foreground)]" />
            </div>
            <p className="text-sm font-semibold text-[var(--foreground)]">
              Drag & drop invoice or payment proof
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              PDF, JPG, PNG, or WebP — max {MAX_MB}MB
            </p>
          </div>
        )}
      </div>

      {displayError && (
        <p className="text-xs font-medium text-destructive">{displayError}</p>
      )}
    </div>
  );
}

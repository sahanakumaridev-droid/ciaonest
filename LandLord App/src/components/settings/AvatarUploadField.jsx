import { useEffect, useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { resolveMediaUrl } from '../../lib/mediaUrl';
import { FormField } from '../forms/FormField';
import { useUploadLandlordAvatar } from '../../hooks/mutations/useLandlordMutations';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits.js';

const ACCEPT = 'image/jpeg,image/png,image/webp';
const MAX_MB = 5;

/**
 * @param {{
 *   avatarUrl?: string|null,
 *   displayName?: string,
 *   onUpdated?: () => void | Promise<void>,
 * }} props
 */
export default function AvatarUploadField({ avatarUrl, displayName = 'L', onUpdated }) {
  const inputRef = useRef(null);
  const uploadMutation = useUploadLandlordAvatar({ onAvatarUpdated: onUpdated });
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);
  const resolvedUrl = resolveMediaUrl(avatarUrl);

  useEffect(() => {
    setImgError(false);
  }, [resolvedUrl]);

  const handleFile = useThrottledSubmit(async (file) => {
    setError('');
    if (!file) return;
    if (!ACCEPT.split(',').includes(file.type)) {
      setError('Use JPG, PNG, or WebP');
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Image must be under ${MAX_MB}MB`);
      return;
    }
    try {
      const result = await uploadMutation.mutateAsync(file);
      toast.success(result.message ?? 'Profile photo updated');
    } catch (err) {
      toast.error(ErrorTraits.normalize(err).message);
    }
  }, 500);

  const initials = displayName.charAt(0).toUpperCase();
  const showImage = Boolean(resolvedUrl) && !imgError;

  return (
    <FormField label="Profile photo" error={error} hint="Square image works best. Max 5MB.">
      <div className="flex items-center gap-4">
        <div
          className={cn(
            'relative w-16 h-16 rounded-xl overflow-hidden border border-[var(--border)] flex-shrink-0',
            showImage ? 'bg-[var(--muted)]' : 'bg-theme-500',
          )}
        >
          {showImage ? (
            <img
              src={resolvedUrl}
              alt=""
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="w-full h-full flex items-center justify-center text-white text-xl font-black">
              {initials}
            </span>
          )}
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              handleFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            disabled={uploadMutation.isPending}
            onClick={() => inputRef.current?.click()}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-bold',
              'hover:bg-[var(--muted)] transition-colors disabled:opacity-60',
            )}
          >
            {uploadMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Camera className="w-4 h-4 text-theme-500" />
            )}
            {showImage ? 'Change photo' : 'Upload photo'}
          </button>
        </div>
      </div>
    </FormField>
  );
}

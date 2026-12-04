import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Loader2, Upload, Video } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { resolveMediaUrl } from '../../lib/mediaUrl';
import { FormField } from '../forms/FormField';
import SortableImageGrid from './SortableImageGrid';
import SortableVideoGrid from './SortableVideoGrid';
import {
  useDeletePropertyMedia,
  useReorderPropertyMedia,
  useUploadPropertyMedia,
  useUploadPropertyVideo,
} from '../../hooks/mutations/usePropertyMutations';
import ErrorTraits from '../../lib/traits/error.traits';

const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';
const VIDEO_ACCEPT = 'video/mp4,video/webm,video/quicktime';
const IMAGE_MAX_MB = 10;
const VIDEO_MAX_MB = 50;

/**
 * @param {{
 *   propertyId: number|string|null,
 *   media: { id: number, url: string, type?: string, sortOrder?: number }[],
 *   pendingFiles: File[],
 *   pendingVideos: File[],
 *   onPendingChange: (files: File[]) => void,
 *   onPendingVideosChange: (files: File[]) => void,
 *   onMediaChange?: () => void,
 *   error?: string,
 * }} props
 */
export default function PropertyMediaUpload({
  propertyId,
  media = [],
  pendingFiles = [],
  pendingVideos = [],
  onPendingChange,
  onPendingVideosChange,
  onMediaChange,
  error,
}) {
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const uploadMutation = useUploadPropertyMedia();
  const uploadVideoMutation = useUploadPropertyVideo();
  const reorderMutation = useReorderPropertyMedia();
  const deleteMutation = useDeletePropertyMedia();
  const [localError, setLocalError] = useState('');

  const uploadedImages = useMemo(
    () => [...media]
      .filter((m) => m.type === 'IMAGE' || !m.type)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [media],
  );

  const uploadedVideos = useMemo(
    () => [...media]
      .filter((m) => m.type === 'VIDEO')
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [media],
  );

  const pendingPreviews = useMemo(
    () => pendingFiles.map((file, index) => ({
      key: `pending-image-${file.name}-${index}`,
      file,
      previewUrl: URL.createObjectURL(file),
    })),
    [pendingFiles],
  );

  const pendingVideoPreviews = useMemo(
    () => pendingVideos.map((file, index) => ({
      key: `pending-video-${file.name}-${index}`,
      file,
      previewUrl: URL.createObjectURL(file),
    })),
    [pendingVideos],
  );

  const validateImages = (fileList) => {
    const files = Array.from(fileList);
    for (const file of files) {
      if (!IMAGE_ACCEPT.split(',').includes(file.type)) {
        return 'Use JPG, PNG, or WebP images only';
      }
      if (file.size > IMAGE_MAX_MB * 1024 * 1024) {
        return `Each image must be under ${IMAGE_MAX_MB}MB`;
      }
    }
    return null;
  };

  const validateVideos = (fileList) => {
    const files = Array.from(fileList);
    for (const file of files) {
      if (!VIDEO_ACCEPT.split(',').includes(file.type)) {
        return 'Use MP4, WebM, or MOV video only';
      }
      if (file.size > VIDEO_MAX_MB * 1024 * 1024) {
        return `Each video must be under ${VIDEO_MAX_MB}MB`;
      }
    }
    return null;
  };

  const handleImageSelect = async (fileList) => {
    setLocalError('');
    const validationError = validateImages(fileList);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    const files = Array.from(fileList);

    if (propertyId) {
      try {
        await uploadMutation.mutateAsync({ id: propertyId, files });
        toast.success(files.length > 1 ? 'Photos uploaded' : 'Photo uploaded');
        onMediaChange?.();
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
      return;
    }

    onPendingChange([...pendingFiles, ...files]);
  };

  const handleVideoSelect = async (fileList) => {
    setLocalError('');
    const validationError = validateVideos(fileList);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    const files = Array.from(fileList);

    if (propertyId) {
      try {
        await uploadVideoMutation.mutateAsync({ id: propertyId, files });
        toast.success(files.length > 1 ? 'Videos uploaded' : 'Video uploaded');
        onMediaChange?.();
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
      return;
    }

    onPendingVideosChange([...pendingVideos, ...files]);
  };

  const removeUploadedImage = async (mediaId) => {
    if (!propertyId) return;
    try {
      await deleteMutation.mutateAsync({ id: propertyId, mediaId });
      toast.success('Photo removed');
      onMediaChange?.();
    } catch (err) {
      toast.error(ErrorTraits.normalize(err).message);
    }
  };

  const removeUploadedVideo = async (mediaId) => {
    if (!propertyId) return;
    try {
      await deleteMutation.mutateAsync({ id: propertyId, mediaId });
      toast.success('Video removed');
      onMediaChange?.();
    } catch (err) {
      toast.error(ErrorTraits.normalize(err).message);
    }
  };

  const handleImageReorder = async (nextItems) => {
    if (!propertyId) {
      const pendingOnly = nextItems
        .filter((item) => item.file)
        .map((item) => item.file);
      onPendingChange(pendingOnly);
      return;
    }

    const mediaIds = nextItems
      .map((item) => item.mediaId)
      .filter((id) => id != null);

    if (mediaIds.length !== uploadedImages.length) return;

    try {
      await reorderMutation.mutateAsync({ id: propertyId, mediaIds, type: 'IMAGE' });
      onMediaChange?.();
    } catch (err) {
      toast.error(ErrorTraits.normalize(err).message);
    }
  };

  const handleVideoReorder = async (nextItems) => {
    if (!propertyId) {
      const pendingOnly = nextItems
        .filter((item) => item.file)
        .map((item) => item.file);
      onPendingVideosChange(pendingOnly);
      return;
    }

    const mediaIds = nextItems
      .map((item) => item.mediaId)
      .filter((id) => id != null);

    if (mediaIds.length !== uploadedVideos.length) return;

    try {
      await reorderMutation.mutateAsync({ id: propertyId, mediaIds, type: 'VIDEO' });
      onMediaChange?.();
    } catch (err) {
      toast.error(ErrorTraits.normalize(err).message);
    }
  };

  const imageSortableItems = [
    ...uploadedImages.map((m) => ({
      key: `uploaded-image-${m.id}`,
      mediaId: m.id,
      file: null,
      previewUrl: resolveMediaUrl(m.url) ?? '',
      onRemove: () => removeUploadedImage(m.id),
    })),
    ...pendingPreviews.map(({ key, file, previewUrl }, index) => ({
      key,
      mediaId: null,
      file,
      previewUrl,
      onRemove: () => onPendingChange(pendingFiles.filter((_, i) => i !== index)),
    })),
  ];

  const videoSortableItems = [
    ...uploadedVideos.map((m) => ({
      key: `uploaded-video-${m.id}`,
      mediaId: m.id,
      file: null,
      previewUrl: resolveMediaUrl(m.url) ?? '',
      onRemove: () => removeUploadedVideo(m.id),
    })),
    ...pendingVideoPreviews.map(({ key, file, previewUrl }, index) => ({
      key,
      mediaId: null,
      file,
      previewUrl,
      onRemove: () => onPendingVideosChange(pendingVideos.filter((_, i) => i !== index)),
    })),
  ];

  const displayError = error || localError;
  const imageBusy = uploadMutation.isPending || deleteMutation.isPending || reorderMutation.isPending;
  const videoBusy = uploadVideoMutation.isPending || deleteMutation.isPending || reorderMutation.isPending;
  const totalImages = uploadedImages.length + pendingFiles.length;
  const totalVideos = uploadedVideos.length + pendingVideos.length;

  useEffect(() => () => {
    pendingPreviews.forEach(({ previewUrl }) => URL.revokeObjectURL(previewUrl));
    pendingVideoPreviews.forEach(({ previewUrl }) => URL.revokeObjectURL(previewUrl));
  }, [pendingPreviews, pendingVideoPreviews]);

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 xl:gap-12 items-start">
      <FormField
        label="Property photos"
        required
        error={displayError}
        hint={propertyId
          ? 'At least 1 photo required. JPG, PNG, or WebP (max 10MB each).'
          : 'Save as draft first, then upload photos on this step.'}
        className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5"
      >
        <div className="space-y-4">
          {imageSortableItems.length > 0 && (
            <SortableImageGrid
              items={imageSortableItems}
              onReorder={handleImageReorder}
              disabled={imageBusy}
            />
          )}

          <div
            className={cn(
              'border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-colors flex flex-col items-center justify-center min-h-[220px] sm:min-h-[240px] bg-[var(--muted)]/25',
              displayError && totalImages === 0 ? 'border-destructive' : 'border-[var(--border)] hover:border-theme-500/50 hover:bg-[var(--muted)]/40',
            )}
          >
            <input
              ref={imageInputRef}
              type="file"
              accept={IMAGE_ACCEPT}
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) handleImageSelect(e.target.files);
                e.target.value = '';
              }}
            />
            <Image className="w-10 h-10 text-[var(--muted-foreground)] mx-auto mb-3 opacity-50" />
            <p className="text-sm font-semibold text-[var(--foreground)]">Upload property photos</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">
              {totalImages > 0 ? `${totalImages} photo${totalImages === 1 ? '' : 's'} added` : 'At least 1 photo required'}
            </p>
            <button
              type="button"
              disabled={imageBusy}
              onClick={() => imageInputRef.current?.click()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-3 bg-theme-500 text-white rounded-xl text-sm font-bold hover:brightness-110 transition-all disabled:opacity-60 active:scale-[0.98]"
            >
              {imageBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Choose photos
            </button>
          </div>
        </div>
      </FormField>

      <FormField
        label="Property videos"
        hint="Optional walkthrough videos. MP4, WebM, or MOV (max 50MB each)."
        className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5"
      >
        <div className="space-y-4">
          {videoSortableItems.length > 0 && (
            <SortableVideoGrid
              items={videoSortableItems}
              onReorder={handleVideoReorder}
              disabled={videoBusy}
            />
          )}

          <div className="border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center border-[var(--border)] hover:border-theme-500/50 bg-[var(--muted)]/25 hover:bg-[var(--muted)]/40 transition-colors flex flex-col items-center justify-center min-h-[220px] sm:min-h-[240px]">
            <input
              ref={videoInputRef}
              type="file"
              accept={VIDEO_ACCEPT}
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) handleVideoSelect(e.target.files);
                e.target.value = '';
              }}
            />
            <Video className="w-10 h-10 text-[var(--muted-foreground)] mx-auto mb-3 opacity-50" />
            <p className="text-sm font-semibold text-[var(--foreground)]">Upload property videos</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">
              {totalVideos > 0
                ? `${totalVideos} video${totalVideos === 1 ? '' : 's'} added`
                : 'Add one or more optional videos'}
            </p>
            <button
              type="button"
              disabled={videoBusy}
              onClick={() => videoInputRef.current?.click()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[var(--border)] bg-white text-sm font-bold text-[var(--foreground)] hover:bg-[var(--muted)] transition-all disabled:opacity-60 active:scale-[0.98]"
            >
              {videoBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Choose videos
            </button>
          </div>
        </div>
      </FormField>
      </div>
    </div>
  );
}

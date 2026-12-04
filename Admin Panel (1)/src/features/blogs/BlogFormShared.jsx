import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller } from 'react-hook-form';
import { ImagePlus, X } from 'lucide-react';
import { FormField, inputClassName, textareaClassName } from '../../components/forms/FormField';
import RichTextEditor from '../../components/forms/RichTextEditor';
import { BLOG_CATEGORY_OPTIONS } from '../../lib/mappers/blog.mapper';
import { resolveMediaUrl } from '../../lib/mediaUrl';
import { cn } from '../../lib/utils';

/**
 * @param {{
 *   register: import('react-hook-form').UseFormRegister,
 *   control: import('react-hook-form').Control,
 *   errors: import('react-hook-form').FieldErrors,
 *   coverFile?: File | null,
 *   onCoverChange?: (file: File | null) => void,
 *   existingCoverUrl?: string | null,
 *   showSlug?: boolean,
 * }} props
 */
export default function BlogFormShared({
  register,
  control,
  errors,
  coverFile,
  onCoverChange,
  existingCoverUrl,
  showSlug = true,
}) {
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!coverFile) {
      setPreviewUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(coverFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const displayImage = useMemo(() => {
    if (previewUrl) return previewUrl;
    return resolveMediaUrl(existingCoverUrl);
  }, [previewUrl, existingCoverUrl]);

  const clearCover = () => {
    onCoverChange?.(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <FormField
          label="Hero / thumbnail image"
          hint="Shown on blog cards and the article header. JPG, PNG or WebP."
          error={errors.coverImage?.message}
        >
          <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--muted)]/40">
            <div className="relative aspect-[16/9] w-full bg-[var(--muted)]">
              {displayImage ? (
                <img
                  src={displayImage}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--muted-foreground)]">
                  <ImagePlus className="h-8 w-8 opacity-50" />
                  <p className="text-xs font-medium">No hero image yet</p>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] px-3 py-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => onCoverChange?.(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-bold hover:bg-[var(--card)]"
              >
                {displayImage ? 'Replace image' : 'Upload image'}
              </button>
              {coverFile ? (
                <button
                  type="button"
                  onClick={clearCover}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear selection
                </button>
              ) : null}
              {coverFile ? (
                <span className="truncate text-[11px] text-[var(--muted-foreground)]">
                  {coverFile.name}
                </span>
              ) : existingCoverUrl && !coverFile ? (
                <span className="truncate text-[11px] text-[var(--muted-foreground)]">
                  Current image saved
                </span>
              ) : null}
            </div>
          </div>
        </FormField>

        <FormField label="Title" required error={errors.title?.message}>
          <input className={inputClassName(Boolean(errors.title))} {...register('title')} />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {showSlug && (
            <FormField
              label="Slug"
              error={errors.slug?.message}
              hint="Leave blank to auto-generate from title"
            >
              <input
                className={inputClassName(Boolean(errors.slug))}
                {...register('slug')}
                placeholder="how-to-find-student-housing"
              />
            </FormField>
          )}
          <FormField label="Category" error={errors.category?.message}>
            <input
              list="blog-categories"
              className={inputClassName(Boolean(errors.category))}
              {...register('category')}
              placeholder="Housing Tips"
            />
            <datalist id="blog-categories">
              {BLOG_CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </FormField>
        </div>

        <FormField label="Excerpt" required error={errors.excerpt?.message}>
          <textarea
            className={textareaClassName(Boolean(errors.excerpt))}
            rows={2}
            {...register('excerpt')}
            placeholder="Short summary shown on the blog listing card"
          />
        </FormField>

        <FormField label="Content" required error={errors.content?.message}>
          <Controller
            name="content"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                value={field.value}
                onChange={field.onChange}
                error={Boolean(errors.content)}
              />
            )}
          />
        </FormField>

        <FormField label="Tags (comma-separated)" error={errors.tags?.message}>
          <input
            className={inputClassName(Boolean(errors.tags))}
            {...register('tags')}
            placeholder="housing, islamabad, tips"
          />
        </FormField>

        <label className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
          <input type="checkbox" className="rounded" {...register('isFeatured')} />
          Feature on the public blog homepage
        </label>
      </div>

      <div className="border-t border-[var(--border)] pt-5 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--foreground)]">SEO</h3>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Optional. Leave blank and we auto-fill title, description, keywords, Open Graph, and JSON-LD from the post on save.
          </p>
        </div>

        <FormField label="Meta title" error={errors.metaTitle?.message}>
          <input
            className={inputClassName(Boolean(errors.metaTitle))}
            {...register('metaTitle')}
            placeholder="Defaults to post title"
          />
        </FormField>

        <FormField label="Meta description" error={errors.metaDescription?.message}>
          <textarea
            className={textareaClassName(Boolean(errors.metaDescription))}
            rows={2}
            {...register('metaDescription')}
            placeholder="Defaults to excerpt"
          />
        </FormField>

        <FormField label="Meta keywords" error={errors.metaKeywords?.message}>
          <input
            className={inputClassName(Boolean(errors.metaKeywords))}
            {...register('metaKeywords')}
            placeholder="student housing, hostel, pakistan"
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="OG title" error={errors.ogTitle?.message}>
            <input className={inputClassName(Boolean(errors.ogTitle))} {...register('ogTitle')} />
          </FormField>
          <FormField label="OG description" error={errors.ogDescription?.message}>
            <input
              className={inputClassName(Boolean(errors.ogDescription))}
              {...register('ogDescription')}
            />
          </FormField>
        </div>

        <FormField
          label="JSON-LD schema"
          hint="Paste a schema.org JSON object (e.g. BlogPosting or FAQPage). Leave blank to auto-generate BlogPosting from this post."
          error={errors.structuredData?.message}
        >
          <textarea
            className={cn(textareaClassName(Boolean(errors.structuredData)), 'font-mono text-xs')}
            rows={8}
            {...register('structuredData')}
            placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "BlogPosting",\n  ...\n}`}
            spellCheck={false}
          />
        </FormField>

        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
            <input type="checkbox" className="rounded" {...register('robotsIndex')} />
            Allow indexing
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
            <input type="checkbox" className="rounded" {...register('robotsFollow')} />
            Allow following links
          </label>
        </div>
      </div>
    </div>
  );
}

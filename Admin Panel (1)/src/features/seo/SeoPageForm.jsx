import { useEffect, useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { FormField, inputClassName, textareaClassName } from '../../components/forms/FormField';
import { cn } from '../../lib/utils';

const DEFAULT_FORM = {
  pagePath: '',
  metaTitle: '',
  metaDescription: '',
  metaKeywords: '',
  canonicalUrl: '',
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterTitle: '',
  twitterDescription: '',
  twitterImage: '',
  schemaType: 'WebPage',
  structuredData: '',
  breadcrumbJson: '',
  robotsIndex: true,
  robotsFollow: true,
  robotsNoArchive: false,
  robotsNoSnippet: false,
  robotsMaxSnippet: '',
  robotsMaxImagePreview: 'large',
  robotsMaxVideoPreview: '',
  isActive: true,
};

const OG_TYPES = ['website', 'article', 'product', 'profile'];

function parseJsonField(value, label) {
  if (!value?.trim()) return null;
  try {
    return JSON.parse(value);
  } catch {
    throw new Error(`${label} must be valid JSON`);
  }
}

/** @param {number} current @param {number} max */
function charHint(current, max) {
  const n = current?.length ?? 0;
  const over = n > max;
  return (
    <p className={cn('text-[10px] tabular-nums', over ? 'text-destructive' : 'text-[var(--muted-foreground)]')}>
      {n}/{max} characters{over ? ' — consider shortening' : ''}
    </p>
  );
}

function SectionCard({ title, description, children }) {
  return (
    <section className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="h-[3px] bg-theme-500" />
      <div className="p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-[var(--foreground)]">{title}</h2>
          {description && (
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{description}</p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

/** @param {{ label: string, onClick: () => void }} props */
function CopyButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 text-[10px] font-semibold text-theme-500 hover:text-theme-500/80"
    >
      <Copy className="w-3 h-3" />
      {label}
    </button>
  );
}

/** @param {string} url */
function ImagePreview({ url }) {
  if (!url?.trim()) return null;
  return (
    <div className="mt-2 rounded-lg border border-[var(--border)] overflow-hidden bg-[var(--muted)]/30 max-w-xs">
      <img
        src={url.trim()}
        alt=""
        className="w-full h-28 object-cover"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  );
}

/**
 * @param {{
 *   initial?: object|null,
 *   onSubmit: (payload: object) => Promise<void>,
 *   submitLabel?: string,
 *   isSubmitting?: boolean,
 * }} props
 */
export default function SeoPageForm({
  initial,
  onSubmit,
  submitLabel = 'Save',
  isSubmitting = false,
}) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!initial) return;
    setForm({
      ...DEFAULT_FORM,
      pagePath: initial.pagePath ?? '',
      metaTitle: initial.metaTitle ?? '',
      metaDescription: initial.metaDescription ?? '',
      metaKeywords: initial.metaKeywords ?? '',
      canonicalUrl: initial.canonicalUrl ?? '',
      ogTitle: initial.ogTitle ?? '',
      ogDescription: initial.ogDescription ?? '',
      ogImage: initial.ogImage ?? '',
      ogType: initial.ogType ?? 'website',
      twitterCard: initial.twitterCard ?? 'summary_large_image',
      twitterTitle: initial.twitterTitle ?? '',
      twitterDescription: initial.twitterDescription ?? '',
      twitterImage: initial.twitterImage ?? '',
      schemaType: initial.schemaType ?? 'WebPage',
      structuredData: initial.structuredData
        ? JSON.stringify(initial.structuredData, null, 2)
        : '',
      breadcrumbJson: initial.breadcrumbJson
        ? JSON.stringify(initial.breadcrumbJson, null, 2)
        : '',
      robotsIndex: initial.robotsIndex ?? true,
      robotsFollow: initial.robotsFollow ?? true,
      robotsNoArchive: initial.robotsNoArchive ?? false,
      robotsNoSnippet: initial.robotsNoSnippet ?? false,
      robotsMaxSnippet: initial.robotsMaxSnippet ?? '',
      robotsMaxImagePreview: initial.robotsMaxImagePreview ?? 'large',
      robotsMaxVideoPreview: initial.robotsMaxVideoPreview ?? '',
      isActive: initial.isActive ?? true,
    });
  }, [initial]);

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const copyMetaToOg = () => {
    setForm((prev) => ({
      ...prev,
      ogTitle: prev.metaTitle,
      ogDescription: prev.metaDescription,
    }));
  };

  const copyMetaToTwitter = () => {
    setForm((prev) => ({
      ...prev,
      twitterTitle: prev.metaTitle,
      twitterDescription: prev.metaDescription,
    }));
  };

  const copyOgImageToTwitter = () => {
    setForm((prev) => ({ ...prev, twitterImage: prev.ogImage }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        pagePath: form.pagePath.trim(),
        metaTitle: form.metaTitle.trim(),
        metaDescription: form.metaDescription.trim(),
        metaKeywords: form.metaKeywords.trim() || null,
        canonicalUrl: form.canonicalUrl.trim() || null,
        ogTitle: form.ogTitle.trim() || null,
        ogDescription: form.ogDescription.trim() || null,
        ogImage: form.ogImage.trim() || null,
        ogType: form.ogType.trim() || 'website',
        twitterCard: form.twitterCard.trim() || 'summary_large_image',
        twitterTitle: form.twitterTitle.trim() || null,
        twitterDescription: form.twitterDescription.trim() || null,
        twitterImage: form.twitterImage.trim() || null,
        schemaType: form.schemaType.trim() || null,
        structuredData: parseJsonField(form.structuredData, 'Structured data'),
        breadcrumbJson: parseJsonField(form.breadcrumbJson, 'Breadcrumb JSON'),
        robotsIndex: form.robotsIndex,
        robotsFollow: form.robotsFollow,
        robotsNoArchive: form.robotsNoArchive,
        robotsNoSnippet: form.robotsNoSnippet,
        robotsMaxSnippet: form.robotsMaxSnippet.trim() || null,
        robotsMaxImagePreview: form.robotsMaxImagePreview.trim() || null,
        robotsMaxVideoPreview: form.robotsMaxVideoPreview.trim() || null,
        isActive: form.isActive,
      };
      await onSubmit(payload);
    } catch (err) {
      setError(err.message ?? 'Invalid form');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          {error}
        </p>
      )}

      {/* Google preview */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-3">
          Search preview
        </p>
        <div className="max-w-xl space-y-1">
          <p className="text-[#1a0dab] text-lg leading-snug truncate">
            {form.metaTitle || 'Page title appears here'}
          </p>
          <p className="text-xs text-[#006621] truncate">
            {form.canonicalUrl || 'https://ciaonest.com/…'}
          </p>
          <p className="text-sm text-[#545454] line-clamp-2">
            {form.metaDescription || 'Meta description preview…'}
          </p>
        </div>
      </div>

      <SectionCard
        title="Page identity"
        description="Core meta tags for search engines."
      >
        <FormField
          id="seo-path"
          label="Student app path"
          required
          hint="Route on the Next.js student site, e.g. /, /properties, /properties/[slug]"
        >
          <input
            id="seo-path"
            className={cn(inputClassName(false), 'font-mono')}
            value={form.pagePath}
            onChange={(e) => set('pagePath', e.target.value)}
            placeholder="/properties"
            required
          />
        </FormField>
        <FormField id="seo-title" label="Meta title" required>
          <input
            id="seo-title"
            className={inputClassName(false)}
            value={form.metaTitle}
            onChange={(e) => set('metaTitle', e.target.value)}
            placeholder="CiaoNest Pakistan — Find student accommodation"
            required
          />
          {charHint(form.metaTitle, 60)}
        </FormField>
        <FormField id="seo-desc" label="Meta description" required>
          <textarea
            id="seo-desc"
            rows={3}
            className={textareaClassName(false)}
            value={form.metaDescription}
            onChange={(e) => set('metaDescription', e.target.value)}
            placeholder="Pakistan's trusted student accommodation platform…"
            required
          />
          {charHint(form.metaDescription, 160)}
        </FormField>
        <FormField id="seo-keywords" label="Meta keywords">
          <input
            id="seo-keywords"
            className={inputClassName(false)}
            value={form.metaKeywords}
            onChange={(e) => set('metaKeywords', e.target.value)}
            placeholder="CiaoNest, student housing, hostel Pakistan"
          />
        </FormField>
        <FormField id="seo-canonical" label="Canonical URL">
          <input
            id="seo-canonical"
            className={inputClassName(false)}
            value={form.canonicalUrl}
            onChange={(e) => set('canonicalUrl', e.target.value)}
            placeholder="https://ciaonest.com/"
          />
        </FormField>
      </SectionCard>

      <SectionCard
        title="Open Graph"
        description="How this page appears when shared on Facebook, LinkedIn, etc."
        >
        <div className="flex justify-end">
          <CopyButton label="Copy from meta" onClick={copyMetaToOg} />
        </div>
        <FormField id="og-title" label="OG title">
          <input
            id="og-title"
            className={inputClassName(false)}
            value={form.ogTitle}
            onChange={(e) => set('ogTitle', e.target.value)}
          />
        </FormField>
        <FormField id="og-desc" label="OG description">
          <textarea
            id="og-desc"
            rows={2}
            className={textareaClassName(false)}
            value={form.ogDescription}
            onChange={(e) => set('ogDescription', e.target.value)}
          />
        </FormField>
        <div className="grid md:grid-cols-2 gap-4">
          <FormField id="og-image" label="OG image URL">
            <input
              id="og-image"
              className={inputClassName(false)}
              value={form.ogImage}
              onChange={(e) => set('ogImage', e.target.value)}
              placeholder="https://…/og-image.jpg"
            />
            <ImagePreview url={form.ogImage} />
          </FormField>
          <FormField id="og-type" label="OG type">
            <select
              id="og-type"
              className={inputClassName(false)}
              value={form.ogType}
              onChange={(e) => set('ogType', e.target.value)}
            >
              {OG_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </FormField>
        </div>
      </SectionCard>

      <SectionCard
        title="Twitter / X"
        description="Card metadata for X (Twitter) shares."
      >
        <div className="flex flex-wrap justify-end gap-3">
          <CopyButton label="Copy from meta" onClick={copyMetaToTwitter} />
          {form.ogImage && (
            <CopyButton label="Use OG image" onClick={copyOgImageToTwitter} />
          )}
        </div>
        <FormField id="tw-card" label="Twitter card">
          <select
            id="tw-card"
            className={inputClassName(false)}
            value={form.twitterCard}
            onChange={(e) => set('twitterCard', e.target.value)}
          >
            <option value="summary_large_image">summary_large_image</option>
            <option value="summary">summary</option>
          </select>
        </FormField>
        <FormField id="tw-title" label="Twitter title">
          <input
            id="tw-title"
            className={inputClassName(false)}
            value={form.twitterTitle}
            onChange={(e) => set('twitterTitle', e.target.value)}
          />
        </FormField>
        <FormField id="tw-desc" label="Twitter description">
          <textarea
            id="tw-desc"
            rows={2}
            className={textareaClassName(false)}
            value={form.twitterDescription}
            onChange={(e) => set('twitterDescription', e.target.value)}
          />
        </FormField>
        <FormField id="tw-image" label="Twitter image URL">
          <input
            id="tw-image"
            className={inputClassName(false)}
            value={form.twitterImage}
            onChange={(e) => set('twitterImage', e.target.value)}
            placeholder="https://…/twitter-card.jpg"
          />
          <ImagePreview url={form.twitterImage} />
        </FormField>
      </SectionCard>

      <SectionCard title="Robots & status" description="Crawl rules and whether this entry is live.">
        <div className="flex flex-wrap gap-4">
          {[
            ['robotsIndex', 'Index'],
            ['robotsFollow', 'Follow'],
            ['robotsNoArchive', 'No archive'],
            ['robotsNoSnippet', 'No snippet'],
            ['isActive', 'Active on student site'],
          ].map(([key, label]) => (
            <label
              key={key}
              className="flex items-center gap-2 text-sm cursor-pointer px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--input-background)]"
            >
              <input
                type="checkbox"
                checked={form[key]}
                onChange={(e) => set(key, e.target.checked)}
                className="rounded border-[var(--border)] text-theme-500 focus:ring-theme-500/30"
              />
              {label}
            </label>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <FormField id="max-snippet" label="Max snippet">
            <input
              id="max-snippet"
              className={inputClassName(false)}
              value={form.robotsMaxSnippet}
              onChange={(e) => set('robotsMaxSnippet', e.target.value)}
            />
          </FormField>
          <FormField id="max-image" label="Max image preview">
            <input
              id="max-image"
              className={inputClassName(false)}
              value={form.robotsMaxImagePreview}
              onChange={(e) => set('robotsMaxImagePreview', e.target.value)}
            />
          </FormField>
          <FormField id="max-video" label="Max video preview">
            <input
              id="max-video"
              className={inputClassName(false)}
              value={form.robotsMaxVideoPreview}
              onChange={(e) => set('robotsMaxVideoPreview', e.target.value)}
            />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard
        title="Structured data (JSON-LD)"
        description="Optional schema.org markup injected into the page head."
      >
        <FormField id="schema-type" label="Schema type">
          <input
            id="schema-type"
            className={inputClassName(false)}
            value={form.schemaType}
            onChange={(e) => set('schemaType', e.target.value)}
          />
        </FormField>
        <FormField id="structured" label="Structured data JSON" hint="Valid JSON object">
          <textarea
            id="structured"
            rows={8}
            className={cn(textareaClassName(false), 'font-mono text-xs')}
            value={form.structuredData}
            onChange={(e) => set('structuredData', e.target.value)}
            placeholder='{"@context":"https://schema.org",...}'
          />
        </FormField>
        <FormField id="breadcrumb" label="Breadcrumb JSON">
          <textarea
            id="breadcrumb"
            rows={5}
            className={cn(textareaClassName(false), 'font-mono text-xs')}
            value={form.breadcrumbJson}
            onChange={(e) => set('breadcrumbJson', e.target.value)}
          />
        </FormField>
      </SectionCard>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-theme-500 text-white text-sm font-semibold shadow-lg hover:bg-theme-500/90 disabled:opacity-50"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}

import { Controller } from 'react-hook-form';
import { FormField, inputClassName, textareaClassName } from '../../components/forms/FormField';
import RichTextEditor from '../../components/forms/RichTextEditor';
import { OPPORTUNITY_CATEGORY_LABELS } from '../../lib/mappers/opportunity.mapper';

/**
 * @param {{
 *   register: import('react-hook-form').UseFormRegister,
 *   control: import('react-hook-form').Control,
 *   errors: import('react-hook-form').FieldErrors,
 *   universities?: Array<{ id: number, name?: string, shortName?: string }>,
 *   cityNames?: string[],
 *   attachmentFile?: File | null,
 *   coverFile?: File | null,
 *   onAttachmentChange?: (file: File | null) => void,
 *   onCoverChange?: (file: File | null) => void,
 *   existingAttachmentUrl?: string | null,
 *   existingCoverUrl?: string | null,
 * }} props
 */
export default function OpportunityFormShared({
  register,
  control,
  errors,
  universities = [],
  cityNames = [],
  attachmentFile,
  coverFile,
  onAttachmentChange,
  onCoverChange,
  existingAttachmentUrl,
  existingCoverUrl,
}) {
  return (
    <div className="space-y-4">
      <FormField label="Title" required error={errors.title?.message}>
        <input className={inputClassName(Boolean(errors.title))} {...register('title')} />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Category" required error={errors.category?.message}>
          <select className={inputClassName(Boolean(errors.category))} {...register('category')}>
            {Object.values(OPPORTUNITY_CATEGORY_LABELS).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Provider / source" error={errors.provider?.message}>
          <input
            className={inputClassName(Boolean(errors.provider))}
            {...register('provider')}
            placeholder="e.g. Coursera, CiaoNest"
          />
        </FormField>
      </div>

      <FormField label="Short summary" required error={errors.summary?.message}>
        <textarea
          className={textareaClassName(Boolean(errors.summary))}
          rows={2}
          {...register('summary')}
          placeholder="One or two sentences for the list card"
        />
      </FormField>

      <FormField label="Full description" required error={errors.description?.message}>
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <RichTextEditor
              value={field.value}
              onChange={field.onChange}
              error={Boolean(errors.description)}
            />
          )}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="External link" error={errors.externalUrl?.message}>
          <input
            className={inputClassName(Boolean(errors.externalUrl))}
            {...register('externalUrl')}
            placeholder="https://…"
          />
        </FormField>
        <FormField label="Tags (comma-separated)" error={errors.tags?.message}>
          <input
            className={inputClassName(Boolean(errors.tags))}
            {...register('tags')}
            placeholder="python, free, remote"
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Target university">
          <select className={inputClassName(false)} {...register('universityId')}>
            <option value="">All universities</option>
            {universities.map((u) => (
              <option key={u.id} value={u.id}>
                {u.shortName ?? u.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="City">
          <select className={inputClassName(false)} {...register('city')}>
            <option value="">Any</option>
            {cityNames.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <FormField label="Starts on">
          <input type="date" className={inputClassName(false)} {...register('startsAt')} />
        </FormField>
        <FormField label="Expires on">
          <input type="date" className={inputClassName(false)} {...register('expiresAt')} />
        </FormField>
        <FormField label="Sort order">
          <input type="number" min={0} className={inputClassName(false)} {...register('sortOrder')} />
        </FormField>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
        <input type="checkbox" className="rounded" {...register('isPinned')} />
        Pin to top of student dashboard
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Cover image">
          {existingCoverUrl && !coverFile && (
            <p className="text-[10px] text-[var(--muted-foreground)] mb-1 truncate">{existingCoverUrl}</p>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="text-xs"
            onChange={(e) => onCoverChange?.(e.target.files?.[0] ?? null)}
          />
        </FormField>
        <FormField label="Attachment (PDF / Word)">
          {existingAttachmentUrl && !attachmentFile && (
            <p className="text-[10px] text-[var(--muted-foreground)] mb-1 truncate">{existingAttachmentUrl}</p>
          )}
          <input
            type="file"
            accept=".pdf,.doc,.docx,application/pdf"
            className="text-xs"
            onChange={(e) => onAttachmentChange?.(e.target.files?.[0] ?? null)}
          />
        </FormField>
      </div>
    </div>
  );
}

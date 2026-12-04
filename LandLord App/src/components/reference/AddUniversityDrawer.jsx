import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import DetailDrawer from '../ui/DetailDrawer';
import { FormField, inputClassName } from '../forms/FormField';
import { landlordUniversitySchema } from '../../lib/validation/reference.schema';
import { useCreateUniversity } from '../../hooks/mutations/useReferenceMutations';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import { slugFromName } from '../../lib/slug';
import ErrorTraits from '../../lib/traits/error.traits';

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   cityId: number|null,
 *   cityName: string,
 *   onCreated?: (university: { id: number, name: string }) => void,
 * }} props
 */
export default function AddUniversityDrawer({
  open,
  onClose,
  cityId,
  cityName,
  onCreated,
}) {
  const createMutation = useCreateUniversity();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(landlordUniversitySchema),
    defaultValues: { name: '', shortName: '' },
    mode: 'onChange',
  });

  useEffect(() => {
    if (open) reset({ name: '', shortName: '' });
  }, [open, reset]);

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ name, shortName }) => {
      if (!cityId) return;
      try {
        const trimmedShort = shortName?.trim();
        const created = await createMutation.mutateAsync({
          name: name.trim(),
          shortName: trimmedShort || null,
          slug: slugFromName(trimmedShort || name),
          cityId,
          isActive: true,
          sortOrder: 0,
        });
        toast.success('University added');
        onCreated?.(created);
        onClose();
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  const pending = createMutation.isPending || isSubmitting;

  return (
    <DetailDrawer
      open={open}
      onClose={onClose}
      title="Add university"
      subtitle={cityName ? `For ${cityName}` : undefined}
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <FormField label="City">
          <input
            type="text"
            value={cityName || '—'}
            disabled
            className={inputClassName(false)}
          />
        </FormField>

        <FormField label="University name" required error={errors.name?.message}>
          <input
            {...register('name')}
            type="text"
            placeholder="e.g. National University of Sciences and Technology"
            autoFocus
            className={inputClassName(!!errors.name)}
          />
        </FormField>

        <FormField label="Short name" error={errors.shortName?.message} hint="Optional abbreviation shown in listings.">
          <input
            {...register('shortName')}
            type="text"
            placeholder="e.g. NUST"
            className={inputClassName(!!errors.shortName)}
          />
        </FormField>

        <p className="text-xs text-[var(--muted-foreground)]">
          New universities are saved immediately and appear in the nearby university dropdown.
        </p>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="flex-1 h-10 rounded-xl border border-[var(--border)] text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending || !cityId}
            className="flex-1 h-10 rounded-xl bg-theme-500 text-white text-sm font-bold hover:bg-theme-600 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            Add university
          </button>
        </div>
      </form>
    </DetailDrawer>
  );
}

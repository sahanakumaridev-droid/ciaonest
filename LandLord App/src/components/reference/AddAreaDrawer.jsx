import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import DetailDrawer from '../ui/DetailDrawer';
import { FormField, inputClassName } from '../forms/FormField';
import { landlordAreaSchema } from '../../lib/validation/reference.schema';
import { useCreateArea } from '../../hooks/mutations/useReferenceMutations';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import { slugFromName } from '../../lib/slug';
import ErrorTraits from '../../lib/traits/error.traits';

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   cityId: number|null,
 *   cityName: string,
 *   onCreated?: (area: { id: number, name: string }) => void,
 * }} props
 */
export default function AddAreaDrawer({ open, onClose, cityId, cityName, onCreated }) {
  const createMutation = useCreateArea();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(landlordAreaSchema),
    defaultValues: { name: '' },
    mode: 'onChange',
  });

  useEffect(() => {
    if (open) reset({ name: '' });
  }, [open, reset]);

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ name }) => {
      if (!cityId) return;
      try {
        const created = await createMutation.mutateAsync({
          cityId,
          name: name.trim(),
          slug: slugFromName(name),
          isActive: true,
          sortOrder: 0,
        });
        toast.success('Area added');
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
      title="Add area"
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

        <FormField label="Area name" required error={errors.name?.message}>
          <input
            {...register('name')}
            type="text"
            placeholder="e.g. G-11, Bahria Town"
            autoFocus
            className={inputClassName(!!errors.name)}
          />
        </FormField>

        <p className="text-xs text-[var(--muted-foreground)]">
          New areas are saved immediately and appear in the area dropdown for this city.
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
            Add area
          </button>
        </div>
      </form>
    </DetailDrawer>
  );
}

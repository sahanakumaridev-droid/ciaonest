import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { FormField, inputClassName } from '../../components/forms/FormField';
import { vacancyUpdateSchema } from '../../lib/validation/common.schema';
import { toVacancyPayload } from '../../lib/mappers/property.mapper';
import { useUpdateVacancy } from '../../hooks/mutations/usePropertyMutations';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits';

/**
 * @param {{ row: object|null, onClose: () => void }} props
 */
export default function VacancyEditDialog({ row, onClose }) {
  const updateMutation = useUpdateVacancy();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(vacancyUpdateSchema),
    defaultValues: { totalRooms: 1, availableRooms: 0 },
    mode: 'onChange',
  });

  useEffect(() => {
    if (row) {
      reset({
        totalRooms: row.totalRooms,
        availableRooms: row.availableRooms,
      });
    }
  }, [row, reset]);

  const onSubmit = useThrottledSubmit(
    handleSubmit(async (data) => {
      if (!row?.id) return;
      try {
        const result = await updateMutation.mutateAsync({
          id: row.id,
          payload: toVacancyPayload(data),
        });
        toast.success(result.message ?? 'Vacancy updated');
        onClose();
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  if (!row) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <div
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl w-full max-w-md shadow-xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <div>
            <h3 className="text-sm font-bold text-[var(--foreground)]">Update vacancy</h3>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5 truncate">{row.title}</p>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-[var(--muted)] flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-4">
          <FormField label="Total rooms" required error={errors.totalRooms?.message}>
            <input
              type="number"
              {...register('totalRooms')}
              className={inputClassName(!!errors.totalRooms)}
            />
          </FormField>
          <FormField label="Available rooms" required error={errors.availableRooms?.message}>
            <input
              type="number"
              {...register('availableRooms')}
              className={inputClassName(!!errors.availableRooms)}
            />
          </FormField>
          <button
            type="submit"
            disabled={isSubmitting || updateMutation.isPending}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-theme-500 text-white text-sm font-bold rounded-xl hover:bg-theme-600 disabled:opacity-60"
          >
            {(isSubmitting || updateMutation.isPending) && <Loader2 className="w-4 h-4 animate-spin" />}
            Save vacancy
          </button>
        </form>
      </div>
    </div>
  );
}

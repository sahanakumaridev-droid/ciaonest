import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, X } from 'lucide-react';
import { z } from 'zod';
import { toast } from 'sonner';
import { FormField, inputClassName } from '../../components/forms/FormField';
import { useMarkBooked } from '../../hooks/mutations/useBookingMutations';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits';

const markBookedSchema = z.object({
  roomsBooked: z.coerce.number().int().min(1).max(50),
});

/**
 * @param {{ row: object|null, onClose: () => void }} props
 */
export default function MarkBookedDialog({ row, onClose }) {
  const markBookedMutation = useMarkBooked();
  const property = row?._raw?.property ?? {};
  const totalRooms = property.totalRooms ?? 1;
  const availableRooms = property.availableRooms ?? 1;
  const needsRoomCount = totalRooms > 1 || availableRooms > 1;
  const defaultRooms = needsRoomCount ? Math.min(1, availableRooms) : 1;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(markBookedSchema),
    defaultValues: { roomsBooked: defaultRooms },
    mode: 'onChange',
  });

  useEffect(() => {
    if (row) {
      reset({ roomsBooked: needsRoomCount ? Math.min(1, availableRooms) : 1 });
    }
  }, [row, reset, needsRoomCount, availableRooms]);

  const onSubmit = useThrottledSubmit(
    handleSubmit(async (data) => {
      if (!row?.id) return;
      try {
        const result = await markBookedMutation.mutateAsync({
          id: row.id,
          payload: needsRoomCount ? { roomsBooked: data.roomsBooked } : {},
        });
        toast.success(result.message ?? 'Student marked as booked');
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
            <h3 className="text-sm font-bold text-[var(--foreground)]">Mark as booked</h3>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              {row.student} · {row.property}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-[var(--muted)] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-4">
          {availableRooms < 1 ? (
            <p className="text-sm text-destructive">
              No rooms are currently available on this property. Update vacancy first.
            </p>
          ) : needsRoomCount ? (
            <FormField
              label="Rooms booked"
              required
              hint={`${availableRooms} room${availableRooms === 1 ? '' : 's'} currently available`}
              error={errors.roomsBooked?.message}
            >
              <input
                type="number"
                min={1}
                max={availableRooms}
                {...register('roomsBooked')}
                className={inputClassName(!!errors.roomsBooked)}
              />
            </FormField>
          ) : (
            <p className="text-sm text-[var(--muted-foreground)]">
              This will confirm the booking and reduce vacancy by 1 room.
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-[var(--border)] hover:bg-[var(--muted)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || availableRooms < 1}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-50 flex items-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Mark booked
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

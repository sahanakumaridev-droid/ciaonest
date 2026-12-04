import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Star, MessageSquare, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useReplyToReview } from '../../hooks/mutations/useReviewMutations';
import { FormField, inputClassName, textareaClassName } from '../../components/forms/FormField';
import { reviewReplySchema } from '../../lib/validation/common.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import { cn } from '../../lib/utils';
import ErrorTraits from '../../lib/traits/error.traits.js';

export function Stars({ n }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`w-3 h-3 ${i <= n ? 'text-amber-500 fill-amber-500' : 'text-[var(--muted)]'}`} />
      ))}
    </div>
  );
}

export const REVIEW_COLUMNS = [
  { key: 'student', label: 'Student', sortable: true },
  { key: 'property', label: 'Property', sortable: true, width: 'w-[160px]' },
  { key: 'rating', label: 'Rating', sortable: true, render: (v) => <Stars n={v} /> },
  {
    key: 'text',
    label: 'Review',
    sortable: false,
    width: 'w-[240px]',
    render: (v) => <span className="text-xs text-[var(--muted-foreground)] line-clamp-2">{v}</span>,
  },
  {
    key: 'replied',
    label: 'Reply',
    sortable: true,
    exportValue: (r) =>
      (r.replied
        ? 'Replied'
        : r.statusRaw === 'APPROVED'
          ? 'Needs reply'
          : (r.statusRaw ?? '')),
    render: (_, r) => (
      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
        r.replied ? 'bg-emerald-500/10 text-emerald-600' : r.statusRaw === 'APPROVED' ? 'bg-amber-500/10 text-amber-600' : 'bg-[var(--muted)] text-[var(--muted-foreground)]'
      }`}>
        {r.replied ? 'Replied' : r.statusRaw === 'APPROVED' ? 'Needs reply' : r.statusRaw}
      </span>
    ),
  },
  {
    key: 'date',
    label: 'Date',
    sortable: true,
    render: (v) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>,
  },
  {
    key: '_actions',
    label: '',
    width: 'w-[80px]',
    render: (_, r) => <ReviewReplyAction row={r} />,
  },
];

function ReviewReplyAction({ row }) {
  const [open, setOpen] = useState(false);

  if (!row.canReply && !row.replied) {
    return <span className="text-[10px] text-[var(--muted-foreground)]">—</span>;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-theme-500 hover:bg-theme-500/10 rounded-lg transition-colors"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        {row.replied ? 'View' : 'Reply'}
      </button>
      {open && <ReviewReplyDialog row={row} onClose={() => setOpen(false)} />}
    </>
  );
}

function ReviewReplyDialog({ row, onClose }) {
  const replyMutation = useReplyToReview();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(reviewReplySchema),
    defaultValues: { landlordReply: row.landlordReply ?? '' },
    mode: 'onChange',
  });

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ landlordReply }) => {
      if (row.replied) {
        onClose();
        return;
      }
      try {
        const result = await replyMutation.mutateAsync({ id: row.id, landlordReply });
        toast.success(result.message ?? 'Reply posted');
        onClose();
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <div
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl w-full max-w-lg shadow-xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <h3 className="text-sm font-bold text-[var(--foreground)]">Review reply</h3>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-[var(--muted)] flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="text-xs text-[var(--muted-foreground)] space-y-1">
            <p><strong className="text-[var(--foreground)]">{row.student}</strong> · {row.property}</p>
            <Stars n={row.rating} />
            <p className="pt-2 text-[var(--foreground)]">{row.text}</p>
          </div>
          <form onSubmit={onSubmit}>
            <FormField label="Your public reply" required error={errors.landlordReply?.message}>
              <textarea
                {...register('landlordReply')}
                readOnly={row.replied}
                placeholder="Thank the student and address their feedback…"
                className={textareaClassName(!!errors.landlordReply)}
              />
            </FormField>
            {!row.replied && (
              <button
                type="submit"
                disabled={isSubmitting || replyMutation.isPending}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-theme-500 text-white text-sm font-bold rounded-xl hover:bg-theme-600 disabled:opacity-60 mt-4"
              >
                {(isSubmitting || replyMutation.isPending) && <Loader2 className="w-4 h-4 animate-spin" />}
                Post reply
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useComplaintDetail } from '../../hooks/queries/useComplaints';
import { useAddComplaintResponse } from '../../hooks/mutations/useComplaintMutations';
import { FormField, inputClassName, textareaClassName } from '../../components/forms/FormField';
import { complaintResponseSchema } from '../../lib/validation/common.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits.js';
import { COMPLAINT_STATUS_CFG } from './_complaintsData.jsx';
import { cn } from '../../lib/utils';

/**
 * @param {{ complaintId: number|null, onClose: () => void }} props
 */
export default function ComplaintDetailSheet({ complaintId, onClose }) {
  const { data: complaint, isLoading } = useComplaintDetail(complaintId, { enabled: Boolean(complaintId) });
  const responseMutation = useAddComplaintResponse();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(complaintResponseSchema),
    defaultValues: { body: '' },
    mode: 'onChange',
  });

  useEffect(() => {
    reset({ body: '' });
  }, [complaintId, reset]);

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ body }) => {
      if (!complaintId) return;
      try {
        const result = await responseMutation.mutateAsync({ id: complaintId, body });
        toast.success(result.message ?? 'Response sent');
        reset({ body: '' });
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  if (!complaintId) return null;

  const statusCfg = complaint ? COMPLAINT_STATUS_CFG[complaint.status] : null;
  const canRespond = complaint && ['PENDING', 'AWAITING_RESPONSE'].includes(complaint.statusRaw);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <div
        className="w-full max-w-md h-full bg-[var(--card)] border-l border-[var(--border)] shadow-xl flex flex-col animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <div>
            <p className="text-sm font-bold text-[var(--foreground)]">Complaint {complaint?.refNo}</p>
            {statusCfg && (
              <span className={`inline-flex mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${statusCfg.cls}`}>
                {statusCfg.label}
              </span>
            )}
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-[var(--muted)] flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--muted-foreground)]" />
          </div>
        ) : complaint ? (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <h3 className="text-base font-bold text-[var(--foreground)]">{complaint.subject}</h3>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">{complaint.property} · {complaint.complainant}</p>
              </div>
              <p className="text-sm text-[var(--foreground)] leading-relaxed">{complaint.description}</p>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Responses</p>
                {complaint.responses.length === 0 ? (
                  <p className="text-xs text-[var(--muted-foreground)]">No responses yet.</p>
                ) : (
                  complaint.responses.map((r) => (
                    <div key={r.id} className="p-3 rounded-lg bg-[var(--muted)]/40 border border-[var(--border)]">
                      <p className="text-[10px] font-bold text-[var(--muted-foreground)]">
                        {r.authorName} · {r.date}
                      </p>
                      <p className="text-sm text-[var(--foreground)] mt-1">{r.body}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {canRespond && (
              <form onSubmit={onSubmit} className="p-4 border-t border-[var(--border)] space-y-2">
                <FormField label="Your response" required error={errors.body?.message}>
                  <textarea
                    {...register('body')}
                    placeholder="Write your response to the complainant…"
                    className={cn(textareaClassName(!!errors.body), 'min-h-[80px]')}
                  />
                </FormField>
                <button
                  type="submit"
                  disabled={isSubmitting || responseMutation.isPending}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-theme-500 text-white text-sm font-bold rounded-xl hover:bg-theme-600 disabled:opacity-60 w-full justify-center"
                >
                  {isSubmitting || responseMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Send response
                </button>
              </form>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}

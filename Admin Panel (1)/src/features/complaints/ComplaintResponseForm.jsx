import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, MessageSquare } from 'lucide-react';
import { FormField, textareaClassName } from '../../components/forms/FormField';
import { complaintResponseSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';

/**
 * @param {{
 *   pending?: boolean,
 *   onSubmit: (body: string, isInternal: boolean) => void | Promise<void>,
 * }} props
 */
export default function ComplaintResponseForm({ pending = false, onSubmit }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(complaintResponseSchema),
    defaultValues: { body: '', isInternal: false },
    mode: 'onChange',
  });

  const submit = useThrottledSubmit(
    handleSubmit(async ({ body, isInternal }) => {
      await onSubmit(body, Boolean(isInternal));
      reset({ body: '', isInternal: false });
    }),
    500,
  );

  const busy = pending || isSubmitting;

  return (
    <form onSubmit={submit} className="space-y-2" noValidate>
      <FormField label="Add response" required error={errors.body?.message}>
        <textarea
          rows={3}
          placeholder="Write a reply or internal note…"
          className={textareaClassName(Boolean(errors.body))}
          {...register('body')}
        />
      </FormField>
      <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
        <input type="checkbox" {...register('isInternal')} />
        Internal note (not visible to complainant)
      </label>
      <button
        type="submit"
        disabled={busy}
        className="inline-flex items-center gap-1.5 px-3 py-2 bg-theme-500 text-white text-xs font-bold rounded-lg disabled:opacity-60"
      >
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <MessageSquare className="w-3.5 h-3.5" />}
        Post response
      </button>
    </form>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Loader2, Mail } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import authService from '../../../api/services/auth.service.js';
import { FormField, inputClassName } from '../../../components/forms/FormField';
import { forgotPasswordSchema } from '../../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../../hooks/useThrottledSubmit';
import ErrorTraits from '../../../lib/traits/error.traits.js';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
    mode: 'onChange',
  });

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ email }) => {
      try {
        await authService.forgotPassword({ email, role: 'ADMIN' });
        setSent(true);
        toast.success('Check your email', {
          description: 'If this email is registered, you will receive reset instructions.',
        });
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--background)]">
      <Toaster position="bottom-right" richColors />
      <div className="w-full max-w-md animate-fade-in">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-theme-600 via-theme-500 to-theme-400" />
          <div className="px-6 sm:px-8 pt-8 pb-7">
            <Link
              to="/signin"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)] hover:text-theme-500 mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to sign in
            </Link>

            <div className="flex flex-col items-center mb-6">
              <div className="w-12 h-12 rounded-xl bg-theme-500/10 flex items-center justify-center mb-3">
                <Mail className="w-6 h-6 text-theme-500" />
              </div>
              <h1 className="text-xl font-black text-[var(--foreground)]">Forgot password?</h1>
              <p className="text-sm text-[var(--muted-foreground)] mt-1 text-center">
                Enter your admin account email and we&apos;ll send reset instructions.
              </p>
            </div>

            {sent ? (
              <div className="space-y-4 text-center">
                <p className="text-sm text-[var(--foreground)]">
                  If an account exists for that email, reset instructions have been sent.
                </p>
                <Link
                  to="/signin"
                  className="inline-flex items-center gap-2 text-sm font-bold text-theme-500 hover:underline"
                >
                  Return to sign in
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4" noValidate>
                <FormField label="Email" required error={errors.email?.message}>
                  <input
                    type="email"
                    autoComplete="email"
                    {...register('email')}
                    className={inputClassName(!!errors.email)}
                  />
                </FormField>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-theme-500 hover:bg-theme-600 text-white text-sm font-bold rounded-xl disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send reset link'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast, Toaster } from 'sonner';
import authService from '../../../api/services/auth.service.js';
import { FormField, inputClassName } from '../../../components/forms/FormField';
import { resetPasswordSchema } from '../../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../../hooks/useThrottledSubmit';
import ErrorTraits from '../../../lib/traits/error.traits.js';
import { cn } from '../../../lib/utils';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onChange',
  });

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ password }) => {
      if (!token) {
        toast.error('Missing reset token. Request a new link from the sign-in page.');
        return;
      }
      try {
        const data = await authService.resetPassword({ token, password });
        toast.success(data.message ?? 'Password updated');
        navigate('/signin', { replace: true });
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--background)]">
        <div className="max-w-md text-center space-y-4">
          <p className="text-sm text-[var(--muted-foreground)]">This reset link is invalid or incomplete.</p>
          <Link to="/forgot-password" className="text-sm font-bold text-theme-500 hover:underline">
            Request a new reset link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--background)]">
      <Toaster position="bottom-right" richColors />
      <div className="w-full max-w-md animate-fade-in">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-theme-600 via-theme-500 to-theme-400" />
          <div className="px-6 sm:px-8 pt-8 pb-7">
            <div className="flex flex-col items-center mb-6">
              <div className="w-12 h-12 rounded-xl bg-theme-500/10 flex items-center justify-center mb-3">
                <KeyRound className="w-6 h-6 text-theme-500" />
              </div>
              <h1 className="text-xl font-black text-[var(--foreground)]">Set new password</h1>
              <p className="text-sm text-[var(--muted-foreground)] mt-1 text-center">
                Choose a strong password for your admin account.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4" noValidate>
              <FormField label="New password" required error={errors.password?.message}>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    {...register('password')}
                    className={cn(inputClassName(!!errors.password), 'pr-10')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--muted-foreground)]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </FormField>

              <FormField label="Confirm password" required error={errors.confirmPassword?.message}>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    {...register('confirmPassword')}
                    className={cn(inputClassName(!!errors.confirmPassword), 'pr-10')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--muted-foreground)]"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </FormField>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-theme-500 hover:bg-theme-600 text-white text-sm font-bold rounded-xl disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Update password
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

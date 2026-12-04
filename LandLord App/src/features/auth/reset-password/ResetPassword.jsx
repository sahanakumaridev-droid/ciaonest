import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Lock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import authService from '../../../api/services/auth.service.js';
import { resetPasswordSchema } from '../../../lib/validation/common.schema';
import { useThrottledSubmit } from '../../../hooks/useThrottledSubmit';
import ErrorTraits from '../../../lib/traits/error.traits.js';
import AuthStandaloneShell from '../../../components/auth/AuthStandaloneShell.jsx';
import AuthAnimatedInput from '../../../components/auth/AuthAnimatedInput.jsx';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    control,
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
      <AuthStandaloneShell
        title="Invalid reset link"
        subtitle="This password reset link is invalid or incomplete."
        backHref="/signin"
        backLabel="Back to sign in"
      >
        <div className="space-y-4 text-center">
          <a
            href="/forgot-password"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#C93A4E] hover:text-[#E85D75]"
          >
            Request a new reset link
          </a>
        </div>
      </AuthStandaloneShell>
    );
  }

  return (
    <AuthStandaloneShell
      title="Set new password"
      subtitle="Choose a strong password for your landlord account."
      backHref="/signin"
      backLabel="Back to sign in"
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <AuthAnimatedInput
              icon={<Lock className="w-4 h-4" />}
              type="password"
              placeholder="New password"
              autoComplete="new-password"
              showToggle
              isToggled={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              error={errors.password?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="confirmPassword"
          control={control}
          render={({ field }) => (
            <AuthAnimatedInput
              icon={<Lock className="w-4 h-4" />}
              type="password"
              placeholder="Confirm password"
              autoComplete="new-password"
              showToggle
              isToggled={showConfirm}
              onToggle={() => setShowConfirm((v) => !v)}
              error={errors.confirmPassword?.message}
              {...field}
            />
          )}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-3.5 text-[14px] disabled:opacity-60"
        >
          {isSubmitting ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <>
              <span>Update password</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-white/50">
        <a
          href="/signin"
          className="font-semibold text-[#ffb8c0] no-underline transition-colors hover:text-white hover:underline"
        >
          Back to sign in
        </a>
      </p>
    </AuthStandaloneShell>
  );
}

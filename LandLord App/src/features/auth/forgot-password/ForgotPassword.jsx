import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Mail } from 'lucide-react';
import { toast } from 'sonner';
import authService from '../../../api/services/auth.service.js';
import { forgotPasswordSchema } from '../../../lib/validation/common.schema';
import { useThrottledSubmit } from '../../../hooks/useThrottledSubmit';
import ErrorTraits from '../../../lib/traits/error.traits.js';
import AuthStandaloneShell from '../../../components/auth/AuthStandaloneShell.jsx';
import AuthAnimatedInput from '../../../components/auth/AuthAnimatedInput.jsx';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);

  const {
    control,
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
        await authService.forgotPassword({ email, role: 'LANDLORD' });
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
    <AuthStandaloneShell
      title="Forgot password?"
      subtitle="Enter your landlord account email and we'll send reset instructions."
      backHref="/signin"
      backLabel="Back to sign in"
    >
      {sent ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#A51C30]/15">
            <Mail className="h-6 w-6 text-[#C93A4E]" />
          </div>
          <p className="text-sm text-white/70">
            If an account exists for that email, reset instructions have been sent.
          </p>
          <a
            href="/signin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#C93A4E] hover:text-[#E85D75]"
          >
            Return to sign in
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <AuthAnimatedInput
                icon={<Mail className="w-4 h-4" />}
                type="email"
                placeholder="landlord@ciaonest.com"
                autoComplete="email"
                error={errors.email?.message}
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
                <span>Send reset link</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthStandaloneShell>
  );
}

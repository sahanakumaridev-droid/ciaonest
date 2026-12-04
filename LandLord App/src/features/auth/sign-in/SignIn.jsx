import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, User, Lock, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../contexts/AuthContext';
import { useThrottledSubmit } from '../../../hooks/useThrottledSubmit';
import AuthGlassShell from '../../../components/auth/AuthGlassShell.jsx';
import AuthGlassInput from '../../../components/auth/AuthGlassInput.jsx';
import { publicSiteUrl } from '../../../lib/publicEnv.js';

const PUBLIC_SITE_URL = publicSiteUrl();

const schema = z.object({
  emailOrPhone: z
    .string()
    .min(1, 'Email or phone is required')
    .refine((value) => {
      const trimmed = value.trim();
      if (trimmed.includes('@')) {
        return z.string().email().safeParse(trimmed).success;
      }
      const digits = trimmed.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 15;
    }, 'Enter a valid email or phone number'),
  password: z.string().min(1, 'Password is required').min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export default function SignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      emailOrPhone: import.meta.env.DEV ? 'landlord@ciaonest.com' : '',
      password: import.meta.env.DEV ? '123456' : '',
      rememberMe: false,
    },
    mode: 'onChange',
  });

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ emailOrPhone, password }) => {
      try {
        const result = await login({ emailOrPhone, password });
        if (result.success) {
          navigate('/dashboard', { replace: true });
        } else {
          toast.error(result.message ?? 'Sign in failed');
        }
      } catch {
        toast.error('Unexpected error. Please try again.');
      }
    }),
    500,
  );

  return (
    <AuthGlassShell
      brandHref={PUBLIC_SITE_URL}
      title="Welcome back"
      subtitle="Manage listings, respond to students, and track your portfolio."
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
        <Controller
          name="emailOrPhone"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="login-email-or-phone"
              label="Email or phone"
              type="text"
              placeholder="Email or phone number"
              autoComplete="username"
              icon={<User className="h-4 w-4" />}
              error={errors.emailOrPhone?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="login-password"
              label="Password"
              type="password"
              placeholder="Password"
              autoComplete="current-password"
              icon={<Lock className="h-4 w-4" />}
              showToggle
              isToggled={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              error={errors.password?.message}
              {...field}
            />
          )}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Controller
            name="rememberMe"
            control={control}
            render={({ field }) => (
              <label className="flex cursor-pointer items-center gap-2 text-[0.8125rem] text-white/75">
                <input
                  type="checkbox"
                  checked={Boolean(field.value)}
                  onChange={(e) => field.onChange(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#A51C30]"
                />
                <span>Remember me</span>
              </label>
            )}
          />
          <Link
            to="/forgot-password"
            className="text-[0.8125rem] text-white/75 no-underline transition-colors hover:text-[#ffb8c0] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="group relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-[#A51C30] via-[#C93A4E] to-[#A51C30] bg-[length:200%_100%] text-sm font-semibold text-white shadow-md shadow-[#A51C30]/30 transition-all hover:bg-right hover:shadow-lg hover:shadow-[#A51C30]/40 disabled:opacity-60"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          {isSubmitting ? (
            <Loader2 className="relative h-5 w-5 animate-spin" />
          ) : (
            <>
              <span className="relative">Sign In</span>
              <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-white/50">
        Don&apos;t have an account yet?{' '}
        <Link
          to="/register"
          className="font-semibold text-[#ffb8c0] no-underline transition-colors hover:text-white hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthGlassShell>
  );
}

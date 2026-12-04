import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Sun, Moon, Monitor, ArrowRight, ShieldCheck } from 'lucide-react';
import { signInSchema } from '../../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../../hooks/useThrottledSubmit';
import { toast, Toaster } from 'sonner';
import { useAuth } from '../../../contexts/AuthContext';
import { useTheme } from '../../../contexts/ThemeContext';
import { cn } from '../../../lib/utils';

function ThemePill() {
  const { theme, setTheme } = useTheme();
  const opts = [
    { value: 'light',  Icon: Sun     },
    { value: 'dark',   Icon: Moon    },
    { value: 'system', Icon: Monitor },
  ];
  return (
    <div className="fixed top-4 right-4 z-50 flex items-center bg-[var(--card)] border border-[var(--border)] rounded-xl px-1 py-1 shadow-md gap-0.5">
      {opts.map(({ value, Icon }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          title={value.charAt(0).toUpperCase() + value.slice(1)}
          className={cn(
            'w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200',
            theme === value
              ? 'bg-theme-500 text-white shadow-sm'
              : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]'
          )}
        >
          <Icon className="w-3.5 h-3.5" />
        </button>
      ))}
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-[var(--foreground)]">{label}</label>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 text-xs text-destructive animate-fade-in">
          <span className="flex-shrink-0 w-3.5 h-3.5 rounded-full bg-destructive/15 inline-flex items-center justify-center text-[9px] font-black">!</span>
          {error}
        </p>
      )}
    </div>
  );
}

export default function SignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, dirtyFields },
    watch,
  } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
    mode: 'onChange',
  });

  const passwordValue = watch('password');

  const getPasswordStrength = (val) => {
    if (!val || val.length < 6) return 1;
    if (val.length >= 8 && /[A-Z]/.test(val) && /[0-9]/.test(val) && /[^A-Za-z0-9]/.test(val)) return 4;
    if (val.length >= 8 && /[A-Z0-9]/.test(val)) return 3;
    return 2;
  };

  const strengthColors = ['', 'bg-destructive', 'bg-amber-400', 'bg-yellow-400', 'bg-emerald-500'];
  const strengthLabels = ['', 'Too short', 'Weak — add uppercase & numbers', 'Good — add symbols for stronger', 'Strong password'];

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ email, password }) => {
      setServerError('');
      try {
        const result = await login({ email, password });
        if (result.success) {
          toast.success('Welcome back!', { description: 'Redirecting to dashboard…' });
          navigate('/dashboard', { replace: true });
        } else {
          setServerError(result.message);
          toast.error('Login failed', { description: result.message });
        }
      } catch {
        toast.error('Unexpected error. Please try again.');
      }
    }),
    500,
  );

  const strength = getPasswordStrength(passwordValue);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--background)] relative overflow-hidden">
      <Toaster position="bottom-right" richColors />
      <ThemePill />

      {/* Background decoration */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 30% 20%, rgba(165,28,48,0.07) 0%, transparent 50%), ' +
            'radial-gradient(circle at 75% 80%, rgba(21,49,74,0.06) 0%, transparent 50%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, var(--foreground) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Card */}
      <div className="relative w-full max-w-[400px] animate-fade-in">
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-theme-500/20 via-transparent to-navy-500/10 blur-xl opacity-60 pointer-events-none" />

        <div className="relative bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-theme-600 via-theme-500 to-theme-400" />

          <div className="px-8 pt-8 pb-7">
            {/* Brand */}
            <div className="flex flex-col items-center mb-8">
              <div className="relative mb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1">
                  <img
                    src="/icon.png"
                    alt=""
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-[var(--card)] flex items-center justify-center">
                  <ShieldCheck className="w-2.5 h-2.5 text-white" />
                </div>
              </div>
              <h1 className="text-2xl font-black text-[var(--foreground)] tracking-tight">
                Admin Portal
              </h1>
              <p className="text-sm text-[var(--muted-foreground)] mt-1">CiaoNest Pakistan &mdash; Secure Access</p>
            </div>

            {serverError && (
              <div className="mb-5 flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-destructive/8 border border-destructive/20 text-destructive text-sm animate-fade-in">
                <span className="mt-0.5 flex-shrink-0 w-4 h-4 rounded-full bg-destructive/15 flex items-center justify-center text-[10px] font-black">!</span>
                {serverError}
              </div>
            )}

            <form onSubmit={onSubmit} className="space-y-5" noValidate>
              {/* Email */}
              <Field label="Email address" error={errors.email?.message}>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <svg
                      className={cn('w-4 h-4 transition-colors duration-200',
                        errors.email ? 'text-destructive' : dirtyFields.email ? 'text-emerald-500' : 'text-[var(--muted-foreground)]')}
                      fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    placeholder="admin@ciaonest.com"
                    autoComplete="email"
                    {...register('email')}
                    className={cn(
                      'w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm bg-[var(--input-background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none transition-all duration-200',
                      errors.email
                        ? 'border-destructive/60 focus:border-destructive focus:ring-2 focus:ring-destructive/15'
                        : dirtyFields.email
                        ? 'border-emerald-500/50 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15'
                        : 'border-[var(--border)] focus:border-theme-500 focus:ring-2 focus:ring-theme-500/15'
                    )}
                  />
                  {dirtyFields.email && !errors.email && (
                    <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                      <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.25} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>
              </Field>

              {/* Password */}
              <Field label="Password" error={errors.password?.message}>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <svg
                      className={cn('w-4 h-4 transition-colors duration-200', errors.password ? 'text-destructive' : 'text-[var(--muted-foreground)]')}
                      fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    {...register('password')}
                    className={cn(
                      'w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm bg-[var(--input-background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none transition-all duration-200',
                      errors.password
                        ? 'border-destructive/60 focus:border-destructive focus:ring-2 focus:ring-destructive/15'
                        : 'border-[var(--border)] focus:border-theme-500 focus:ring-2 focus:ring-theme-500/15'
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordValue && (
                  <div className="mt-2 space-y-1 animate-fade-in">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={cn(
                            'h-1 flex-1 rounded-full transition-all duration-300',
                            lvl <= strength ? strengthColors[strength] : 'bg-[var(--muted)]'
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{strengthLabels[strength]}</p>
                  </div>
                )}
              </Field>

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none group">
                  <input
                    type="checkbox"
                    {...register('rememberMe')}
                    className="w-3.5 h-3.5 rounded border-[var(--border)] accent-theme-500 cursor-pointer"
                  />
                  <span className="text-xs text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] transition-colors">
                    Remember me
                  </span>
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-theme-500 hover:text-theme-600 font-medium transition-colors hover:underline underline-offset-2"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="group w-full mt-1 py-2.5 bg-gradient-to-r from-theme-600 to-theme-500 hover:from-theme-700 hover:to-theme-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-sm shadow-lg shadow-theme-500/25 hover:shadow-theme-500/40 hover:-translate-y-px active:translate-y-0"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="px-8 py-3.5 bg-[var(--muted)]/40 border-t border-[var(--border)] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
            <span className="text-[11px] text-[var(--muted-foreground)]">Secured &middot; CiaoNest Pakistan &copy; 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
}

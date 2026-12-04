import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Phone, Lock, MapPin, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../contexts/AuthContext';
import { useThrottledSubmit } from '../../../hooks/useThrottledSubmit';
import { useCities } from '../../../hooks/queries/useCities';
import AuthGlassShell from '../../../components/auth/AuthGlassShell.jsx';
import AuthGlassInput from '../../../components/auth/AuthGlassInput.jsx';
import { publicSiteUrl } from '../../../lib/publicEnv.js';

const PUBLIC_SITE_URL = publicSiteUrl();

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().trim().optional().or(z.literal('')),
    phone: z.string().trim().optional().or(z.literal('')),
    address: z.string().min(5, 'Address is required').max(512, 'Address is too long'),
    city: z.string().min(1, 'City is required').max(100, 'City is too long'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  })
  .superRefine((data, ctx) => {
    const email = (data.email ?? '').trim();
    const phone = (data.phone ?? '').trim();

    if (!email && !phone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide an email or phone number',
        path: ['email'],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide an email or phone number',
        path: ['phone'],
      });
      return;
    }

    if (email && !z.string().email().safeParse(email).success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid email',
        path: ['email'],
      });
    }

    if (phone && phone.replace(/\D/g, '').length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid phone number',
        path: ['phone'],
      });
    }
  });

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const { data: cities = [], isLoading: citiesLoading, isError: citiesError } = useCities();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      password: '',
    },
    mode: 'onChange',
  });

  const submitRegistration = useThrottledSubmit(
    handleSubmit(async (data) => {
      try {
        const result = await registerUser(data);
        if (result.success) {
          toast.success('Account created', {
            description: result.message ?? 'Complete your profile to submit verification documents.',
          });
          navigate('/dashboard', { replace: true });
        } else {
          toast.error('Registration failed', { description: result.message });
        }
      } catch {
        toast.error('Unexpected error. Please try again.');
      }
    }),
    500,
  );

  return (
    <AuthGlassShell
      size="wide"
      brandHref={PUBLIC_SITE_URL}
      title="Create your account"
      subtitle="List verified student housing. Sign up with email or phone — CNIC and documents can be added after."
    >
      <form onSubmit={submitRegistration} className="flex flex-col gap-2.5" noValidate>
        <Controller
          name="fullName"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="register-name"
              label="Full name"
              type="text"
              placeholder="Your full name"
              autoComplete="name"
              icon={<User className="h-4 w-4" />}
              error={errors.fullName?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="register-email"
              label="Email (optional if phone provided)"
              type="email"
              placeholder="username@gmail.com"
              autoComplete="email"
              icon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="register-phone"
              label="Phone (optional if email provided)"
              type="tel"
              placeholder="03XX XXXXXXX"
              autoComplete="tel"
              icon={<Phone className="h-4 w-4" />}
              error={errors.phone?.message}
              {...field}
            />
          )}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-city" className="text-[0.8125rem] font-medium text-white/90">
            City
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#A51C30]" />
            <Controller
              name="city"
              control={control}
              render={({ field }) => (
                <select
                  id="register-city"
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={citiesLoading || citiesError || cities.length === 0}
                  className={`w-full appearance-none rounded-lg border bg-white py-2.5 pl-10 pr-4 text-sm text-[#15314A] outline-none ${
                    errors.city ? 'border-red-400' : 'border-white/20 focus:border-[#A51C30]/50'
                  }`}
                >
                  <option value="">
                    {citiesLoading ? 'Loading cities…' : 'Select your city'}
                  </option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </select>
              )}
            />
          </div>
          {errors.city?.message ? (
            <p className="text-[0.6875rem] text-red-200" role="alert">
              {errors.city.message}
            </p>
          ) : null}
          {citiesError ? (
            <p className="text-[0.6875rem] text-red-200">Could not load cities. Please refresh.</p>
          ) : null}
        </div>

        <Controller
          name="address"
          control={control}
          render={({ field }) => (
            <div className="flex flex-col gap-1">
              <label htmlFor="register-address" className="text-xs font-medium text-white/80">
                Address
              </label>
              <textarea
                id="register-address"
                rows={2}
                placeholder="House / street, area, city"
                className={`w-full resize-none rounded-lg border bg-white/95 px-4 py-2.5 text-sm text-[#15314A] outline-none placeholder:text-[#9CA3AF] ${
                  errors.address ? 'border-red-400' : 'border-white/30 focus:border-[#A51C30]/60'
                }`}
                {...field}
              />
              {errors.address?.message ? (
                <p className="text-[0.6875rem] text-red-200">{errors.address.message}</p>
              ) : null}
            </div>
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="register-password"
              label="Password"
              type="password"
              placeholder="Password"
              autoComplete="new-password"
              icon={<Lock className="h-4 w-4" />}
              showToggle
              isToggled={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              error={errors.password?.message}
              {...field}
            />
          )}
        />

        <button
          type="submit"
          disabled={isSubmitting || citiesLoading || citiesError || cities.length === 0}
          className="group relative mt-0.5 flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-[#A51C30] via-[#C93A4E] to-[#A51C30] bg-[length:200%_100%] text-sm font-semibold text-white shadow-md shadow-[#A51C30]/30 transition-all hover:bg-right hover:shadow-lg hover:shadow-[#A51C30]/40 disabled:opacity-60"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          {isSubmitting ? (
            <Loader2 className="relative h-5 w-5 animate-spin" />
          ) : (
            <>
              <span className="relative">Create Account</span>
              <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-white/50">
        Already have an account?{' '}
        <Link
          to="/signin"
          className="font-semibold text-[#ffb8c0] no-underline transition-colors hover:text-white hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthGlassShell>
  );
}

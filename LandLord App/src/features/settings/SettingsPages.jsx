import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogOut, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { useLandlordProfile } from '../../hooks/queries/useLandlordProfile';
import { useUpdateLandlordProfile } from '../../hooks/mutations/useLandlordMutations';
import { FormField, inputClassName } from '../../components/forms/FormField';
import { settingsAccountSchema } from '../../lib/validation/common.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import AvatarUploadField from '../../components/settings/AvatarUploadField';
import ErrorTraits from '../../lib/traits/error.traits.js';

export function SettingsAccount() {
  const { user, logout, refreshUser } = useAuth();
  const { data: profile, isLoading } = useLandlordProfile();
  const updateMutation = useUpdateLandlordProfile({ onProfileUpdated: refreshUser });
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(settingsAccountSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      businessName: '',
      city: '',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (profile || user) {
      reset({
        fullName: profile?.fullName ?? user?.name ?? '',
        phone: profile?.phone ?? user?.phone ?? '',
        businessName: profile?.businessName ?? user?.businessName ?? '',
        city: profile?.city ?? user?.city ?? '',
      });
    }
  }, [profile, user, reset]);

  const onSubmit = useThrottledSubmit(
    handleSubmit(async (data) => {
      try {
        const result = await updateMutation.mutateAsync({
          fullName: data.fullName.trim(),
          phone: data.phone?.trim() || null,
          businessName: data.businessName?.trim() || null,
          city: data.city?.trim() || null,
        });
        toast.success(result.message ?? 'Profile updated');
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  const handleLogout = async () => {
    await logout();
    navigate('/signin', { replace: true });
  };

  if (isLoading && !user) {
    return (
      <div className="flex items-center justify-center py-16 text-[var(--muted-foreground)]">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  const displayName = profile?.fullName ?? user?.name ?? 'L';
  const email = profile?.email ?? user?.email ?? '';

  return (
    <div className="animate-fade-in space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Account Settings</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">Manage your landlord profile and login.</p>
      </div>

      <form onSubmit={onSubmit} className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="h-[3px] bg-theme-500" />
        <div className="p-5 space-y-4">
          <div className="pb-4 border-b border-[var(--border)] space-y-4">
            <div>
              <p className="font-bold text-[var(--foreground)]">{displayName}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{email}</p>
            </div>
            <AvatarUploadField
              avatarUrl={profile?.avatarUrl ?? user?.avatar}
              displayName={displayName}
              onUpdated={refreshUser}
            />
          </div>

          <FormField label="Full name" required error={errors.fullName?.message}>
            <input {...register('fullName')} className={inputClassName(!!errors.fullName)} />
          </FormField>
          <FormField label="Email" hint={!email ? 'Add an email later for password recovery.' : undefined}>
            <input
              value={email || 'No email on file'}
              readOnly
              disabled
              className={inputClassName(false)}
            />
          </FormField>
          <FormField label="Phone" error={errors.phone?.message}>
            <input {...register('phone')} className={inputClassName(!!errors.phone)} />
          </FormField>
          <FormField label="Business name" error={errors.businessName?.message}>
            <input {...register('businessName')} className={inputClassName(!!errors.businessName)} />
          </FormField>
          <FormField label="City" error={errors.city?.message}>
            <input {...register('city')} className={inputClassName(!!errors.city)} />
          </FormField>

          <button
            type="submit"
            disabled={isSubmitting || updateMutation.isPending}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-theme-500 text-white text-sm font-bold rounded-xl hover:bg-theme-600 transition-colors disabled:opacity-60"
          >
            {(isSubmitting || updateMutation.isPending) && <Loader2 className="w-4 h-4 animate-spin" />}
            Save changes
          </button>
        </div>
      </form>

      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-destructive border border-destructive/30 rounded-xl hover:bg-destructive/10 transition-colors"
      >
        <LogOut className="w-4 h-4" />
        Sign out
      </button>
    </div>
  );
}

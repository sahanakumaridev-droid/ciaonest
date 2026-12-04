import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { LogOut, Shield, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { FormField, inputClassName } from '../../components/forms/FormField';
import { settingsAccountSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import { useUpdateAdminProfile } from '../../hooks/mutations/useAuthMutations';
import ErrorTraits from '../../lib/traits/error.traits';

export function SettingsAccount() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const updateMutation = useUpdateAdminProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(settingsAccountSchema),
    defaultValues: { name: '', email: '' },
    mode: 'onChange',
  });

  useEffect(() => {
    reset({ name: user?.name ?? '', email: user?.email ?? '' });
  }, [user, reset]);

  const onSave = useThrottledSubmit(
    handleSubmit(async (form) => {
      try {
        const apiUser = await updateMutation.mutateAsync({
          displayName: form.name.trim(),
          email: form.email.trim(),
        });
        updateUser(apiUser);
        toast.success('Profile updated');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    }),
    500,
  );

  const handleLogout = () => {
    logout();
    navigate('/signin', { replace: true });
  };

  const pending = updateMutation.isPending || isSubmitting;

  return (
    <div className="animate-fade-in space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Account Settings</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">Manage your admin profile and security.</p>
      </div>

      <form
        onSubmit={onSave}
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden"
        noValidate
      >
        <div className="h-[3px] bg-theme-500" />
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-4 pb-4 border-b border-[var(--border)]">
            <div className="w-14 h-14 rounded-xl bg-theme-500 flex items-center justify-center text-white text-xl font-black">
              {user?.name?.charAt(0) ?? 'A'}
            </div>
            <div>
              <p className="font-bold text-[var(--foreground)]">{user?.name}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>
          <FormField label="Display name" required error={errors.name?.message}>
            <input className={inputClassName(Boolean(errors.name))} {...register('name')} />
          </FormField>
          <FormField label="Email" required error={errors.email?.message}>
            <input type="email" className={inputClassName(Boolean(errors.email))} {...register('email')} />
          </FormField>
          <button
            type="submit"
            disabled={pending}
            className="flex items-center gap-2 px-5 py-2.5 bg-theme-500 text-white text-sm font-bold rounded-xl hover:bg-theme-600 disabled:opacity-60"
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            Save changes
          </button>
        </div>
      </form>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 flex items-start gap-3">
        <Shield className="w-5 h-5 text-[var(--muted-foreground)] flex-shrink-0 mt-0.5" />
        <div className="text-xs text-[var(--muted-foreground)] leading-relaxed space-y-2">
          <p>
            Reset your password via email. You will receive a link (queued through BullMQ) if your admin email is registered.
          </p>
          <Link
            to="/forgot-password"
            className="inline-flex font-bold text-theme-500 hover:underline"
          >
            Send password reset email
          </Link>
        </div>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-destructive border border-destructive/30 rounded-xl hover:bg-destructive/10"
      >
        <LogOut className="w-4 h-4" />
        Sign out
      </button>
    </div>
  );
}

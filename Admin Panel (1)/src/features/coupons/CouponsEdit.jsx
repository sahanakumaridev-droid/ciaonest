import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FormField, inputClassName } from '../../components/forms/FormField';
import FormPageSkeleton from '../../components/ui/FormPageSkeleton';
import { useCouponDetail } from '../../hooks/queries/useCoupons';
import { useUpdateCoupon } from '../../hooks/mutations/useCouponMutations';
import { useUniversitiesList } from '../../hooks/queries/useUniversities';
import { UI_TO_COUPON_TYPE } from '../../lib/mappers/coupon.mapper';
import { couponCreateSchema } from '../../lib/validation/admin-forms.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits';

function toDateInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export default function CouponsEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: coupon, isLoading, isError, error } = useCouponDetail(id);
  const updateMutation = useUpdateCoupon();
  const { data: universities = [], isLoading: universitiesLoading } = useUniversitiesList();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(couponCreateSchema),
    defaultValues: {
      code: '',
      type: 'flat',
      discount: '',
      universityId: '',
      start: '',
      expiry: '',
      usageLimit: '',
    },
    mode: 'onChange',
  });

  const couponType = watch('type');

  useEffect(() => {
    if (!coupon) return;
    reset({
      code: coupon.code ?? '',
      type: coupon.type ?? 'flat',
      discount: String(coupon.discountValue ?? ''),
      universityId: coupon.universityIds?.[0] ? String(coupon.universityIds[0]) : '',
      start: toDateInput(coupon.startsAt),
      expiry: toDateInput(coupon.expiresAt),
      usageLimit: coupon.usageLimitRaw != null ? String(coupon.usageLimitRaw) : '',
    });
  }, [coupon, reset]);

  const onSubmit = useThrottledSubmit(
    handleSubmit(async (form) => {
      const payload = {
        code: form.code.trim(),
        type: UI_TO_COUPON_TYPE[form.type] ?? coupon?.typeRaw ?? 'FLAT',
        discountValue: Number(form.discount),
        startsAt: new Date(form.start).toISOString(),
        expiresAt: new Date(form.expiry).toISOString(),
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        universityIds:
          form.type === 'university' && form.universityId ? [Number(form.universityId)] : [],
      };

      try {
        await updateMutation.mutateAsync({ id, ...payload });
        toast.success('Coupon updated');
        navigate('/coupons');
      } catch (err) {
        toast.error(ErrorTraits.normalize(err).message);
      }
    }),
    500,
  );

  const pending = updateMutation.isPending || isSubmitting;

  if (isLoading || universitiesLoading) {
    return <FormPageSkeleton fieldCount={6} />;
  }

  if (isError || !coupon) {
    return (
      <div className="text-center py-16 text-destructive text-sm font-semibold">
        {error?.message ?? 'Coupon not found'}
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-5 max-w-2xl">
      <div>
        <button
          type="button"
          onClick={() => navigate('/coupons')}
          className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)] hover:text-theme-500 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to coupons
        </button>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Edit Coupon</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5 font-mono">{coupon.code}</p>
      </div>

      <form
        onSubmit={onSubmit}
        className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden"
        noValidate
      >
        <div className="h-[3px] bg-theme-500" />
        <div className="p-5 sm:p-6 space-y-4">
          <FormField label="Coupon code" required error={errors.code?.message}>
            <input
              className={cn(inputClassName(Boolean(errors.code)), 'font-mono font-bold')}
              {...register('code')}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Type" required error={errors.type?.message}>
              <select className={inputClassName(Boolean(errors.type))} {...register('type')}>
                <option value="flat">Flat discount (PKR)</option>
                <option value="percentage">Percentage off</option>
                <option value="university">University-specific</option>
              </select>
            </FormField>
            <FormField label="Discount value" required error={errors.discount?.message}>
              <input className={inputClassName(Boolean(errors.discount))} {...register('discount')} />
            </FormField>
          </div>
          {couponType === 'university' && (
            <FormField label="University" required error={errors.universityId?.message}>
              <select className={inputClassName(Boolean(errors.universityId))} {...register('universityId')}>
                <option value="">Select university</option>
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.shortName ?? u.name}
                  </option>
                ))}
              </select>
            </FormField>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Start date" required error={errors.start?.message}>
              <input type="date" className={inputClassName(Boolean(errors.start))} {...register('start')} />
            </FormField>
            <FormField label="Expiry date" required error={errors.expiry?.message}>
              <input type="date" className={inputClassName(Boolean(errors.expiry))} {...register('expiry')} />
            </FormField>
            <FormField label="Usage limit" error={errors.usageLimit?.message}>
              <input
                type="number"
                className={inputClassName(Boolean(errors.usageLimit))}
                {...register('usageLimit')}
              />
            </FormField>
          </div>
        </div>
        <div className="px-5 py-4 border-t border-[var(--border)] bg-[var(--muted)]/20 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => navigate('/coupons')}
            className="px-4 py-2 border border-[var(--border)] rounded-xl text-sm font-bold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="flex items-center gap-2 px-5 py-2 bg-theme-500 text-white rounded-xl text-sm font-bold disabled:opacity-60"
          >
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}

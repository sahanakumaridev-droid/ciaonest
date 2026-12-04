"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, LogOut, Shield, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { FormField } from "@/components/ui/FormField";
import FormInput from "@/components/ui/FormInput";
import { useAuth } from "@/context/AuthContext";
// import { useValidateCoupon, useRedeemCoupon } from "@/hooks/mutations/useCouponMutations";
import { useChangePassword } from "@/hooks/mutations/useAuthMutations";
import { changePasswordSchema } from "@/lib/validation/auth.schema";
import ErrorTraits from "@/lib/traits/error.traits";

export default function SettingsContent() {
  const { logout } = useAuth();
  const router = useRouter();
  const changePassword = useChangePassword();
  // const validateCoupon = useValidateCoupon();
  // const redeemCoupon = useRedeemCoupon();
  // const [couponCode, setCouponCode] = useState("");
  // const [validatedCoupon, setValidatedCoupon] = useState(null);

  const {
    register,
    handleSubmit,
    reset: resetPasswordForm,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  // const handleValidateCoupon = async (e) => {
  //   e.preventDefault();
  //   const code = couponCode.trim();
  //   if (!code) return;
  //   setValidatedCoupon(null);
  //   try {
  //     const result = await validateCoupon.mutateAsync(code);
  //     setValidatedCoupon(result);
  //     toast.success("Coupon valid", {
  //       description:
  //         result?.description
  //         ?? `${result?.type ?? "Discount"}${result?.discountValue != null ? ` — ${result.discountValue}` : ""}`,
  //     });
  //   } catch (error) {
  //     toast.error(ErrorTraits.normalize(error).message);
  //   }
  // };

  // const handleRedeemCoupon = async () => {
  //   const id = validatedCoupon?.id;
  //   if (!id) return;
  //   try {
  //     await redeemCoupon.mutateAsync({ couponId: id });
  //     toast.success("Coupon redeemed successfully");
  //     setValidatedCoupon(null);
  //     setCouponCode("");
  //   } catch (error) {
  //     toast.error(ErrorTraits.normalize(error).message);
  //   }
  // };

  const handleLogout = async () => {
    await logout();
    router.replace("/");
  };

  const handleChangePassword = async ({ currentPassword, newPassword }) => {
    try {
      const data = await changePassword.mutateAsync({ currentPassword, newPassword });
      resetPasswordForm();
      toast.success(data?.message ?? "Password updated successfully");
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader title="Settings" subtitle="Account preferences and support" />

      {/* Coupons — hidden for now
      <section className="dashboard-card">
        <h2 className="text-sm font-bold text-[#15314A] flex items-center gap-2 mb-4">
          <Tag className="w-4 h-4 text-[#A51C30]" />
          Coupons
        </h2>
        <p className="text-xs text-[#6B7280] mb-3">
          Validate a promo code before redeeming on a booking.
        </p>
        <form onSubmit={handleValidateCoupon} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="Enter coupon code"
            className="flex-1 rounded-xl border border-[#15314A]/12 px-4 py-3 text-sm outline-none focus:border-[#A51C30]/40"
          />
          <button
            type="submit"
            disabled={validateCoupon.isPending}
            className="btn-primary px-6 py-3 text-sm shrink-0 disabled:opacity-60"
          >
            {validateCoupon.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span className="relative z-10">Validate</span>
            )}
          </button>
        </form>
        {validatedCoupon?.id && (
          <div className="mt-4 p-4 rounded-xl border border-emerald-200 bg-emerald-50/80">
            <p className="text-sm font-semibold text-[#15314A]">
              {validatedCoupon.code} — ready to redeem
            </p>
            <p className="text-xs text-[#6B7280] mt-1">
              {validatedCoupon.type}
              {validatedCoupon.discountValue != null
                ? ` · ${validatedCoupon.discountValue}`
                : ""}
            </p>
            <button
              type="button"
              onClick={handleRedeemCoupon}
              disabled={redeemCoupon.isPending}
              className="mt-3 btn-primary px-5 py-2.5 text-sm disabled:opacity-60"
            >
              {redeemCoupon.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span className="relative z-10">Redeem coupon</span>
              )}
            </button>
          </div>
        )}
      </section>
      */}

      <section className="dashboard-card">
        <h2 className="text-sm font-bold text-[#15314A] flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-[#A51C30]" />
          Privacy & support
        </h2>
        <ul className="space-y-2 text-sm">
          <li>
            <Link href="/policies" className="text-[#A51C30] font-medium hover:underline">
              Privacy Policy
            </Link>
          </li>
          <li>
            <Link href="/terms" className="text-[#A51C30] font-medium hover:underline">
              Terms of Service
            </Link>
          </li>
          <li>
            <Link href="/help" className="text-[#A51C30] font-medium hover:underline">
              Help Center
            </Link>
          </li>
          <li>
            <Link href="/dashboard/support" className="text-[#A51C30] font-medium hover:underline">
              Submit a complaint
            </Link>
          </li>
          <li>
            <Link href="/dashboard/jobs" className="text-[#A51C30] font-medium hover:underline">
              Careers
            </Link>
          </li>
        </ul>
      </section>

      <section className="dashboard-card">
        <h2 className="text-sm font-bold text-[#15314A] flex items-center gap-2 mb-4">
          <KeyRound className="w-4 h-4 text-[#A51C30]" />
          Change password
        </h2>
        <p className="text-xs text-[#6B7280] mb-4">
          Update your sign-in password. You will stay logged in on this device.
        </p>
        <form onSubmit={handleSubmit(handleChangePassword)} className="space-y-4 max-w-md">
          <FormField
            id="current-password"
            label="Current password"
            required
            showError
            error={errors.currentPassword?.message}
          >
            <FormInput
              id="current-password"
              type="password"
              autoComplete="current-password"
              {...register("currentPassword")}
              placeholder="Enter current password"
            />
          </FormField>
          <FormField
            id="new-password"
            label="New password"
            required
            showError
            error={errors.newPassword?.message}
          >
            <FormInput
              id="new-password"
              type="password"
              autoComplete="new-password"
              {...register("newPassword")}
              placeholder="At least 6 characters"
            />
          </FormField>
          <FormField
            id="confirm-new-password"
            label="Confirm new password"
            required
            showError
            error={errors.confirmNewPassword?.message}
          >
            <FormInput
              id="confirm-new-password"
              type="password"
              autoComplete="new-password"
              {...register("confirmNewPassword")}
              placeholder="Re-enter new password"
            />
          </FormField>
          <button
            type="submit"
            disabled={changePassword.isPending}
            className="btn-primary px-6 py-3 text-sm disabled:opacity-60"
          >
            {changePassword.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span className="relative z-10">Save password</span>
            )}
          </button>
        </form>
      </section>

      <section className="dashboard-card border-red-200/50">
        <h2 className="text-sm font-bold text-[#15314A] mb-2">Account</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#15314A]/15 text-sm font-semibold text-[#15314A] hover:bg-[#FAFBFC] min-h-[44px]"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
          <button
            type="button"
            disabled
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-red-200 text-sm font-semibold text-red-600/50 cursor-not-allowed min-h-[44px]"
          >
            <Trash2 className="w-4 h-4" />
            Delete account
          </button>
        </div>
      </section>
    </div>
  );
}
